import { Lifecycle } from "./fx";
import CamScan from "./cam";
import { WM } from "./wm";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ClipboardList, Coins, Copy, Download, ImageUp, LayoutDashboard, Moon, Printer, QrCode, Receipt, Settings, ShieldAlert, Sun, SquarePlus, type LucideIcon, Share2, Upload } from "./icons";
import * as C from "./core";
import Land from "./Land";
import Intro from "./Intro";
import { exportBackup, importBackup, downloadQr, downloadCard, waUrl } from "./extras";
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
const Badge = ({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "secondary" | "outline" | "warn" }) => <span className={cx("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", tone === "default" && "border-transparent bg-primary text-primary-foreground", tone === "secondary" && "border-transparent bg-muted", tone === "warn" && "border-transparent bg-[#E6DAD1] text-[#2b221e] dark:bg-[#2a211c] dark:text-[#E6DAD1]")}>{children}</span>;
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
const Brand = ({ land }: { land?: boolean }) => <a href={land ? "#" : "#app"} aria-label="الرئيسية" className="flex items-center gap-2.5 font-semibold"><span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground"><Logo className="size-5" /></span><WM size={30} /></a>;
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
    <nav aria-label="التنقل" className="noprint fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-12px_rgba(8,7,10,.25)] lg:hidden">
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
function FirstRun({ k, title, steps }: { k: string; title: string; steps: string[] }) {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(k) !== "1"; } catch { return true; } });
  if (!on) return null;
  return <section id="firstrun" aria-label="البداية السريعة" className="noprint mb-4 rounded-3xl border border-[var(--border)] bg-muted p-5"><div className="flex items-start justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2><button id="fr-close" type="button" onClick={() => { try { localStorage.setItem(k, "1"); } catch {} setOn(false); }} className="h-11 flex-none rounded-full px-4 text-sm font-medium underline">فهمت، أخفِ</button></div><ol className="mt-3 grid gap-2.5 text-sm leading-[1.9]">{steps.map((t, i) => <li key={i} className="flex gap-3"><b className="grid h-7 w-7 flex-none place-items-center rounded-full bg-card">{i + 1}</b><span>{t}</span></li>)}</ol></section>;
}
function HomeView() {
  const [paste, setPaste] = useState(""), [err, setErr] = useState(""), [fq, setFq] = useState(""), [fd, setFd] = useState("");
  const led = C.getLedger(), reqs = C.getReqs(), td = C.today();
  const fl = led.filter((x) => (!fq.trim() || (x.id + " " + x.payer + " " + x.shop).toLowerCase().includes(fq.trim().toLowerCase())) && (!fd || C.localDay(x.at) === fd)), flTotal = fl.reduce((t, x) => t + Number(x.amount), 0);
  const rday = fd || td, todays = led.filter((x) => C.localDay(x.at) === rday), total = todays.reduce((s, x) => s + Number(x.amount), 0);
  const matched = led.filter((x) => { const d = C.parse(x.hash); return d && reqs.some((q) => q.id === d.arr[8]); }).length;
  const rate = reqs.length ? Math.min(100, (matched / reqs.length) * 100) : 0;
  const activity = [...reqs.map((q) => ({ id: q.id, at: q.at, text: `طلب دفع ${q.id} بمبلغ ${C.fmt(q.amount)} د.ل`, k: "q" })), ...led.map((x) => ({ id: x.id, at: x.at, text: `إيصال ${x.id} بمبلغ ${C.fmt(x.amount)} د.ل`, k: "x" }))].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 6);
  const open = (t: string) => { const m = /#([qx]=.+)$/.exec(t.trim()), s = m ? m[1] : t.trim().replace(/^#/, ""); if (!C.parse(s)) { setErr("هذا ليس رابط طلب أو إيصال صالحاً."); return; } setErr(""); location.hash = s; };
  const stats: [string, string, string, LucideIcon][] = [["مستلم اليوم (د.ل)", C.fmt(total), "مجموع إيصالاتك اليوم", Coins], ["إيصالات اليوم", String(todays.length), "على هذا الجهاز", Receipt], ["طلبات أُنشئت", String(reqs.length), "على هذا الجهاز", QrCode], ["إجمالي الإيصالات", String(led.length), "في السجل المحلي", ClipboardList]];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{stats.map(([l, v, h, I]) => (
        <Card key={l}><CardHeader className="flex-row items-center justify-between gap-2 space-y-0 p-4 pb-2 sm:p-6 sm:pb-2"><h2 className="text-sm font-medium">{l}</h2><I aria-hidden className="size-5 text-muted-foreground" /></CardHeader><CardContent className="p-4 pt-0 sm:p-6 sm:pt-0"><p className="text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-muted-foreground">{h}</p></CardContent></Card>))}</div>
      {!reqs.length && !led.length ? <Card className="relative overflow-hidden"><CardContent className="grid gap-4 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8"><div><h2 className="fw text-2xl sm:text-3xl">أنشئ أول طلب دفع</h2><p className="mt-2 max-w-xl text-sm leading-[1.9] text-muted-foreground">اكتب المبلغ وبيانات حسابك، فيصدر رابط ورمز QR موقّعان. يمسحه الزبون ويدفع من تطبيقه المصرفي، ثم تُصدر له إيصالاً موقّعاً. كل شيء على جهازك.</p><a href="#new" className={btnP + " mt-4"}><SquarePlus className="size-4" />طلب دفع جديد</a></div><div aria-hidden="true" className="mx-auto grid size-28 place-items-center rounded-2xl border bg-muted/50 sm:size-36"><QrCode className="size-14 text-primary sm:size-20" /></div></CardContent></Card> : <Card><CardHeader><CardTitle>الطلبات والإيصالات</CardTitle><CardDesc>عدد الطلبات المنشأة والإيصالات الصادرة من هذا الجهاز خلال آخر 7 أيام</CardDesc></CardHeader><CardContent><Chart led={led} reqs={reqs} /></CardContent></Card>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>افتح طلباً أو إيصالاً</CardTitle><CardDesc>الصق الرابط أو اقرأ رمز QR من صورة</CardDesc></CardHeader><CardContent>
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); open(paste); }}>
            <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://…#q=…" className={inp} />
            <div className="flex flex-wrap gap-2"><button type="submit" className={btnP}>فتح والتحقق</button>
              <label className={btnO + " cursor-pointer"}><ImageUp className="size-4" />مسح QR من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await C.decodeImage(f); if (!t) setErr("لم يُعثر على رمز QR في الصورة."); else open(t); }} /></label><CamScan className={btnO + " cursor-pointer"} onText={open} /></div>
          </form>
          {err ? <p id="home-err" role="alert" className="mt-3 rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">{err}</p> : null}
        </CardContent></Card>
        <Card><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle>سجل الإيصالات</CardTitle>{led.length ? <><button id="eodbtn" type="button" disabled={!todays.length} title={todays.length ? "طباعة تقرير اليوم المحدد" : "لا إيصالات في هذا اليوم"} className={btnO + " h-9 disabled:cursor-not-allowed disabled:opacity-60"} onClick={() => { document.body.classList.add("print-eod"); const off = () => { document.body.classList.remove("print-eod"); window.removeEventListener("afterprint", off); }; window.addEventListener("afterprint", off); window.print(); }}><Printer className="size-4" />تقرير اليوم</button><a id="daysum" className={btnO + " h-9"} target="_blank" rel="noopener noreferrer" href={waUrl("ملخص اليوم " + td + "\nعدد الإيصالات: " + todays.length + "\nالمجموع: " + C.fmt(total) + " د.ل\n(من سجلي على هذا الجهاز)")}><Share2 className="size-4" />ملخص اليوم</a><button id="csv" type="button" className={btnO + " h-9"} onClick={() => dl("daf3a-ledger-" + td + ".csv", C.csv(fl))}><Download className="size-4" />CSV</button></> : <button id="eodbtn" type="button" disabled title="يتاح بعد إصدار أول إيصال" className={btnO + " h-9 cursor-not-allowed opacity-60"}><Printer className="size-4" />تقرير اليوم</button>}</div><CardDesc>الإيصالات التي أصدرتها من هذا الجهاز</CardDesc></CardHeader><CardContent>
          {led.length ? <div className="mb-3 grid gap-2 sm:grid-cols-2"><input id="lf-q" value={fq} onChange={(e) => setFq(e.target.value)} placeholder="ابحث برقم الإيصال أو اسم الدافع" aria-label="بحث في الإيصالات" className={inp} /><input id="lf-d" type="date" dir="ltr" value={fd} onChange={(e) => setFd(e.target.value)} aria-label="تصفية بالتاريخ" className={inp} /></div> : null}
          {led.length ? <p id="lf-sum" className="mb-2 text-sm text-muted-foreground">{fl.length} من {led.length} إيصال · المجموع {C.fmt(flTotal)} د.ل</p> : null}
          {led.length ? <ul className="grid max-h-[280px] gap-2 overflow-auto">{fl.slice(0, 60).map((x) => <li key={x.id}><a href={"#" + x.hash} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 hover:bg-accent"><span className="min-w-0"><b className="block text-sm">{x.id}</b><small className="block truncate text-muted-foreground">{x.payer || "بدون اسم"}</small></span><span className="flex-none text-sm font-semibold tabular-nums">{C.fmt(x.amount)} د.ل</span></a></li>)}</ul> : <p className="text-sm leading-[1.9] text-muted-foreground">لا توجد إيصالات بعد. تظهر هنا الإيصالات التي تصدرها. يُفعَّل زر «تقرير اليوم» بعد أول إيصال، ويطبع إيصالات اليوم أو اليوم المحدد في التصفية.</p>}
        </CardContent></Card>
        <section id="eod" className="eod" dir="rtl" aria-hidden="true"><h1>تقرير نهاية اليوم</h1><p>التاريخ: {rday}</p><table><thead><tr><th>#</th><th>رقم الإيصال</th><th>الدافع</th><th>الوقت</th><th>المبلغ (د.ل)</th></tr></thead><tbody>{todays.slice().reverse().map((x, i) => <tr key={x.id}><td>{i + 1}</td><td>{x.id}</td><td>{x.payer || "بدون اسم"}</td><td>{new Date(x.at).toLocaleTimeString("ar-LY-u-nu-latn", { hour: "2-digit", minute: "2-digit" })}</td><td>{C.fmt(x.amount)}</td></tr>)}</tbody><tfoot><tr><td colSpan={4}>عدد الإيصالات: {todays.length} · المجموع</td><td>{C.fmt(total)}</td></tr></tfoot></table><p>سجل شخصي مأخوذ من الإيصالات الصادرة من هذا الجهاز فقط. ليس تقريراً محاسبياً أو ضريبياً، ولا يتضمن مبيعات لم تُصدر لها إيصالات هنا، ولا يثبت وصول أي مال.</p></section>
        <Card><CardHeader><CardTitle>إيصالات مقابل الطلبات</CardTitle><CardDesc>نسبة الطلبات التي صدر لها إيصال</CardDesc></CardHeader><CardContent><div className="flex items-center gap-3"><Progress value={rate} label="نسبة الطلبات التي صدر لها إيصال" /><span className="shrink-0 text-xs text-muted-foreground tabular-nums">{reqs.length ? Math.round(rate) + "%" : "لا طلبات"}</span></div>
          <p className="mt-2 text-xs text-muted-foreground">محسوبة من طلباتك وإيصالاتك المحفوظة على هذا الجهاز فقط.</p></CardContent></Card>
        <Card><CardHeader><CardTitle>آخر النشاط</CardTitle><CardDesc>آخر الطلبات والإيصالات على هذا الجهاز</CardDesc></CardHeader><CardContent>
          {activity.length ? <ol className="grid gap-3">{activity.map((a) => <li key={a.k + a.id} className="flex items-start gap-3"><span className="grid size-8 flex-none place-items-center rounded-full bg-muted">{a.k === "q" ? <QrCode className="size-4" /> : <Receipt className="size-4" />}</span><div className="min-w-0"><p className="text-sm leading-snug">{a.text}</p><p dir="ltr" className="text-start text-xs text-muted-foreground">{new Date(a.at).toLocaleString("en-GB")}</p></div></li>)}</ol> : <p className="text-sm text-muted-foreground">لا يوجد نشاط بعد.</p>}
        </CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Lifecycle title="كيف تعمل؟" color="#181518" steps={[["أنشئ الطلب","تدخل المبلغ واسم المتجر وبيانات الحساب. يُنشأ رابط ورمز QR موقّعان بمفتاح متجرك."],["يدفع الزبون","الزبون يمسح الرمز، يتأكد أن المبلغ والبيانات لم تتغير، ثم يدفع بنفسه من تطبيقه المصرفي."],["أصدر الإيصال","عند وصول المبلغ تضغط «إصدار إيصال»، فيُوقَّع إيصال برقم فريد ويدخل سجلك."]]} />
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
        {(() => { const seen: string[] = []; for (const q of C.getReqs()) { const v = String(q.amount); if (!seen.includes(v)) seen.push(v); if (seen.length >= 4) break; } return seen.length ? <div id="d-chips" className="-mt-2 flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">مبالغ استخدمتها سابقاً:</span>{seen.map((v) => <button key={v} type="button" className="rounded-full border border-border px-3 py-1 text-sm tabular-nums hover:bg-accent" onClick={() => setF({ ...f, amt: v })}>{C.fmt(v)}</button>)}</div> : null; })()}
        <Field label="ملاحظة (اختياري)"><input id="d-note" className={inp} value={f.note} onChange={set("note")} maxLength={200} /></Field>
      </CardContent></Card>
      <div className="grid content-start gap-6">
        <section id="preview" aria-label="معاينة الطلب" className="pv">
          <style>{`.pv{border:1.5px solid #121013;border-radius:24px;padding:20px;background:#ffffff;position:relative}
.pv small{display:block;font-size:12px;opacity:.7;margin-bottom:12px}
.pv .nm{font-size:20px;font-weight:700;min-height:34px;overflow-wrap:anywhere}
.pv .am{font-size:44px;font-weight:800;line-height:1.2;margin:6px 0 2px;direction:ltr;text-align:right}
.pv .am i{font-style:normal;font-size:16px;font-weight:600;margin-inline-start:6px;opacity:.7}
.pv .gh{display:block;height:12px;border-radius:8px;background:#ffffff;margin:10px 0;width:60%}
.pv .py{border-top:1.5px dashed #ddcabd;margin-top:14px;padding-top:12px;font-size:15px;line-height:1.9;overflow-wrap:anywhere;white-space:pre-wrap}
.pv .py{position:relative}.pv .py::before,.pv .py::after{content:"";position:absolute;top:-9px;width:16px;height:16px;border-radius:50%;background:#ffffff;border:1.5px solid #121013}
.pv .py::before{inset-inline-start:-29px;clip-path:inset(0 0 0 50%)}.pv .py::after{inset-inline-end:-29px;clip-path:inset(0 50% 0 0)}
@media (prefers-reduced-motion:no-preference){.pv .am,.pv .nm{transition:opacity .3s}}`}</style>
          <small>معاينة الطلب كما سيراه الزبون. تتحدث أثناء الكتابة ولا تُحفظ.</small>
          {f.shop.trim() ? <div className="nm">{f.shop}</div> : <span className="gh" aria-hidden="true" />}
          {f.amt.trim() ? <div className="am">{f.amt}<i>د.ل</i></div> : <div className="am" aria-hidden="true" style={{ opacity: 0.25 }}>0.00<i>د.ل</i></div>}
          {f.pay.trim() ? <div className="py">{f.pay}</div> : <div className="py" style={{ opacity: 0.55 }}>بيانات الدفع تظهر هنا</div>}
        </section>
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
            <button id="card" type="button" className={btnO} onClick={async () => { if (!(await downloadCard(link, "daf3a-" + d.arr[2] + "-card.png", (q ? "طلب دفع " : "إيصال استلام ") + d.arr[2], C.fmt(d.arr[4]) + " د.ل", [d.arr[3], new Date(d.arr[7]).toLocaleString("en-GB"), ok ? (q ? "الطلب سليم" : "الإيصال سليم") : "تحذير: غير سليم"], q ? "لا ينقل مالاً ولا يثبت الدفع" : "لا يثبت هوية المتجر", "#181518"))) alert("الرابط أطول من أن يحمله رمز QR."); }}><Download className="size-4" />بطاقة للمشاركة (صورة)</button>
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
  if (landing) return <><Intro /><Land /></>;
  return (
    <div dir="rtl" lang="ar" className="flex min-h-screen text-foreground">
      {landing ? null : <Sidebar view={view} go={go} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/60 px-4 backdrop-blur-md sm:px-6">
          <a href={landing ? "#" : "#app"} className={landing ? "" : "lg:hidden"} aria-label="دفعة: الرئيسية"><Brand land={landing} /></a>
          {landing ? null : <h1 className="hidden truncate text-lg font-semibold lg:block">{title}</h1>}
          <div className="ms-auto flex items-center gap-1"><span className="me-2 hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><span className="size-2 rounded-full bg-[#C9A58F]" />يعمل بدون إنترنت بعد أول تحميل</span>
            <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="inline-flex size-10 items-center justify-center rounded-md hover:bg-accent">{dark ? <Sun className="size-5" /> : <Moon className="size-5" />}</button></div>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 pb-28 sm:p-6 lg:pb-6">
          {isDoc && !parsed ? <Card><CardContent className="pt-6"><p role="alert" className="text-destructive">الرابط غير صالح أو مقطوع.</p><a href="#app" className={btnP + " mt-3"}>الرئيسية</a></CardContent></Card> : null}
          {parsed ? <DocView key={C.toHash(parsed).slice(-20)} d={parsed} demo={C.isDemo(parsed)} /> : view === "new" ? <NewView key="n" /> : view === "settings" ? <SettingsView dark={dark} setDark={setDark} /> : <><FirstRun k="daf3a-fr" title="ثلاث خطوات للبدء" steps={["أنشئ طلب دفع: اسم المتجر والمبلغ وبيانات حسابك.", "أرِ الزبون رمز QR أو أرسل له الرابط، فيدفع من تطبيقه المصرفي.", "أنشئ له إيصالاً موقّعاً بعد وصول المبلغ إلى حسابك. الدفع نفسه لا يتم داخل هذا التطبيق."]} /><HomeView key="h" /></>}
          <footer className="mt-4 border-t pt-4 text-[13px] leading-[1.9] text-muted-foreground">
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
            <p>دفعة نموذج أولي مفتوح المصدر. لا ينقل أي مال ولا يحفظ بيانات خارج جهازك.</p>
            <p>التصميم مبني على نمط لوحة تحكم shadcn/ui. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
          </footer>
        </main>
      </div>
      {landing ? null : <BottomBar view={view} go={go} dark={dark} setDark={setDark} />}
    </div>
  );
}
