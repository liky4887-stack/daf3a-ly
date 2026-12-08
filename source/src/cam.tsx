import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
/* مسح رمز QR بالكاميرا على الجهاز نفسه. لا يُرسَل أي إطار خارج المتصفح. jsQR (Apache-2.0) */
export default function CamScan({ onText, className }: { onText: (t: string) => void; className: string }) {
  const [on, setOn] = useState(false), [msg, setMsg] = useState("");
  const vid = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), run = useRef(false), last = useRef("");
  const stop = () => { run.current = false; stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); };
  useEffect(() => () => { run.current = false; stream.current?.getTracks().forEach((t) => t.stop()); }, []);
  const start = async () => {
    setMsg(""); last.current = "";
    if (!navigator.mediaDevices?.getUserMedia) { setMsg("الكاميرا غير متاحة في هذا المتصفح. استخدم «مسح QR من صورة» أو الصق الرابط."); return; }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }); stream.current = s; run.current = true; setOn(true);
      setTimeout(() => {
        const v = vid.current; if (!v) return; v.srcObject = s; v.play().catch(() => {});
        const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true })!;
        const tick = () => { if (!run.current) return; if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth) { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height), r = jsQR(d.data, d.width, d.height); if (r?.data && r.data !== last.current) { last.current = r.data; onText(r.data); } } requestAnimationFrame(tick); };
        tick();
      }, 50);
    } catch { setMsg("لم نتمكن من فتح الكاميرا. اسمح بالوصول إليها من إعدادات المتصفح أو استخدم «مسح QR من صورة»."); }
  };
  return <>
    <button id="scancam" type="button" className={className} onClick={on ? stop : start}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
      {on ? "إيقاف الكاميرا" : "مسح بالكاميرا"}
    </button>
    {on ? <div className="relative basis-full overflow-hidden rounded-[18px] bg-black" style={{ flexBasis: "100%" }}><video ref={vid} playsInline muted aria-label="معاينة الكاميرا" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" }} /><p style={{ position: "absolute", insetInline: 0, bottom: 0, margin: 0, padding: "8px 12px", background: "rgba(8,7,10,.6)", color: "#ffffff", fontSize: 13, textAlign: "center" }}>وجّه الكاميرا إلى رمز QR. المعالجة على جهازك ولا يُحفظ أي إطار.</p></div> : null}
    {msg ? <p role="alert" id="cam-msg" style={{ flexBasis: "100%", margin: 0, fontSize: 14, lineHeight: 1.8 }}>{msg}</p> : null}
  </>;
}
