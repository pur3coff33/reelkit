// The film's own music, in A major, a slow shuffle: a harp strummed like a rondalla guitar, a plucked double bass, cellos, later a rockabilly
// walk. It weighs what the scale weighs: the bike alone is one harp, and every load that lands on the tray adds a player; when the loads fly off
// they leave one by one. Bowed strings are kept for the family, the only thing that isn't on the scale. The grid lands on the sidecar and the cafe racer.
//   npx tsx apps/moto-mini-documentaries/films/pantra/score.ts  → out/pantra/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Bar = [root: string, fifth: string, tones: [string, string, string, string]];
const A1: Bar = ["A1", "E2", ["A3", "C#4", "E4", "A4"]], D: Bar = ["D2", "A2", ["A3", "D4", "F#4", "A4"]], E: Bar = ["E1", "B1", ["G#3", "B3", "E4", "G#4"]], Fm: Bar = ["F#1", "C#2", ["A3", "C#4", "F#4", "A4"]], Bm: Bar = ["B1", "F#2", ["B3", "D4", "F#4", "B4"]];
type Act = { from: number; play: "alone" | "road" | "stop" | "sneak" | "hush" | "rock" | "home"; bars: Bar[]; /** players: 1 harp, 2 bass, 3 cellos, 4 drum and hat, 5 clap, 6 violins */ n?: number };
const V = [A1, Fm, D, E], U = [D, A1, Bm, E];
const ACTS: Act[] = [
  { from: 0, play: "alone", bars: [A1] }, { from: CUTS.hula - 0.05, play: "stop", bars: [A1] }, { from: CUTS.pila, play: "road", bars: V, n: 4 }, { from: CUTS.sidecar, play: "road", bars: [A1], n: 1 },
  { from: AT.side, play: "road", bars: [A1], n: 2 }, { from: AT.driver, play: "road", bars: [A1], n: 3 }, { from: AT.five[0], play: "road", bars: [D], n: 5 }, { from: AT.bag, play: "road", bars: [E], n: 6 }, { from: CUTS.lahat, play: "stop", bars: [A1] },
  { from: CUTS.limang, play: "road", bars: [D, A1], n: 6 }, { from: CUTS.papel, play: "sneak", bars: [A1] }, { from: AT.stamp, play: "stop", bars: [A1] }, { from: CUTS.paano, play: "road", bars: V, n: 3 }, { from: CUTS.shock, play: "road", bars: U, n: 4 },
  { from: CUTS.makina, play: "road", bars: V, n: 5 }, { from: CUTS.bakit, play: "hush", bars: [Fm, D] }, { from: CUTS.mapa, play: "road", bars: [Bm, E, A1, Fm], n: 5 }, { from: CUTS.tangke, play: "road", bars: U, n: 3 }, { from: CUTS.noon, play: "hush", bars: [Fm, D] },
  { from: CUTS.uwi, play: "hush", bars: [D, E] }, { from: CUTS.cg, play: "road", bars: V, n: 5 }, { from: CUTS.bore, play: "sneak", bars: [A1] }, { from: CUTS.d76, play: "road", bars: V, n: 6 }, { from: CUTS.karibal, play: "sneak", bars: [A1] },
  { from: CUTS.isip, play: "road", bars: [E], n: 6 }, { from: AT.off[0], play: "road", bars: [E], n: 3 }, { from: AT.off[3], play: "alone", bars: [E] }, { from: AT.sideOff, play: "stop", bars: [A1] }, { from: CUTS.ayun, play: "rock", bars: [A1, A1, D, E] },
  { from: CUTS.deliver, play: "road", bars: [D, E], n: 3 }, { from: CUTS.racer, play: "rock", bars: [A1] }, { from: CUTS.dalawa, play: "sneak", bars: [A1] }, { from: CUTS.tasa, play: "stop", bars: [A1] }, { from: CUTS.bigat, play: "home", bars: [Fm, D, A1, E] }, { from: CUTS.kayo, play: "home", bars: [D, E] }, { from: CUTS.huli, play: "alone", bars: [A1] }, { from: SECONDS - 1.2, play: "stop", bars: [A1] },
];
async function main() {
  const A = AT.side, B = CUTS.ayun + 0.12, N = Math.round((B - A) / (60 / 96) / 4) * 4, beat = (B - A) / N, at = (b: number) => A + b * beat, room = (mix: number) => ({ seconds: 1.2, mix, gap: 0.012 }), late = 2 / 3;
  const [bass, cello, harp, violin, bowC, bowV] = await Promise.all([instrument("Strings/Solo Contrabass/Pizz"), instrument("Strings/Cello Section/pizzT"), instrument("Strings/Harp"), instrument("Strings/Violin Section/Pizz"), instrument("Strings/Cello Section/susvib"), instrument("Strings/Viola Section/susvib")]);
  const s = new Session(SECONDS, 41), low = s.stem("bass", { lufs: -20, high: 2000, warmth: 0.5, hall: room(0.07), loose: { time: 0.006, velocity: 0.08 } }), hp = s.stem("harp", { lufs: -21, low: 110, high: 8000, hall: room(0.2), loose: { time: 0.007, velocity: 0.1 } }), mid = s.stem("cellos", { lufs: -25, low: 90, high: 5000, hall: room(0.2), loose: { time: 0.008, velocity: 0.1 } });
  const top = s.stem("violins", { lufs: -28, low: 220, high: 7000, hall: room(0.3), loose: { time: 0.008, velocity: 0.1 } }), bow = s.stem("bows", { lufs: -24, low: 90, high: 6500, hall: { seconds: 1.8, mix: 0.35, gap: 0.02 }, loose: { time: 0.015, velocity: 0.06 } }), drums = s.stem("drums", { lufs: -22, hall: { seconds: 0.5, mix: 0.1, gap: 0.01 } });
  const strum = (t: number, K: readonly string[], v: number, len = 1.1, up = false) => (up ? [...K].reverse() : K).forEach((n, i) => hp.note(harp, n, t + i * 0.016, len, v * (1 - 0.08 * i), { pan: 0.12 }));
  const land = (t: number, v = 0.95, n = "A1") => { low.note(bass, n, t, 1.4, v); strum(t, ["A3", "C#4", "E4", "A4"], v * 0.8, 2); drums.add(kick(1.2), t, v); };
  for (const [t, v] of [[AT.side, 0.8], [AT.driver, 0.6], [AT.five[4], 0.75], [CUTS.lahat + 0.05, 1], [CUTS.pila + 0.08, 0.8], [CUTS.ayun + 0.12, 1], [CUTS.cg + 0.08, 0.7]] as const) land(t, v);
  for (const [t, n] of [[CUTS.tasa + 0.24, "A1"], [CUTS.tasa + 0.5, "E1"]] as const) low.note(bass, n, t, 0.5, 0.85); // two low steps under the coffee
  for (let b = -Math.ceil(A / beat); at(b) < SECONDS - 0.3; b++) {
    const t = at(b); if (t < 0.08) continue; let i = 0; while (i + 1 < ACTS.length && t >= ACTS[i + 1].from - 0.02) i++;
    const a = ACTS[i], first = Math.ceil((a.from - 0.02 - A) / beat - 1e-6), n = b - first, q = ((b % 4) + 4) % 4, [root, fifth, K] = a.bars[Math.floor(Math.max(0, n) / 4) % a.bars.length], off = t + late * beat;
    if (a.play === "stop") continue;
    if (a.play === "alone") { hp.note(harp, [K[0], K[2], K[1], K[2]][q], t, 1.4, q ? 0.5 : 0.62); if (q % 2) hp.note(harp, K[3], off, 1, 0.36); continue; }
    if (a.play === "sneak") { const walk = ["A1", "C2", "C#2", "E2", "F#2", "E2", "C#2", "C2"]; low.note(bass, walk[n % 8], t, 0.4, 0.85); if (n % 2) { strum(t, ["G3", "C#4"], 0.45, 0.35); } drums.add(hat(), off, 0.1, 0.25); continue; }
    if (a.play === "hush") { hp.note(harp, K[q], t, 1.8, 0.5); if (q === 0) low.note(bass, root, t, 1.6, 0.5); continue; }
    if (a.play === "home") { if (q % 4 === 0 || n === 0) { const d = Math.min(4 - q, 4) * beat + 0.15; bow.note(bowC, root.replace(/\d/, (x) => String(+x + 1)), t, d, 0.55, { pan: -0.2 }); bow.note(bowV, K[1], t, d, 0.5, { pan: 0.2 }); bow.note(bowV, K[2], t, d, 0.45, { pan: 0.05 }); low.note(bass, root, t, 1.5, 0.6); } hp.note(harp, K[q], t, 1.8, 0.55); if (q % 2) hp.note(harp, K[(q + 2) % 4], off, 1.2, 0.36); continue; }
    if (a.play === "rock") { const w = [root, K[1].replace(/\d/, "2"), fifth, "F#2"][q]; low.note(bass, w, t, 0.35, 0.92); low.note(bass, w, off, 0.18, 0.45); if (q % 2) { strum(t, K, 0.75, 0.4); drums.add(clap(), t, 0.36); } else drums.add(kick(), t, 0.85); strum(off, K.slice(1), 0.42, 0.25, true); drums.add(hat(), t, 0.12, 0.25); drums.add(hat(), off, 0.16, 0.25); if (q === 3) top.note(violin, K[3], off, 0.25, 0.6, { pan: 0.3 }); continue; }
    const m = a.n ?? 3; // the road: bass on one and three, strums on two and four, an answer from the cellos
    if (m >= 2 && q % 2 === 0) low.note(bass, q ? fifth : root, t, 0.7, q ? 0.72 : 0.92); if (m >= 2 && q === 3) low.note(bass, fifth, off, 0.3, 0.5);
    if (q % 2) strum(t, K, 0.6, 0.7); else hp.note(harp, K[q ? 1 : 0], t, 0.9, 0.5); strum(off, K.slice(2), 0.32, 0.4, true);
    if (m >= 3) { mid.note(cello, [K[0], K[1], K[2], K[1]][q], t, 0.35, q ? 0.5 : 0.7, { pan: -0.22 }); if (q === 1 || q === 3) mid.note(cello, K[0], off, 0.25, 0.4, { pan: -0.22 }); }
    if (m >= 4) { if (q % 2 === 0) drums.add(kick(), t, q ? 0.55 : 0.75); drums.add(hat(), off, 0.13, 0.25); } if (m >= 5 && q % 2) drums.add(clap(), t, 0.24); if (m >= 6) top.note(violin, q % 2 ? K[2] : K[3], q % 2 ? off : t, 0.25, 0.55, { pan: 0.3 });
  }
  land(SECONDS - 1.05, 0.7); void W;
  const m = s.master({ target: -18, fade: 0.5, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/pantra/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
