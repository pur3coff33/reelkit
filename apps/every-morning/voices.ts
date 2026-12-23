// The voice test: the whole script with its pauses, in a few casts, to compare by ear. npx tsx apps/every-morning/voices.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import ff from "ffmpeg-static";
import { parseWav } from "../../src/kit/music/sampler";
import { floatWav } from "../../src/kit/voice/gemini";
import { CHILD, SCRIPT } from "./timeline";

const OUT = "apps/every-morning/out/voice-test/";
const CASTS: [file: string, narrator: string, child: string][] = [
  ["A-one-voice", "theoddiefiles", "theoddiefiles"],
  ["B-same-narrator-with-child", "theoddiefiles", "leda"],
  ["C-woman-narrator-with-child", "sulafat", "leda"],
];
/** How loud the speech is, leaving out the silences. */
const level = (x: Float32Array) => {
  const p: number[] = [];
  for (let i = 0; i + 480 <= x.length; i += 480) { let s = 0; for (let j = 0; j < 480; j++) s += x[i + j] ** 2; p.push(s / 480); }
  const top = Math.max(...p), on = p.filter((v) => v > top / 300);
  return Math.sqrt(on.reduce((a, b) => a + b, 0) / on.length);
};
mkdirSync(OUT, { recursive: true });
for (const [file, narrator, child] of CASTS) {
  const parts: Float32Array[] = [];
  let rate = 0;
  for (const [id, , pause] of SCRIPT) {
    const w = parseWav(readFileSync(`apps/every-morning/out/voice-${CHILD.includes(id) ? child : narrator}/${id}.wav`)), x = w.channels[0];
    if (rate && rate !== w.rate) throw new Error(`${id}: ${w.rate} Hz, not ${rate}`);
    rate = w.rate;
    const g = 0.1 / level(x);
    parts.push(new Float32Array(Math.round(pause * rate)), x.map((v) => v * g));
  }
  const all = new Float32Array(parts.reduce((a, p) => a + p.length, 0) + rate);
  let at = 0, peak = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  for (const v of all) peak = Math.max(peak, Math.abs(v));
  const wav = `${OUT}${file}.wav`;
  writeFileSync(wav, floatWav(all.map((v) => v * Math.min(1, 0.95 / peak)), rate));
  execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-i", wav, "-b:a", "192k", `${OUT}${file}.mp3`]);
  console.log(file, (all.length / rate).toFixed(1), "s");
}
