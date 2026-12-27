// What lies over the 3D: the real footage and photos, their credits, the year plates, the labels on the 3D shots, the captions.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT } from "../../../../src/kit/remotion/base";
import { clamp, mix, ramp } from "../../../moto-gas/util";
import { shotAt } from "../../../moto-tips/lib/Film";
import { LEN } from "./clips.gen";
import { AT, CUTS } from "./cues";
import { film } from "./scene";
import { CAPTIONS, W } from "./timing.gen";

const Y = "#ffd21f", RED = "#ff4a3a", pic = (n: string) => staticFile(`assets/broll/aerox/${n}`), out3 = (k: number) => 1 - (1 - clamp(k)) ** 3;
const by = (year: number) => `Video: Yamaha Motor Philippines (YouTube, ${year}) · CC BY`;
/** The photos: file, width over height, credit. */
const PH = {
  a: { f: "old50a.jpg", r: 1500 / 1125, c: "Photo: Lennard22100, 2007 (Wikimedia Commons) · Public domain" }, b: { f: "old50b.jpg", r: 1400 / 925, c: "Photo: Ion, 2005 (Wikimedia Commons) · CC BY-SA 3.0" },
  c: { f: "old50c.jpg", r: 2 / 3, c: "Photo: Mmoru, 2011 (Wikimedia Commons) · CC BY-SA 3.0" }, d: { f: "old50d.jpg", r: 4 / 3, c: "Photo: Mmoru, 2010 (Wikimedia Commons) · CC BY-SA 3.0" },
};
type P = keyof typeof PH; type Spot = [fx: number, fy: number, w: number, cx: number, cy: number];
const cover: CSSProperties = { position: "absolute", width: "100%", height: "100%", objectFit: "cover" };
/** Picture `i` (from 0) of a clip cut by broll.sh, held inside the clip. */
const Pic = ({ n, i, style }: { n: string; i: number; style?: CSSProperties }) => <Img src={pic(`${n}/${String(1 + Math.max(0, Math.min(LEN[n] - 1, Math.floor(i + 1e-4)))).padStart(3, "0")}.jpg`)} style={{ ...cover, ...style }} />;
/** A clip in a shot `d` seconds long: real speed (24 pictures a second drawn one a frame, 0.8 of true), slower when the clip would run out; in a calm clip each picture then melts into the next. `skip` starts it later. */
const CALM = new Set(["name", "std", "show", "hand", "cover", "badge", "likod", "cc155", "liq", "mio", "h21", "h21b", "tank", "m17", "m17b"]);
const Clip = ({ n, s, d, max = 0.8, skip = 0 }: { n: string; s: number; d: number; max?: number; skip?: number }) => { const v = Math.min(max, (LEN[n] - skip - 1.05) / (d * 30)), i = skip + s * 30 * v, m = v < 0.7 && CALM.has(n) ? i % 1 : 0; return <><Pic n={n} i={i} />{m > 0.03 ? <Pic n={n} i={i + 1} style={{ opacity: m }} /> : null}</>; };
/** A photo `w` px wide with its point (fx, fy) lying at (cx, cy); `b` is where it ends up at k = 1. */
const Photo = ({ p, a, b, k = 0, H = 0 }: { p: P; a: Spot; b?: Spot; k?: number; H?: number }) => { const [fx, fy, w, cx, cy] = a.map((v, i) => mix(v, (b ?? a)[i], k)), h = w / PH[p].r, y = cy - fy * h; return <Img src={pic(PH[p].f)} style={{ position: "absolute", width: w, height: h, left: cx - fx * w, top: H ? Math.min(0, Math.max(H - h, y)) : y, maxWidth: "none" }} />; }; // H: the height it must cover
const ink: CSSProperties = { fontFamily: FONT, fontWeight: 900, color: "#fff", letterSpacing: "-0.02em", lineHeight: 0.95 }, shade = "0 4px 26px rgba(0,0,0,.6), 0 1px 3px rgba(0,0,0,.7)";
const small: CSSProperties = { fontFamily: FONT, fontWeight: 700, fontSize: 25, color: "rgba(255,255,255,.92)", background: "rgba(6,9,15,.5)", padding: "5px 14px", borderRadius: 7 };
const Credit = ({ children, top = 262, left = 64 }: { children: ReactNode; top?: number; left?: number }) => <div style={{ position: "absolute", left, top, ...small }}>{children}</div>;
/** What the picture really shows, when it is not quite what is being said. */
const Note = ({ children, top = 1362 }: { children: ReactNode; top?: number }) => <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}><div style={{ ...small, fontSize: 27 }}>{children}</div></div>;
/** The year, big, with the model under it; slides in from the left. */
function Plate({ year, name, s, top = 312 }: { year: string; name: string; s: number; top?: number }) {
  const k = out3(s / 0.28); return <div style={{ position: "absolute", left: 60, top, opacity: k, transform: `translateX(${(1 - k) * -90}px)`, textShadow: shade }}><div style={{ ...ink, fontSize: 190 }}>{year}</div><div style={{ ...ink, fontSize: 68, color: Y, marginTop: 6 }}>{name}</div></div>;
}
const Tag = ({ x, y, k, big, small, size = 92, color = "#fff", w = 960 }: { x: number; y: number; k: number; big: string; small?: string; size?: number; color?: string; w?: number }) => <div style={{ position: "absolute", left: x - w / 2, width: w, top: y, textAlign: "center", opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 24}px)`, textShadow: color === DARKINK ? "none" : shade }}><div style={{ ...ink, fontSize: size, color }}>{big}</div>{small ? <div style={{ ...ink, fontSize: Math.max(38, size * 0.42), fontWeight: 800, letterSpacing: 0, lineHeight: 1.08, color: color === DARKINK ? DARKINK : "rgba(255,255,255,.88)", marginTop: 10 }}>{small}</div> : null}</div>;
const veil = <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,14,.66) 0%, rgba(4,7,14,.3) 26%, rgba(4,7,14,0) 44%, rgba(4,7,14,0) 62%, rgba(4,7,14,.6) 100%)" }} />;
const Full = ({ children, zoom = 1 }: { children: ReactNode; zoom?: number }) => <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><AbsoluteFill style={{ transform: `scale(${zoom})` }}>{children}</AbsoluteFill>{veil}</AbsoluteFill>;
/** A wide picture whole, over a blurred copy of itself. */
const Wide = ({ back, children, h, top }: { back: ReactNode; children: ReactNode; h: number; top: number }) => <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}><AbsoluteFill style={{ filter: "blur(46px) brightness(.5) saturate(1.2)", transform: "scale(1.25)" }}>{back}</AbsoluteFill><div style={{ position: "absolute", left: 0, right: 0, top, height: h, overflow: "hidden", boxShadow: "0 0 90px rgba(0,0,0,.65)" }}>{children}</div></AbsoluteFill>;
/** A red cross struck over something at `k`. */
const Cross = ({ x, y, r, k }: { x: number; y: number; r: number; k: number }) => <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>{[-1, 1].map((q, i) => { const u = out3(k * 2 - i); return u > 0 ? <path key={q} d={`M ${x - r * q} ${y - r} l ${2 * r * q * u} ${2 * r * u}`} stroke={RED} strokeWidth={34} strokeLinecap="round" /> : null; })}</svg>;
/** A rev counter's arc, 0 to 1. */
const Tacho = ({ v }: { v: number }) => { const a = (q: number, r: number) => { const g = Math.PI * (1 - q); return `${540 + r * Math.cos(g)} ${250 - r * Math.sin(g)}`; }; return <svg width={1080} height={300} style={{ position: "absolute", left: 0, top: 1130 }}>{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${a(i / 12, 190)} L ${a(i / 12, 216)}`} stroke={i > 9 ? RED : "#fff"} strokeWidth={8} strokeLinecap="round" />)}<path d={`M 540 250 L ${a(v, 172)}`} stroke={Y} strokeWidth={12} strokeLinecap="round" /><circle cx={540} cy={250} r={20} fill="#fff" /><text x={540} y={150} fill="#fff" fontFamily={FONT} fontWeight={900} fontSize={34} textAnchor="middle">RPM</text></svg>; };
/** Three downshifts, the first `n` of them lit. */
const Pips = ({ n, t, at, y = 300 }: { n: number; t: number; at: readonly number[]; y?: number }) => <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 34 }}>{[0, 1, 2].map((i) => { const on = i < n, u = on ? Math.exp(-Math.max(0, t - at[i]) * 8) : 0; return <div key={i} style={{ width: 200, height: 176, borderRadius: 26, background: on ? Y : "rgba(8,12,18,.55)", border: `7px solid ${on ? Y : "rgba(255,255,255,.4)"}`, transform: `scale(${1 + 0.16 * u})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}><svg width={62} height={50}><path d="M 4 5 L 58 5 L 31 46 Z" fill={on ? "#11141a" : "rgba(255,255,255,.55)"} /></svg><span style={{ ...ink, fontSize: 104, color: on ? "#11141a" : "rgba(255,255,255,.55)" }}>{i + 1}</span></div>; })}</div>;
/** A speedometer to 120 km/h, its needle and its number the same value. */
function Speedo({ v }: { v: number }) {
  const at = (q: number, r: number) => { const g = ((210 - (q / 120) * 240) * Math.PI) / 180; return [540 + r * Math.cos(g), 1080 - r * Math.sin(g)] as const; };
  return <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}><circle cx={540} cy={1080} r={272} fill="rgba(7,10,18,.84)" stroke="rgba(255,255,255,.9)" strokeWidth={9} />{Array.from({ length: 13 }, (_, i) => { const q = i * 10, [x1, y1] = at(q, 246), [x2, y2] = at(q, i % 2 ? 228 : 212), [x3, y3] = at(q, 178); return <g key={i}><path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={q > 45 ? "rgba(255,255,255,.35)" : "#fff"} strokeWidth={i % 2 ? 6 : 10} />{i % 2 ? null : <text x={x3} y={y3 + 12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={q > 45 ? "rgba(255,255,255,.4)" : "#fff"}>{q}</text>}</g>; })}
    <path d={`M ${at(45, 252).join(" ")} L ${at(45, 202).join(" ")}`} stroke={RED} strokeWidth={14} /><path d={`M 540 1080 L ${at(v, 205).join(" ")}`} stroke={Y} strokeWidth={13} strokeLinecap="round" /><circle cx={540} cy={1080} r={24} fill="#fff" /><text x={540} y={1236} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill="#fff">{Math.round(v)}</text><text x={540} y={1280} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="rgba(255,255,255,.8)">km/h</text></svg>;
}
/** How much power reaches the wheel, falling when the computer steps in. */
const Power = ({ v }: { v: number }) => <div style={{ position: "absolute", left: 190, right: 190, top: 1290, height: 54, borderRadius: 27, background: "rgba(5,8,14,.72)", padding: 8, boxShadow: "0 -18px 0 34px rgba(5,8,14,.6)" }}><div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 20, background: v > 0.7 ? RED : "#45d07a" }} /><div style={{ position: "absolute", left: 0, right: 0, top: -48, textAlign: "center", ...ink, fontSize: 36, textShadow: shade }}>Power</div></div>;
/** Back through the years, to the grandfather. */
const YEARS: [string, ReactNode, string][] = [["2026", <Pic key="1" n="p26" i={10} />, by(2026)], ["2025", <Pic key="2" n="stdv" i={3} />, by(2025)], ["2021", <Pic key="3" n="pista" i={14} />, by(2021)], ["2018", <Pic key="4" n="s2" i={5} />, by(2018)], ["2017", <Pic key="5" n="m17b" i={8} />, by(2019)], ["1997", <Photo key="6" p="a" a={[0.5, 0.54, 2560, 540, 960]} />, PH.a.c]];
/** Shots on the bright studio: dark letters. */
const BRIGHT = new Set(["hagdan", "rampa", "wgear", "baitang", "tayo", "tapon", "dagdag", "ulit"]), DARKINK = "#1c1206";
/** Shots of footage: a flash on the cut. */
const FOOT = new Set(["teka", "kambyo", "y97", "una", "dos", "gp", "limit", "d97", "d97b", "later", "m17", "m17b", "cc155", "liq", "gulong", "mio", "piga", "takbo", "s18", "s18b", "s18c", "abs", "key", "stop", "hilera", "sold", "y21", "mukha", "tank", "fon", "fon2", "likod", "lolod", "aerial", "pista", "pistc", "bago", "bago2", "pindot0", "pindutan", "pindutan1", "motor2", "pindot1", "wala", "gaya", "sp", "tcs", "y26", "purple", "ysp", "hatak", "ikaw"]);
const ADS = "Nasa video: ad ng Yamaha, 2025. Hindi ito ang Clark event.", DAY = "Nasa video: track day ng Yamaha, 2026. Hindi ito ang Clark event.";
/** The thumb on the real button: the picture where it lights (`p`) falls on the nearest press. */
const Shift = ({ n, p, t, at }: { n: string; p: number; t: number; at: readonly number[] }) => { const a = at.reduce((b, x) => (Math.abs(t - x) < Math.abs(t - b) ? x : b)); return <Pic n={n} i={p + Math.max(-p, Math.min(LEN[n] - 1 - p, (t - a) * 24))} />; };

export function Overlay({ t }: { t: number }) {
  const { id, from, to, k } = shotAt(film, t), s = t - from, d = to - from, flash = FOOT.has(id) ? Math.max(0, 1 - s / 0.1) : 0, pop = (a: number) => out3((t - a) / 0.25), count = (a: readonly number[]) => a.filter((x) => t >= x).length;
  /** A clip that fills the screen; one shown whole over its own blur; a photo filling the screen; a photo whole. */
  const whole = (n: string, year: number, more?: ReactNode, z: [number, number] = [1, 1.05]) => <><Full zoom={mix(z[0], z[1], k)}><Clip n={n} s={s} d={d} /></Full><Credit>{by(year)}</Credit>{more}</>;
  const framed = (n: string, year: number, h: number, top: number, more?: ReactNode, z: [number, number] = [1, 1.04]) => <><Wide h={h} top={top} back={<Clip n={n} s={s} d={d} />}><div style={{ position: "absolute", inset: 0, transform: `scale(${mix(z[0], z[1], k)})` }}><Clip n={n} s={s} d={d} /></div></Wide><Credit>{by(year)}</Credit>{more}</>;
  const photo = (p: P, a: Spot, b: Spot, more?: ReactNode) => <><Full><Photo p={p} a={a} b={b} k={k} H={1920} /></Full><Credit>{PH[p].c}</Credit>{more}</>;
  const dim = (p: P) => <AbsoluteFill style={{ filter: "blur(40px) brightness(.45)", transform: "scale(1.2)" }}><Img src={pic(PH[p].f)} style={cover} /></AbsoluteFill>;
  const crop = (p: P, a: Spot, b: Spot, h: number, top: number, more?: ReactNode) => <><Wide h={h} top={top} back={<Photo p={p} a={a} b={b} k={k} H={1920} />}><Photo p={p} a={a} b={b} k={k} H={h} /></Wide><Credit>{PH[p].c}</Credit>{more}</>;
  const card = (p: P, top: number, more?: ReactNode, z: [number, number] = [1, 1.07]) => <><Wide h={1080 / PH[p].r} top={top} back={<Img src={pic(PH[p].f)} style={cover} />}><Img src={pic(PH[p].f)} style={{ ...cover, transform: `scale(${mix(z[0], z[1], k)})` }} /></Wide><Credit>{PH[p].c}</Credit>{more}</>;
  const plate = (year: string, name: string, first = false) => <Plate year={year} name={name} s={first ? s : 9} />, top = (big: string, small?: string, size = 140, at = from + 0.06, color?: string) => <Tag x={540} y={FOOT.has(id) ? 330 : 286} k={pop(at)} big={big} small={small} size={size} color={BRIGHT.has(id) ? DARKINK : color} />;
  const thumb = (n: string, p: number, at: readonly number[], more?: ReactNode) => <><Wide h={897} top={540} back={<Shift n={n} p={p} t={t} at={at} />}><div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.06 * k})` }}><Shift n={n} p={p} t={t} at={at} /></div></Wide><Credit>{by(2026)}</Credit>{more}</>;
  const yi = Math.max(0, count(AT.flips) - 1), stuck = t > AT.stuck, kmh = stuck ? 45 : 45 * out3((t - from - 0.1) / Math.max(0.3, AT.stuck - from - 0.1)), p0 = count(AT.press0), dn = count(AT.down);
  const shots: Record<string, () => ReactNode> = {
    btn: () => top("Automatic", undefined, 150, from - 1),
    pindot0: () => thumb("shift", 13, AT.press0, <Pips n={p0} t={t} at={AT.press0} y={330} />),
    teka: () => framed("badge", 2026, 1080, 480, top("Aerox SP", undefined, 120, from - 1)),
    clutch: () => <><Tag x={540} y={286} k={pop(from + 0.04)} big="Clutch" size={140} /><Cross x={540} y={350} r={86} k={(t - AT.lever) / 0.24} /></>,
    kambyo: () => framed("pedal", 2026, 1080, 480, <><Tag x={540} y={330} k={pop(from + 0.04)} big="Kambyo" size={130} /><Cross x={540} y={1020} r={210} k={(t - AT.x) / 0.24} /><Note>Nasa video: pedal ng Sniper 155</Note></>),
    gears: () => <><Tag x={540} y={286} k={pop(from + 0.04)} big="Gears" size={140} /><Cross x={540} y={350} r={86} k={(t - AT.off - 0.35) / 0.24} /></>,
    ano: () => <Tag x={540} y={270} k={pop(from + 0.12)} big="?" size={270} color={Y} />,
    flick: () => { const u = t - (yi ? AT.flips[yi] : from); return <><Full zoom={yi === 5 ? 1.12 - 0.1 * out3(u / 1.2) : 1.1 - 0.05 * clamp(u / 0.36)}>{YEARS[yi][1]}</Full><Credit>{YEARS[yi][2]}</Credit><div style={{ position: "absolute", left: 60, top: 312, textShadow: shade }}><div style={{ ...ink, fontSize: 230 }}>{YEARS[yi][0]}</div></div></>; },
    y97: () => card("a", 620, plate("1997", "Aerox 50 · Europe", true)),
    una: () => photo("a", [0.36, 0.55, 2800, 540, 1010], [0.42, 0.58, 3300, 540, 1010], plate("1997", "Aerox 50 · Europe")),
    dos: () => card("d", 620, <><Tag x={540} y={330} k={pop(from + 0.08)} big="50 cc" size={170} /><Tag x={540} y={506} k={pop(from + 0.55)} big="Two-stroke" size={80} color={Y} /></>),
    gp: () => photo("d", [0.68, 0.3, 2900, 540, 850], [0.72, 0.42, 3300, 540, 960], top("Pang-GP ang porma", undefined, 100)),
    limit: () => <>{photo("c", [0.62, 0.62, 1500, 540, 960], [0.62, 0.62, 1640, 540, 960])}<Speedo v={kmh} />{stuck ? <Tag x={540} y={330} k={pop(AT.stuck)} big="Limited" small="45 km/h" size={140} color={RED} /> : null}</>,
    d97: () => card("b", 640, top("Disc brake", undefined, 140)),
    d97b: () => <AbsoluteFill style={{ background: "#05070c" }}>{dim("b")}{([[[0.812, 0.75, 3000, 540, 285], AT.front, "Harap", 330], [[0.19, 0.71, 3000, 540, 285], AT.rear, "Likod", 910]] as [Spot, number, string, number][]).map(([sp, a, name, y]) => { const q = out3((t - a) / 0.24), z = 1 + 0.05 * k; return <div key={name} style={{ position: "absolute", left: 0, width: 1080, height: 570, top: y, overflow: "hidden", transform: `translateX(${(1 - q) * (name === "Harap" ? 1100 : -1100)}px)` }}><div style={{ position: "absolute", inset: 0, transform: `scale(${z})` }}><Photo p="b" a={sp} /></div><div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(4,7,14,.72), rgba(4,7,14,0) 46%)" }} /><div style={{ position: "absolute", left: 56, top: 220, textShadow: shade }}><div style={{ ...ink, fontSize: 104 }}>{name}</div><div style={{ ...ink, fontSize: 60, color: Y, marginTop: 8 }}>Disc</div></div></div>; })}<Credit>{PH.b.c}</Credit></AbsoluteFill>,
    later: () => { const u = ramp(t, AT.count, CUTS.m17 - 0.12); return <><Full zoom={1.05 + 0.08 * k}><Photo p="b" a={[0.74, 0.5, 2950, 540, 960]} /><AbsoluteFill style={{ opacity: u }}><Pic n="m17b" i={0} /></AbsoluteFill></Full><Credit>{u < 0.5 ? PH.b.c : by(2019)}</Credit><div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", ...ink, fontVariantNumeric: "tabular-nums", fontSize: 330, textShadow: shade }}>{Math.round(mix(1997, 2017, u))}</div></>; },
    m17: () => framed("m17", 2019, 1080, 480, plate("2017", "Mio Aerox 155", true)),
    m17b: () => whole("m17b", 2019, plate("2017", "Mio Aerox 155")),
    cc155: () => framed("cc155", 2018, 882, 560, top("155 cc", undefined, 170)), liq: () => framed("liq", 2021, 926, 540, top("Liquid-cooled", undefined, 130)), gulong: () => framed("gulong", 2018, 1080, 480, top("Ang taba", undefined, 130)),
    mio: () => framed("mio", 2018, 608, 680, top("Apelyido: Mio", undefined, 116, W.spec[3] + 0.5, Y)),
    piga: () => framed("piga", 2018, 980, 520, top("Piga", undefined, 150, from + 1.1)), takbo: () => whole("takbo", 2018, top("Takbo", undefined, 150), [1, 1.08]),
    loob: () => <Tag x={540} y={286} k={pop(AT.tagP)} big="2 pulley" size={140} />, belt: () => <Tag x={540} y={286} k={pop(AT.tagB)} big="1 belt" size={140} color={Y} />,
    ikot: () => <Tacho v={mix(0.12, 0.6, k)} />, fly: () => top("Flyball", "Itinatapon palabas ng ikot", 140),
    sikip: () => top("Sumisikip", undefined, 130), akyat: () => <Tacho v={mix(0.62, 0.5, k)} />,
    hagdan: () => top("Manual", "Hagdan", 140), rampa: () => top("Automatic", "Rampa", 140, from + 0.06, Y),
    pasya: () => (t < AT.hindi ? top("Flyball", "ang nagdedesisyon", 140) : <Tag x={540} y={286} k={pop(AT.hindi)} big="Hindi ikaw" size={150} color={Y} />),
    s18: () => framed("s1", 2018, 720, 640, plate("2018", "Mio Aerox S", true)), s18b: () => framed("s2", 2018, 1080, 480, plate("2018", "Mio Aerox S")),
    s18c: () => <><Full zoom={1.1 - 0.06 * k}><Clip n="takbo" s={s} d={d} skip={24} /></Full><Credit>{by(2018)}</Credit>{plate("2018", "Mio Aerox S")}</>,
    abs: () => framed("abs", 2018, 802, 590, top("ABS", "Sa harap", 160)), key: () => framed("key", 2018, 678, 650, top("Keyless", undefined, 150)), stop: () => framed("stop", 2018, 734, 620, top("Stop & Start", "Nakahinto? Patay muna ang engine.", 120)),
    hilera: () => framed("hilera", 2018, 810, 590, top("Mio Aerox S", "First batch", 120)), sold: () => { const b = t >= AT.sold, u = b ? t - AT.sold : s, v = b ? to - AT.sold : AT.sold - from, c = <Clip n="sold" s={u} d={v} />; return <><Wide h={720} top={640} back={c}><div style={{ position: "absolute", inset: 0, transformOrigin: "50% 78%", transform: `scale(${(b ? 1.07 : 1) + 0.05 * clamp(u / v)})` }}>{c}</div></Wide><Credit>{by(2018)}</Credit>{b ? <Tag x={540} y={330} k={pop(AT.sold)} big="Ubos" size={170} color={Y} /> : top("155 units", undefined, 150)}</>; },
    y21: () => framed("h21", 2021, 882, 600, plate("2021", "Mio Aerox", true)), mukha: () => framed("h21b", 2021, 882, 600, plate("2021", "Mio Aerox")),
    tank: () => framed("tank", 2021, 724, 640, <><Tag x={300} y={400} k={pop(from + 0.08) * 0.75} big="4.6 L" small="dati" size={104} /><Tag x={760} y={370} k={pop(AT.tank)} big="5.5 L" small="2021" size={150} color={Y} /></>),
    fon: () => framed("fon", 2021, 1080, 480, top("Y-Connect", undefined, 130)), fon2: () => framed("fon2", 2021, 1080, 480, <Tag x={540} y={330} k={1} big="Y-Connect" size={130} />),
    likod: () => framed("likod", 2018, 1080, 520, <>{top("Drum brake", "Sa likod", 116)}<Note>Nasa video: Aerox S, 2018</Note></>, [1, 1.12]), drum: () => top("Drum pa rin", undefined, 130),
    lolod: () => crop("b", [0.19, 0.71, 3700, 540, 440], [0.19, 0.71, 4000, 540, 440], 960, 560, top("Aerox 50", "Disc sa likod", 130)), lolod2: () => top("Disc", "Noon pa", 170, from + 0.06, Y),
    aerial: () => framed("aerial", 2025, 1080, 580, <>{plate("2025", "June 28 · Clark", true)}<Note top={1372}>{ADS}</Note></>), pista: () => framed("helmet", 2026, 898, 560, <>{top("Track day", "Aerox Club Philippines", 130)}<Note>{DAY}</Note></>), pistc: () => framed("grid", 2026, 1080, 480, <>{top("Track day lang?", undefined, 116, from - 1)}<Note top={1372}>{DAY}</Note></>),
    bago: () => <>{framed("std", 2025, 729, 660, plate("2025", "Aerox 155", true), [1.14, 1.02])}<AbsoluteFill style={{ background: "#fff", opacity: 0.8 * Math.exp(-s * 9) }} /></>,
    bago2: () => framed("show", 2025, 972, 540, <>{plate("2025", "Aerox 155")}<Note>Yamaha Motorshow, August 2025</Note></>),
    d25: () => top("Disc na rin", "Sa likod", 140, from + 0.08, Y),
    wala: () => { const u = Math.max(0, t - AT.fall), g = out3((u - 0.12) / 0.4); return <>{framed("name", 2025, 810, 700)}<div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 420 }}><div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", ...ink, fontSize: 190, color: "#7db4f2", textShadow: shade, transform: `translateY(${1700 * u * u}px) rotate(${u * 48}deg)` }}>MIO</div><div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: mix(190, 40, g), ...ink, fontSize: mix(190, 236, g), color: g > 0 ? Y : "#fff", textShadow: shade }}>AEROX</div></div></>; },
    gaya: () => <AbsoluteFill style={{ background: "#05070c" }}>{dim("a")}{([[<Photo key="a" p="a" a={[0.5, 0.54, 1180, 540, 285]} />, "1997", 330], [<Clip key="b" n="std" s={s} d={d} />, "2025", 910]] as [ReactNode, string, number][]).map(([e, y, tp], i) => { const q = out3((s - i * 0.14) / 0.26); return <div key={y} style={{ position: "absolute", left: 0, width: 1080, height: 570, top: tp, overflow: "hidden", transform: `translateX(${(1 - q) * (i ? 1100 : -1100)}px)` }}><div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.06 * k})` }}>{e}</div><div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(4,7,14,.78), rgba(4,7,14,0) 46%)" }} /><div style={{ position: "absolute", left: 56, bottom: 26, textShadow: shade, ...ink, fontSize: 92 }}>{y} <span style={{ color: Y }}>Aerox</span></div></div>; })}<Credit top={286}>{PH.a.c}</Credit><Credit top={924}>{by(2025)}</Credit></AbsoluteFill>,
    sp: () => framed("sp", 2025, 594, 720, <Plate year="SP" name="Aerox 155 SP" s={s - 0.1} />, [1, 1.1]),
    tcs: () => <>{framed("lean", 2026, 1080, 480, top("Traction control", undefined, 104))}<Power v={mix(0.95, 0.4, out3((s - 0.5) / 0.3))} /></>,
    pindutan: () => framed("hand", 2025, 610, 700, top("Sa kaliwa", undefined, 130)),
    pindutan1: () => thumb("shift2", 9, [AT.press1], top("SHIFT", undefined, 150, from - 1, Y)),
    pindutan2: () => <><Tag x={540} y={286} k={1} big="SHIFT" size={150} color={Y} /><Tag x={540} y={440} k={pop(W.sp[4])} big="Pang-downshift" size={76} /></>,
    y26: () => framed("w26", 2026, 1080, 480, plate("2026", "Aerox 155", true)), purple: () => framed("p26", 2026, 810, 600, <Tag x={540} y={330} k={pop(from + 0.1)} big="Premier Purple" small="Pilipinas lang" size={118} color="#c79bff" />),
    balik: () => (t < W.balik[1] ? <Tag x={540} y={270} k={pop(from + 0.1)} big="?" size={270} color={Y} /> : <Tag x={540} y={300} k={pop(W.balik[1])} big="Downshift?" size={140} color={Y} />),
    ysp: () => framed("cover", 2026, 833, 600, top("YECVT", "Aerox SP", 150)),
    wbola: () => <><Tag x={540} y={286} k={pop(from + 0.04)} big="Flyball" size={140} /><Cross x={540} y={350} r={86} k={(t - AT.bolaOff) / 0.24} /></>,
    motor: () => <Tag x={540} y={286} k={pop(AT.slide + 0.1)} big="Electric motor" small="YECVT" size={122} color={Y} />,
    motor2: () => framed("moves", 2026, 662, 640, <>{top("Electric motor", undefined, 116, from - 1, Y)}<Note>Animation: Yamaha</Note></>),
    pindot1: () => thumb("shift2", 9, [AT.press], <Pips n={t >= AT.press ? 1 : 0} t={t} at={[AT.press]} y={330} />),
    buka: () => <Pips n={1} t={t} at={[AT.press]} />, baba: () => <><Pips n={1} t={t} at={[AT.press]} /><Tacho v={mix(0.38, 0.72, out3((t - AT.rpm) / 0.4))} /></>,
    hatak: () => framed("side", 2026, 810, 620, top("Hatak", undefined, 150, from + 0.06, Y)),
    wgear: () => top("Walang gear", "Rampa pa rin", 130), baitang: () => (dn ? <Pips n={dn} t={t} at={AT.down} /> : top("3 baitang", undefined, 140, AT.steps[0])),
    tayo: () => <Tag x={330} y={330} w={560} k={pop(W.joke[1])} big="Automatic" small="para hindi na magkambyo" size={104} color={DARKINK} />, tapon: () => null,
    dagdag: () => <><Tag x={330} y={330} w={580} k={pop(AT.tag - 0.6)} big="+ ₱38,000" small="₱125,900 → ₱163,900 SRP, August 2025" size={116} color={DARKINK} /><Note top={1366}>Kasama na rin diyan ang ABS, traction control, TFT at iba pa</Note></>,
    ulit: () => <Tag x={330} y={330} w={560} k={pop(AT.rise + 0.35)} big="Kambyo ulit" size={100} color={DARKINK} />,
    ikaw: () => <AbsoluteFill style={{ background: "#05070c" }}>{([["ride", "Piga lang", 330, W.ikaw[1]], ["spride", "May pindot", 910, 1e9]] as [string, string, number, number][]).map(([n, name, tp, a], i) => <div key={name} style={{ position: "absolute", left: 0, width: 1080, height: 570, top: tp, overflow: "hidden" }}><div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.05 * k})` }}><Clip n={n} s={s} d={d} /></div><div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(4,7,14,.78), rgba(4,7,14,0) 46%)" }} /><div style={{ position: "absolute", left: 56, bottom: 26, textShadow: shade, ...ink, fontSize: 92, color: i === 0 && t > a ? Y : "#fff" }}>{name}</div></div>)}<Credit top={286}>{by(2025)}</Credit><Credit top={924}>{by(2026)}</Credit></AbsoluteFill>,
    pindot2: () => { const n = t > AT.press2 ? 1 : 0; return <Pips n={n} t={t} at={[AT.press2]} />; },
  };
  return <AbsoluteFill>{shots[id]?.()}{flash > 0 && from > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.12 }} /> : null}<Caption t={t} top={id === "d97b" || id === "gaya" || id === "ikaw" ? 1500 : 1420} /></AbsoluteFill>;
}
function Caption({ t, top }: { t: number; top: number }) {
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to); if (!c) return null; const pop = 0.94 + 0.06 * (1 - (1 - clamp((t - c.from) / 0.1)) ** 3);
  return <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, textAlign: "center", textWrap: "balance", color: "#fff", letterSpacing: "-0.015em", WebkitTextStroke: "14px #101114", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.45)" }}>{c.text.split(/(\*[^*]+\*)/).map((s, i) => s.startsWith("*") ? <span key={i} style={{ color: Y }}>{s.slice(1, -1)}</span> : s)}</div></div>;
}
