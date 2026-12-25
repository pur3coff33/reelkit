// "Huling Patak": the user's "clear" voice narrates and plays the rider; the doctor has a second one, because the two talk
// to each other. One Gemini request a line → out/voice/raw/<id>.wav. Lines already read are kept; pass ids to read them again.
//   npx tsx apps/moto-ospital/voice.ts [id ...]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { apiKey, speak } from "../../src/kit/voice/gemini";
import type { Narrator } from "../../src/kit/voice/narrators";

const model = "gemini-3.8-flash-tts", by = (voice: string, style: string): Narrator => ({ provider: "gemini", voice, model, style }), CLEAR = "voice_z4ymenhlj9m7";
const WHO = {
  n: by(CLEAR, "playful, cheeky short-form video narrator telling friends a funny story, natural Manila Tagalog, quick pace, a smile in the voice"),
  dok: by("Iapetus", "deadpan Filipino doctor in a comedy sketch, natural Manila Tagalog, dry, matter-of-fact, conversational pace, slightly tired of this patient's owner"),
  rider: by(CLEAR, "lovable clueless young man in a Filipino comedy sketch, natural Manila Tagalog, quick, earnest, conversational"),
};
export const LINES: { id: string; who: keyof typeof WHO; text: string; style?: string }[] = [
  { id: "n1", who: "n", text: "Eto si Bebang. Araw-araw pinupunasan, linggo-linggo pinapaliguan!" },
  { id: "n2", who: "n", text: "Isa lang ang nakalimutan ng amo niya." },
  { id: "d1", who: "dok", text: "Sino po ang may-ari kay Bebang?" },
  { id: "r1", who: "rider", text: "Ako po, Dok! Kumusta po siya?", style: "a little out of breath" },
  { id: "d2", who: "dok", text: "Kailan ang huling change oil?", style: "suspicious" },
  { id: "ganun", who: "rider", text: "May... ganun po ba?", style: "very small guilty voice, caught" },
  { id: "d3", who: "dok", text: "Tingnan mo ang langis niya." },
  { id: "r3", who: "rider", text: "Ay! Kape po 'yan, Dok?", style: "innocently curious" },
  { id: "d4", who: "dok", text: "Langis 'yan. Dapat.", style: "flat, a beat before the last word" },
  { id: "d5", who: "dok", text: "Ang langis, pinapadulas at pinapalamig ang makina.", style: "explaining simply" },
  { id: "d6", who: "dok", text: "Pag luma na, marumi na 'yan. Kaya nagkikiskisan ang bakal.", style: "explaining simply" },
  { id: "r4", who: "rider", text: "Parang kami po ng ex ko.", style: "wistful, completely sincere" },
  { id: "d7", who: "dok", text: "Focus tayo.", style: "quick and flat" },
  { id: "r5", who: "rider", text: "May pag-asa pa po ba siya?", style: "hopeful" },
  { id: "d8", who: "dok", text: "Oo. Bagong langis lang.", style: "completely unbothered" },
  { id: "r6", who: "rider", text: "Ay. 'Yun lang po pala?", style: "suddenly cheerful, relieved" },
  { id: "d9", who: "dok", text: "Palanggana.", style: "a surgeon calling for a tool" },
  { id: "r7", who: "rider", text: "Palanggana po!", style: "an eager nurse handing it over" },
  { id: "d10", who: "dok", text: "Langis.", style: "a surgeon calling for a tool" },
  { id: "r8", who: "rider", text: "Langis po!", style: "an eager nurse handing it over" },
  { id: "r9", who: "rider", text: "Hala! Bebang!", style: "sudden comic panic" },
  { id: "r10", who: "rider", text: "Ay, sorry po. Charger ko po 'yan.", style: "sheepish, embarrassed" },
  { id: "n3", who: "n", text: "Kaya i-check ang langis, at sundin ang change oil sa manual!" },
  { id: "d11", who: "dok", text: "Eh 'yung kadena, kailan mo huling nilangisan?", style: "casual at first, then suspicious" },
  { id: "r12", who: "rider", text: "May ganun din po?", style: "very small guilty voice, caught again" },
];

async function main() {
  const dir = "apps/moto-ospital/out/voice/raw", again = process.argv.slice(2); mkdirSync(dir, { recursive: true });
  const todo = LINES.filter((l) => again.includes(l.id) || !existsSync(`${dir}/${l.id}.wav`)), one = async () => { for (let l = todo.shift(); l; l = todo.shift()) { const n = WHO[l.who]; writeFileSync(`${dir}/${l.id}.wav`, await speak(n, apiKey(), l.text, [n.style, l.style].filter(Boolean).join("; "))); console.log("read", l.id); } };
  await Promise.all([one(), one(), one()]);
}
main().catch((e) => { console.error(e); process.exit(1); });
