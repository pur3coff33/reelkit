// Guesses films/<id>/timing.gen.ts from the script alone, so a film can be drawn as stills before the narrator is paid for.
// cut.ts overwrites it with the real take, and the cues follow.   npx tsx apps/moto-tips/lib/draft.ts <film>        APP=apps/moto-mini-documentaries for a film of another app
import { existsSync, writeFileSync } from "node:fs";
import type { Script } from "./script";

const APP = process.env.APP ?? "apps/moto-tips";
async function main() {
  const id = process.argv[2]; if (existsSync(`${APP}/out/${id}/voice/words.json`)) throw new Error("this film has a real take: use cut.ts");
  const { script } = (await import(`../../../${APP}/films/${id}/script`)) as { script: Script }; let t = 0.25; const W: string[] = [], caps: string[] = [];
  for (const l of script) {
    const say = l.say.split("|"), cap = l.cap.split("|"); if (say.length !== cap.length) throw new Error(`${l.id}: ${say.length} phrases, ${cap.length} captions`);
    const st = say.map((p) => { const at = t; t += 0.22 + 0.062 * p.replace(/[^a-z]/gi, "").length; return at; }); // the "clear" voice: about 16 letters a second and a breath
    W.push(`  ${l.id}: [${st.map((s) => (s + 0.05).toFixed(2)).join(", ")}],`); st.forEach((s, k) => caps.push(`  { from: ${s.toFixed(2)}, to: ${(st[k + 1] ?? t + 0.1).toFixed(2)}, text: ${JSON.stringify(cap[k])} },`)); t += l.gap;
  }
  const S = Math.ceil(t * 2) / 2; console.log("draft seconds", S);
  writeFileSync(`${APP}/films/${id}/timing.gen.ts`, `// A DRAFT by lib/draft.ts: no narrator yet.\nexport const SECONDS = ${S};\nexport const VOICE: { id: string; file: string; from: number; to: number }[] = [];\n/** When each caption phrase of a line starts. */\nexport const W = {\n${W.join("\n")}\n} as const;\nexport const CAPTIONS: { from: number; to: number; text: string }[] = [\n${caps.join("\n")}\n];\n`);
}
main().catch((e) => { console.error(e); process.exit(1); });
