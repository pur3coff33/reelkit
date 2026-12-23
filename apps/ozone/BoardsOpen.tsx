// Boards for the cold open (00-open v2), each a device used nowhere else in the film: 162 lights coming on in the dark,
// the papers slammed APPROVED one after another, a survivor's words typed large, and two doors, thirty years apart,
// swinging the same wrong way.
import { AbsoluteFill } from "remotion";
import { DOC_FONT } from "../../src/kit/doc/Text";
import { typedCount } from "../../src/kit/doc/typist";
import { RED, label } from "./Boards";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const hash = (n: number) => {
  const s = Math.sin(n * 91.345 + 3.1) * 43758.5453;
  return s - Math.floor(s);
};

/** 162 small lights, one for each of the dead, coming on one by one in the dark (all lit by `fill` seconds), flickering. */
export function Candles162({ t, fill = 1.8 }: { t: number; fill?: number }) {
  const cols = 18, rows = 9, gap = 66, x0 = 960 - ((cols - 1) * gap) / 2, y0 = 470 - ((rows - 1) * gap) / 2;
  return (
    <AbsoluteFill style={{ background: "#050506" }}>
      <svg width={1920} height={1080}>
        <defs>
          <radialGradient id="flame">
            <stop offset="0" stopColor="#fff3d6" />
            <stop offset="0.25" stopColor="#ffc46b" stopOpacity="0.9" />
            <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
          </radialGradient>
        </defs>
        {Array.from({ length: cols * rows }, (_, i) => {
          const on = clamp((t - hash(i) * fill) / 0.25), f = 0.82 + 0.18 * Math.sin(t * (7 + hash(i + 400) * 5) + i);
          return <circle key={i} cx={x0 + (i % cols) * gap} cy={y0 + Math.floor(i / cols) * gap} r={15} fill="url(#flame)" opacity={on * f} />;
        })}
      </svg>
    </AbsoluteFill>
  );
}

const PAPERS = ["Building permit · 1991", "Building permit · 1992", "Certificate of occupancy", "Certificate of annual inspection · 1995"];

/** The papers, one after another, each slammed APPROVED as it lands (`at`: seconds into the shot, one per paper). */
export function StampRush({ t, at }: { t: number; at: number[] }) {
  const i = Math.max(0, at.filter((a) => t >= a - 0.12).length - 1), dt = t - at[i];
  const s = clamp(dt / 0.09), land = 1 + 0.5 * (1 - s);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #efe9dc 0%, #d9d1c0 80%)" }}>
      <div style={{ ...label, position: "absolute", left: 56, top: 50, fontSize: 21, color: "rgba(40,36,30,0.7)", border: "1px solid rgba(40,36,30,0.4)", padding: "5px 12px 4px" }}>Illustration · not the actual documents</div>
      <div style={{ position: "absolute", left: 220, top: 230, fontFamily: DOC_FONT, fontWeight: 800, fontSize: 96, color: "#2a2620", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.05, maxWidth: 1480 }}>{PAPERS[i]}</div>
      {Array.from({ length: 6 }, (_, k) => <div key={k} style={{ position: "absolute", left: 220, top: 520 + k * 46, width: 1100 - ((k * 173) % 400), height: 14, background: "rgba(42,38,32,0.16)" }} />)}
      <div style={{ position: "absolute", right: 260, bottom: 170, transform: `rotate(-8deg) scale(${land})`, opacity: dt > -0.01 ? 0.9 * s : 0, border: `8px solid ${RED}`, color: RED, fontFamily: DOC_FONT, fontWeight: 800, fontSize: 110, letterSpacing: "0.1em", padding: "6px 34px 0" }}>APPROVED</div>
    </AbsoluteFill>
  );
}

/** A survivor's words, typed large in the middle of the dark (`typing` from typingAt), with who said them and where. */
export function Spoken({ typing, words, credit }: { typing: { times: number[]; at: number }; words: string; credit: string }) {
  const n = typedCount(typing.times, typing.at);
  return (
    <AbsoluteFill style={{ background: "#07080a", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic", fontSize: 120, color: "#f0ece4", whiteSpace: "pre" }}>
        {words.slice(0, n)}
        <span style={{ opacity: 0 }}>{words.slice(n)}</span>
      </div>
      <div style={{ ...label, fontSize: 24, letterSpacing: "0.24em", marginTop: 40, opacity: clamp((typing.at - typing.times[typing.times.length - 1]) / 0.6) }}>{credit}</div>
    </AbsoluteFill>
  );
}

/** Two doors on the plan, thirty years apart, swinging the same way, into the room (`k` 0 … 1). */
export function TwoDoors({ t }: { t: number }) {
  const r = 230, len = (Math.PI / 2) * r;
  const door = (cx: number, title: string, place: string, delay: number) => {
    const kk = clamp((t - 0.4 - delay) / 1.6), a = (kk * Math.PI) / 2, hx = cx - r / 2, hy = 560;
    return (
      <g key={title}>
        <line x1={cx - 330} y1={hy} x2={hx} y2={hy} stroke="#d8d4cc" strokeWidth={6} />
        <line x1={hx + r} y1={hy} x2={cx + 330} y2={hy} stroke="#d8d4cc" strokeWidth={6} />
        <path d={`M ${hx + r} ${hy} A ${r} ${r} 0 0 1 ${hx} ${hy + r}`} fill="none" stroke={RED} strokeWidth={2.5} strokeDasharray={len} strokeDashoffset={len * (1 - kk)} />
        <line x1={hx} y1={hy} x2={hx + r * Math.cos(a)} y2={hy + r * Math.sin(a)} stroke={RED} strokeWidth={6} />
        <text x={cx} y={hy - 70} textAnchor="middle" fontFamily={DOC_FONT} fontWeight={800} fontSize={54} letterSpacing="0.12em" fill="#f2efe8">{title}</text>
        <text x={cx} y={hy - 30} textAnchor="middle" fontFamily={DOC_FONT} fontWeight={600} fontSize={24} letterSpacing="0.2em" fill="rgba(230,234,236,0.7)">{place}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ background: "#08090b" }}>
      <div style={{ ...label, position: "absolute", left: 56, top: 50, fontSize: 21, border: "1px solid rgba(255,255,255,0.4)", padding: "5px 12px 4px" }}>Illustration · plan symbols, not to scale</div>
      <svg width={1920} height={1080}>
        {door(560, "OZONE", "QUEZON CITY · 1996", 0)}
        {door(1360, "LE CONSTELLATION", "CRANS-MONTANA · 2026", 0.25)}
        <text x={960} y={900} textAnchor="middle" fontFamily={DOC_FONT} fontWeight={600} fontSize={26} letterSpacing="0.3em" fill={RED} opacity={clamp((t - 1.8) / 0.6)}>BOTH OPENED INWARD</text>
      </svg>
    </AbsoluteFill>
  );
}
