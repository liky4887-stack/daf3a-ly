import qrcode from "qrcode-generator";
import jsQR from "jsqr";
export { jsQR };
const ALG = { name: "ECDSA", namedCurve: "P-256" } as const, SIG = { name: "ECDSA", hash: "SHA-256" } as const;
const enc = new TextEncoder(), dec = new TextDecoder();
export const b64uEnc = (bytes: ArrayBuffer | Uint8Array) => { let s = ""; new Uint8Array(bytes as any).forEach((b) => (s += String.fromCharCode(b))); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
export const b64uDec = (str: string) => { let b = str.replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "="; const bin = atob(b), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; };
export const hex = (b: ArrayBuffer | Uint8Array) => Array.from(new Uint8Array(b as any)).map((x) => ("0" + x.toString(16)).slice(-2)).join("");
export const fp = async (pub: Uint8Array) => hex(await crypto.subtle.digest("SHA-256", pub as BufferSource)).slice(0, 12).toUpperCase().replace(/(.{4})(?=.)/g, "$1-");
export const today = () => { const d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
export const nowIso = () => new Date().toISOString();
export const fmt = (n: any) => Number(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
// request: ["1","Q",id,shop,amount,pay,note,created]   receipt: ["1","X",id,shop,amount,payer,note,receivedAt,reqId]
export type Doc = { kind: "q" | "x"; arr: string[]; sig: Uint8Array; pub: Uint8Array };
const LEN = { q: 8, x: 9 } as const;
export const validAmt = (s: string) => /^\d{1,9}(\.\d{1,2})?$/.test(s) && Number(s) > 0;
export const arrBytes = (a: string[]) => enc.encode(JSON.stringify(a));
export function parse(h: string): Doc | null {
  try {
    const m = /^([qx])=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(h.replace(/^#/, "")); if (!m) return null;
    const a = JSON.parse(dec.decode(b64uDec(m[2]))), kind = m[1] as "q" | "x";
    if (!Array.isArray(a) || a.length !== LEN[kind] || a[0] !== "1" || a[1] !== kind.toUpperCase() || a.some((x: any) => typeof x !== "string" || x.length > 400)) return null;
    if (!validAmt(a[4])) return null;
    return { kind, arr: a, sig: b64uDec(m[3]), pub: b64uDec(m[4]) };
  } catch { return null; }
}
export const toHash = (d: Doc) => d.kind + "=" + b64uEnc(arrBytes(d.arr)) + "." + b64uEnc(d.sig) + "." + b64uEnc(d.pub);
export const verify = (d: Doc) => crypto.subtle.importKey("raw", d.pub as BufferSource, ALG, false, ["verify"]).then((k) => crypto.subtle.verify(SIG, k, d.sig as BufferSource, arrBytes(d.arr) as BufferSource)).catch(() => false);
const newKey = () => crypto.subtle.generateKey(ALG, true, ["sign", "verify"]);
const exportPair = async (kp: CryptoKeyPair) => ({ jwk: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey)) });
export type DKey = { priv: CryptoKey; pub: Uint8Array };
export async function getOrMakeKey(): Promise<DKey> {
  try { const s = JSON.parse(localStorage.getItem("daf3a-key") || "null"); if (s?.jwk) return { priv: await crypto.subtle.importKey("jwk", s.jwk, ALG, true, ["sign"]), pub: b64uDec(s.pub) }; } catch {}
  const p = await exportPair(await newKey()); try { localStorage.setItem("daf3a-key", JSON.stringify({ jwk: p.jwk, pub: b64uEnc(p.pub) })); } catch {}
  return { priv: await crypto.subtle.importKey("jwk", p.jwk, ALG, true, ["sign"]), pub: p.pub };
}
export const myPub = (): string => { try { return JSON.parse(localStorage.getItem("daf3a-key") || "null")?.pub || ""; } catch { return ""; } };
const sign = async (priv: CryptoKey, bytes: Uint8Array) => new Uint8Array(await crypto.subtle.sign(SIG, priv, bytes as BufferSource));
export const rid = (p: string) => p + "-" + hex(crypto.getRandomValues(new Uint8Array(4))).slice(0, 6).toUpperCase();
export async function makeDoc(kind: "q" | "x", arr: string[], k?: DKey): Promise<Doc> { const key = k || (await getOrMakeKey()); return { kind, arr, sig: await sign(key.priv, arrBytes(arr)), pub: key.pub }; }
export async function demoDoc(kind: "q" | "x"): Promise<Doc> {
  const kp = await exportPair(await newKey()); const priv = await crypto.subtle.importKey("jwk", kp.jwk, ALG, false, ["sign"]);
  const arr = kind === "q" ? ["1", "Q", "Q-DEMO01", "مثال: متجر تجريبي", "25.5", "مثال: حساب تجريبي رقم 000000", "طلب تجريبي ببيانات مثال", nowIso()] : ["1", "X", "X-DEMO01", "مثال: متجر تجريبي", "25.5", "مثال: زبون", "إيصال تجريبي ببيانات مثال", nowIso(), "Q-DEMO01"];
  return makeDoc(kind, arr, { priv, pub: kp.pub });
}
export const isDemo = (d: Doc) => d.arr[2].includes("DEMO");
export const qrDataUrl = (text: string, cell = 3) => { const q = qrcode(0, "L"); q.addData(text); q.make(); return q.createDataURL(cell, 0); };
export function decodeImage(file: File): Promise<string | null> {
  return new Promise((res) => { const img = new Image(); img.onload = () => { const pad = 48, c = document.createElement("canvas"); c.width = img.naturalWidth + pad * 2; c.height = img.naturalHeight + pad * 2; const x = c.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, pad, pad); const d = x.getImageData(0, 0, c.width, c.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" }); URL.revokeObjectURL(img.src); res(r ? r.data : null); }; img.onerror = () => res(null); img.src = URL.createObjectURL(file); });
}
export type L = { id: string; shop: string; amount: string; payer: string; at: string; hash: string };
export type Q = { id: string; shop: string; amount: string; at: string; hash: string };
const rd = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) || "[]"); } catch { return []; } };
export const getLedger = () => rd<L>("daf3a-ledger"), getReqs = () => rd<Q>("daf3a-reqs");
export const pushLedger = (d: Doc) => { const l = getLedger().filter((x) => x.id !== d.arr[2]); l.unshift({ id: d.arr[2], shop: d.arr[3], amount: d.arr[4], payer: d.arr[5], at: d.arr[7], hash: toHash(d) }); try { localStorage.setItem("daf3a-ledger", JSON.stringify(l.slice(0, 500))); } catch {} };
export const pushReq = (d: Doc) => { const l = getReqs().filter((x) => x.id !== d.arr[2]); l.unshift({ id: d.arr[2], shop: d.arr[3], amount: d.arr[4], at: d.arr[7], hash: toHash(d) }); try { localStorage.setItem("daf3a-reqs", JSON.stringify(l.slice(0, 200))); } catch {} };
export const localDay = (iso: string) => { const d = new Date(iso); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
const safe = (s: string) => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""');
export const csv = (l: L[]) => "\uFEFFرقم الإيصال,المتجر,المبلغ (د.ل),الدافع,وقت الاستلام\n" + l.map((x) => [x.id, x.shop, x.amount, x.payer, x.at].map((c) => '"' + safe(c) + '"').join(",")).join("\n");
