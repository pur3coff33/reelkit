// The narrator reads the whole script in one Gemini request → out/voice/full-raw.wav. cut.py then cuts it into lines on
// the speech recognizer's word times and writes layout.gen.ts and captions.ts. Run: npx tsx apps/moto-gas/voice.ts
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
  { id: "hook", text: "Nagpa-premium ka lang, feeling mo naka-rocket na ang scooter mo?" },
  { id: "manok", text: "E bakit naunahan ka pa ng manok?" },
  { id: "octane", text: "Kasi 'yung ninety-one, ninety-five, at ninety-seven, hindi 'yan sukat ng lakas. Octane 'yan. Sukat kung gaano katibay ang gasolina, bago ito kusang magliyab." },
  { id: "boom", text: "Sa loob ng makina, pinipiga ng piston ang hangin at gasolina, tapos sisindihan ng spark plug. Boom! Aandar ka." },
  { id: "knock", text: "Pero kapag kulang ang octane para sa makina mo, may nauunang pumutok. Parang may kumakatok sa loob. Kaya ang tawag, knocking." },
  { id: "taopo", text: "Tao po!" },
  { id: "race", text: "Ngayon, kung ninety-one ang nakasulat sa manual mo, tapos nag-ninety-five ka? Walang dagdag lakas, walang dagdag tipid. Sinubukan na 'yan sa mga kotse sa Amerika. Tabla lang. Wallet mo lang ang gumaan." },
  { id: "need", text: "Pero kung ninety-five ang hinihingi ng manual, sundin mo. Mas mataas ang compression niyan, kaya kailangan talaga." },
  { id: "station", text: "E 'yung gasolinahang mas tipid daw sa iba? Iisang national standard lang ang sinusunod nilang lahat. Ang pinagkaiba, 'yung additive. Panlinis." },
  { id: "dirt", text: "Sa isang test, labinsiyam na beses na mas maraming dumi ang naiwan ng gasolinang kulang sa panlinis." },
  { id: "baso", text: "Pero ang epekto sa konsumo? Mga dalawa hanggang apat na porsiyento, at sa katagalan pa. Sa isang full tank mo, wala pang isang baso." },
  { id: "oa", text: "Kaya hindi siya hoax. OA lang ang karatula." },
  { id: "tipid", text: "Gusto mo talagang makatipid? Huwag piga nang piga, at hanginan mo ang gulong." },
  { id: "manual", text: "At basahin mo naman ang manual. Libre 'yan." },
  { id: "teka", text: "Teka! 'Yung motor mo!" },
] as const;

async function main() {
  const outDir = "apps/moto-gas/out/voice";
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
