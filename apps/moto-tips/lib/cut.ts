// Cuts out/<film>/voice/full-raw.wav into the script's lines, polishes them lightly, and writes films/<film>/timing.gen.ts:
// when each line plays, its captions, and `W`, when each caption phrase starts (the cues hang on it). The script is laid
// over the speech recognizer's words (words.json) letter by letter, so misheard words don't matter.
//   npx tsx apps/moto-tips/lib/cut.ts <film>        APP=apps/moto-mini-documentaries for a film of another app
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import ff from "ffmpeg-static";
import { parseWav } from "../../../src/kit/music/sampler";
import { floatWav, paceOf } from "../../../src/kit/voice/gemini";
import { type Script, spoken } from "./script";

const LEAD = 0.25, APP = process.env.APP ?? "apps/moto-tips";
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const say = (n: number): string => (n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? ONES[n % 10] : "") : n < 1000 ? `${ONES[Math.floor(n / 100)]}hundred${n % 100 ? say(n % 100) : ""}` : `${say(Math.floor(n / 1000))}thousand${n % 1000 ? say(n % 1000) : ""}`);
const flat = (s: string) => s.toLowerCase().replace(/(^|\s)['’]wag\b/g, " huwag").replace(/(\d)w\b/g, "$1doubleu").replace(/^\.(?=\d)/, "point").replace(/(\d),(\d{3})/g, "$1$2").replace(/\d+/g, (d) => say(Number(d))).replace(/[^a-z]/g, "");

/** For every letter of `a`, the letter of `b` it lies on (−1: none). Needleman–Wunsch. */
function align(a: string, b: string) {
  const n = a.length, m = b.length, D = new Int32Array((n + 1) * (m + 1)), w = m + 1, out = new Int32Array(n).fill(-1);
  for (let i = 1; i <= n; i++) D[i * w] = -i; for (let j = 1; j <= m; j++) D[j] = -j;
  const alike = (p: string, q: string) => p === q ? 2 : /^(ou|uo|ei|ie)$/.test(p + q) ? 1 : -1; // Tagalog spells o/u and e/i loosely
  const at = (i: number, j: number) => D[(i - 1) * w + j - 1] + alike(a[i - 1], b[j - 1]);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i * w + j] = Math.max(at(i, j), D[(i - 1) * w + j] - 1, D[i * w + j - 1] - 1);
  for (let i = n, j = m; i > 0 && j > 0; ) { if (D[i * w + j] === at(i, j)) { if (alike(a[i - 1], b[j - 1]) > 0) out[i - 1] = j - 1; i--; j--; } else if (D[i * w + j] === D[(i - 1) * w + j] - 1) i--; else j--; }
  return out;
}

async function main() {
  const id = process.argv[2], dir = `${APP}/out/${id}/voice`, { script } = (await import(`../../../${APP}/films/${id}/script`)) as { script: Script };
  const w = parseWav(readFileSync(`${dir}/full-raw.wav`)), x = w.channels[0], R = w.rate, hop = R / 100, env = Float32Array.from({ length: Math.floor(x.length / hop) }, (_, k) => { let p = 0; for (let i = k * hop; i < (k + 1) * hop; i++) p = Math.max(p, Math.abs(x[i | 0])); return p; });
  const heard = (JSON.parse(readFileSync(`${dir}/words.json`, "utf8")).segments as { words: { w: string; s: number; e: number }[] }[]).flatMap((s) => s.words).map((h) => ({ ...h, f: flat(h.w.trim()) }));
  // Each heard letter's time, spread through its word.
  const B = heard.map((h) => h.f).join(""), time = heard.flatMap((h) => [...h.f].map((_, k) => h.s + ((h.e - h.s) * k) / h.f.length));
  const phrases = script.map((l) => l.say.split("|").map((p) => p.trim())), A = phrases.flat().map(flat).join(""), on = align(A, B); let hit = 0; on.forEach((j) => { if (j >= 0) hit++; });
  console.log(`matched ${((100 * hit) / A.length).toFixed(0)} % of the letters`); if (hit < 0.75 * A.length) throw new Error("the recognizer heard something else: read words.txt");
  // A phrase starts at its first matched letter, less the letters before it.
  let c = 0; const start: number[][] = [], end: number[] = [];
  for (const ph of phrases) { start.push(ph.map((p) => { const n = flat(p).length; let k = 0; while (k < n && on[c + k] < 0) k++; const t = k < n ? time[on[c + k]] - 0.055 * k : NaN; c += n; return t; })); let k = c - 1; while (on[k] < 0) k--; end.push(time[on[k]] + 0.1); }
  const quiet = (a: number, b: number) => { let best = a, low = 1e9; for (let k = Math.floor(a * 100); k <= Math.max(Math.floor(a * 100), Math.floor(b * 100) - 6); k++) { let s = 0; for (let j = 0; j < 6; j++) s += env[k + j] ?? 0; if (s < low) { low = s; best = k / 100 + 0.03; } } return best; };
  const cut = [Math.max(0, start[0][0] - 0.5), ...script.slice(1).map((_, i) => quiet(end[i], start[i + 1][0] + 0.12)), Math.min(x.length / R, end[end.length - 1] + 0.6)];
  let cur = LEAD; const lines: string[] = [], caps: string[] = [], W: string[] = [];
  script.forEach((l, i) => {
    let a = Math.floor(cut[i] * 100), b = Math.floor(cut[i + 1] * 100); while (a < b && env[a] < 0.013) a++; while (b > a && !(env[b] >= 0.013)) b--; const t0 = Math.max(cut[i], a / 100 - 0.06), t1 = Math.min(cut[i + 1], b / 100 + 0.14), dur = t1 - t0, raw = `${dir}/${l.id}-raw.wav`;
    writeFileSync(raw, floatWav(x.slice(Math.round(t0 * R), Math.round(t1 * R)), R));
    execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-i", raw, "-af", "highpass=f=80,acompressor=threshold=-22dB:ratio=2:attack=15:release=140:makeup=3,afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse", "-ar", "48000", "-ac", "1", `${dir}/${l.id}.wav`]);
    const st = start[i].map((s, k) => cur + (k ? s - t0 : 0.05)), ph = l.cap.split("|"), p = paceOf(spoken(l), dur); if (ph.length !== st.length || st.some((s, k) => !(s >= (st[k - 1] ?? 0)))) throw new Error(`${l.id}: ${ph.length} captions, ${st.length} phrases at ${st}`);
    ph.forEach((s, k) => caps.push(`  { from: ${(k ? st[k] - 0.04 : cur).toFixed(2)}, to: ${(k + 1 < ph.length ? st[k + 1] - 0.04 : cur + dur + 0.1).toFixed(2)}, text: ${JSON.stringify(s)} },`));
    W.push(`  ${l.id}: [${st.map((s) => s.toFixed(2)).join(", ")}],`); lines.push(`  { id: "${l.id}", file: "out/${id}/voice/${l.id}.wav", from: ${cur.toFixed(3)}, to: ${(cur + dur).toFixed(3)} },`);
    console.log(`${cur.toFixed(2).padStart(6)}–${(cur + dur).toFixed(2)} ${l.id.padEnd(8)} ${p.wps.toFixed(1)} w/s${p.flag ? " " + p.flag : ""} | ${ph.map((s, k) => `${st[k].toFixed(2)} ${s}`).join(" | ")}`); cur += dur + l.gap;
  });
  const S = Math.ceil(cur * 2) / 2;
  writeFileSync(`${APP}/films/${id}/timing.gen.ts`, `// Written by lib/cut.ts from the narrator's take.\nexport const SECONDS = ${S};\nexport const VOICE = [\n${lines.join("\n")}\n] as const;\n/** When each caption phrase of a line starts. */\nexport const W = {\n${W.join("\n")}\n} as const;\nexport const CAPTIONS: { from: number; to: number; text: string }[] = [\n${caps.join("\n")}\n];\n`);
  console.log("seconds", S);
}
main().catch((e) => { console.error(e); process.exit(1); });
