// The words on the picture, and the finished film. npx tsx apps/every-morning/words.ts [still <t,…>]: draws each caption once (the
// looks' fonts, in a headless browser), then lays them over out/frames/ with the sound → out/every-morning-9x16.mp4.
// preview <fps>: over the frames there are, at that many a second → out/every-morning-preview.mp4.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import ff from "ffmpeg-static";
import { chromium } from "playwright";
import { LINES, SECONDS, at, end } from "./timeline";

const OUT = "apps/every-morning/out/", DIR = `${OUT}words/`, font = (f: string) => readFileSync(`src/kit/looks/fonts/${f}`).toString("base64");
type Word = { text: string; from: number; to: number; kind: "header" | "line" };
const HEADER = "Teleporting doesn’t move you.\nIt copies you.";
const words: Word[] = [{ text: HEADER, from: -1, to: 4.5, kind: "header" }, ...LINES.flatMap((l): Word[] => {
  const halves = l.caption.split("|"), long = halves.map((h) => h.length), all = long.reduce((a, b) => a + b, 0);
  let n = 0;
  return halves.map((text, i) => {
    const from = at(l.id, n / all) - 0.08;
    n += long[i];
    return { text, from, to: i < halves.length - 1 ? at(l.id, n / all) - 0.08 : end(l.id) + 0.35, kind: "line" };
  });
})];
// A line goes before the next one comes.
words.forEach((w, i) => { const next = words[i + 1]; if (i && next) w.to = Math.min(w.to, next.from); });

rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, w] of words.entries()) {
  const css = w.kind === "header" ? "top:330px;left:30px;right:30px;font:700 81px/1.1 Head;color:#fff;letter-spacing:0.2px" : "top:1458px;font:italic 600 80px/1.08 Line;color:#f6ead2";
  await page.setContent(`<style>@font-face{font-family:Head;src:url(data:font/woff2;base64,${font("barlow-condensed-latin-700-normal.woff2")})}@font-face{font-family:Line;font-style:italic;font-weight:600;src:url(data:font/woff2;base64,${font("cormorant-600-italic.woff2")})}body{margin:0;background:transparent}div{position:absolute;left:70px;right:70px;text-align:center;white-space:pre-line;text-wrap:balance;text-shadow:0 0 22px #000,0 0 8px rgba(0,0,0,.8);${css}}</style><div>${w.text}</div>`);
  await page.evaluate("document.fonts.ready");
  await page.screenshot({ path: `${DIR}${i}.png`, omitBackground: true });
}
await b.close();

const still = process.argv[2] === "still", preview = process.argv[2] === "preview" ? +process.argv[3] : 0, run = (a: string[]) => execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", ...a], { stdio: ["ignore", "inherit", "inherit"] });
if (still) {
  for (const [j, t] of process.argv[3].split(",").map(Number).entries()) {
    const on = words.flatMap((w, i) => (t >= w.from && t < w.to ? [i] : []));
    run(["-i", `${OUT}stills/${String(j).padStart(2, "0")}.png`, ...on.flatMap((i) => ["-i", `${DIR}${i}.png`]), "-filter_complex", on.length ? on.map((_, q) => `${q ? `[v${q}]` : "[0:v]"}[${q + 1}:v]overlay${q < on.length - 1 ? `[v${q + 1}]` : ""}`).join(";") : "null", `${OUT}stills/w${String(j).padStart(2, "0")}.png`]);
  }
} else {
  const inputs = words.flatMap((w, i) => ["-loop", "1", "-framerate", "30", "-t", (w.to + 0.2).toFixed(3), "-i", `${DIR}${i}.png`]);
  const fades = words.map((w, i) => `[${i + 1}:v]format=rgba,${w.from > 0 ? `fade=in:st=${w.from.toFixed(3)}:d=0.16:alpha=1,` : ""}fade=out:st=${(w.to - (w.kind === "header" ? 0.5 : 0.12)).toFixed(3)}:d=${w.kind === "header" ? 0.5 : 0.12}:alpha=1[w${i}]`);
  const lay = words.map((w, i) => `${i ? `[v${i}]` : "[0:v]"}[w${i}]overlay=eof_action=pass:enable='between(t,${w.from.toFixed(3)},${w.to.toFixed(3)})'[v${i + 1}]`);
  if (preview) {
    rmSync(`${OUT}few`, { recursive: true, force: true });
    mkdirSync(`${OUT}few`);
    for (let f = 0, n = 0; f < SECONDS * 30; f += 30 / preview, n++) copyFileSync(`${OUT}frames/${String(f).padStart(5, "0")}.png`, `${OUT}few/${String(n).padStart(5, "0")}.png`);
  }
  fades.unshift("[0:v]fps=30[base]");
  lay[0] = lay[0].replace("[0:v]", "[base]");
  run(["-framerate", String(preview || 30), "-i", `${OUT}${preview ? "few" : "frames"}/%05d.png`, ...inputs, "-i", `${OUT}music.wav`, "-filter_complex", [...fades, ...lay].join(";"), "-map", `[v${words.length}]`, "-map", `${words.length + 1}:a`, "-t", String(SECONDS), "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", `${OUT}every-morning-${preview ? "preview" : "9x16"}.mp4`]);
}
