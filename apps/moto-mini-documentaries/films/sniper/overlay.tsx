// What lies over the 3D: the real footage, its credit, the year plates, the labels on the 3D shots, the captions.
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT } from "../../../../src/kit/remotion/base";
import { clamp, mix, ramp } from "../../../moto-gas/util";
import { shotAt } from "../../../moto-tips/lib/Film";
import { LEN } from "./clips.gen";
import { AT, CUTS } from "./cues";
import { film } from "./scene";
import { CAPTIONS, W } from "./timing.gen";

const Y = "#ffd21f", pic = (n: string) => staticFile(`assets/broll/sniper/${n}`);
const by = (year?: number, who = "Yamaha Motor Philippines") => `Video: ${who} (YouTube${year ? `, ${year}` : ""}) · CC BY`, HABAL = "Photo: Habalhabal (Wikimedia Commons) · Public domain";
const cover: CSSProperties = { position: "absolute", width: "100%", height: "100%", objectFit: "cover" };
/** Picture `i` (from 0) of a clip cut by broll.sh, held inside the clip. */
const Pic = ({ n, i, style }: { n: string; i: number; style?: CSSProperties }) => <Img src={pic(`${n}/${String(1 + Math.max(0, Math.min(LEN[n] - 1, Math.floor(i + 1e-4)))).padStart(3, "0")}.jpg`)} style={{ ...cover, ...style }} />;
/** A clip in a shot `d` seconds long: real speed (24 pictures a second drawn one a frame, 0.8 of true), slower when the clip would run out. */
const Clip = ({ n, s, d, max = 0.8 }: { n: string; s: number; d: number; max?: number }) => <Pic n={n} i={s * 30 * Math.min(max, (LEN[n] - 0.5) / (d * 30))} />;
const ink: CSSProperties = { fontFamily: FONT, fontWeight: 900, color: "#fff", letterSpacing: "-0.02em", lineHeight: 0.95 }, shade = "0 4px 26px rgba(0,0,0,.6), 0 1px 3px rgba(0,0,0,.7)";
const Credit = ({ children, top = 262, left = 64 }: { children: ReactNode; top?: number; left?: number }) => <div style={{ position: "absolute", left, top, fontFamily: FONT, fontWeight: 700, fontSize: 25, color: "rgba(255,255,255,.92)", background: "rgba(6,9,15,.5)", padding: "5px 14px", borderRadius: 7 }}>{children}</div>;
/** The year, big, with the model under it; slides in from the left. */
function Plate({ year, name, s, top = 318 }: { year: string; name: string; s: number; top?: number }) {
  const k = 1 - (1 - clamp(s / 0.28)) ** 3; return <div style={{ position: "absolute", left: 60, top, opacity: k, transform: `translateX(${(1 - k) * -90}px)`, textShadow: shade }}><div style={{ ...ink, fontSize: 190 }}>{year}</div><div style={{ ...ink, fontSize: 68, color: Y, marginTop: 6 }}>{name}</div></div>;
}
const Tag = ({ x, y, k, big, small, size = 92, color = "#fff" }: { x: number; y: number; k: number; big: string; small?: string; size?: number; color?: string }) => <div style={{ position: "absolute", left: x - 400, width: 800, top: y, textAlign: "center", opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 24}px)`, textShadow: shade }}><div style={{ ...ink, fontSize: size, color }}>{big}</div>{small ? <div style={{ ...ink, fontSize: size * 0.42, fontWeight: 800, letterSpacing: 0, color: "rgba(255,255,255,.86)", marginTop: 8 }}>{small}</div> : null}</div>;
const Full = ({ children, zoom = 1, dim = true }: { children: ReactNode; zoom?: number; dim?: boolean }) => <AbsoluteFill style={{ background: "#000" }}><AbsoluteFill style={{ transform: `scale(${zoom})` }}>{children}</AbsoluteFill>{dim ? <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,14,.62) 0%, rgba(4,7,14,.12) 34%, rgba(4,7,14,0) 60%, rgba(4,7,14,.6) 100%)" }} /> : null}</AbsoluteFill>;
/** A wide picture whole, over a blurred copy of itself. */
const Wide = ({ back, children, h, top }: { back: ReactNode; children: ReactNode; h: number; top: number }) => <AbsoluteFill style={{ background: "#05070c", overflow: "hidden" }}><AbsoluteFill style={{ filter: "blur(46px) brightness(.5) saturate(1.2)", transform: "scale(1.25)" }}>{back}</AbsoluteFill><div style={{ position: "absolute", left: 0, right: 0, top, height: h, overflow: "hidden", boxShadow: "0 0 90px rgba(0,0,0,.65)" }}>{children}</div></AbsoluteFill>;
/** Three bands, one for each engine. */
function Bands({ s, at, names }: { s: number; at: number[]; names: [string, string][] }) {
  const src = [<Img key="a" src={pic("classic.jpg")} style={{ position: "absolute", width: "112%", left: "-6%", top: -118 }} />, <Pic key="b" n="b150" i={s * 24} />, <Pic key="c" n="b155" i={s * 13} />], who = ["Photo: Habalhabal · Public domain", "Video: Yamaha Motor PH · CC BY", "Video: Yamaha Motor PH · CC BY"];
  return <AbsoluteFill style={{ background: "#05070c" }}>{src.map((e, i) => { const k = 1 - (1 - clamp((s - at[i]) / 0.26)) ** 3, right = i === 2; return <div key={i} style={{ position: "absolute", left: 0, width: 1080, height: 632, top: i * 644, overflow: "hidden", transform: `translateX(${(1 - k) * (i % 2 ? -1100 : 1100)}px)` }}>{e}<div style={{ position: "absolute", inset: 0, background: `linear-gradient(${right ? 270 : 90}deg, rgba(4,7,14,.66), rgba(4,7,14,0) 52%)` }} />
    <div style={{ position: "absolute", left: right ? undefined : 60, right: right ? 60 : undefined, textAlign: right ? "right" : "left", top: i === 0 ? 372 : i === 1 ? 214 : 24, textShadow: shade }}><div style={{ ...ink, fontSize: right ? 128 : 150 }}>{names[i][0]}</div><div style={{ ...ink, fontSize: 50, color: Y }}>{names[i][1]}</div></div><div style={{ position: "absolute", right: right ? undefined : 18, left: right ? 18 : undefined, bottom: right ? undefined : 14, top: right ? 14 : undefined, fontFamily: FONT, fontWeight: 700, fontSize: 21, color: "rgba(255,255,255,.9)", background: "rgba(6,9,15,.5)", padding: "3px 10px", borderRadius: 6 }}>{who[i]}</div></div>; })}</AbsoluteFill>;
}
const NAMES: [string, string][] = [["135", "2006"], ["150", "2015"], ["155", "2021"]];
/** The seven, in order: a picture, the year, the name, the engine. */
const SEVEN: { n: string; i: number; y: string; name: string; cc: 0 | 1 | 2 }[] = [{ n: "", i: 0, y: "2006", name: "Classic", cc: 0 }, { n: "mxa", i: 36, y: "2011", name: "MX", cc: 0 }, { n: "q150", i: 24, y: "2015", name: "150 MXi", cc: 1 }, { n: "d19", i: 26, y: "2019", name: "150", cc: 1 }, { n: "h155", i: 16, y: "2021", name: "155", cc: 2 }, { n: "y24a", i: 8, y: "2024", name: "155", cc: 2 }, { n: "n155", i: 21, y: "2026", name: "155 SP", cc: 2 }];
const HUE = ["#4f8fd6", "#a08bff", "#35c4b0"], CC = ["135", "150", "155"], out3 = (k: number) => 1 - (1 - clamp(k)) ** 3;
const One = ({ i, style }: { i: number; style?: CSSProperties }) => SEVEN[i].n ? <Pic n={SEVEN[i].n} i={SEVEN[i].i} style={style} /> : <Img src={pic("classic.jpg")} style={{ ...cover, objectPosition: "38% 50%", ...style }} />;
/** All seven in one screen, one after another; then each takes the colour of its engine. */
function Grid({ t }: { t: number }) {
  const spot = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0.5, 3]], k2 = out3((t - AT.sizes) / 0.3);
  return <AbsoluteFill style={{ background: "#070a12", transform: `scale(${1 + 0.02 * (t - CUTS.bilang)})`, transformOrigin: "50% 42%" }}>{SEVEN.map((v, i) => { const k = out3((t - AT.tiles[i]) / 0.24), [cx, cy] = spot[i]; return <div key={v.y} style={{ position: "absolute", left: 40 + cx * 508, top: 262 + cy * 286, width: 492, height: 270, overflow: "hidden", borderRadius: 18, opacity: k, transform: `scale(${mix(1.25, 1, k)})`, boxShadow: `inset 0 0 0 0 #000` }}><One i={i} style={{ objectPosition: ["38% 50%", "50% 45%", "50% 42%", "50% 45%", "50% 30%", "50% 45%", "50% 22%"][i], transform: `scale(${1.02 + 0.05 * (t - AT.tiles[0])})` }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,7,14,.1) 40%, rgba(4,7,14,.82) 100%)" }} /><div style={{ position: "absolute", inset: 0, borderRadius: 18, border: `9px solid ${HUE[v.cc]}`, opacity: k2 }} />
    <div style={{ position: "absolute", left: 24, bottom: 18, textShadow: shade }}><span style={{ ...ink, fontSize: 60 }}>{v.y}</span><span style={{ ...ink, fontSize: 32, color: Y, marginLeft: 12 }}>{v.name}</span></div><div style={{ position: "absolute", right: 0, top: 0, background: HUE[v.cc], padding: "8px 18px 10px 20px", borderBottomLeftRadius: 16, opacity: k2, ...ink, fontSize: 44, color: "#070a12" }}>{CC[v.cc]}</div></div>; })}<div style={{ position: "absolute", left: 806, top: 1196, width: 230, fontFamily: FONT, fontWeight: 700, fontSize: 21, lineHeight: 1.25, color: "rgba(255,255,255,.85)", opacity: out3((t - AT.tiles[6]) / 0.3) }}>Photo: Habalhabal, public domain<br />Video: Yamaha Motor Philippines, CC BY</div></AbsoluteFill>;
}
/** The last race of 2019, as a scoreboard: a two-point lead, sixteenth, and then the other man's result. */
function Board({ t }: { t: number }) {
  const up = out3((t - CUTS.lamang) / 0.35), roll = clamp((t - AT.roll) / 0.75), place = roll < 1 ? 1 + ((Math.floor(t * 20) * 7) % 20) : 16, nil = t > AT.nil, dnf = t > AT.stamp, z = dnf ? 1 + 0.9 * Math.exp(-(t - AT.stamp) * 14) : 0, wait = Math.floor(t * 3) % 4, jolt = dnf ? 9 * Math.exp(-(t - AT.stamp) * 9) * Math.sin(t * 70) : 0, raced = t > AT.roll, push = 1 + 0.075 * clamp((t - CUTS.lamang) / (CUTS.flag - CUTS.lamang)), run = (t * 190) % 360;
  const cell: CSSProperties = { ...ink, fontVariantNumeric: "tabular-nums" };
  const Row = ({ y, name, sub, right, points, lit, dim }: { y: number; name: string; sub: string; right: ReactNode; points: ReactNode; lit: string; dim?: number }) => <div style={{ position: "absolute", left: 60, right: 60, top: y, height: 268, borderRadius: 26, background: "linear-gradient(90deg, rgba(36,48,76,.96), rgba(18,25,42,.96))", overflow: "hidden", opacity: dim ?? 1 }}><div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: lit }} /><div style={{ position: "absolute", left: 50, top: 36 }}><div style={{ ...ink, fontSize: 58 }}>{name}</div><div style={{ ...ink, fontSize: 32, fontWeight: 800, letterSpacing: 0, color: "rgba(255,255,255,.66)", marginTop: 12 }}>{sub}</div></div><div style={{ position: "absolute", right: 40, top: 28, textAlign: "right" }}>{right}</div><div style={{ position: "absolute", left: 50, bottom: 30, ...cell, fontSize: 46 }}>{points}</div></div>;
  return <AbsoluteFill style={{ background: "#070a12", overflow: "hidden" }}><AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 40%, #22345c, #070a12)" }} />{/* speed lines, so the board is never a still */}<div style={{ position: "absolute", left: -400, right: -400, top: -400, bottom: -400, backgroundImage: "repeating-linear-gradient(115deg, rgba(120,160,255,.075) 0 60px, transparent 60px 360px)", backgroundPosition: "0 0", transform: `translateX(${run / Math.sin((115 * Math.PI) / 180) - 360}px)` }} />
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 42%" }}>
    <div style={{ position: "absolute", left: 60, top: 290, ...ink, fontSize: 88, opacity: up }}>ARRC <span style={{ color: Y }}>UB150</span></div><div style={{ position: "absolute", left: 62, top: 392, ...ink, fontSize: 38, fontWeight: 800, letterSpacing: 0, color: "rgba(255,255,255,.75)", opacity: up }}>Buriram, Thailand · 2019 · last race</div>
    <div style={{ transform: `translate(${(1 - up) * 300 + jolt}px, ${jolt * 0.4}px)`, opacity: up }}>
      <Row y={490} name="McKinley Kyle Paz" sub="Philippines" lit={Y} right={<div style={{ ...cell, fontSize: 150, color: nil ? "#ff6a5a" : "#fff" }}>{raced ? `P${place}` : ""}</div>} points={<span style={{ color: nil ? "#ff6a5a" : "rgba(255,255,255,.0)" }}>0 points</span>} />
      <Row y={782} name="Karibal" sub="P2 sa standings" lit="#7e8aa5" right={dnf ? <div style={{ ...cell, fontSize: 150, color: "#ff6a5a", transform: `scale(${z}) rotate(-7deg)` }}>DNF</div> : raced ? <div style={{ ...cell, fontSize: 130, color: "rgba(255,255,255,.45)" }}>{t > CUTS.dnf ? ".".repeat(wait) || " " : "?"}</div> : null} points={<span style={{ color: dnf ? "#ff6a5a" : "transparent" }}>0 points</span>} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1086, height: 236, borderRadius: 26, background: dnf ? Y : "rgba(255,210,31,.13)", border: `6px solid ${Y}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px" }}><span style={{ ...ink, fontSize: 64, color: dnf ? "#0a0d14" : "#fff" }}>{dnf ? "Lamang pa rin" : "Lamang ni Paz"}</span><span style={{ ...cell, fontSize: 150, color: dnf ? "#0a0d14" : Y, transform: `scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(t - W.paz[2] - 0.15) / 0.2)})` }}>+2</span></div>
    </div></AbsoluteFill></AbsoluteFill>;
}
const FOOT = new Set(["mx", "mx2", "rossi", "rossi1", "rossi2", "rossi3", "mxi", "tanda", "y19", "porma", "led", "lcd", "grid", "flag", "vva0", "y24", "y24b", "abs24", "y26", "y26b", "sp"]);

export function Overlay({ t }: { t: number }) {
  const { id, from, to, k } = shotAt(film, t), s = t - from, d = to - from, flash = FOOT.has(id) ? Math.max(0, 1 - s / 0.1) : 0, pop = (a: number) => out3((t - a) / 0.25);
  /** A clip that fills the screen; one shown whole over its own blur. */
  const whole = (n: string, credit: string, more?: ReactNode, z: [number, number] = [1, 1.05]) => <><Full zoom={mix(z[0], z[1], k)}><Clip n={n} s={s} d={d} /></Full><Credit>{credit}</Credit>{more}</>;
  const framed = (n: string, credit: string, h: number, top: number, more?: ReactNode, z: [number, number] = [1, 1.04]) => <><Wide h={h} top={top} back={<Clip n={n} s={s} d={d} />}><div style={{ position: "absolute", inset: 0, transform: `scale(${mix(z[0], z[1], k)})` }}><Clip n={n} s={s} d={d} /></div></Wide><Credit>{credit}</Credit>{more}</>;
  const plate = (year: string, name: string, first = false) => <Plate year={year} name={name} s={first ? s : 9} top={312} />, top = (big: string, small?: string, size = 150, at = from + 0.06, color?: string) => <Tag x={540} y={FOOT.has(id) || id === "eng19" ? 330 : 286} k={pop(at)} big={big} small={small} size={size} color={color} />; // clear of the credit
  const n7 = Math.min(6, Math.floor(s / 0.3)), cc = Math.round(mix(135, 155, ramp(t, AT.count + 0.15, AT.count + 1.5)));
  const shots: Record<string, () => ReactNode> = {
    tatlo: () => <Bands s={s} at={AT.band} names={NAMES} />,
    decal: () => whole("decal", by(2026), null, [1.1, 1]),
    flick: () => { const u = s - n7 * 0.3, v = SEVEN[n7]; return <><Full zoom={1.12 - 0.06 * clamp(u / 0.3)}><One i={n7} style={n7 === 1 ? { objectPosition: "22% 50%" } : undefined} /></Full><Credit>{n7 ? by() : HABAL}</Credit><div style={{ position: "absolute", left: 60, top: 312, textShadow: shade }}><div style={{ ...ink, fontSize: 230 }}>{v.y}</div></div></>; },
    dive: () => null,
    lock: () => <><Tag x={540} y={286} k={pop(from + 0.1)} big="? mm" size={190} color={Y} />{t > AT.count - 0.05 ? <Tag x={540} y={496} k={pop(AT.count - 0.05)} big={`${cc} cc`} size={104} /> : null}</>,
    una: () => <><Wide h={751} top={600} back={<Img src={pic("classic.jpg")} style={cover} />}><Img src={pic("classic.jpg")} style={{ position: "absolute", width: "100%", transform: `scale(${mix(1, 1.09, k)})` }} /></Wide><Credit>{HABAL}</Credit>{t > CUTS.una + 0.3 ? <Plate year="2006" name="Sniper 135" s={t - CUTS.una - 0.3} top={312} /> : null}</>,
    una2: () => <><Full><Img src={pic("classic.jpg")} style={{ position: "absolute", height: "100%", left: mix(-190, -620, k), top: 0, transform: "scale(1.12)" }} /></Full><Credit>{HABAL}</Credit>{plate("2006", "Sniper 135")}</>,
    c135: () => top("135 cc", "54 mm na piston"),
    four: () => top(`${Math.max(1, Math.min(4, 1 + Math.floor((s - 0.04) / 0.12)))}-speed`, "Sniper 135 · 2006"),
    carb: () => top("Carburetor", undefined, 124), drum: () => top("Drum brake", "Sa likod", 124),
    klasik: () => <><Wide h={751} top={600} back={<Img src={pic("classic.jpg")} style={cover} />}><Img src={pic("classic.jpg")} style={{ position: "absolute", width: "100%", transform: `scale(${mix(1.5, 1.02, out3(k))})` }} /></Wide><Credit>{HABAL}</Credit><Plate year="“Classic”" name="Sniper 135 · 2006" s={s - 0.25} top={330} /></>,
    mx: () => framed("mxa", by(2014), 1080, 560, plate("2011", "Sniper MX", true)),
    mx2: () => framed("mxb", by(2014), 1080, 560, top("135 cc", "Sniper MX · 2011", 130)),
    five: () => top(s < 0.42 ? "4-speed" : "5-speed", "Sniper MX · 2011"), disc: () => top("Disc brake", "Sa likod", 130),
    rossi: () => framed("ros0", by(2014), 1080, 560, plate("2014", "SM City Sta. Rosa", true)),
    rossi1: () => framed("ros1", by(2014), 810, 580, <Plate year="Rossi" name="Sniper MX" s={s} top={312} />), rossi2: () => framed("ros2", by(2014), 810, 580, plate("Rossi", "Sniper MX")), rossi3: () => framed("ros3", by(2014), 810, 580, plate("Rossi", "Sniper MX")),
    mxi: () => whole("q150", by(2018), plate("2015", "Sniper 150 MXi", true)),
    xray: () => top("150 cc", "Sniper 150"),
    piston: () => <><Tag x={302} y={400} k={pop(CUTS.piston + 0.1)} big="54 mm" small="135 cc" /><Tag x={778} y={400} k={pop(AT.wide)} big="57 mm" small="150 cc" color={Y} /></>,
    inj: () => top("Fuel injection", "Carburetor dati", 110, CUTS.inj + 0.1),
    tanda: () => whole("cyl", by(undefined, "ozack syndic8"), <Tag x={540} y={330} k={pop(from + 0.15)} big="Totoong cylinder" small="135LC, ang kapatid ng Sniper sa Malaysia" size={96} />, [1, 1.08]),
    y19: () => framed("d19", by(2019), 972, 580, plate("2019", "Sniper 150", true)), porma: () => whole("d19b", by(2019), plate("2019", "Sniper 150")), led: () => whole("led", by(2019), top("Triple LED", undefined, 130)), lcd: () => framed("lcd", by(2019), 700, 640, top("Full LCD", undefined, 130)), eng19: () => whole("eng19", by(2019), top("150 cc", "57 mm pa rin ang piston")),
    grid: () => framed("grid", by(2021), 608, 660, plate("2019", "Last race ng ARRC", true)), tuck: () => framed("tuck", by(2021), 972, 580, <Plate year="ARRC" name="Asia Road Racing" s={s} top={312} />),
    lamang: () => <Board t={t} />, zero: () => <Board t={t} />, dnf: () => <Board t={t} />,
    flag: () => whole("flag", by(2021), <><Plate year="Champion" name="McKinley Kyle Paz" s={s - 0.1} top={330} /><div style={{ position: "absolute", left: 62, top: 640, ...ink, fontSize: 44, textShadow: shade, opacity: pop(from + 0.5) }}>ARRC UB150 · 2019</div></>, [1, 1.1]),
    champ: () => top("Sniper 150", "First Filipino ARRC champion", 124),
    vva0: () => framed("r155", by(2021), 760, 600, plate("2021", "Sniper 155", true)), lean: () => whole("h155", by(2021), plate("2021", "Sniper 155")),
    six: () => top(s < 0.36 ? "5-speed" : "6-speed", "Sniper 155 · 2021"),
    vva: () => top("VVA", "Variable Valve Actuation"), low: () => <><Tag x={540} y={286} k={1} big="Low cam" small="Mababang RPM" size={130} color="#7db4f2" /><Tacho v={mix(0.18, 0.36, k)} /></>, high: () => <><Tag x={540} y={286} k={1} big="High cam" small="Mataas na RPM" size={130} color="#ffa22e" /><Tacho v={mix(0.62, 0.92, out3(k * 1.4))} /></>,
    y24: () => framed("y24a", by(2024), 1080, 560, plate("2024", "Sniper 155", true)), y24b: () => framed("y24b", by(2024), 1080, 560, plate("2024", "Sniper 155")), abs24: () => framed("abs24", by(2024), 1080, 560, top("ABS", "155R lang", 170)),
    y26: () => framed("new1", by(2026), 810, 600, plate("2026", "Sniper 155", true)), y26b: () => whole("new2", by(2026), plate("2026", "Sniper 155")), y26c: () => framed("new3", by(2026), 1080, 560, plate("2026", "Sniper 155")), sp: () => framed("sp", by(2026), 1080, 560, <Plate year="SP" name="Sniper 155 SP · 2026" s={s} top={312} />),
    tcs: () => <>{top("Traction control", t < AT.slip ? "Dumudulas ang gulong…" : "Bawas power, kapit ulit.", 92)}<Power v={t < AT.slip ? 0.95 : mix(0.95, 0.4, out3((t - AT.slip) / 0.3))} /></>,
    bilang: () => <Grid t={t} />,
    ano: () => <Tag x={540} y={262} k={pop(from + 0.1)} big="?" size={260} color={Y} />,
    stroke: () => top("Stroke", undefined, 170, from + 0.1, Y), taas: () => null,
    tatlong: () => <Labels t={t} />, mm: () => <><Labels t={t} /><Tag x={540} y={246} k={pop(CUTS.mm)} big="58.7 mm" size={196} color={Y} /></>,
    bore: () => <><Tag x={540} y={286} k={pop(from + 0.08)} big="Bore" size={130} color={Y} />{AT.bores.map((a, i) => t > a ? <Tag key={a} x={540 + (i - 1) * 322} y={560} k={pop(a)} big={`${[54, 57, 58][i]}`} small={`mm · ${CC[i]}`} size={120} /> : null)}</>,
    lapad: () => top("Lapad", "54 → 58 mm", 150, W.joke[0] + 0.1), tangkad: () => top("Taas", "+0 mm", 150, from + 0.15, Y),
    tayo: () => null, tiyan: () => <><Tag x={235} y={440} k={pop(AT.tummy + 0.35)} big="Lapad" small="+++" size={100} /><Tag x={845} y={330} k={pop(AT.tummy + 0.75)} big="Taas" small="+0" size={100} /></>,
    tanong: () => whole("n155", by(2026)),
    alin: () => <Bands s={s} at={[-0.5, -0.06, 0.06]} names={NAMES} />,
  };
  return <AbsoluteFill>{shots[id]()}{flash > 0 && from > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.12 }} /> : null}<Caption t={t} top={id === "tatlo" || id === "alin" ? 1486 : id === "bilang" ? 1440 : 1420} /></AbsoluteFill>;
}
/** How much power reaches the wheel, falling when the computer steps in. */
const Power = ({ v }: { v: number }) => <div style={{ position: "absolute", left: 190, right: 190, top: 1290, height: 54, borderRadius: 27, background: "rgba(5,8,14,.6)", padding: 8 }}><div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 20, background: v > 0.7 ? "#ff5a48" : "#45d07a" }} /><div style={{ position: "absolute", left: 0, right: 0, top: -48, textAlign: "center", ...ink, fontSize: 36, textShadow: shade }}>Power</div></div>;
/** A rev counter's arc, 0 to 1. */
const Tacho = ({ v }: { v: number }) => { const a = (q: number, r: number) => { const g = Math.PI * (1 - q); return `${540 + r * Math.cos(g)} ${250 - r * Math.sin(g)}`; }; return <svg width={1080} height={300} style={{ position: "absolute", left: 0, top: 1130 }}><g transform="translate(0 0)">{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${a(i / 12, 190)} L ${a(i / 12, 216)}`} stroke={i > 9 ? "#ff5a48" : "#fff"} strokeWidth={8} strokeLinecap="round" />)}<path d={`M 540 250 L ${a(v, 172)}`} stroke={Y} strokeWidth={12} strokeLinecap="round" /><circle cx={540} cy={250} r={20} fill="#fff" /><text x={540} y={150} fill="#fff" fontFamily={FONT} fontWeight={900} fontSize={34} textAnchor="middle">RPM</text></g></svg>; };
/** The three columns' names over the glass cylinders. */
function Labels({ t }: { t: number }) { return <>{NAMES.map(([n], i) => <Tag key={n} x={540 + (i - 1) * 322} y={452} k={out3((t - AT.col[i]) / 0.25)} big={n} small={`${[54, 57, 58][i]} mm bore`} size={84} />)}</>; }
function Caption({ t, top }: { t: number; top: number }) {
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to); if (!c) return null; const pop = 0.94 + 0.06 * (1 - (1 - clamp((t - c.from) / 0.1)) ** 3);
  return <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", justifyContent: "center", transform: `scale(${pop})` }}><div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, lineHeight: 1.08, textAlign: "center", textWrap: "balance", color: "#fff", letterSpacing: "-0.015em", WebkitTextStroke: "14px #101114", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.45)" }}>{c.text.split(/(\*[^*]+\*)/).map((s, i) => s.startsWith("*") ? <span key={i} style={{ color: Y }}>{s.slice(1, -1)}</span> : s)}</div></div>;
}
