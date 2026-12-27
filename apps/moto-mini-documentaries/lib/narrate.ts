// One Gemini request for a whole script, in the shorts' "clear" voice but calmer. Only through voice.sh, after the user's yes.
//   npx tsx apps/moto-mini-documentaries/lib/narrate.ts <film>
import { existsSync, writeFileSync } from "node:fs";
import { apiKey, speak } from "../../../src/kit/voice/gemini";
import type { Narrator } from "../../../src/kit/voice/narrators";
import { joinedText } from "../../../src/kit/voice/split";
import { type Script, spoken } from "../../moto-tips/lib/script";
const N: Narrator = { provider: "gemini", voice: "voice_z4ymenhlj9m7", model: "gemini-3.8-flash-tts", style: "a storyteller sharing something he loves about motorcycles, natural Manila Tagalog, relaxed and curious, unhurried but alive, a short pause where a thought turns" };
async function main() {
  const id = process.argv[2], dir = `apps/moto-mini-documentaries/out/${id}/voice`, f = `${dir}/full-raw.wav`;
  if (existsSync(f)) throw new Error(`${f} exists`); if (!existsSync(`${dir}/APPROVED`)) throw new Error(`the user hasn't said yes to the narrator for ${id}`);
  const { script } = (await import(`../films/${id}/script`)) as { script: Script };
  writeFileSync(f, await speak(N, apiKey(), joinedText(script.map(spoken)), N.style)); console.log("wrote", f);
}
main().catch((e) => { console.error(e); process.exit(1); });
