// One Gemini request for the whole script, in the shorts' "clear" voice but calmer. Ask first (CLAUDE.md).   npx tsx apps/moto-mini-documentaries/films/sniper/narrate.ts
import { existsSync, writeFileSync } from "node:fs";
import { apiKey, speak } from "../../../../src/kit/voice/gemini";
import type { Narrator } from "../../../../src/kit/voice/narrators";
import { joinedText } from "../../../../src/kit/voice/split";
import { spoken } from "../../../moto-tips/lib/script";
import { script } from "./script";
const N: Narrator = { provider: "gemini", voice: "voice_z4ymenhlj9m7", model: "gemini-3.8-flash-tts", style: "a storyteller sharing something he loves about motorcycles, natural Manila Tagalog, relaxed and curious, unhurried but alive, a short pause where a thought turns" };
async function main() { const f = "apps/moto-mini-documentaries/out/sniper/voice/full-raw.wav"; if (existsSync(f)) throw new Error(`${f} exists`); writeFileSync(f, await speak(N, apiKey(), joinedText(script.map(spoken)), N.style)); console.log("wrote", f); }
main().catch((e) => { console.error(e); process.exit(1); });
