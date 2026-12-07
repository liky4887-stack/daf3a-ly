import { useEffect, useState, type ReactNode } from "react";
const DUR = 2100;
export function IntroShell({ cls, css, bg, children }: { cls: string; css: string; bg: string; children: ReactNode }) {
  const [st, setSt] = useState<"on" | "out" | "off">(() => (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on"));
  useEffect(() => {
    if (st === "off") return;
    const a = setTimeout(() => setSt("out"), DUR), b = setTimeout(() => setSt("off"), DUR + 450);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") setSt("off"); };
    addEventListener("keydown", k); const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { clearTimeout(a); clearTimeout(b); removeEventListener("keydown", k); document.documentElement.style.overflow = o; };
  }, []);
  if (st === "off") return null;
  return <div id="intro" className={cls + (st === "out" ? " out" : "")} dir="rtl" lang="ar" onClick={() => setSt("off")} style={{ background: bg }} aria-hidden="false">
    <style>{css}</style>
    {children}
    <button type="button" className="skip" onClick={(e) => { e.stopPropagation(); setSt("off"); }}>تخطّي</button>
  </div>;
}
const BASE = ".Ix{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;overflow:hidden;transition:opacity .45s ease,transform .45s ease;cursor:pointer}.Ix.out{opacity:0;transform:scale(1.04);pointer-events:none}.Ix .skip{position:absolute;inset-block-end:max(22px,env(safe-area-inset-bottom));inset-inline-start:50%;transform:translateX(50%);border:0;border-radius:99px;padding:10px 20px;font:500 14px 'Readex Pro','Segoe UI',sans-serif;cursor:pointer;opacity:0;animation:ixf .4s .5s forwards}@keyframes ixf{to{opacity:.85}}";
export { BASE };
