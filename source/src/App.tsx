import { WM } from "./wm";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ClipboardList, Coins, Copy, Download, ImageUp, LayoutDashboard, Moon, Printer, QrCode, Receipt, Settings, ShieldAlert, Sun, SquarePlus, type LucideIcon, Share2, Upload } from "./icons";
import * as C from "./core";
import { exportBackup, importBackup, downloadQr, waUrl } from "./extras";
type View = "home" | "new" | "settings";
const NAV: { id: View; label: string; icon: LucideIcon; hash: string }[] = [
  { id: "home", label: "الرئيسية", icon: LayoutDashboard, hash: "#app" },
  { id: "new", label: "طلب دفع", icon: SquarePlus, hash: "#new" },
  { id: "settings", label: "الإعدادات", icon: Settings, hash: "#settings" },
];
const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");
/* ---- small ui kit in the shadcn style ---- */
const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <section className={cx("rounded-lg border bg-card text-foreground shadow-sm fin", className)}>{children}</section>;
const CardHeader = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={cx("flex flex-col gap-1.5 p-6", className)}>{children}</div>;
const CardTitle = ({ children }: { children: ReactNode }) => <h2 className="text-base font-semibold leading-none tracking-tight">{children}</h2>;
const CardDesc = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted-foreground">{children}</p>;
const CardContent = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={cx("p-6 pt-0", className)}>{children}</div>;
const btn = "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:opacity-50";
const btnP = btn + " bg-primary text-primary-foreground hover:opacity-90", btnO = btn + " border bg-background hover:bg-accent", btnG = btn + " hover:bg-accent";
const Badge = ({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "secondary" | "outline" | "warn" }) => <span className={cx("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", tone === "default" && "border-transparent bg-primary text-primary-foreground", tone === "secondary" && "border-transparent bg-muted", tone === "warn" && "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200")}>{children}</span>;
const inp = "flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>;
const Progress = ({ value, label }: { value: number; label: string }) => <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-2 w-full overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: value + "%" }} /></div>;
const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});
function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5.500" y="5.500" width="9" height="9" rx="2.500" /><rect x="17.500" y="5.500" width="9" height="9" rx="2.500" /><rect x="5.500" y="17.500" width="9" height="9" rx="2.500" /><circle cx="22" cy="22" r="5" /><path d="M19.700 22.100l1.600 1.600 2.800-3.200" strokeWidth={1.8} />
    </svg>
  );
}
const Brand = ({ land }: { land?: boolean }) => <a href={land ? "#" : "#app"} className="flex items-center gap-2.5 font-semibold"><span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground"><Logo className="size-5" /></span><WM size={30} /></a>;
/* ---- shell ---- */
function Sidebar({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <aside aria-label="التنقل" className="sticky top-0 hidden h-screen w-64 flex-none flex-col border-e bg-sidebar p-4 lg:flex">
      <div className="px-2 py-2"><Brand /></div>
      <p className="mt-6 px-2 text-xs font-medium text-muted-foreground">القائمة</p>
      <ul className="mt-2 grid gap-1">{NAV.map((n) => { const on = n.id === view, I = n.icon; return (
        <li key={n.id}><button type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={cx("flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors", on ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}><I className="size-4" />{n.label}</button></li>); })}</ul>
      <p className="mt-auto rounded-lg border bg-card p-3 text-xs leading-[1.8] text-muted-foreground">لا ينقل هذا التطبيق أي مال. الدفع يتم من تطبيقك المصرفي، والإيصال موقّع داخل الرابط.</p>
    </aside>
  );
}
function BottomBar({ view, go, dark, setDark }: { view: View; go: (v: View) => void; dark: boolean; setDark: (b: boolean) => void }) {
  return (
    <nav aria-label="التنقل" className="noprint fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgba(0,0,0,.25)] lg:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-4">{NAV.map((n) => { const on = n.id === view, I = n.icon; return (
        <li key={n.id}><button type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={cx("flex h-16 w-full flex-col items-center justify-center gap-1 text-[12px] font-medium", on ? "text-foreground" : "text-muted-foreground")}><span className={cx("grid h-7 w-12 place-items-center rounded-full", on && "bg-accent")}><I className="size-5" /></span>{n.label}</button></li>); })}
        <li><button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[12px] font-medium text-muted-foreground"><span className="grid h-7 w-12 place-items-center">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</span>{dark ? "فاتح" : "داكن"}</button></li>
      </ul>
    </nav>
  );
}
/* ---- home ---- */
const dl = (name: string, text: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
function Chart({ led, reqs }: { led: C.L[]; reqs: C.Q[] }) {
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return C.localDay(d.toISOString()); }), []);
  const rc = days.map((d) => led.filter((x) => C.localDay(x.at) === d).length), qc = days.map((d) => reqs.filter((x) => C.localDay(x.at) === d).length);
  const max = Math.max(1, ...rc, ...qc), W = 600, H = 200, pl = 28, pr = 8, pt = 10, pb = 28;
  const X = (i: number) => pl + (i * (W - pl - pr)) / 6, Y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const line = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join("");
  const empty = rc.every((v) => !v) && qc.every((v) => !v);
  return (
    <div>
      <svg id="chart" viewBox={`0 0 ${W} ${H}`} className="h-64 w-full" role="img" aria-label="الطلبات والإيصالات خلال آخر 7 أيام" dir="ltr">
        <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".25" /><stop offset="1" stopColor="currentColor" stopOpacity=".02" /></linearGradient></defs>
        {[0, 0.5, 1].map((t) => <g key={t}><line x1={pl} x2={W - pr} y1={Y(max * t)} y2={Y(max * t)} stroke="var(--border)" strokeDasharray="3 3" /><text x={pl - 6} y={Y(max * t) + 4} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">{Math.round(max * t * 10) / 10}</text></g>)}
        {days.map((d, i) => <text key={d} x={X(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">{d.slice(5)}</text>)}
        <path d={line(rc) + `L${X(6)},${Y(0)}L${X(0)},${Y(0)}Z`} fill="url(#g1)" style={{ color: "var(--foreground)" }} />
        <path d={line(rc)} fill="none" stroke="var(--foreground)" strokeWidth="2" />
        <path d={line(qc)} fill="none" stroke="var(--muted-foreground)" strokeWidth="2" strokeDasharray="4 4" />
        {rc.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3" fill="var(--foreground)"><title>{days[i]}: {v} إيصال</title></circle>)}
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><i className="h-0.5 w-5 bg-foreground" />إيصالات صادرة</span><span className="flex items-center gap-1.5"><i className="h-0 w-5 border-t-2 border-dashed border-muted-foreground" />طلبات دفع</span></div>
      {empty ? <p className="mt-2 text-center text-sm text-muted-foreground">لا توجد بيانات بعد. تظهر هنا طلباتك وإيصالاتك الحقيقية.</p> : null}
    </div>
  );
}
function HomeView() {
  const [paste, setPaste] = useState(""), [err, setErr] = useState("");
  const led = C.getLedger(), reqs = C.getReqs(), td = C.today();
  const todays = led.filter((x) => C.localDay(x.at) === td), total = todays.reduce((s, x) => s + Number(x.amount), 0);
  const matched = led.filter((x) => { const d = C.parse(x.hash); return d && reqs.some((q) => q.id === d.arr[8]); }).length;
  const rate = reqs.length ? Math.min(100, (matched / reqs.length) * 100) : 0;
  const activity = [...reqs.map((q) => ({ id: q.id, at: q.at, text: `طلب دفع ${q.id} بمبلغ ${C.fmt(q.amount)} د.ل`, k: "q" })), ...led.map((x) => ({ id: x.id, at: x.at, text: `إيصال ${x.id} بمبلغ ${C.fmt(x.amount)} د.ل`, k: "x" }))].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 6);
  const open = (t: string) => { const m = /#([qx]=.+)$/.exec(t.trim()), s = m ? m[1] : t.trim().replace(/^#/, ""); if (!C.parse(s)) { setErr("هذا ليس رابط طلب أو إيصال صالحاً."); return; } setErr(""); location.hash = s; };
  const stats: [string, string, string, LucideIcon][] = [["مستلم اليوم (د.ل)", C.fmt(total), "مجموع إيصالاتك اليوم", Coins], ["إيصالات اليوم", String(todays.length), "على هذا الجهاز", Receipt], ["طلبات أُنشئت", String(reqs.length), "على هذا الجهاز", QrCode], ["إجمالي الإيصالات", String(led.length), "في السجل المحلي", ClipboardList]];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{stats.map(([l, v, h, I]) => (
        <Card key={l}><CardHeader className="flex-row items-center justify-between gap-2 space-y-0 p-4 pb-2 sm:p-6 sm:pb-2"><h2 className="text-sm font-medium">{l}</h2><I aria-hidden className="size-5 text-muted-foreground" /></CardHeader><CardContent className="p-4 pt-0 sm:p-6 sm:pt-0"><p className="text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-muted-foreground">{h}</p></CardContent></Card>))}</div>
      <Card><CardHeader><CardTitle>الطلبات والإيصالات</CardTitle><CardDesc>عدد الطلبات المنشأة والإيصالات الصادرة من هذا الجهاز خلال آخر 7 أيام</CardDesc></CardHeader><CardContent><Chart led={led} reqs={reqs} /></CardContent></Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>افتح طلباً أو إيصالاً</CardTitle><CardDesc>الصق الرابط أو اقرأ رمز QR من صورة</CardDesc></CardHeader><CardContent>
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); open(paste); }}>
            <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://…#q=…" className={inp} />
            <div className="flex flex-wrap gap-2"><button type="submit" className={btnP}>فتح والتحقق</button>
              <label className={btnO + " cursor-pointer"}><ImageUp className="size-4" />مسح QR من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await C.decodeImage(f); if (!t) setErr("لم يُعثر على رمز QR في الصورة."); else open(t); }} /></label></div>
          </form>
          {err ? <p id="home-err" role="alert" className="mt-3 rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">{err}</p> : null}
        </CardContent></Card>
        <Card><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle>سجل الإيصالات</CardTitle>{led.length ? <button id="csv" type="button" className={btnO + " h-9"} onClick={() => dl("daf3a-ledger-" + td + ".csv", C.csv(led))}><Download className="size-4" />CSV</button> : null}</div><CardDesc>الإيصالات التي أصدرتها من هذا الجهاز</CardDesc></CardHeader><CardContent>
          {led.length ? <ul className="grid max-h-[280px] gap-2 overflow-auto">{led.slice(0, 30).map((x) => <li key={x.id}><a href={"#" + x.hash} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 hover:bg-accent"><span className="min-w-0"><b className="block text-sm">{x.id}</b><small className="block truncate text-muted-foreground">{x.payer || "بدون اسم"}</small></span><span className="flex-none text-sm font-semibold tabular-nums">{C.fmt(x.amount)} د.ل</span></a></li>)}</ul> : <p className="text-sm leading-[1.9] text-muted-foreground">لا توجد إيصالات بعد. تظهر هنا الإيصالات التي تصدرها.</p>}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>إيصالات مقابل الطلبات</CardTitle><CardDesc>نسبة الطلبات التي صدر لها إيصال</CardDesc></CardHeader><CardContent><div className="flex items-center gap-3"><Progress value={rate} label="نسبة الطلبات التي صدر لها إيصال" /><span className="shrink-0 text-xs text-muted-foreground tabular-nums">{reqs.length ? Math.round(rate) + "%" : "لا طلبات"}</span></div>
          <p className="mt-2 text-xs text-muted-foreground">محسوبة من طلباتك وإيصالاتك المحفوظة على هذا الجهاز فقط.</p></CardContent></Card>
        <Card><CardHeader><CardTitle>آخر النشاط</CardTitle><CardDesc>آخر الطلبات والإيصالات على هذا الجهاز</CardDesc></CardHeader><CardContent>
          {activity.length ? <ol className="grid gap-3">{activity.map((a) => <li key={a.k + a.id} className="flex items-start gap-3"><span className="grid size-8 flex-none place-items-center rounded-full bg-muted">{a.k === "q" ? <QrCode className="size-4" /> : <Receipt className="size-4" />}</span><div className="min-w-0"><p className="text-sm leading-snug">{a.text}</p><p dir="ltr" className="text-start text-xs text-muted-foreground">{new Date(a.at).toLocaleString("en-GB")}</p></div></li>)}</ol> : <p className="text-sm text-muted-foreground">لا يوجد نشاط بعد.</p>}
        </CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>كيف تعمل؟</CardTitle></CardHeader><CardContent><ol className="grid gap-3 text-sm leading-[1.9] text-muted-foreground">{["تدخل المبلغ واسم المتجر وبيانات الحساب. يُنشأ رابط ورمز QR موقّعان بمفتاح متجرك.", "الزبون يمسح الرمز، يتأكد أن المبلغ والبيانات لم تتغير، ثم يدفع بنفسه من تطبيقه المصرفي.", "عند وصول المبلغ تضغط «إصدار إيصال»، فيُوقَّع إيصال برقم فريد ويدخل سجلك."].map((t, i) => <li key={i} className="flex gap-3"><span className="grid size-6 flex-none place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>{t}</li>)}</ol></CardContent></Card>
        <Card><CardHeader><CardTitle>ما الذي لا يفعله؟</CardTitle></CardHeader><CardContent><ul className="list-disc space-y-2 ps-5 text-sm leading-[1.9] text-muted-foreground"><li>لا ينقل المال ولا يتصل بأي مصرف أو منصة دفع.</li><li>لا يتحقق من وصول المال. أنت من يؤكد الاستلام بإصدار الإيصال.</li><li>لا يتحقق من هوية المتجر. يظهر فقط أن الإيصال وُقّع بمفتاح محدد.</li><li>ليس نظام محاسبة معتمداً ولا فاتورة ضريبية، وصلاحيته القانونية لم نتحقق منها.</li><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li></ul></CardContent></Card>
      </div>
    </div>
  );
}
/* ---- new ---- */
function NewView() {
  const [f, setF] = useState({ shop: localStorage.getItem("daf3a-shop") || "", amt: "", pay: localStorage.getItem("daf3a-pay") || "", note: "" }), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const create = async () => {
    if (!f.shop.trim()) return setErr("اكتب اسم المتجر.");
    if (!C.validAmt(f.amt.trim())) return setErr("اكتب مبلغاً صحيحاً بالأرقام (حتى خانتين عشريتين).");
    if (!f.pay.trim()) return setErr("اكتب بيانات الدفع: رقم الحساب أو المحفظة.");
    setBusy(true); localStorage.setItem("daf3a-shop", f.shop.trim()); localStorage.setItem("daf3a-pay", f.pay.trim());
    const d = await C.makeDoc("q", ["1", "Q", C.rid("Q"), f.shop.trim().slice(0, 80), f.amt.trim(), f.pay.trim().slice(0, 200), f.note.trim().slice(0, 200), C.nowIso()]);
    C.pushReq(d); setBusy(false); location.hash = "#" + C.toHash(d);
  };
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card><CardHeader><CardTitle>التفاصيل</CardTitle><CardDesc>المبلغ بالدينار الليبي.</CardDesc></CardHeader><CardContent className="grid gap-4">
        <Field label="اسم المتجر"><input id="d-shop" className={inp} value={f.shop} onChange={set("shop")} maxLength={80} /></Field>
        <Field label="المبلغ (د.ل)"><input id="d-amt" dir="ltr" inputMode="decimal" className={inp} value={f.amt} onChange={set("amt")} maxLength={12} /></Field>
        <Field label="ملاحظة (اختياري)"><input id="d-note" className={inp} value={f.note} onChange={set("note")} maxLength={200} /></Field>
      </CardContent></Card>
      <div className="grid content-start gap-6">
        <Card><CardHeader><CardTitle>بيانات الدفع</CardTitle><CardDesc>رقم الحساب أو المحفظة، ومعه اسم المصرف أو الخدمة.</CardDesc></CardHeader><CardContent><textarea id="d-pay" aria-label="بيانات الدفع" className={inp + " min-h-24 h-auto"} value={f.pay} onChange={set("pay")} maxLength={200} /></CardContent></Card>
        {err ? <p id="new-err" role="alert" className="rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">{err}</p> : null}
        <button type="button" onClick={create} className={btnP + " h-11"}><span id="create">{busy ? "جارٍ الإنشاء…" : "إنشاء الطلب ورمز QR"}</span></button>
      </div>
    </div>
  );
}
/* ---- doc ---- */
function DocView({ d, demo }: { d: C.Doc; demo: boolean }) {
  const [ok, setOk] = useState<boolean | null>(null), [fpr, setFpr] = useState(""), [payer, setPayer] = useState(""), [copied, setCopied] = useState(false), [pc, setPc] = useState(false);
  useEffect(() => { let a = true; C.verify(d).then((v) => a && setOk(v)); C.fp(d.pub).then((v) => a && setFpr(v)); return () => { a = false; }; }, [d]);
  const link = location.href.split("#")[0] + "#" + C.toHash(d);
  let qr = ""; try { qr = C.qrDataUrl(link, 3); } catch {}
  const q = d.kind === "q", mine = C.b64uEnc(d.pub) === C.myPub();
  const issue = async () => { const x = await C.makeDoc("x", ["1", "X", C.rid("X"), d.arr[3], d.arr[4], payer.trim().slice(0, 80), d.arr[6], C.nowIso(), d.arr[2]]); C.pushLedger(x); location.hash = "#" + C.toHash(x); };
  const msg = ok === null ? "جارٍ التحقق…" : ok ? (q ? "الطلب سليم: المبلغ وبيانات الدفع لم تتغير منذ إنشائه." : "الإيصال سليم: لم يتغير شيء منذ توقيعه.") : "تحذير: الوثيقة معدَّلة أو توقيعها غير صالح. لا تدفع ولا تعتمد عليها.";
  const row = (k: string, v: ReactNode) => <div className="rounded-md border px-4 py-3"><dt className="text-sm text-muted-foreground">{k}</dt><dd className="mt-0.5 break-words font-medium">{v}</dd></div>;
  return (
    <div>
      <div id="status" role="status" className={cx("mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm leading-[1.8]", ok === false ? "border-destructive/50 text-destructive" : "bg-muted")}>{ok === false ? <ShieldAlert className="mt-1 size-4 flex-none" /> : <Check className="mt-1 size-4 flex-none" />}<span>{msg}{demo ? " (بيانات تجريبية: مثال)" : ""}</span></div>
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <Card><CardHeader><p className="text-sm text-muted-foreground">{q ? "طلب دفع" : "إيصال استلام"} <span dir="ltr" className="ms-2">{d.arr[2]}</span></p><h1 id="d-title" className="break-words text-2xl font-semibold">{d.arr[3]}</h1>
          <p className="mt-1 text-5xl font-bold tracking-tight tabular-nums"><span id="d-amount">{C.fmt(d.arr[4])}</span> <small className="text-xl font-medium text-muted-foreground">د.ل</small></p></CardHeader>
          <CardContent><div id="paper"><dl className="grid gap-3">
            {q ? row(<span className="flex items-center justify-between">بيانات الدفع</span>, <><span className="whitespace-pre-wrap">{d.arr[5]}</span><button type="button" id="copy-pay" className="ms-3 rounded-md border px-2 py-0.5 text-xs" onClick={() => { copy(d.arr[5]); setPc(true); setTimeout(() => setPc(false), 1500); }}>{pc ? "نُسخ" : "نسخ"}</button></>) : row("الدافع", d.arr[5] || "بدون اسم")}
            {d.arr[6] ? row("ملاحظة", d.arr[6]) : null}
            {row(q ? "وقت الإنشاء" : "وقت الاستلام", <span dir="ltr" className="block text-start">{new Date(d.arr[7]).toLocaleString("en-GB")}</span>)}
            {!q ? row("رقم الطلب", <span dir="ltr" className="block text-start">{d.arr[8]}</span>) : null}
            {row("بصمة مفتاح المتجر (لا تثبت هوية المتجر)", <span dir="ltr" id="fpr" className="block text-start font-mono text-sm">{fpr}</span>)}
          </dl>
            {q ? <p className="mt-4 rounded-md border border-dashed p-4 text-sm leading-[1.9] text-muted-foreground">ادفع من تطبيقك المصرفي بالبيانات أعلاه. هذه الصفحة لا تنقل أي مال، ولا تعرف إن تم الدفع.</p> : null}</div>
            {q && mine && ok ? <div className="mt-4 rounded-lg border bg-muted/50 p-4"><p className="font-medium">وصل المبلغ إلى حسابك؟</p><input id="payer" className={inp + " mt-3"} placeholder="اسم الدافع (اختياري)" value={payer} onChange={(e) => setPayer(e.target.value)} maxLength={80} /><button id="issue" type="button" onClick={issue} className={btnP + " mt-3 w-full"}><Receipt className="size-4" />إصدار إيصال موقّع</button></div> : null}
          </CardContent></Card>
        <Card className="self-start"><CardHeader><CardTitle>رمز QR</CardTitle></CardHeader><CardContent>
          <div id="qr" className="mx-auto grid place-items-center rounded-md border bg-white p-3">{qr ? <img alt="رمز QR" src={qr} width={236} height={236} style={{ width: 236, height: 236 }} /> : <p className="p-6 text-sm text-black">الرابط أطول من أن يحمله رمز QR.</p>}</div>
          <div className="mt-4 grid gap-2"><button id="copy" type="button" className={btnO} onClick={() => { copy(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "نُسخ" : "نسخ الرابط"}</button>
            <button type="button" className={btnO} onClick={() => { if (!downloadQr(link, "daf3a-" + d.arr[2] + "-qr.png")) alert("الرابط أطول من أن يحمله رمز QR."); }}><Download className="size-4" />حفظ رمز QR كصورة</button>
            <a href={waUrl((q ? "طلب دفع " : "إيصال استلام ") + d.arr[2] + "\n" + link)} target="_blank" rel="noopener noreferrer" className={btnO}><Share2 className="size-4" />إرسال عبر واتساب</a>
            <button type="button" className={btnO} onClick={() => window.print()}><Printer className="size-4" />طباعة</button></div>
        </CardContent></Card>
      </div>
    </div>
  );
}
const ACCENTS_NOTE = "";
function SettingsView({ dark, setDark }: { dark: boolean; setDark: (b: boolean) => void }) {
  const [bk, setBk] = useState("");
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card><CardHeader><CardTitle>المظهر</CardTitle><CardDesc>الوضع الفاتح أو الداكن.</CardDesc></CardHeader><CardContent><div role="group" aria-label="السمة" className="inline-flex rounded-md border p-1">{[["light", "فاتح"], ["dark", "داكن"]].map(([k, l]) => <button key={k} type="button" aria-pressed={(dark ? "dark" : "light") === k} onClick={() => setDark(k === "dark")} className={cx("h-9 rounded px-5 text-sm font-medium", (dark ? "dark" : "light") === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>{l}</button>)}</div></CardContent></Card>
      <Card><CardHeader><CardTitle>نسخة احتياطية</CardTitle><CardDesc>كل شيء محفوظ في متصفحك فقط، ومنه مفتاح المتجر والسجل. إن مسحت بيانات المتصفح أو غيّرت الهاتف تفقده. احفظ نسخة في ملف واستعدها على أي جهاز.</CardDesc></CardHeader><CardContent className="grid gap-3">
        <button id="bk-export" type="button" className={btnO} onClick={() => { const n = exportBackup("daf3a-", "daf3a-backup.json"); setBk(n ? "حُفظت النسخة (" + n + " عناصر)." : "لا توجد بيانات لحفظها بعد."); }}><Download className="size-4" />حفظ نسخة احتياطية</button>
        <label className={btnO + " cursor-pointer"}><Upload className="size-4" />استعادة من ملف<input id="bk-import" type="file" accept="application/json,.json" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const n = await importBackup(f, "daf3a-"); setBk("استُعيدت " + n + " عناصر. أعد فتح الصفحة."); } catch { setBk("الملف ليس نسخة احتياطية صالحة لهذا التطبيق."); } }} /></label>
        {bk ? <p id="bk-msg" role="status" className="text-sm text-muted-foreground">{bk}</p> : null}</CardContent></Card>
      <Card><CardHeader><CardTitle>حدود صريحة</CardTitle></CardHeader><CardContent><ul className="list-disc space-y-2 ps-5 text-sm leading-[1.9] text-muted-foreground"><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li><li>لا ينقل أي مال ولا يتصل بأي مصرف.</li><li>مفتاح التوقيع محفوظ في متصفح الجهاز. فقدان بيانات المتصفح يعني فقدان سجل الإيصالات ومفتاح المتجر، لذا صدّر CSV دورياً.</li><li>الإيصالات الصادرة تبقى سليمة التحقق بعد ذلك.</li></ul></CardContent></Card>
    </div>
  );
}
const LAND_STEPS = [["أنشئ طلب الدفع", "تكتب المبلغ بالدينار الليبي وملاحظة قصيرة وبيانات الدفع التي تريد أن يراها الزبون. يظهر رابط ورمز QR يمكن إرساله بواتساب أو طباعته."], ["أصدر الإيصال", "بعد أن تتأكد أن المبلغ وصل إلى حسابك، تصدر إيصالاً موقّعاً بمفتاح متجرك. المفتاح ينشئه المتصفح ويبقى على جهازك."], ["تحقّق وتتبّع", "أي شخص يفتح رابط الإيصال يرى إن كان سليماً أم عُدّل بعد التوقيع، وتحتفظ بسجل إيصالاتك مع تصدير CSV ونسخة احتياطية."]];
const LAND_LIMITS = ["لا ينقل التطبيق أي مال ولا يتصل بأي مصرف. الدفع يتم من تطبيق الزبون المصرفي كما هو.", "لا يتحقق من وصول المبلغ فعلاً. تأكد من حسابك قبل إصدار الإيصال.", "الإيصال يثبت أن النص لم يتغير ولا يثبت هوية المتجر. بصمة المفتاح للمطابقة فقط.", "البيانات على جهازك فقط. إن مسحت المتصفح فقدتها، فاحفظ نسخة احتياطية.", "نموذج أولي يعمل فعلاً، وليس له مستخدمون حتى الآن."];
function HeroVisual() {
  const [qr] = useState(() => { try { return C.qrDataUrl(location.href.split("#")[0], 4); } catch { return ""; } });
  const bar = (w: string) => <span className="block h-2.5 rounded-full bg-muted" style={{ width: w }} />;
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-[360px] [animation:land-in_.6s_cubic-bezier(.23,1,.32,1)_both]">
      <div className="absolute -inset-3 -z-10 rounded-[28px] bg-gradient-to-br from-muted to-transparent" />
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between"><span className="text-sm font-semibold">إيصال استلام</span><span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs text-emerald-700 dark:text-emerald-400"><Check className="size-3.5" />موقّع</span></div>
        <div className="mt-5 grid gap-3"><div className="flex items-center justify-between gap-6"><span className="text-xs text-muted-foreground">المبلغ</span>{bar("38%")}</div><div className="flex items-center justify-between gap-6"><span className="text-xs text-muted-foreground">الدافع</span>{bar("52%")}</div><div className="flex items-center justify-between gap-6"><span className="text-xs text-muted-foreground">رقم الطلب</span>{bar("30%")}</div></div>
        <div className="mt-5 grid place-items-center rounded-xl border border-dashed p-4"><div className="rounded-lg bg-white p-2">{qr ? <img alt="" src={qr} className="size-[132px]" style={{ imageRendering: "pixelated" }} /> : null}</div><p className="mt-2 text-[11px] text-muted-foreground">رمز QR يحمل الإيصال كله</p></div>
      </div>
    </div>
  );
}
function Landing() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <style>{"@keyframes land-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){[style*=land-in],.land-a{animation:none!important}}"}</style>
      <section className="grid items-center gap-10 py-8 sm:py-14 lg:grid-cols-[1.15fr_.85fr]">
        <div className="land-a [animation:land-in_.5s_cubic-bezier(.23,1,.32,1)_both]">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13px] text-muted-foreground"><span className="size-1.5 rounded-full bg-emerald-500" />يعمل بدون إنترنت، بدون حساب</p>
          <h1 className="text-[40px] font-bold leading-[1.25] tracking-tight sm:text-[56px]">طلب دفع بسيط،<br />وإيصال لا يُزوَّر.</h1>
          <p className="mt-5 max-w-[52ch] text-[17px] leading-[2] text-muted-foreground">أنشئ طلب دفع برمز QR، وحين يدفع الزبون من تطبيقه المصرفي أصدر إيصالاً موقّعاً من جهازك. أي تعديل بعد التوقيع يظهر فوراً لمن يفتح الرابط.</p>
          <div className="mt-7 flex flex-wrap gap-3"><a href="#app" className={btnP + " h-12 px-7 text-base"}>افتح التطبيق</a><a href="#new" className={btnO + " h-12 px-7 text-base"}>طلب دفع جديد</a></div>
        </div>
        <HeroVisual />
      </section>
      <section className="border-t py-12"><div className="grid gap-8 md:grid-cols-[.8fr_1.2fr]"><h2 className="text-2xl font-bold leading-[1.5]">الدفع يصل، والإثبات لا يصل.</h2><p className="max-w-[60ch] text-[17px] leading-[2] text-muted-foreground">التاجر الصغير يستلم الدفع عبر تطبيق مصرفي ثم يكتب الإيصال بيده أو لا يكتبه. لا يملك سجلاً مرتباً بما استلمه، ولا يملك الزبون إيصالاً يتأكد أنه لم يُغيَّر.</p></div></section>
      <section className="border-t py-12"><h2 className="text-2xl font-bold">كيف يعمل، في ثلاث خطوات</h2>
        <ol className="relative mt-8 grid gap-8 before:absolute before:inset-y-2 before:start-[15px] before:w-px before:bg-border">{LAND_STEPS.map((x, i) => <li key={i} className="relative flex gap-5"><span className="relative z-10 grid size-8 flex-none place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span><div><h3 className="text-lg font-semibold">{x[0]}</h3><p className="mt-1 max-w-[60ch] leading-[1.95] text-muted-foreground">{x[1]}</p></div></li>)}</ol></section>
      <section className="border-t py-12"><div className="grid gap-8 md:grid-cols-[.8fr_1.2fr]"><div><h2 className="text-2xl font-bold">حدود صريحة</h2><p className="mt-2 text-muted-foreground">نقولها قبل أن تسأل.</p></div><ul className="grid gap-3">{LAND_LIMITS.map((x) => <li key={x} className="flex gap-3 leading-[1.9]"><span className="mt-[13px] size-1.5 flex-none rounded-full bg-foreground" /><span className="text-muted-foreground">{x}</span></li>)}</ul></div></section>
      <section className="mb-10 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:px-10"><h2 className="text-2xl font-bold">جرّبه الآن على هاتفك</h2><p className="mt-2 max-w-[50ch] leading-[1.9] opacity-80">لا حساب ولا تثبيت. أنشئ أول طلب دفع في دقيقة.</p><a href="#new" className="mt-5 inline-flex h-12 items-center rounded-md bg-background px-7 font-medium text-foreground transition-transform active:scale-[.97]">طلب دفع جديد</a></section>
    </div>
  );
}
const TITLES: Record<View, string> = { home: "لوحة دفعة", new: "طلب دفع جديد", settings: "الإعدادات" };
export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1)), [dark, setDark] = useState(() => localStorage.getItem("daf3a-dark") === "1");
  const [, tick] = useState(0);
  useEffect(() => { const h = () => { setHash(location.hash.slice(1)); window.scrollTo(0, 0); tick((x) => x + 1); }; addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { localStorage.setItem("daf3a-dark", dark ? "1" : "0"); document.documentElement.classList.toggle("dark", dark); }, [dark]);
  const isDoc = /^[qx]=/.test(hash), parsed = useMemo(() => (isDoc ? C.parse(hash) : null), [hash, isDoc]);
  const landing = hash === "";
  const view: View = hash === "new" ? "new" : hash === "settings" ? "settings" : "home";
  const go = (v: View) => { location.hash = NAV.find((n) => n.id === v)!.hash || "#"; };
  const title = parsed ? (parsed.kind === "q" ? "طلب دفع" : "إيصال استلام") : TITLES[view];
  return (
    <div dir="rtl" lang="ar" className="flex min-h-screen bg-background text-foreground">
      {landing ? null : <Sidebar view={view} go={go} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background px-4 sm:px-6">
          <a href={landing ? "#" : "#app"} className={landing ? "" : "lg:hidden"} aria-label="دفعة: الرئيسية"><Brand land={landing} /></a>
          {landing ? null : <h1 className="hidden truncate text-lg font-semibold lg:block">{title}</h1>}
          <div className="ms-auto flex items-center gap-1"><span className="me-2 hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><span className="size-2 rounded-full bg-emerald-500" />يعمل بدون إنترنت بعد أول تحميل</span>
            <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="inline-flex size-10 items-center justify-center rounded-md hover:bg-accent">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button></div>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 pb-28 sm:p-6 lg:pb-6">
          {isDoc && !parsed ? <Card><CardContent className="pt-6"><p role="alert" className="text-destructive">الرابط غير صالح أو مقطوع.</p><a href="#app" className={btnP + " mt-3"}>الرئيسية</a></CardContent></Card> : null}
          {landing ? <Landing key="l" /> : parsed ? <DocView key={C.toHash(parsed).slice(-20)} d={parsed} demo={C.isDemo(parsed)} /> : view === "new" ? <NewView key="n" /> : view === "settings" ? <SettingsView dark={dark} setDark={setDark} /> : <HomeView key="h" />}
          <footer className="mt-4 border-t pt-4 text-[13px] leading-[1.9] text-muted-foreground">
            <p>دفعة نموذج أولي مفتوح المصدر. لا ينقل أي مال ولا يحفظ بيانات خارج جهازك.</p>
            <p>التصميم مبني على نمط لوحة تحكم shadcn/ui. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
          </footer>
        </main>
      </div>
      {landing ? null : <BottomBar view={view} go={go} dark={dark} setDark={setDark} />}
    </div>
  );
}
