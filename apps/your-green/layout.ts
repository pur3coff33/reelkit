// npx tsx apps/your-green/layout.ts [--estimate]: times the film from how long each line took to say (out/voice.json) and
// writes layout.gen.ts. --estimate guesses from word counts, for before the voice exists.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { appDir, outDir } from "../../src/kit/paths";
import { SCENE_NAMES, SCRIPT, layOut } from "./timeline";

const secs: Record<string, number> = process.argv.includes("--estimate")
  ? Object.fromEntries(SCENE_NAMES.flatMap((s) => SCRIPT[s].map(([id, text]) => [id, +(0.4 + text.split(/\s+/).length / 2.3).toFixed(2)])))
  : Object.fromEntries((JSON.parse(readFileSync(outDir("your-green", "voice.json"), "utf8")) as { lines: { id: string; seconds: number }[] }).lines.map((l) => [l.id, +l.seconds.toFixed(2)]));
const out = layOut(secs);
for (const s of SCENE_NAMES) console.log(`${s.padEnd(6)} ${out.scenes[s].from}–${out.scenes[s].to} s`);
console.log(`the stare: ${(out.scenes.ghost.from - out.beats.s2).toFixed(1)} s; total ${out.total} s`);
writeFileSync(
  join(appDir("your-green"), "layout.gen.ts"),
  `// Written by layout.ts: don't edit.\nimport type { Layout } from "./timeline";\nexport const LAYOUT: Layout = ${JSON.stringify(out, (_, v) => (typeof v === "number" ? +v.toFixed(3) : v), 1)};\n`,
);
