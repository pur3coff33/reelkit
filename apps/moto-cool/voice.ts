// The narrator reads the whole script in one Gemini request → out/voice/full-raw.wav. cut.py then cuts it into lines on
// the speech recognizer's word times and writes layout.gen.ts and captions.ts. Run: npx tsx apps/moto-cool/voice.ts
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
  { id: "hook", text: "Ang apoy sa loob ng makina mo, halos doble ng init ng lava!" },
  { id: "melt", text: "E bakit hindi natutunaw ang motor mo?" },
  { id: "who", text: "Kasi may nagpapalamig diyan. Hangin, langis, o coolant. Depende kung anong motor mo." },
  { id: "air", text: "Una, air-cooled. Tulad ng TMX, at Gixxer one fifty-five. 'Yung mga palikpik sa makina? Hindi lang 'yan pamporma. Diyan dumadaan ang hangin, para tangayin ang init." },
  { id: "traffic", text: "Pero sa traffic, walang hangin. Kaya pareho kayong naluluto." },
  { id: "fan", text: "E ang Mio, nakatago ang makina sa loob ng kaha. Kaya may sarili siyang bentilador, na pinapaikot mismo ng makina." },
  { id: "oil", text: "Pangalawa, oil-cooled. Gixxer two fifty. Dito, 'yung langis, hindi lang pampadulas. Siya rin ang bumubuhat ng init, papunta sa oil cooler sa harap." },
  { id: "bros", text: "Oo, parehong Gixxer. Magkapatid, pero magkaiba ng pampalamig." },
  { id: "liquid", text: "Pangatlo, liquid-cooled. Sniper, at Aerox. May coolant na umiikot sa paligid ng makina, tapos nagpapalamig sa radiator." },
  { id: "tap", text: "Pero huwag tubig gripo, ha? Kakalawangin 'yan. Coolant ang ilagay mo. Mas mataas pa ang init bago kumulo." },
  { id: "cap", text: "At huwag na huwag mong bubuksan ang radiator habang mainit!" },
  { id: "fly", text: "Ayan. Lumipad tuloy." },
  { id: "best", text: "E alin ang pinakamagaling? Air, pinakasimple at mura. Liquid, pinakamalakas magpalamig. Oil, nasa gitna." },
  { id: "care", text: "Pero kahit alin pa 'yan, i-check mo lagi ang langis at coolant. Kung hindi, puwede ka nang magprito ng itlog diyan." },
  { id: "egg", text: "Uy! Huwag sa harap niya!" },
] as const;

async function main() {
  const outDir = "apps/moto-cool/out/voice";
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
