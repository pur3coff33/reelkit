// An original budots beat for chases and gags: 140 BPM, four on the floor, tumbling drums and the high "tiw-tiw" lead. Written
// here so no one's recording is used. → assets/sound/budots.mp3, 8 bars (13.7 s), starting on the drop
//   npx tsx apps/moto-tips/lib/budots.ts
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import ff from "ffmpeg-static";
import { bass, clap, hat, hz, kick, Mix, SR } from "../../../src/kit/music/synth";

const BEAT = 60 / 140, S16 = BEAT / 4, BARS = 8, m = new Mix(BARS * 4 * BEAT);
/** The lead: a thin square that slides into each note and wobbles, with a chirp at the front. */
function tiw(from: number, to: number, seconds: number) {
  const b = new Float32Array(Math.round(seconds * SR)); let p = 0;
  for (let i = 0; i < b.length; i++) { const t = i / SR, f = (to + (from - to) * Math.exp(-t * 38)) * (1 + 0.55 * Math.exp(-t * 90)) * (1 + 0.012 * Math.sin(t * 46)); p += f / SR; const s = Math.sin(2 * Math.PI * p); b[i] = (0.55 * Math.tanh(s * 3.2) + 0.45 * s) * Math.min(1, t / 0.003) * Math.exp(-t * 5) * Math.min(1, (b.length - i) / 500); }
  return b;
}
/** A hand drum: a falling note with a slap. */
function tom(f: number) { const b = new Float32Array(Math.round(0.2 * SR)); let p = 0; for (let i = 0; i < b.length; i++) { const t = i / SR; p += (f * (1 + 0.9 * Math.exp(-t * 45))) / SR; b[i] = Math.sin(2 * Math.PI * p) * Math.exp(-t * 19) * Math.min(1, (b.length - i) / 400); } return b; }

const RIFF: (string | 0)[][] = [ // sixteenths; A minor
  ["A5", 0, "A5", "C6", 0, "A5", 0, "E6", 0, "D6", "C6", 0, "A5", 0, "G5", 0],
  ["A5", 0, "A5", "C6", 0, "D6", 0, "E6", 0, "G6", "E6", 0, "D6", "C6", "D6", 0],
  ["E6", "E6", 0, "E6", "G6", 0, "E6", 0, "D6", "D6", 0, "D6", "E6", 0, "C6", 0],
  ["A5", 0, "C6", 0, "D6", "D6", 0, "C6", "A5", "A5", "C6", "A5", "G5", 0, "A5", 0],
];
const ROOT = ["A1", "A1", "F1", "G1"], DRUM = [0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 2, 0, 3, 3], kicks: number[] = []; let last = hz("A5");
for (let bar = 0; bar < BARS; bar++) {
  const at = bar * 4 * BEAT, r = hz(ROOT[bar % 4]);
  for (let q = 0; q < 4; q++) { kicks.push(at + q * BEAT); m.add(bass(r * (q === 3 ? 1.5 : 1), BEAT * 0.45), at + (q + 0.5) * BEAT, 0.75); m.add(hat(true), at + (q + 0.5) * BEAT, 0.3, 0.2); }
  DRUM.forEach((d, i) => { if (d) m.add(tom([0, 190, 255, 330][d]), at + i * S16, 0.5, d === 2 ? 0.35 : -0.3, 0.06); });
  RIFF[bar % 4].forEach((n, i) => { if (!n) return; const f = hz(n); m.add(tiw(last, f, S16 * 1.7), at + i * S16, 0.3, i % 2 ? 0.25 : -0.25, 0.14); last = f; });
}
m.duck(kicks, 0.5, 0.16);
for (const k of kicks) m.add(kick(1.2), k, 0.95);
for (let b = 0; b < BARS * 4; b++) { if (b % 2) m.add(clap(), b * BEAT, 0.42, 0, 0.1); for (let i = 0; i < 4; i++) m.add(hat(), (b + i / 4) * BEAT, i === 2 ? 0 : 0.16, -0.2); }
m.finish(0.02);
const out = "apps/moto-tips/assets/sound/budots.mp3"; m.write(`${out}.wav`); execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-i", `${out}.wav`, "-b:a", "192k", out]); rmSync(`${out}.wav`); console.log("wrote", out);
