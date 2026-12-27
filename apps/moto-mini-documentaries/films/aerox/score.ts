// The film's own music: a swung walk in E dorian for bass, brushed-light drums, an upright piano and a flute, about 104 BPM. Two ideas of its own: "the ramp", plucked
// violins that run up a scale without a step whenever the belt climbs (and slide down when it drops), and "the steps", three separate notes for the three downshifts.
//   npx tsx apps/moto-mini-documentaries/films/aerox/score.ts  → out/aerox/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Chord = { walk: string[]; keys: string[] };
const Em: Chord = { walk: ["E2", "G2", "B2", "C#3"], keys: ["G3", "B3", "D4"] }, A7: Chord = { walk: ["A2", "G2", "E2", "C#2"], keys: ["G3", "C#4", "E4"] }, Cj: Chord = { walk: ["C2", "E2", "G2", "A2"], keys: ["G3", "B3", "E4"] }, B7: Chord = { walk: ["B1", "D#2", "F#2", "A2"], keys: ["A3", "D#4", "F#4"] }, G: Chord = { walk: ["G2", "B2", "D3", "B2"], keys: ["G3", "B3", "D4"] }, D: Chord = { walk: ["D2", "F#2", "A2", "C3"], keys: ["F#3", "A3", "D4"] };
type Act = { from: number; play: "none" | "ticks" | "hush" | "walk" | "tight" | "lift" | "sneak"; bars: Chord[]; hats?: number; flute?: number };
const ACTS: Act[] = [
  { from: 0, play: "ticks", bars: [Em] }, { from: W.hook[2] - 0.1, play: "none", bars: [Em] }, { from: CUTS.clutch - 0.05, play: "walk", bars: [Em, A7] }, { from: CUTS.ano, play: "hush", bars: [Em, Cj] },
  { from: CUTS.y97 - 0.05, play: "walk", bars: [Em, A7, Cj, B7], flute: 1 }, { from: AT.stuck, play: "none", bars: [Em] }, { from: CUTS.d97 - 0.05, play: "walk", bars: [Em, A7] }, { from: CUTS.later - 0.05, play: "lift", bars: [G, D, Em, A7], hats: 1, flute: 1 },
  { from: CUTS.loob - 0.05, play: "hush", bars: [Em, Cj] }, { from: CUTS.hagdan - 0.05, play: "walk", bars: [Em, A7] }, { from: AT.hindi, play: "none", bars: [Em] }, { from: CUTS.s18 - 0.05, play: "lift", bars: [Em, A7, G, D], hats: 1, flute: 1 },
  { from: CUTS.y21 - 0.05, play: "lift", bars: [Cj, D, Em, A7], hats: 1 }, { from: CUTS.likod - 0.05, play: "hush", bars: [Em, B7] }, { from: CUTS.aerial - 0.05, play: "tight", bars: [Em, Em, Cj, B7] }, { from: W.clark[3] - 0.1, play: "none", bars: [Em] },
  { from: CUTS.bago - 0.05, play: "lift", bars: [G, D, Em, Cj], hats: 1, flute: 1 }, { from: CUTS.sp - 0.05, play: "walk", bars: [Em, A7, Cj, B7], hats: 1 }, { from: CUTS.y26 - 0.05, play: "lift", bars: [Cj, D, Em, A7], hats: 1, flute: 1 }, { from: CUTS.balik, play: "hush", bars: [Em] },
  { from: CUTS.motor - 0.05, play: "walk", bars: [Em, A7] }, { from: AT.press - 0.15, play: "none", bars: [Em] }, { from: CUTS.hatak - 0.05, play: "lift", bars: [G, D], hats: 1, flute: 1 }, { from: CUTS.wgear, play: "hush", bars: [Em, Cj] }, { from: CUTS.baitang, play: "none", bars: [Em] },
  { from: CUTS.tayo + 0.1, play: "sneak", bars: [Em] }, { from: AT.toss, play: "none", bars: [Em] }, { from: CUTS.dagdag, play: "sneak", bars: [Em] }, { from: AT.tag - 0.05, play: "none", bars: [Em] }, { from: AT.rise, play: "lift", bars: [G, D], hats: 1, flute: 1 },
  { from: CUTS.ikaw - 0.05, play: "walk", bars: [Em, A7] }, { from: AT.press2 - 0.1, play: "none", bars: [Em] },
];
const TUNE: Record<number, [number, string, number][]> = { 0: [[0, "B4", 0.6], [1, "D5", 0.25], [1.64, "E5", 1.1]], 1: [[0.64, "C#5", 0.3], [1, "B4", 0.3], [1.64, "A4", 0.3], [2, "G4", 1]], 2: [[0, "G4", 0.3], [0.64, "A4", 0.3], [1, "B4", 0.8], [2.64, "E5", 0.8]], 3: [[0.64, "D5", 0.3], [1, "B4", 0.3], [1.64, "A4", 0.3], [2, "B4", 1.2]] };
const RAMP = ["E3", "F#3", "G3", "A3", "B3", "C#4", "D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G5", "A5", "B5"];

async function main() {
  const A = CUTS.clutch, B = CUTS.bago, N = 4 * Math.round((B - A) / 0.5769 / 4), beat = (B - A) / N, at = (b: number) => A + b * beat, room = (mix: number) => ({ seconds: 1.1, mix, gap: 0.012 }), SW = 0.64;
  const [bass, violin, keys, flute] = await Promise.all([instrument("Strings/Solo Contrabass/Pizz"), instrument("Strings/Violin Section/Pizz"), instrument("Keys/Upright Nr1", /_(pp|mf)_/), instrument("Woodwinds/Flute/susNV")]);
  const s = new Session(SECONDS, 41), low = s.stem("bass", { lufs: -19.5, high: 1900, warmth: 0.5, hall: room(0.07), loose: { time: 0.006, velocity: 0.1 } }), top = s.stem("violins", { lufs: -24, low: 160, high: 7000, hall: room(0.35), loose: { time: 0.006, velocity: 0.1 } });
  const piano = s.stem("piano", { lufs: -23.5, low: 90, high: 6000, hall: room(0.22), loose: { time: 0.008, velocity: 0.1 } }), wind = s.stem("flute", { lufs: -25, low: 250, high: 8000, hall: room(0.38), loose: { time: 0.01, velocity: 0.1 } }), drums = s.stem("drums", { lufs: -23, hall: { seconds: 0.5, mix: 0.12, gap: 0.01 } });
  const hit = (t: number, v = 1) => { low.note(bass, "E2", t, 1.6, 0.95 * v); for (const [n, g] of [["E2", 0.9], ["B2", 0.6], ["G3", 0.55], ["D4", 0.5]] as const) piano.note(keys, n, t, 2.2, g * v); drums.add(kick(1.2), t, 0.9 * v); };
  /** The ramp: a scale run from step `a` to step `b` in `d` seconds, ever quicker. */
  const ramp = (t: number, d: number, a: number, b: number, v = 0.6) => { const n = Math.abs(b - a); for (let i = 0; i <= n; i++) top.note(violin, RAMP[a + Math.sign(b - a) * i], t + d * (i / n) ** 0.85, 0.22, v * (0.75 + 0.35 * (i / n)), { pan: -0.3 + (0.6 * i) / n }); };
  const step = (t: number, i: number, down = false) => { const n = (down ? ["B3", "G3", "E3"] : ["E3", "G3", "B3"])[i], o = (down ? ["B4", "G4", "E4"] : ["E4", "G4", "B4"])[i]; piano.note(keys, n, t, 0.7, 0.85); piano.note(keys, o, t, 0.7, 0.6); top.note(violin, o, t, 0.3, 0.8); low.note(bass, down ? ["B2", "G2", "E2"][i] : ["E2", "G2", "B2"][i], t, 0.4, 0.9); };
  AT.press0.forEach((a, i) => step(a, i, true)); hit(CUTS.clutch, 0.75); AT.flips.forEach((a, i) => piano.note(keys, ["E5", "D5", "B4", "A4", "G4", "E4"][i], a, 0.5, 0.55)); ramp(CUTS.flick + 0.05, AT.flips[5] - CUTS.flick, 14, 2, 0.35);
  ramp(CUTS.ikot + 0.1, CUTS.sikip - CUTS.ikot, 0, 9, 0.45); ramp(AT.climb, 1.3, 7, 18, 0.7); AT.hops.forEach((a, i) => { piano.note(keys, ["E3", "G3", "B3", "E4"][i], a + 0.27, 0.3, 0.7); }); ramp(CUTS.rampa + 0.05, CUTS.pasya - CUTS.rampa - 0.3, 0, 14, 0.6);
  hit(CUTS.bago, 1.05); ramp(AT.push, 0.8, 4, 12, 0.6); step(AT.press, 0, true); ramp(AT.open, CUTS.baba - AT.open, 14, 6, 0.55); ramp(AT.drop + 0.1, 0.8, 8, 0, 0.6); ramp(AT.rpm, 1.1, 3, 17, 0.75); hit(CUTS.hatak, 0.9);
  AT.steps.forEach((a, i) => step(a, i)); AT.down.forEach((a, i) => step(a, i, true)); hit(AT.rise, 0.9); step(AT.press2, 0, true); hit(AT.press2 + 0.34, 0.7);
  for (let b = -8; at(b) < SECONDS - 0.4; b++) {
    const t = at(b); if (t < 0.15) continue; let i = 0; while (i + 1 < ACTS.length && t >= ACTS[i + 1].from) i++;
    const a = ACTS[i], first = Math.ceil((a.from - A) / beat - 1e-6), n = b - first, q = ((b % 4) + 4) % 4, bar = Math.max(0, Math.floor((b - first) / 4)), C = a.bars[bar % a.bars.length], swing = t + SW * beat;
    if (a.play === "none") continue;
    if (a.play === "ticks") { drums.add(hat(), t, 0.14, 0.2); low.note(bass, q % 2 ? "B1" : "E2", t, 0.35, 0.6); continue; }
    if (a.play === "hush") { if (q % 2 === 0) low.note(bass, C.walk[q], t, 0.5, 0.6); if (q === 1) for (const k of C.keys) piano.note(keys, k, swing, 0.35, 0.3); drums.add(hat(), t, q % 2 ? 0.1 : 0.05, 0.2); continue; }
    if (a.play === "sneak") { const line = ["E2", "G2", "A2", "A#2", "B2", "A#2", "A2", "G2"]; low.note(bass, line[n % 8], t, 0.35, 0.85); if (n % 2) wind.note(flute, ["B4", "A#4", "A4", "G4"][(n >> 1) % 4], swing, 0.16, 0.6); drums.add(hat(), swing, 0.08, 0.2); continue; }
    if (a.play === "tight") { for (const o of [0, 0.5]) low.note(bass, C.walk[0], t + o * beat, 0.2, o ? 0.5 : 0.85); drums.add(kick(), t, q % 2 ? 0.3 : 0.7); drums.add(hat(), t + 0.5 * beat, 0.12, 0.2); if (q === 3) for (const k of C.keys) piano.note(keys, k, t, 0.3, 0.4); continue; }
    const big = a.play === "lift"; low.note(bass, C.walk[q], t, 0.45, q % 2 ? 0.72 : 0.9); if (q === 3) low.note(bass, C.walk[2], swing, 0.2, 0.45);
    for (const k of C.keys) { if (q === 0) piano.note(keys, k, swing, 0.28, big ? 0.55 : 0.42); if (q === 2 && big) piano.note(keys, k, t, 0.24, 0.45); if (q === 3 && !big) piano.note(keys, k, t, 0.2, 0.34); }
    if (q % 2 === 0) drums.add(kick(), t, q ? 0.45 : 0.7); else drums.add(clap(), t, big ? 0.3 : 0.2); drums.add(hat(), t, 0.1, 0.22); if (a.hats) drums.add(hat(), swing, 0.13, 0.22);
    if (a.flute && q === 0) for (const [o, note, d] of TUNE[bar % 4]) wind.note(flute, note, t + o * beat, d * beat, big ? 0.7 : 0.55, { pan: 0.2 });
  }
  const m = s.master({ target: -18, fade: 0.8, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/aerox/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
