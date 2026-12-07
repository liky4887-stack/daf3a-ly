import { IntroShell, BASE } from "./introkit";
import { WM_PATH } from "./wm";
import qrcode from "qrcode-generator";
const CSS = BASE + `.Ix.D .skip{background:#1a171a;color:#fbfaf9;border:1px solid #2c2628}
.D .grid{position:relative;width:min(62vw,230px);aspect-ratio:1;border:1px solid #2c2628;border-radius:16px;background:#121013;padding:14px}
.D .grid svg{width:100%;height:100%;display:block;overflow:visible}
.D .grid rect{fill:#fbfaf9;opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.2);animation:dq .35s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes dq{to{opacity:1;transform:scale(1)}}
.D .beam{position:absolute;inset-inline:6px;height:2px;background:#d2b6a4;box-shadow:0 0 14px #d2b6a4;top:6px;opacity:0;animation:dbeam .8s 1.0s ease-in-out forwards}
@keyframes dbeam{0%{opacity:0;top:6px}15%{opacity:1}85%{opacity:1}100%{opacity:0;top:calc(100% - 8px)}}
.D .ok{position:absolute;inset-block-end:-16px;inset-inline-end:-16px;width:52px;height:52px;border-radius:50%;background:#d2b6a4;color:#110f12;display:grid;place-items:center;transform:scale(0);animation:dok .35s 1.65s cubic-bezier(.2,1.4,.4,1) forwards}
@keyframes dok{to{transform:scale(1)}}
.D .stack{display:grid;justify-items:center;gap:34px}
.D .wmk{width:min(32vw,120px);fill:#fbfaf9;opacity:0;transform:translateY(10px);animation:dwm .5s 1.2s cubic-bezier(.16,1,.3,1) forwards}
@keyframes dwm{to{opacity:1;transform:none}}`;
function cells() {
  const q = qrcode(0, "L"); q.addData("daf3a"); q.make(); const n = q.getModuleCount(), out: { x: number; y: number; d: number }[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) out.push({ x: c, y: r, d: Math.hypot(r - n / 2, c - n / 2) });
  return { n, out };
}
export default function Intro() {
  const { n, out } = cells();
  return <IntroShell cls="Ix D" css={CSS} bg="#0a090c">
    <div className="stack">
      <div className="grid"><svg viewBox={`0 0 ${n} ${n}`} aria-hidden="true" shapeRendering="crispEdges">{out.map((c, i) => <rect key={i} x={c.x} y={c.y} width="1" height="1" style={{ animationDelay: (0.1 + c.d * 0.035 + (i % 7) * 0.012).toFixed(3) + "s" }} />)}</svg><i className="beam" />
        <span className="ok" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span></div>
      <svg className="wmk" viewBox="14 -943 1881 963" role="img" aria-label="دفعة" dangerouslySetInnerHTML={{ __html: WM_PATH }} />
    </div>
  </IntroShell>;
}
