// npx tsx apps/every-morning/layout.ts: casts the voices (the narrator, and the child's own for hers) into out/voice.json, and
// times the film from how long each line took to say.
import { readFileSync, writeFileSync } from "node:fs";
import { CHILD, SCRIPT } from "./timeline";

const O = "apps/every-morning/out/", NARRATOR = "theoddiefiles", HERS = "leda";
type Take = { id: string; seconds: number };
const takes = Object.fromEntries([NARRATOR, HERS].map((n) => [n, (JSON.parse(readFileSync(`${O}voice-${n}.json`, "utf8")) as { lines: Take[] }).lines]));
const lines = SCRIPT.map(([id]) => takes[CHILD.includes(id) ? HERS : NARRATOR].find((l) => l.id === id)!);
writeFileSync(`${O}voice.json`, JSON.stringify({ voice: `${NARRATOR} and ${HERS}`, lines }, null, 2));
const beats: Record<string, number> = {}, seconds: Record<string, number> = {};
let t = 0;
SCRIPT.forEach(([id, , pause], i) => { t += pause; beats[id] = +t.toFixed(3); seconds[id] = +lines[i].seconds.toFixed(3); t += lines[i].seconds; });
writeFileSync("apps/every-morning/layout.gen.ts", `// Written by layout.ts: don't edit.\nexport const LAYOUT: { beats: Record<string, number>; seconds: Record<string, number> } = ${JSON.stringify({ beats, seconds }, null, 1)};\n`);
for (const [id] of SCRIPT) console.log(id, beats[id].toFixed(2), "–", (beats[id] + seconds[id]).toFixed(2));
