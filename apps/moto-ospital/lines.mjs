// The part of each voice take that has words in it, and how loud it is 30 times a second (0..1; the heads move with the
// words). node apps/moto-ospital/lines.mjs → lines.gen.ts. Run it after voice.ts.
import { execFileSync } from "node:child_process"; import { readdirSync, writeFileSync } from "node:fs"; import ff from "ffmpeg-static";
const A = "apps/moto-ospital/", dir = `${A}out/voice/raw/`, LEVELS = {}, TRIM = {};
for (const f of readdirSync(dir)) {
  const id = f.slice(0, -4), b = execFileSync(ff, ["-loglevel", "error", "-i", dir + f, "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], { maxBuffer: 1e8 });
  const rms = (ms) => { const n = 48 * ms, v = []; for (let i = 0; i + n <= b.length; i += n) { let s = 0; for (let k = 0; k < n; k += 2) s += b.readInt16LE(i + k) ** 2; v.push(Math.sqrt((s * 2) / n)); } return v; };
  const v = rms(1000 / 30), top = Math.max(...v); LEVELS[id] = v.map((x) => Math.round((x / top) * 100) / 100);
  // Words: anything within 32 dB of the loudest moment that lasts over 0.15 s (a click before the line does not count).
  const fine = rms(20), peak = Math.max(...fine), runs = []; fine.forEach((x, i) => { if (x < peak * 0.025) return; const r = runs.at(-1); if (r && i - r[1] <= 9) r[1] = i; else runs.push([i, i]); });
  const words = runs.filter(([p, q], i) => q - p >= 7 || (i > 0 && p - runs[i - 1][1] < 18 && runs[i - 1][1] - runs[i - 1][0] >= 7)); TRIM[id] = [Math.max(0, words[0][0] * 0.02 - 0.05), Math.min(fine.length * 0.02, words.at(-1)[1] * 0.02 + 0.14)].map((x) => Math.round(x * 100) / 100);
}
writeFileSync(`${A}lines.gen.ts`, `// Written by lines.mjs.\nexport const TRIM: Record<string, [number, number]> = ${JSON.stringify(TRIM)};\nexport const LEVELS: Record<string, number[]> = ${JSON.stringify(LEVELS)};\n`); console.log(TRIM);
