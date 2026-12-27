// The film's own music, in B flat: an upright piano on the offbeats over a plucked double bass, the easy walk of a radio in a carinderia. Two harp notes
// (F, B flat) are the delivery app's "ting", so an order sounds like the tune. The band stops when the engine does and starts with the twist of the
// throttle; it stops dead on "Teka.", plays slow strings for the one who gets the lunch, and leaves his three seconds empty.
//   npx tsx apps/moto-mini-documentaries/films/click/score.ts  → out/click/score.wav
import { instrument } from "../../../../src/kit/music/sampler";
import { Session } from "../../../../src/kit/music/studio";
import { clap, hat, kick, writeWav } from "../../../../src/kit/music/synth";
import { AT, CUTS, SECONDS } from "./cues";
import { W } from "./timing.gen";

type Bar = [bass: string[], tones: string[], tune: string[]]; // four bass beats, the offbeat chord, a harp phrase
const Bb: Bar = [["A#1", "D2", "F2", "D2"], ["A#3", "D4", "F4"], ["F4", "A#4", "D5"]], Gm: Bar = [["G1", "A#1", "D2", "A#1"], ["A#3", "D4", "G4"], ["D5", "A#4", "G4"]], Eb: Bar = [["D#2", "G2", "A#2", "G2"], ["A#3", "D#4", "G4"], ["G4", "A#4", "D#5"]], Fa: Bar = [["F2", "A2", "C3", "A2"], ["A3", "C4", "F4"], ["C5", "A4", "F4"]], Cm: Bar = [["C2", "D#2", "G2", "D#2"], ["C4", "D#4", "G4"], ["D#5", "C5", "G4"]];
type Act = { from: number; play: "walk" | "full" | "hush" | "slow" | "none"; bars: Bar[]; tune?: boolean; strings?: boolean };
const LOOP = [Bb, Gm, Eb, Fa], ACTS: Act[] = [
  { from: 0.5, play: "walk", bars: [Bb, Gm] }, { from: CUTS.mapa, play: "walk", bars: [Eb, Fa], tune: true }, { from: CUTS.biro, play: "full", bars: LOOP, tune: true }, { from: CUTS.y15, play: "full", bars: LOOP }, { from: CUTS.bagay, play: "walk", bars: [Eb, Fa] },
  { from: AT.off, play: "none", bars: LOOP }, { from: AT.twist + 0.12, play: "full", bars: [Bb, Eb] }, { from: CUTS.tatlo, play: "hush", bars: [Gm, Eb] }, { from: CUTS.upuan, play: "full", bars: LOOP, tune: true }, { from: CUTS.y18, play: "full", bars: LOOP },
  { from: CUTS.y20, play: "hush", bars: [Gm, Cm] }, { from: AT.swap, play: "walk", bars: [Eb, Fa] }, { from: CUTS.hpi, play: "full", bars: LOOP }, { from: CUTS.cebu, play: "full", bars: [Eb, Bb, Cm, Fa], strings: true }, { from: CUTS.fee, play: "none", bars: LOOP },
  { from: CUTS.y22, play: "full", bars: LOOP, tune: true }, { from: CUTS.y26, play: "full", bars: [Eb, Fa, Gm, Fa], tune: true }, { from: CUTS.may, play: "full", bars: LOOP, tune: true, strings: true }, { from: W.teka[0] - 0.04, play: "none", bars: LOOP },
  { from: CUTS.dito, play: "hush", bars: [Eb] }, { from: CUTS.para, play: "none", bars: LOOP }, { from: AT.flip, play: "slow", bars: [Bb, Gm, Eb, Fa], strings: true }, { from: W.pahinga[2] - 0.1, play: "none", bars: LOOP }, { from: CUTS.ikaw, play: "full", bars: LOOP, tune: true }, { from: SECONDS - 1.5, play: "none", bars: LOOP },
];

async function main() {
  const beat = 60 / 98, room = (mix: number) => ({ seconds: 1.2, mix, gap: 0.012 });
  const [bass, keys, harp, strings, cello] = await Promise.all([instrument("Strings/Solo Contrabass/Pizz"), instrument("Keys/Upright Nr1", /_(pp|mf)_/), instrument("Strings/Harp"), instrument("Strings/Violin Section/susVib"), instrument("Strings/Cello Section/susvib")]);
  const s = new Session(SECONDS, 23), low = s.stem("bass", { lufs: -20, high: 1800, warmth: 0.5, hall: room(0.06), loose: { time: 0.006, velocity: 0.08 } }), piano = s.stem("piano", { lufs: -22, low: 110, high: 5200, hall: room(0.18), loose: { time: 0.008, velocity: 0.1 } });
  const top = s.stem("harp", { lufs: -25, low: 200, high: 8000, hall: room(0.35), loose: { time: 0.008, velocity: 0.08 } }), warm = s.stem("strings", { lufs: -25, low: 120, high: 5000, hall: { seconds: 2, mix: 0.4, gap: 0.02 }, loose: { time: 0.012, velocity: 0.06 } }), drums = s.stem("drums", { lufs: -23, hall: { seconds: 0.5, mix: 0.1, gap: 0.01 } });
  const ting = (t: number, v = 0.75) => { top.note(harp, "F5", t, 0.8, v); top.note(harp, "A#5", t + 0.13, 1.6, v); }, chord = (t: number, d: number, v = 0.7) => { low.note(bass, "A#1", t, 1.4, 0.9); for (const n of ["A#2", "F3", "D4", "A#4"]) piano.note(keys, n, t, d, v); };
  let zero = ACTS[0].from;
  ACTS.forEach((a, i) => {
    const end = ACTS[i + 1]?.from ?? SECONDS; if (i && ACTS[i - 1].play === "none") zero = a.from; if (a.play === "none") return;
    for (let b = Math.ceil((a.from - zero) / beat - 0.02), first = b; zero + b * beat < end - 0.06; b++) {
      const t = zero + b * beat, n = b - first, q = n % 4, half = t + beat * 0.56, [B, C, T] = a.bars[Math.floor(n / 4) % a.bars.length], room = (x: number) => x < end - 0.05, left = Math.min(end - t, 4 * beat);
      if (a.strings && q === 0) { warm.note(strings, C[2], t, left, 0.45, { pan: 0.25 }); warm.note(strings, C[1], t, left, 0.4, { pan: 0.1 }); warm.note(cello, C[0], t, left, 0.45, { pan: -0.2 }); }
      if (a.play === "slow") { if (q % 2 === 0) { piano.note(keys, B[q].replace("1", "2"), t, 1.6, 0.42); piano.note(keys, C[2], t, 1.4, 0.45); } piano.note(keys, C[q % 2], half, 1, 0.32); if (q === 1) top.note(harp, T[2], t, 1.2, 0.4); continue; }
      if (a.play === "hush") { piano.note(keys, C[[2, 1, 0, 1][q]], t, 0.9, 0.38); if (q === 0) low.note(bass, B[0], t, 1.2, 0.65); continue; }
      low.note(bass, B[q], t, 0.42, q === 0 ? 0.9 : 0.7); if (q === 3 && room(half)) low.note(bass, B[2], half, 0.25, 0.5);
      if (room(half)) for (const k of C) piano.note(keys, k, half, 0.16, q % 2 ? 0.62 : 0.52);
      if (a.tune && Math.floor(n / 4) % 2 === 1 && q < 3) top.note(harp, T[q], q === 1 ? half : t, 0.8, 0.6, { pan: 0.25 });
      if (a.play === "full") { if (q === 0 || q === 2) drums.add(kick(), t, q ? 0.6 : 0.75); if (q % 2 && room(t)) drums.add(clap(), t, 0.22); if (room(half)) drums.add(hat(), half, 0.13, 0.25); drums.add(hat(), t, 0.05, -0.2); } else drums.add(hat(), t, 0.06, 0.25);
    }
  });
  for (const t of [AT.ping, CUTS.ting + 0.02]) ting(t, 0.85); ting(AT.libre + 0.05, 0.7); chord(AT.libre + 0.05, 1.2, 0.55); ting(AT.flip, 0.5); chord(SECONDS - 1.5, 1.6, 0.6);
  const m = s.master({ target: -18, fade: 0.25, ceilingDb: -2 }); writeWav("apps/moto-mini-documentaries/out/click/score.wav", m.L, m.R); console.log(`${(60 / beat).toFixed(1)} BPM, ${m.loudness.toFixed(1)} LUFS, limiter ${m.reduced.toFixed(1)} dB`);
}
main().catch((e) => { console.error(e); process.exit(1); });
