// TheOddiFiles channel intro (9.5 s, 16:9), in the house style (slow moves, dissolves, one red accent): the Philippines
// as a clay model on a dark sea in one low light; a red pin rises out of the clay for each case, its year and name typed
// beside it; the camera pushes slowly down into the pin of the film this intro opens (FOCUS) and dissolves into that
// film's own reconstruction, two slow shots; back to the islands from high above, dimmed, THE ODDI FILES typed on (the
// real typewriter, music.ts) and the stamp. Sound is muxed by make.ts.
import type { ReactNode } from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadDocFonts, DOC_FONT } from "../../src/kit/doc/Text";
import { typedCount, typist } from "../../src/kit/doc/typist";
import { Grain, Vignette } from "../ozone/Grade";
import { Recon, camAt } from "../ozone/recon/Recon";
import { R } from "../ozone/recon/poses";
import { CASES, FOCUS, FRAME, INTRO, NAME, NAME_TIMES, TAGLINE } from "./cases";
import { IslandView, type IslandCam } from "./IslandView";
import { screenOf } from "./islands";

const RED = "#d8382f", LIGHT = "#efe7d8";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
/** A closed curve through the points (Catmull-Rom): the coarse coastlines read as drawn coast, not as polygons. */
export function smooth(pts: [number, number][]) {
  const n = pts.length, f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + " Z";
}

/** The channel's name, typed, and its stamp. Also used by the profile picture and cover (Brand.tsx). */
export function Wordmark({ typed, stamp, scale = 1, cx = FRAME.w / 2, cy = 520 }: { typed: number; stamp: number; scale?: number; cx?: number; cy?: number }) {
  const s = ease(stamp), land = 1 + 0.35 * (1 - s);
  return (
    <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) scale(${scale})`, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: DOC_FONT, fontWeight: 800, fontSize: 150, letterSpacing: "0.16em", color: LIGHT, lineHeight: 1, textShadow: "0 0 30px rgba(239,231,216,0.25)" }}>
        {NAME.slice(0, typed)}
        <span style={{ opacity: 0 }}>{NAME.slice(typed)}</span>
      </div>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} /><feDisplacementMap in="SourceGraphic" scale={4} /><feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1" /></feComponentTransfer></filter>
      </svg>
      <div style={{ display: "inline-block", marginTop: 34, padding: "10px 26px 8px", border: `5px solid ${RED}`, color: RED, fontFamily: DOC_FONT, fontWeight: 800, fontSize: 34, letterSpacing: "0.2em", transform: `rotate(-2.5deg) scale(${land})`, opacity: s > 0 ? 0.92 : 0, filter: "url(#ink)" }}>{TAGLINE}</div>
    </div>
  );
}


const OZONE = CASES.find((c) => c.id === "ozone")!.lonLat;
const [o0, o1] = INTRO.dive;

/** Over the islands: low from the south-west, dollying in while the pins rise, then down into the focus pin. */
const IN = [
  { at: 0, pos: [-2.2, 1.6, 12.5], look: [0.2, 0, 0.6], fov: 34 },
  { at: o0, pos: [-1.5, 2.5, 8.9], look: [-0.3, 0, -0.4], fov: 34 },
  { at: o1, pos: [-0.8, 0.62, -1.05], look: [-0.746, 0.25, -2.036], fov: 30 },
] as const;
/** Back, from high above the whole archipelago, drifting down a little under the name. */
const BACK = [
  { at: INTRO.back, pos: [0.6, 13.5, 6.2], look: [0.4, 0, 0.3], fov: 34 },
  { at: INTRO.seconds, pos: [0.5, 12.4, 5.4], look: [0.4, 0, 0.2], fov: 34 },
] as const;
const keys = (k: readonly { at: number; pos: readonly number[]; look: readonly number[]; fov: number }[]) => k.map((x) => ({ at: x.at, pos: [...x.pos] as [number, number, number], look: [...x.look] as [number, number, number], fov: x.fov }));
const camIn = (t: number): IslandCam => camAt(keys(IN), t);
const camBack = (t: number): IslandCam => camAt(keys(BACK), t);

/** Each pin's rise and glow: the focus pin brightens as the camera comes down to it. */
const pinsAt = (t: number, back = false) =>
  CASES.map((c, i) => ({ lonLat: c.lonLat, rise: back ? 1 : ease((t - INTRO.pins[i]) / 0.7), glow: c.id === FOCUS ? (back ? 0.35 : ease((t - o0) / (o1 - o0))) : 0 }));

/** A case's label beside its pin, typed as it rises; all of them go as the dive starts. */
function Label({ c, i, t, cam }: { c: (typeof CASES)[number]; i: number; t: number; cam: IslandCam }) {
  const at = INTRO.pins[i] + 0.25, text = `${c.year} · ${c.title.toUpperCase()}`, n = typedCount(typist(text, 0.5, 10 + i), t - at);
  const o = 1 - clamp((t - (o0 - 0.1)) / 0.4);
  if (n <= 0 || o <= 0) return null;
  const [x, y] = screenOf(c.lonLat, ease((t - INTRO.pins[i]) / 0.7), cam);
  return (
    <div style={{ position: "absolute", left: x + 22, top: y - 22, opacity: o, fontFamily: DOC_FONT, fontWeight: 700, fontSize: 24, letterSpacing: "0.16em", color: LIGHT, textShadow: "0 2px 10px #000", whiteSpace: "nowrap" }}>
      {text.slice(0, n)}
      <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: "0.14em", color: "rgba(239,231,216,0.6)", marginTop: 3 }}>{n >= text.length ? c.place.toUpperCase() : ""}</div>
    </div>
  );
}

/** The focus film's own shots after the dive: Ozone's clay reconstruction (the night street; the section model with
 *  every door's swing in red, from above). A film without a model of its own shows its clip (clips.ts) instead. */
const DIVES: Record<string, [(t: number, len: number) => ReactNode, (t: number, len: number) => ReactNode]> = {
  ozone: [(t, len) => <Recon pose={R.street(t + 1.2, len + 2.4)} />, (t, len) => <Recon pose={R.arc(t + 0.5, len + 1.5)} />],
};
const clipShot = (id: string, from: number) => () => (
  <Sequence from={Math.round(from * 30)} layout="none">
    <OffthreadVideo src={staticFile(`out/clips/${id}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </Sequence>
);

export function OddiIntro() {
  loadDocFonts();
  const f = useCurrentFrame(), t = f / 30;
  const [[a0, a1], [b0, b1]] = INTRO.shots;
  const dive = DIVES[FOCUS] ?? [clipShot(FOCUS, a0), clipShot(FOCUS, b0)];
  const fadeIn = (from: number) => clamp((t - from) / 0.6);
  const layers: { on: boolean; o: number; draw: () => ReactNode }[] = [
    { on: t < a0 + 0.6, o: 1, draw: () => <IslandView pose={{ cam: camIn(t), pins: pinsAt(t) }} /> },
    { on: t >= a0 && t < b0 + 0.6, o: fadeIn(a0), draw: () => dive[0](t - a0, a1 - a0) },
    { on: t >= b0 && t < INTRO.back + 0.6, o: fadeIn(b0), draw: () => dive[1](t - b0, b1 - b0) },
    { on: t >= INTRO.back, o: fadeIn(INTRO.back), draw: () => <IslandView pose={{ cam: camBack(t), pins: pinsAt(t, true), light: 0.55 }} /> },
  ];
  const dim = 0.55 * ease((t - INTRO.name + 0.4) / 0.6);
  return (
    <AbsoluteFill style={{ background: "#07090c", overflow: "hidden" }}>
      {layers.map((l, i) => (l.on ? <AbsoluteFill key={i} style={{ opacity: l.o }}>{l.draw()}</AbsoluteFill> : null))}
      {t < o0 + 0.4 ? CASES.map((c, i) => <Label key={c.id} c={c} i={i} t={t} cam={camIn(t)} />) : null}
      <AbsoluteFill style={{ background: "#000", opacity: dim }} />
      <Vignette />
      {t >= INTRO.name ? <Wordmark typed={typedCount(NAME_TIMES, t - INTRO.name)} stamp={(t - INTRO.stamp) / 0.14} /> : null}
      <Grain frame={f} strength={0.06} />
    </AbsoluteFill>
  );
}
