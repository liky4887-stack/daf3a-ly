import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { WM } from "./wm";
import * as C from "./core";
import { Pull, Rev, EASE } from "./landkit";
const STEPS = [["أنشئ طلب الدفع", "اكتب اسم المتجر والمبلغ بالدينار الليبي. يخرج لك رابط ورمز QR تعرضهما للزبون."], ["يوقّع المتجر الإيصال", "بعد أن يستلم التاجر المال بطريقته يصدر إيصالاً موقّعاً بمفتاح ينشئه المتصفح على جهازه."], ["سجّل في الدفتر", "تُحفظ الإيصالات في دفتر على جهازك، ويمكنك تصديره ملف CSV أو نسخة احتياطية."]];
const LIMITS = ["دفعة لا ينقل أي مال ولا يتصل بأي مصرف أو بوابة دفع. هو يوثّق ما حدث خارجه.", "الإيصال يثبت أن المتجر وقّعه ولم يتغير، ولا يثبت أن المال وصل فعلاً.", "البيانات على جهازك فقط، فاحفظ نسخة احتياطية.", "نموذج أولي يعمل فعلاً، وليس له مستخدمون ولا شركاء حتى الآن."];
const CSS = `
.D{--bg:#ffffff;--fg:#08070a;--mut:#594c45;--line:#ffffff;--card:#ffffff;--acc:#413836;background:var(--bg);color:var(--fg);font-family:"Plex","Segoe UI",Tahoma,sans-serif;min-height:100vh;overflow-x:hidden}
.D *{box-sizing:border-box}
.D .frame{position:relative;height:100svh;min-height:640px;margin:10px;border-radius:28px;overflow:hidden;background:#ffffff;isolation:isolate}
.D .aur{position:absolute;inset:-20%;z-index:-3;filter:blur(70px);opacity:.9}
.D .aur i{position:absolute;border-radius:50%;animation:dfl 18s ease-in-out infinite alternate}
.D .aur i:nth-child(1){width:46vmax;height:46vmax;background:#f4eee9;inset-block-start:0;inset-inline-start:5%}
.D .aur i:nth-child(2){width:38vmax;height:38vmax;background:#ffffff;inset-block-end:0;inset-inline-end:0;animation-delay:-6s}
.D .aur i:nth-child(3){width:26vmax;height:26vmax;background:#efe6df;inset-block-start:25%;inset-inline-end:25%;animation-delay:-11s;opacity:.7}
@keyframes dfl{from{transform:translate(0,0) scale(1)}to{transform:translate(6%,-8%) scale(1.15)}}
.D .noise{position:absolute;inset:0;z-index:-2;opacity:.08;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.D .shade{display:none;pointer-events:none}
.D .tab{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:20;background:#ffffff;border-radius:0 0 22px 22px;padding:10px 22px;display:flex;gap:clamp(14px,3vw,44px);align-items:center;white-space:nowrap}
.D .tab a{color:rgba(8,7,10,.72);font-size:14px;text-decoration:none;transition:color .2s}.D .tab a:hover{color:#08070a}
.D .pill{display:inline-flex;align-items:center;gap:10px;background:var(--fg);color:#ffffff;border-radius:99px;padding:4px 22px 4px 4px;font:600 16px "Plex",sans-serif;text-decoration:none;transition:gap .25s}
.D .pill i{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#ffffff;color:#08070a;font-style:normal;transition:transform .25s}
.D .pill:hover{gap:16px}.D .pill:hover i{transform:scale(1.1)}
.D .pill.pad{padding:4px 4px 4px 22px}
.D a:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
.D .card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:22px}
.D .sk{display:block;height:9px;border-radius:9px;background:#ffffff}
.D .chip{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:99px;padding:3px 10px;font-size:12px;color:var(--mut)}
@media(prefers-reduced-motion:reduce){.D .aur i{animation:none}}
@media(max-width:640px){.D .tab{gap:14px;padding:9px 16px}.D .tab a{font-size:12.5px}}
`;
function Receipt({ qr, tilt = 0 }: { qr: string; tilt?: number }) {
  return <div aria-hidden="true" style={{ width: 300, borderRadius: 22, background: "#ffffff", border: "1px solid #eee6e0", padding: 20, transform: `rotate(${tilt}deg)`, boxShadow: "0 40px 90px -20px rgba(0,0,0,.8)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b style={{ fontSize: 14 }}>إيصال استلام</b><span className="chip" style={{ color: "#413836", borderColor: "#e0cfc3" }}>✓ موقّع</span></div>
    <div style={{ display: "grid", gap: 11, margin: "18px 0" }}>{[["المبلغ", "38%"], ["المتجر", "52%"], ["الدافع", "30%"]].map((x) => <div key={x[0]} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}><span style={{ fontSize: 12, color: "#594c45" }}>{x[0]}</span><i className="sk" style={{ width: x[1] }} /></div>)}</div>
    <div style={{ display: "grid", placeItems: "center", border: "1px dashed #eee6e0", borderRadius: 14, padding: 14 }}><div style={{ background: "#08070a", padding: 8, borderRadius: 10 }}>{qr ? <img alt="" src={qr} width={128} height={128} style={{ imageRendering: "pixelated", display: "block" }} /> : null}</div></div>
  </div>;
}
export default function Land() {
  const rm = useReducedMotion();
  const [qr, setQr] = useState("");
  useEffect(() => { try { setQr(C.qrDataUrl(location.href.split("#")[0], 4)); } catch {} }, []);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 700], [0, rm ? 0 : -80]), y2 = useTransform(scrollY, [0, 700], [0, rm ? 0 : -150]);
  return (
    <div className="D" dir="rtl" lang="ar">
      <style>{CSS}</style>
      <section className="frame">
        <div className="aur" aria-hidden="true"><i /><i /><i /></div><div className="noise" aria-hidden="true" /><div className="shade" aria-hidden="true" />
        <nav className="tab" aria-label="أقسام الصفحة"><a href="#how">كيف يعمل</a><a href="#feat">ما فيه</a><a href="#limits">الحدود</a><a href="#app" style={{ color: "#08070a", fontWeight: 600 }}>افتح التطبيق</a></nav>
        <motion.div style={{ y: y1, position: "absolute", top: "17%", insetInlineStart: "50%", marginInlineStart: -150 }} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.4, ease: EASE }}><div className="d-vis"><Receipt qr={qr} tilt={-4} /></div></motion.div>
        <style>{".D .d-vis{transform:translateX(0)}@media(min-width:1024px){.D .d-vis{transform:translateX(34vw)}}@media(max-height:760px){.D .d-vis{scale:.8}}"}</style>
        <div style={{ position: "absolute", insetInline: 0, bottom: 0, padding: "0 clamp(16px,3vw,40px) 4px", display: "grid", gap: 16, gridTemplateColumns: "repeat(12,1fr)", alignItems: "end" }}>
          <h1 style={{ gridColumn: "1/-1", margin: 0, lineHeight: 0, color: "#08070a" }} className="d-h1">
            <motion.span initial={{ y: "70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: EASE }} style={{ display: "block", width: "min(100%, 50vh * 1.953)" }}><span style={{ display: "block", color: "#08070a" }} role="img" aria-label="دفعة"><svg viewBox="14 -943 1881 963" fill="currentColor" style={{ width: "100%", height: "auto", display: "block" }}><use href="#dwm" /></svg></span></motion.span>
          </h1>
          <div className="d-copy" style={{ gridColumn: "1/-1", display: "grid", gap: 16, paddingBottom: 26, maxWidth: 440 }}>
            <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.5, ease: EASE }} style={{ margin: 0, color: "rgba(8,7,10,.72)", fontSize: 16, lineHeight: 1.9 }}>اطلب الدفع برمز QR، وأصدر إيصالاً موقّعاً يثبت ما استلمه متجرك. بلا حساب ولا خادم ولا مصرف في الوسط.</motion.p>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.7, ease: EASE }}><a href="#new" className="pill pad"><i aria-hidden="true">←</i>طلب دفع جديد</a></motion.div>
          </div>
        </div>
        <style>{".D .d-copy{margin-inline-start:0}@media(min-width:1024px){.D .d-h1{grid-column:1/9!important}.D .d-copy{grid-column:9/-1!important;justify-self:end}}"}</style>
      </section>
      <WMDef />
      <section style={{ padding: "110px 20px 60px", maxWidth: 1120, margin: "0 auto" }}>
        <p style={{ color: "var(--acc)", margin: 0, fontWeight: 600 }}>الفكرة</p>
        <h2 style={{ fontSize: "clamp(30px,6vw,60px)", lineHeight: 1.45, margin: "10px 0 0", fontWeight: 700, maxWidth: "20ch" }}><Pull text="الدفع بالرمز بدأ، والتاجر ما زال يكتب الإيصال بيده." /></h2>
        <Rev delay={0.1}><p style={{ color: "var(--mut)", fontSize: 19, lineHeight: 2.1, maxWidth: "58ch", marginTop: 22 }}>بدأت المصارف تطرح رموز الدفع، لكن لا شيء يربط الطلب بإيصال يحمله الطرفان ويتحقق منه أي منهما. دفعة يكتب هذه الحلقة الناقصة فقط، ولا يلمس المال.</p></Rev>
      </section>
      <section id="how" style={{ padding: "50px 20px 90px", maxWidth: 1120, margin: "0 auto" }}>
        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
          {STEPS.map((s, i) => <Rev key={i} delay={i * 0.1}><div className="card" style={{ height: "100%", minHeight: 260, display: "flex", flexDirection: "column", justifyContent: "space-between" }}><span style={{ fontSize: 88, lineHeight: 1, fontWeight: 600, color: "#ffffff" }}>{["١", "٢", "٣"][i]}</span><div><h3 style={{ margin: "0 0 8px", fontSize: 22 }}>{s[0]}</h3><p style={{ margin: 0, color: "var(--mut)", lineHeight: 1.95 }}>{s[1]}</p></div></div></Rev>)}
        </div>
      </section>
      <section id="feat" style={{ padding: "30px 20px 90px", maxWidth: 1120, margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(28px,5vw,48px)", margin: "0 0 30px" }}><Pull text="ما فيه فعلاً اليوم" /></h2>
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,330px),1fr))" }}>
          <Rev><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 14px" }}>طلب دفع برمز QR</h3><div style={{ display: "flex", gap: 14, alignItems: "center" }}><div style={{ background: "#08070a", padding: 6, borderRadius: 10, flex: "none" }}>{qr ? <img alt="" src={qr} width={86} height={86} style={{ imageRendering: "pixelated", display: "block" }} /> : null}</div><div style={{ display: "grid", gap: 10, flex: 1 }}><i className="sk" style={{ width: "80%" }} /><i className="sk" style={{ width: "55%" }} /><span className="chip" style={{ width: "fit-content" }}>د.ل</span></div></div><p style={{ margin: "14px 0 0", color: "var(--mut)", lineHeight: 1.9, fontSize: 14 }}>المبلغ بالدينار الليبي ورابط يفتح على أي هاتف.</p></div></Rev>
          <Rev delay={0.08}><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 14px" }}>إيصال موقّع</h3><div style={{ display: "grid", gap: 10 }}><span className="chip" style={{ color: "#413836", borderColor: "#e0cfc3", width: "fit-content" }}>✓ التوقيع سليم</span><span className="chip" style={{ color: "#67574e", borderColor: "#ece3dc", width: "fit-content" }}>✕ عُدّل بعد التوقيع</span></div><p style={{ margin: "14px 0 0", color: "var(--mut)", lineHeight: 1.9, fontSize: 14 }}>أي تعديل على المبلغ أو الاسم يكسر التوقيع ويظهر فوراً.</p></div></Rev>
          <Rev delay={0.16}><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 14px" }}>دفتر الإيصالات</h3><div style={{ display: "grid", gap: 8 }}>{[0, 1, 2].map((k) => <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid var(--line)" }}><i className="sk" style={{ width: "40%" }} /><i className="sk" style={{ width: "18%" }} /></div>)}</div><p style={{ margin: "14px 0 0", color: "var(--mut)", lineHeight: 1.9, fontSize: 14 }}>سجل على جهازك، ويُصدَّر بصيغة CSV.</p></div></Rev>
          <Rev><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 10px" }}>واتساب وطباعة</h3><p style={{ margin: 0, color: "var(--mut)", lineHeight: 1.95 }}>أرسل الطلب أو الإيصال بواتساب، أو احفظ الرمز كصورة، أو اطبع نسخة PDF.</p></div></Rev>
          <Rev delay={0.08}><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 10px" }}>يعمل بلا إنترنت</h3><p style={{ margin: 0, color: "var(--mut)", lineHeight: 1.95 }}>بعد أول تحميل يعمل كله بلا اتصال. لا يتصل بأي خادم.</p></div></Rev>
          <Rev delay={0.16}><div className="card" style={{ height: "100%" }}><h3 style={{ margin: "0 0 10px" }}>نسخة احتياطية</h3><p style={{ margin: 0, color: "var(--mut)", lineHeight: 1.95 }}>احفظ ملف نسخة من الدفتر والمفتاح، واستعده على أي جهاز.</p></div></Rev>
        </div>
      </section>
      <motion.section id="limits" style={{ y: y2, margin: "0 10px", borderRadius: 28, background: "#08070a", color: "#ffffff", padding: "70px 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ fontSize: "clamp(28px,5vw,48px)", margin: "0 0 8px" }}><Pull text="حدود صريحة" /></h2>
          <p style={{ color: "#e0cfc4", margin: "0 0 28px" }}>نقولها قبل أن تسأل.</p>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>{LIMITS.map((x, i) => <li key={i} style={{ display: "flex", gap: 16, padding: "16px 0", borderTop: "1px solid #1c191c", lineHeight: 1.95, fontSize: 17 }}><b style={{ flex: "none", color: "#594c45", minWidth: 28 }}>0{i + 1}</b><span>{x}</span></li>)}</ul>
        </div>
      </motion.section>
      <section style={{ padding: "120px 20px 40px", textAlign: "center", maxWidth: 1120, margin: "0 auto" }}>
        <Rev><div style={{ width: "min(70vw,520px)", margin: "0 auto 26px", color: "#ffffff" }}><svg viewBox="14 -943 1881 963" fill="currentColor" style={{ width: "100%", height: "auto", display: "block" }}><use href="#dwm" /></svg></div><p style={{ color: "var(--mut)", margin: "0 auto 28px", maxWidth: "40ch", fontSize: 18, lineHeight: 1.9 }}>جرّب أول طلب دفع الآن. لا حساب ولا تثبيت.</p><a href="#new" className="pill pad"><i aria-hidden="true">←</i>طلب دفع جديد</a></Rev>
      </section>
      <footer style={{ borderTop: "1px solid var(--line)", margin: "60px 20px 0", padding: "24px 0 40px", fontSize: 13, lineHeight: 1.95, color: "var(--mut)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
            <p><a href="#about" style={{ color: "inherit" }}>عن المشروع</a> · <a href="#privacy" style={{ color: "inherit" }}>الخصوصية</a> · <a href="#terms" style={{ color: "inherit" }}>الشروط</a></p>
          <p style={{ margin: 0 }}>دفعة نموذج أولي مفتوح المصدر. لا ينقل أي مال ولا يحفظ بيانات خارج جهازك.</p>
          <p style={{ margin: "6px 0 0" }}>نمط الصفحة مستلهم من تصميم بطل بعلامة عملاقة وشريط علوي عائم، بكود أصلي. الخطوط: Readex Pro وعارف رقعة (OFL). المكتبات: qrcode-generator (MIT)، motion (MIT).</p>
        </div>
      </footer>
    </div>
  );
}
/* the wordmark path, defined once and reused with <use> */
import { WM_PATH } from "./wm";
function WMDef() { return <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true"><defs><g id="dwm" dangerouslySetInnerHTML={{ __html: WM_PATH }} /></defs></svg>; }
