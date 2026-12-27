// The narrator reads one film's whole script in ONE Gemini request → films/<id>/… out/<id>/voice/full-raw.wav. Ask first
// (CLAUDE.md). Refuses to spend a second request on a script already read; "again" overrides.
//   npx tsx apps/moto-tips/lib/voice.ts <film> [again]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { apiKey, speak, wordsOf } from "../../../src/kit/voice/gemini";
import type { Narrator } from "../../../src/kit/voice/narrators";
import { joinedText } from "../../../src/kit/voice/split";
import { type Script, spoken } from "./script";

const NARRATOR: Narrator = {
  provider: "gemini",
  voice: "voice_z4ymenhlj9m7", // "clear": the voice of the oil, belt and gasoline shorts
  model: "gemini-3.8-flash-tts",
  style: "playful, cheeky short-form video narrator teasing a friend, natural Manila Taglish with English words said the Filipino way, quick pace, short pauses, real amusement in the voice",
};

async function main() {
  const [id, again] = process.argv.slice(2), dir = `apps/moto-tips/out/${id}/voice`;
  const { script } = (await import(`../films/${id}/script`)) as { script: Script };
  if (existsSync(`${dir}/full-raw.wav`) && again !== "again") throw new Error(`${dir}/full-raw.wav exists: pass "again" to read it again`);
  mkdirSync(dir, { recursive: true });
  const texts = script.map(spoken);
  console.log(`1 request, ${script.length} lines, ${texts.reduce((a, t) => a + wordsOf(t).length, 0)} words`);
  writeFileSync(`${dir}/full-raw.wav`, await speak(NARRATOR, apiKey(), joinedText(texts), NARRATOR.style));
  console.log(`wrote ${dir}/full-raw.wav`);
}
main().catch((e) => { console.error(e); process.exit(1); });
