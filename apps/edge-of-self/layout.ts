// npx tsx apps/edge-of-self/layout.ts: the narrator's takes into out/voice.json, and the film's timing from how long each line took to say.
import { readFileSync, writeFileSync } from "node:fs";
import { SCRIPT } from "./timeline";

const O = "apps/edge-of-self/out/", NARRATOR = "theoddiefiles";
type Take = { id: string; seconds: number };
const takes = (JSON.parse(readFileSync(`${O}voice-${NARRATOR}.json`, "utf8")) as { lines: Take[] }).lines;
const lines = SCRIPT.map(([id]) => takes.find((l) => l.id === id)!);
writeFileSync(`${O}voice.json`, JSON.stringify({ voice: NARRATOR, lines }, null, 2));
const beats: Record<string, number> = {}, seconds: Record<string, number> = {};
let t = 0;
SCRIPT.forEach(([id, , pause], i) => { t += pause; beats[id] = +t.toFixed(3); seconds[id] = +lines[i].seconds.toFixed(3); t += lines[i].seconds; });
writeFileSync("apps/edge-of-self/layout.gen.ts", `// Written by layout.ts: don't edit.\nexport const LAYOUT: { beats: Record<string, number>; seconds: Record<string, number> } = ${JSON.stringify({ beats, seconds }, null, 1)};\n`);
for (const [id] of SCRIPT) console.log(id, beats[id].toFixed(2), "–", (beats[id] + seconds[id]).toFixed(2));
