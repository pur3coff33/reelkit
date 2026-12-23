// Gemini Voice Design: a custom narrator voice from a written description, tried on a fixed test script.
//
//   npx tsx src/kit/voice/design.ts create <name> "<description>" [--base voice_…] [--lang en-GB] [--pitch low|medium|high]
//   npx tsx src/kit/voice/design.ts test <name> <voice_…> [--model lite]  (the test script with a voice that already exists)
//
// Writes apps/oddifiles/out/voices/<name>/: Google's preview (preview.wav), one WAV per test line and test-all.wav to
// listen to; voices.json beside them logs every voice made (id, description, settings). `--base` remixes an existing
// voice: the description then says what to change. Google's advice: 1–2 clear sentences; age, gender, timbre and accent
// belong in the design, delivery in a line's style. A stored voice lasts a year from its last use (200 per project). To
// use one, put its id in narrators.ts. Needs GEMINI_API_KEY (reelkit/.env).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { appDir } from "../paths";
import { DailyLimit, apiKey, checkModel, joinTakes, paceOf, resolveModel, speak } from "./gemini";
import { speakLines } from "./narrator";
import type { Narrator } from "./narrators";

const MODEL = "gemini-3.8-flash-tts";

/** What every candidate reads: documentary English (restrained, from the Ozone cold open), Filipino names, Tagalog, Taglish. */
export const TEST_LINES: { id: string; text: string }[] = [
  { id: "en1", text: "Three hundred and ninety people <short pause> in a room approved for thirty-five." },
  { id: "en2", text: "Just before midnight, sparks flew from the DJ booth. People thought it was part of the show." },
  { id: "en3", text: "There was one way out. It opened inward." },
  { id: "en4", text: "A hundred and sixty-two people <short pause> never came home." },
  { id: "names", text: "Jhunie Mallari was there that night, on Timog Avenue, in Quezon City." },
  { id: "tl1", text: "Isang daan at animnapu't dalawang tao ang hindi na nakauwi." },
  { id: "tl2", text: "Sabi ng isang survivor, thirty years later: walang nakulong." },
  { id: "tl3", text: "Nasaan ang hustisya sa Pilipinas?" },
];

const args = process.argv.slice(2);
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const [cmd, name, third] = args;
if (!["create", "test"].includes(cmd) || !name || !third) {
  console.log('usage: design.ts create <name> "<description>" [--base voice_…] [--lang en-GB] [--pitch low|medium|high]\n       design.ts test <name> <voice_…>');
  process.exit(1);
}
// `--model lite` reads the test script on another model (into <name>-lite/), so voice tests spare the main quota.
const readModel = resolveModel(flag("--model") ?? MODEL), tag = readModel === MODEL ? "" : `-${(flag("--model") ?? "").replace(/[^\w.-]+/g, "-")}`;
const root = join(appDir("oddifiles"), "out", "voices"), dir = join(root, name + tag), log = join(root, "voices.json");
mkdirSync(dir, { recursive: true });
const key = apiKey();

let id = third;
if (cmd === "create") {
  const voice: Record<string, unknown> = { model: MODEL, type: "prompted", display_name: name, gender: "male", prompted: { input: third, ...(flag("--base") ? { base_voice: flag("--base") } : {}) } };
  if (flag("--lang")) voice.language_code = flag("--lang");
  if (flag("--pitch")) voice.pitch = flag("--pitch");
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/voices", { method: "POST", headers: { "x-goog-api-key": key, "content-type": "application/json" }, body: JSON.stringify({ store: true, voice }) });
  const body = await res.text();
  if (!res.ok) throw new Error(`Voice Design ${res.status}: ${body.slice(0, 600)}`);
  const made = JSON.parse(body) as { id?: string; name?: string; sample_audio?: { data?: string }; sampleAudio?: { data?: string } };
  id = made.id ?? made.name?.replace(/^voices\//, "") ?? "";
  if (!id.startsWith("voice")) throw new Error(`no voice id in the reply: ${body.slice(0, 400)}`);
  const preview = made.sample_audio?.data ?? made.sampleAudio?.data;
  if (preview) writeFileSync(join(dir, "preview.wav"), Buffer.from(preview, "base64"));
  const entries = existsSync(log) ? JSON.parse(readFileSync(log, "utf8")) : [];
  entries.push({ name, id, description: third, base: flag("--base"), lang: flag("--lang"), pitch: flag("--pitch"), model: MODEL, created: new Date().toISOString() });
  writeFileSync(log, JSON.stringify(entries, null, 2));
  console.log(`  ${name}: ${id}${preview ? " (preview.wav saved)" : ""}`);
}

// The lines this voice hasn't read yet go in one request (cut back into lines; if the cut fails nothing is saved and
// nothing more is sent); lines already read are kept, so a run
// stopped at the daily limit carries on with `test <name> <id>`.
const n: Narrator = { provider: "gemini", voice: id, model: readModel };
checkModel(n);
const fileOf = (l: { id: string }) => join(dir, `${l.id}.wav`);
const missing = TEST_LINES.filter((l) => !existsSync(fileOf(l)));
try {
  if (missing.length) {
    const r = await speakLines(missing.map((l) => l.text), undefined, (t, s) => speak(n, key, t, s));
    if (r.wavs) r.wavs.forEach((wav, i) => writeFileSync(fileOf(missing[i]), wav));
    else console.log(`  ${r.why}: nothing saved (1 request spent). Decide: run it again, or read the lines in smaller requests.`);
  }
} catch (e) {
  if (!(e instanceof DailyLimit)) throw e;
  console.log(`  stopped at Gemini's daily limit: carry on after midnight Pacific (about 4 pm in the Philippines) with design.ts test ${name} ${id}`);
}
const wavs: Buffer[] = [];
for (const l of TEST_LINES.filter((l) => existsSync(fileOf(l)))) {
  const wav = readFileSync(fileOf(l));
  wavs.push(wav);
  const seconds = (wav.length - 44) / 2 / 24000, p = paceOf(l.text, seconds);
  console.log(`  ${l.id.padEnd(5)} ${seconds.toFixed(2)}s${missing.includes(l) ? "" : " (kept)"}${p.flag ? `  ⚠ ${p.flag}s (${p.wps.toFixed(1)} words/s)` : ""}  "${l.text}"`);
}
if (wavs.length) writeFileSync(join(dir, "test-all.wav"), joinTakes(wavs, 0.8));
console.log(`  listen: apps/oddifiles/out/voices/${name + tag}/test-all.wav${cmd === "create" ? " (and preview.wav)" : ""}`);
