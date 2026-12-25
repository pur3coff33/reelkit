// The narrator reads the whole script in one Gemini request → out/voice/full-raw.wav. cut.py then cuts it into lines on
// the speech recognizer's word times and writes layout.gen.ts and captions.ts. Run: npx tsx apps/moto-muffler/voice.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { apiKey, speak, wordsOf } from "../../src/kit/voice/gemini";
import type { Narrator } from "../../src/kit/voice/narrators";
import { joinedText } from "../../src/kit/voice/split";

const NARRATOR: Narrator = {
  provider: "gemini",
  voice: "voice_z4ymenhlj9m7", // "clear": bilingual young Filipino male, relaxed and conversational
  model: "gemini-3.8-flash-tts",
  style: "playful, cheeky short-form video narrator teasing a friend, natural Manila Tagalog, quick pace, short pauses, real amusement in the voice",
};

export const LINES = [
  { id: "hook", text: "Bagong Taon na naman. At may kapitbahay ka na namang ginawang torotot ang tambutso niya." },
  { id: "how", text: "Sa bawat pagsabog sa makina, may lumalabas na alon ng tunog. Sa loob ng muffler, pinapatalbog 'yan, hanggang magbanggaan at humina." },
  { id: "open", text: "E kapag open pipe? Diretso sa tulog ng buong barangay." },
  { id: "safe", text: "Pero mas ligtas daw kapag maingay, kasi naririnig ka ng mga kotse. Sinubukan na 'yan sa Romania. Kapag lampas labinlimang metro ka sa likod, hindi ka maririnig sa loob ng kotse. Kahit gaano pa kaingay ang tambutso mo." },
  { id: "ear", text: "Alam mo kung sino ang nakakarinig? Ikaw. Sa isang daang decibels, labinlimang minuto lang ang ligtas sa tenga." },
  { id: "ha", text: "Ha? Sabi ko, labinlimang minuto!" },
  { id: "law", text: "Bawal ba talaga? Sabi ng LTO, puwede ang aftermarket na muffler, basta hanggang ninety-nine decibels lang. Pero ang open pipe, bawal." },
  { id: "fine", text: "Mga limang libo ang multa. Puwede pang ma-impound ang motor mo." },
  { id: "crush", text: "Sa Valenzuela nga, two hundred seventy-five na tambutso ang pinisa. Ayun, parang tuyo." },
  { id: "rev", text: "At kapag bomba ka nang bomba habang nakaparada, walang hanging dumadaan. Umiinit nang umiinit ang makina mo." },
  { id: "alt", text: "Kaya ngayong Bagong Taon, torotot na lang. Mas mura, at walang huli." },
  { id: "end", text: "At tandaan mo. Alas-kuwatro ng umaga, may gaganti." },
] as const;

async function main() {
  const outDir = "apps/moto-muffler/out/voice";
  mkdirSync(outDir, { recursive: true });

  const texts = LINES.map((l) => l.text);
  const wordCounts = texts.map((t) => wordsOf(t).length);
  console.log(`Sending 1 Gemini TTS request (${NARRATOR.model}, voice=${NARRATOR.voice}, ${LINES.length} lines, ${wordCounts.reduce((a, b) => a + b, 0)} words)...`);

  const rawWav = await speak(NARRATOR, apiKey(), joinedText(texts), NARRATOR.style);
  writeFileSync(`${outDir}/full-raw.wav`, rawWav);

  console.log("wrote full-raw.wav; now the recognizer (words.json) and cut.py");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
