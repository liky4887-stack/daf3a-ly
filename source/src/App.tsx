import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, FilePlus2, Moon, Settings, ShieldAlert, Sun, Lock, Copy, Printer, ImageUp, type LucideIcon } from "lucide-react";
import { STYLE, FONT_CSS, E_OUT, E_INOUT, viewV, cardV, Card, CardTitle, Chip, Seg, Magnetic, CountUp, ViewHead } from "./kit";
import * as C from "./core";
import { Wallet, Receipt, Download, QrCode, Coins } from "lucide-react";
type View = "home" | "new" | "settings";
const NAV: { id: View; label: string; icon: LucideIcon; hash: string }[] = [
  { id: "home", label: "الرئيسية", icon: Wallet, hash: "" },
  { id: "new", label: "طلب دفع", icon: FilePlus2, hash: "#new" },
  { id: "settings", label: "الإعدادات", icon: Settings, hash: "#settings" },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5.500" y="5.500" width="9" height="9" rx="2.500" /><rect x="17.500" y="5.500" width="9" height="9" rx="2.500" /><rect x="5.500" y="17.500" width="9" height="9" rx="2.500" /><circle cx="22" cy="22" r="5" /><path d="M19.700 22.100l1.600 1.600 2.800-3.200" strokeWidth={1.8} />
    </svg>
  );
}
const Wordmark = ({ size = 30 }: { size?: number }) => <span className="fy-wm" style={{ fontSize: size }}>دفعة</span>;
const scrollTop = () => window.scrollTo(0, 0);
const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});
/* ---------------- shell ---------------- */
function Sidebar({ view, go, stats }: { view: View; go: (v: View) => void; stats: any }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate<HTMLSpanElement>();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const last = useRef<number | null>(null);
  useEffect(() => {
    const el = refs.current[view], rail = scope.current; if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (last.current === null || reduce) run(rail, { y, opacity: 1 }, { duration: 0 }); else run(rail, { y }, { duration: 0.5, ease: E_INOUT });
    last.current = y;
  }, [view, reduce, run, scope]);
  return (
    <motion.aside aria-label="التنقل" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: E_OUT }} className="fy-scroll sticky top-5 hidden h-[calc(100vh-40px)] w-[236px] flex-none flex-col overflow-y-auto rounded-[26px] bg-muted pb-[18px] pt-[22px] lg:flex xl:w-[260px]">
      <div className="flex items-center gap-3 px-[26px]"><Logo className="h-11 w-11 text-[var(--fy-mark)]" /><Wordmark size={34} /></div>
      <div className="relative mt-8">
        <span ref={scope} aria-hidden="true" className="pointer-events-none absolute right-0 top-0 z-[1] h-10 w-[5px] rounded-l-md bg-[var(--fy-700)] opacity-0" />
        <p className="px-7 pb-3 text-xs font-medium text-[var(--fy-faint)]">القائمة</p>
        <ul>
          {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
            <li key={n.id}><button ref={(e) => { refs.current[n.id] = e; }} type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex w-full items-center gap-3.5 px-7 py-2.5 text-start text-base transition-colors duration-200 ${on ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className={`h-[22px] w-[22px] flex-none ${on ? "text-[var(--fy-mark)]" : ""}`} strokeWidth={1.7} />{n.label}
            </button></li>); })}
        </ul>
      </div>
      <div className="fy-swirl mx-[18px] mt-auto rounded-[20px] px-4 pb-4 pt-[18px]">
        <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-[#eef6f1] text-[#071a10]"><Lock className="h-[14px] w-[14px]" strokeWidth={2} /></span>
        <p className="mt-3 text-[19px] leading-[1.5]">الإيصال موقّع داخل الرابط</p>
        <p className="mt-1.5 text-xs leading-[1.8] text-[#b9d4c3]">بدون خادم. إيصالات هذا الجهاز: {stats.total || 0}</p>
      </div>
    </motion.aside>
  );
}
function TabBar({ view, go }: { view: View; go: (v: View) => void }) {
  return (
    <nav aria-label="التنقل" className="fixed inset-x-4 bottom-[calc(14px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[460px] rounded-full border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-[0_0_0_1px_var(--border),0_10px_30px_-4px_rgb(0_0_0/.45)] lg:hidden opacity-100">
      <ul className="grid grid-cols-3 gap-1">
        {NAV.map((n) => { const on = n.id === view, Icon = n.icon; return (
          <li key={n.id}><button type="button" aria-current={on ? "page" : undefined} onClick={() => go(n.id)} className={`fy-focus-in relative flex h-14 w-full flex-col items-center justify-center gap-1 rounded-full text-[12px] font-semibold leading-none transition-colors ${on ? "text-[#f2f8f4]" : "text-muted-foreground"}`}>
            {on ? <motion.span layoutId="tab-pill" className="fy-primary absolute inset-0 rounded-full" transition={{ type: "spring", bounce: 0, duration: 0.45 }} /> : null}
            <Icon className="relative h-[20px] w-[20px]" strokeWidth={1.8} /><span className="relative">{n.label}</span>
          </button></li>); })}
      </ul>
    </nav>
  );
}

function StatCard({ title, value, note, hero, icon: Icon }: { title: string; value: number; note: string; hero?: boolean; icon: LucideIcon }) {
  return (
    <motion.article variants={cardV} whileHover={{ y: -4, transition: { duration: 0.45, ease: E_OUT } }} className={`relative min-w-0 rounded-[20px] p-[18px] sm:p-5 ${hero ? "fy-hero" : "bg-card shadow-[var(--fy-shadow)]"}`}>
      <div className="flex items-start justify-between gap-2"><h2 className="text-[15px] font-medium leading-[1.6]">{title}</h2>
        <span className={`grid h-9 w-9 flex-none place-items-center rounded-full ${hero ? "bg-[#f1f8f3] text-[var(--fy-950)]" : "fy-ghost"}`}><Icon className="h-[17px] w-[17px]" strokeWidth={1.9} /></span></div>
      <p className="mt-3 text-[42px] font-bold leading-none tracking-[-0.03em]"><CountUp value={value} /></p>
      <p className={`mt-3 text-[13px] leading-[1.7] ${hero ? "text-[#c3dccb]" : "text-[var(--fy-text)]"}`}>{note}</p>
    </motion.article>
  );
}
const inp = "fy-focus h-12 w-full min-w-0 rounded-2xl bg-muted px-4 text-start";
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block text-sm font-medium text-muted-foreground">{label}<div className="mt-1.5 text-foreground">{children}</div></label>; }

/* ---- home ---- */
const dl = (name: string, text: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
function HomeView() {
  const [paste, setPaste] = useState(""), [err, setErr] = useState("");
  const led = C.getLedger(), reqs = C.getReqs(), td = C.today();
  const todays = led.filter((x) => C.localDay(x.at) === td), total = todays.reduce((s, x) => s + Number(x.amount), 0);
  const open = (t: string) => { const m = /#([qx]=.+)$/.exec(t.trim()), s = m ? m[1] : t.trim().replace(/^#/, ""); if (!C.parse(s)) { setErr("هذا ليس رابط طلب أو إيصال صالحاً."); return; } setErr(""); location.hash = s; };
  return (
    <motion.div key="home" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-home" title="اطلب الدفع برمز، واستلم بإيصال موقّع" sub="للمتجر الصغير والمستقل: أنشئ طلب دفع برمز QR يحمل المبلغ وبيانات حسابك، يدفع الزبون من تطبيقه المصرفي، ثم تصدر له إيصالاً موقّعاً يتحقق منه أي شخص. التطبيق لا يحرّك أي مال.">
        <Magnetic onClick={() => (location.hash = "#new")} className="fy-primary"><QrCode className="h-5 w-5" />طلب دفع جديد</Magnetic>
      </ViewHead>
      <div className="grid gap-3 sm:gap-4">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
          <StatCard hero title="مستلم اليوم (د.ل)" value={total} note="مجموع إيصالاتك اليوم" icon={Coins} />
          <StatCard title="إيصالات اليوم" value={todays.length} note="على هذا الجهاز" icon={Receipt} />
          <StatCard title="طلبات أُنشئت" value={reqs.length} note="على هذا الجهاز" icon={QrCode} />
        </div>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <Card><CardTitle>افتح طلباً أو إيصالاً</CardTitle>
            <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); open(paste); }}>
              <input id="paste" dir="ltr" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder="https://…#q=…" className="fy-focus h-12 rounded-full bg-muted px-5 text-start" />
              <div className="flex flex-wrap gap-3"><Magnetic onClick={() => open(paste)} className="fy-primary">فتح والتحقق</Magnetic>
                <label className="fy-chip fy-focus inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-full px-5 text-sm font-medium"><ImageUp className="h-4 w-4" />مسح QR من صورة<input id="scanfile" type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; const t = await C.decodeImage(f); if (!t) setErr("لم يُعثر على رمز QR في الصورة."); else open(t); }} /></label></div>
            </form>
            {err ? <p id="home-err" role="alert" className="mt-3 rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
            <div className="mt-5 border-t border-[var(--border)] pt-4"><p className="mb-2 text-sm text-muted-foreground">أو جرّب بدون إدخال بيانات <span className="ms-1 rounded-full bg-[var(--fy-amber-bg)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--fy-amber)]">بيانات تجريبية</span></p>
              <div className="grid gap-2 sm:grid-cols-2"><button id="demo-q" type="button" className="fy-ghost fy-focus h-12 rounded-full font-medium" onClick={async () => { location.hash = "#" + C.toHash(await C.demoDoc("q")); }}>طلب دفع (مثال)</button>
                <button id="demo-x" type="button" className="fy-ghost fy-focus h-12 rounded-full font-medium" onClick={async () => { location.hash = "#" + C.toHash(await C.demoDoc("x")); }}>إيصال (مثال)</button></div></div>
          </Card>
          <Card><div className="flex items-center justify-between gap-2"><CardTitle>سجل الإيصالات</CardTitle>{led.length ? <button id="csv" type="button" className="fy-chip fy-focus inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium" onClick={() => dl("daf3a-ledger-" + td + ".csv", C.csv(led))}><Download className="h-4 w-4" />CSV</button> : null}</div>
            {led.length ? <ul className="mt-3 grid max-h-[320px] gap-2 overflow-auto">{led.slice(0, 30).map((x) => <li key={x.id}><a href={"#" + x.hash} className="fy-focus flex items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-3 hover:bg-[var(--fy-soft)]"><span className="min-w-0"><b className="block">{x.id}</b><small className="block truncate text-[var(--fy-faint)]">{x.payer || "بدون اسم"}</small></span><span className="flex-none font-bold">{C.fmt(x.amount)} د.ل</span></a></li>)}</ul> : <p className="mt-3 leading-[1.9] text-muted-foreground">لا توجد إيصالات بعد. تظهر هنا الإيصالات التي تصدرها من هذا الجهاز.</p>}
          </Card>
        </div>
        <Card><CardTitle>كيف تعمل؟</CardTitle>
          <ol className="mt-4 grid gap-4 md:grid-cols-3">{["تدخل المبلغ واسم المتجر وبيانات الحساب أو المحفظة. يُنشأ رابط ورمز QR موقّعان بمفتاح متجرك.", "الزبون يمسح الرمز فيرى المبلغ وبيانات الدفع ويتأكد أنها لم تتغير، ثم يدفع بنفسه من تطبيقه المصرفي.", "عند وصول المبلغ إلى حسابك تضغط «إصدار إيصال»، فيُوقَّع إيصال برقم فريد ويدخل سجلك اليومي."].map((t, i) => <li key={i} className="flex gap-3 leading-[1.9]"><span className="fy-primary grid h-8 w-8 flex-none place-items-center rounded-full text-sm font-bold">{i + 1}</span><span className="text-muted-foreground">{t}</span></li>)}</ol>
        </Card>
        <Card><CardTitle>ما الذي لا يفعله؟</CardTitle>
          <ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا ينقل المال ولا يتصل بأي مصرف أو منصة دفع. الدفع يتم خارج التطبيق.</li><li>لا يتحقق من وصول المال. أنت من يؤكد الاستلام بإصدار الإيصال.</li><li>لا يتحقق من هوية المتجر. يظهر فقط أن الإيصال وُقّع بمفتاح محدد.</li><li>ليس نظام محاسبة معتمداً ولا فاتورة ضريبية. صلاحيته القانونية كإيصال لم نتحقق منها.</li><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li></ul>
        </Card>
      </div>
    </motion.div>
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
    <motion.div key="new" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-new" title="طلب دفع جديد" sub="المبلغ بالدينار الليبي. بيانات الدفع تكتبها كما تريد أن تظهر للزبون." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>التفاصيل</CardTitle><div className="mt-4 grid gap-4">
          <Field label="اسم المتجر"><input id="d-shop" className={inp} value={f.shop} onChange={set("shop")} maxLength={80} /></Field>
          <Field label="المبلغ (د.ل)"><input id="d-amt" dir="ltr" inputMode="decimal" className={inp} value={f.amt} onChange={set("amt")} maxLength={12} /></Field>
          <Field label="ملاحظة (اختياري)"><input id="d-note" className={inp} value={f.note} onChange={set("note")} maxLength={200} /></Field>
        </div></Card>
        <div className="grid content-start gap-3 sm:gap-4">
          <Card><CardTitle>بيانات الدفع</CardTitle><div className="mt-4"><Field label="رقم الحساب أو المحفظة، ومعه اسم المصرف أو الخدمة"><textarea id="d-pay" className="fy-focus min-h-24 w-full rounded-2xl bg-muted p-4 text-start" value={f.pay} onChange={set("pay")} maxLength={200} /></Field></div></Card>
          {err ? <p id="new-err" role="alert" className="rounded-2xl bg-[var(--fy-rose-bg)] px-4 py-2.5 text-sm text-[var(--fy-rose)]">{err}</p> : null}
          <Magnetic onClick={create} className="fy-primary"><span id="create">{busy ? "جارٍ الإنشاء…" : "إنشاء الطلب ورمز QR"}</span></Magnetic>
        </div>
      </div>
    </motion.div>
  );
}

/* ---- doc ---- */
function DocView({ d, demo }: { d: C.Doc; demo: boolean }) {
  const [ok, setOk] = useState<boolean | null>(null), [fpr, setFpr] = useState(""), [payer, setPayer] = useState(""), [copied, setCopied] = useState(false), [pc, setPc] = useState(false);
  useEffect(() => { let a = true; C.verify(d).then((v) => a && setOk(v)); C.fp(d.pub).then((v) => a && setFpr(v)); return () => { a = false; }; }, [d]);
  const link = location.href.split("#")[0] + "#" + C.toHash(d);
  let qr = ""; try { qr = C.qrDataUrl(link, 3); } catch {}
  const q = d.kind === "q", mine = C.b64uEnc(d.pub) === C.myPub();
  const issue = async () => {
    const x = await C.makeDoc("x", ["1", "X", C.rid("X"), d.arr[3], d.arr[4], payer.trim().slice(0, 80), d.arr[6], C.nowIso(), d.arr[2]]);
    C.pushLedger(x); location.hash = "#" + C.toHash(x);
  };
  const msg = ok === null ? "جارٍ التحقق…" : ok ? (q ? "الطلب سليم: المبلغ وبيانات الدفع لم تتغير منذ إنشائه." : "الإيصال سليم: لم يتغير شيء منذ توقيعه.") : "تحذير: الوثيقة معدَّلة أو توقيعها غير صالح. لا تدفع ولا تعتمد عليها.";
  return (
    <motion.div key="doc" variants={viewV} initial="hidden" animate="show" exit="exit">
      <div id="status" role="status" className={`mb-3 rounded-2xl px-4 py-3 leading-[1.8] ${ok === false ? "bg-[var(--fy-rose-bg)] text-[var(--fy-rose)]" : "bg-[var(--fy-amber-bg)] text-[var(--fy-amber)]"}`}>{ok === false ? <ShieldAlert className="me-2 inline h-5 w-5" /> : <Check className="me-2 inline h-5 w-5" />}{msg}{demo ? " (بيانات تجريبية: مثال)" : ""}</div>
      <div className="grid gap-3 sm:gap-4 md:grid-cols-[1fr_300px]">
        <Card><div id="paper">
          <p className="text-sm text-muted-foreground">{q ? "طلب دفع" : "إيصال استلام"} <span dir="ltr" className="ms-2">{d.arr[2]}</span></p>
          <h1 id="d-title" className="mt-1 break-words text-[26px] font-bold leading-[1.4]">{d.arr[3]}</h1>
          <p className="mt-3 text-[44px] font-bold leading-none tracking-[-0.03em] text-[var(--fy-mark)]"><span id="d-amount">{C.fmt(d.arr[4])}</span> <small className="text-xl font-medium text-muted-foreground">د.ل</small></p>
          <dl className="mt-5 grid gap-3">
            {q ? <div className="rounded-2xl bg-muted px-4 py-3"><dt className="flex items-center justify-between text-sm text-muted-foreground">بيانات الدفع<button type="button" id="copy-pay" className="fy-focus rounded-full px-3 py-1 text-[var(--fy-text)]" onClick={() => { navigator.clipboard?.writeText(d.arr[5]).catch(() => {}); setPc(true); setTimeout(() => setPc(false), 1500); }}>{pc ? "نُسخ" : "نسخ"}</button></dt><dd className="mt-0.5 whitespace-pre-wrap break-words font-medium">{d.arr[5]}</dd></div>
              : <div className="rounded-2xl bg-muted px-4 py-3"><dt className="text-sm text-muted-foreground">الدافع</dt><dd className="mt-0.5 break-words font-medium">{d.arr[5] || "بدون اسم"}</dd></div>}
            {d.arr[6] ? <div className="rounded-2xl bg-muted px-4 py-3"><dt className="text-sm text-muted-foreground">ملاحظة</dt><dd className="mt-0.5 break-words font-medium">{d.arr[6]}</dd></div> : null}
            <div className="rounded-2xl bg-muted px-4 py-3"><dt className="text-sm text-muted-foreground">{q ? "وقت الإنشاء" : "وقت الاستلام"}</dt><dd dir="ltr" className="mt-0.5 text-start font-medium">{new Date(d.arr[7]).toLocaleString("en-GB")}</dd></div>
            {!q ? <div className="rounded-2xl bg-muted px-4 py-3"><dt className="text-sm text-muted-foreground">رقم الطلب</dt><dd dir="ltr" className="mt-0.5 text-start font-medium">{d.arr[8]}</dd></div> : null}
            <div className="rounded-2xl bg-muted px-4 py-3"><dt className="text-sm text-muted-foreground">بصمة مفتاح المتجر (لا تثبت هوية المتجر)</dt><dd dir="ltr" id="fpr" className="mt-0.5 text-start font-mono text-sm">{fpr}</dd></div>
          </dl>
          {q ? <p className="mt-4 rounded-2xl border border-dashed border-[var(--border)] p-4 text-sm leading-[1.9] text-muted-foreground">ادفع من تطبيقك المصرفي بالبيانات أعلاه. هذه الصفحة لا تنقل أي مال، ولا تعرف إن تم الدفع.</p> : null}
        </div>
          {q && mine && ok ? <div className="mt-3 rounded-2xl bg-muted p-4"><p className="font-medium">وصل المبلغ إلى حسابك؟</p><input id="payer" className="fy-focus mt-3 h-12 w-full rounded-full bg-[var(--card)] px-5 text-start" placeholder="اسم الدافع (اختياري)" value={payer} onChange={(e) => setPayer(e.target.value)} maxLength={80} /><button id="issue" type="button" onClick={issue} className="fy-primary mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full font-medium"><Receipt className="h-5 w-5" />إصدار إيصال موقّع</button></div> : null}
        </Card>
        <Card><CardTitle>رمز QR</CardTitle>
          <div id="qr" className="mx-auto mt-4 grid place-items-center rounded-2xl bg-white p-3">{qr ? <img alt="رمز QR" src={qr} width={236} height={236} style={{ width: 236, height: 236 }} /> : <p className="p-6 text-sm text-black">الرابط أطول من أن يحمله رمز QR.</p>}</div>
          <div className="mt-4 grid gap-2"><button id="copy" type="button" className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium" onClick={() => { copy(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}{copied ? "نُسخ" : "نسخ الرابط"}</button>
            <button type="button" className="fy-ghost fy-focus flex h-12 items-center justify-center gap-2 rounded-full font-medium" onClick={() => window.print()}><Printer className="h-5 w-5" />طباعة</button></div>
        </Card>
      </div>
    </motion.div>
  );
}

function SettingsView({ dark, setDark, accent, setAccent }: { dark: boolean; setDark: (b: boolean) => void; accent: string; setAccent: (a: string) => void }) {
  return (
    <motion.div key="settings" variants={viewV} initial="hidden" animate="show" exit="exit">
      <ViewHead id="h-set" title="الإعدادات" sub="المظهر وحدود المشروع." />
      <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
        <Card><CardTitle>المظهر</CardTitle><div className="mt-4"><Seg id="theme" label="السمة" value={dark ? "dark" : "light"} onChange={(v) => setDark(v === "dark")} options={[{ id: "light", label: "فاتح" }, { id: "dark", label: "داكن" }]} /></div>
          <p className="mb-2 mt-5 text-sm font-medium text-muted-foreground">اللون</p>
          <div className="flex gap-3">{ACCENTS.map((a) => <button key={a[0]} type="button" aria-label={a[1]} aria-pressed={accent === a[0]} onClick={() => setAccent(a[0])} className="fy-focus grid h-11 w-11 place-items-center rounded-full" style={{ background: a[0], boxShadow: accent === a[0] ? "0 0 0 3px var(--card),0 0 0 5px " + a[0] : "none" }}>{accent === a[0] ? <Check className="h-5 w-5 text-white" /> : null}</button>)}</div></Card>
        <Card><CardTitle>حدود صريحة</CardTitle><ul className="mt-3 list-disc space-y-2 ps-5 leading-[1.9] text-muted-foreground"><li>لا يوجد مستخدمون حتى الآن، وهو نموذج أولي يعمل فعلاً.</li><li>لا ينقل أي مال ولا يتصل بأي مصرف.</li><li>مفتاح التوقيع محفوظ في متصفح الجهاز. فقدان بيانات المتصفح يعني فقدان سجل الإيصالات ومفتاح المتجر، لذا صدّر CSV دورياً.</li><li>الإيصالات الصادرة تبقى سليمة التحقق بعد ذلك.</li></ul></Card>
      </div>
    </motion.div>
  );
}
const ACCENTS = [["#8a5a0b", "ذهبي"], ["#1d7347", "أخضر"], ["#1f4e8c", "أزرق"], ["#6d3f9e", "بنفسجي"]];

export default function App() {
  const [hash, setHash] = useState(location.hash.slice(1)), [dark, setDark] = useState(() => localStorage.getItem("daf3a-dark") === "1"), [accent, setAccent] = useState(() => localStorage.getItem("daf3a-accent") || "#8a5a0b");
  const [, tick] = useState(0);
  useEffect(() => { const h = () => { setHash(location.hash.slice(1)); scrollTop(); tick((x) => x + 1); }; addEventListener("hashchange", h); return () => removeEventListener("hashchange", h); }, []);
  useEffect(() => { localStorage.setItem("daf3a-dark", dark ? "1" : "0"); localStorage.setItem("daf3a-accent", accent); document.documentElement.style.background = dark ? "#0a0e0b" : "#e9ebe9"; }, [dark, accent]);
  const isDoc = /^[qx]=/.test(hash), parsed = useMemo(() => (isDoc ? C.parse(hash) : null), [hash, isDoc]);
  const view: View = hash === "new" ? "new" : hash === "settings" ? "settings" : "home";
  const go = (v: View) => { location.hash = NAV.find((n) => n.id === v)!.hash || "#"; };
  const stats = { total: C.getLedger().length };
  return (
    <MotionConfig reducedMotion="user">
      <style>{STYLE}{FONT_CSS}{"@media print{.fy-root>div>aside,.fy-root nav,.fy-root header,.fy-root footer{display:none!important}.fy-root{background:#fff!important}}"}</style>
      <div dir="rtl" lang="ar" className={`fy-root min-h-screen ${dark ? "fy-dark" : ""}`} style={{ ["--fy-a" as any]: accent }}>
        <div className="mx-auto flex max-w-[1500px] gap-5 p-3 pb-[120px] lg:p-5 lg:pb-5">
          <Sidebar view={view} go={go} stats={stats} />
          <div className="min-w-0 flex-1">
            <header className="mb-5 flex items-center gap-3 px-1 pt-1">
              <a href="#" className="flex items-center gap-2.5 lg:hidden"><Logo className="h-10 w-10 text-[var(--fy-mark)]" /><Wordmark size={32} /></a>
              <span className="ms-auto hidden items-center gap-2 rounded-full bg-card px-4 py-2 text-sm text-muted-foreground shadow-[var(--fy-shadow)] sm:flex"><span className="h-2 w-2 rounded-full bg-[var(--fy-700)]" />يعمل بدون إنترنت بعد أول تحميل</span>
              <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"} className="fy-focus ms-auto grid h-11 w-11 place-items-center rounded-full bg-card shadow-[var(--fy-shadow)] sm:ms-0">{dark ? <Sun className="h-5 w-5" strokeWidth={1.7} /> : <Moon className="h-5 w-5" strokeWidth={1.7} />}</button>
            </header>
            <main>
              {isDoc && !parsed ? <Card><p role="alert" className="text-[var(--fy-rose)]">الرابط غير صالح أو مقطوع.</p><a href="#" className="fy-primary mt-3 flex h-12 items-center justify-center rounded-full font-medium">الرئيسية</a></Card> : null}
              <AnimatePresence mode="wait">
                {parsed ? <DocView key={C.toHash(parsed).slice(-20)} d={parsed} demo={C.isDemo(parsed)} /> : view === "new" ? <NewView key="n" /> : view === "settings" ? <SettingsView key="s" dark={dark} setDark={setDark} accent={accent} setAccent={setAccent} /> : <HomeView key="h" />}
              </AnimatePresence>
            </main>
            <footer className="mt-8 border-t border-[var(--border)] px-1 pt-4 text-[13px] leading-[1.9] text-[var(--fy-faint)]">
              <p>دفعة نموذج تجريبي مفتوح المصدر. لا ينقل أي مال ولا يحفظ بيانات خارج جهازك.</p>
              <p>التصميم مبني على قطعة مجانية «Project Management Dashboard» من Code and Chill (21st.dev)، بإعادة تخصيص كاملة. الخطوط: IBM Plex Sans Arabic وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، jsQR (Apache-2.0).</p>
            </footer>
          </div>
        </div>
        <TabBar view={view} go={go} />
      </div>
    </MotionConfig>
  );
}
