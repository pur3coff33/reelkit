// Gemini TTS, the API side: what a line sends (its words, its style), one request with pacing and the daily count
// (usage.ts), and the audio that comes back. Reading a whole film (paragraphs, takes, the daily limit, --final) is
// narrator.ts; flags and the workflow are in src/kit/voice/CLAUDE.md. Needs GEMINI_API_KEY in the environment or in
// reelkit/.env.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { VoiceLine } from "../config";
import { parseWav } from "../music/sampler";
import { ROOT } from "../paths";
import { voiceSlug } from "./kokoro";
import { MODEL_ALIASES, type Narrator, TTS_MODELS } from "./narrators";
import { USAGE_FILE, addUse, learnLimit, markSpent } from "./usage";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
/** Narration speed, for estimates only (Kokoro reads about 2.2 words a second). */
const WORDS_PER_SECOND = 2.3;
const AUDIO_TOKENS_PER_SECOND = 25;
/** Words a second outside which a take is flagged: Gemini drawled at 0.7–1.1 when told "slowly" (2026-12-02). */
const DRAWL = 1.5, RUSH = 4.5;

export type Chunk = { pcm: Buffer; rate: number };

/** The words as the narrator should read them: Kokoro's `[word](/ipa/)` becomes the word, and its "…" pauses become commas
 *  (Gemini holds a "…" for a second or two: "390 people… in a room" took 6.4 s against Kokoro's 4.1). */
export const plainText = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\(\/[^/]+\/\)/g, "$1")
    .replace(/\s*(…|\.\.\.)\s*/g, ", ")
    .replace(/,\s*([.,;:!?])/g, "$1")
    .replace(/^,\s*/, "")
    .replace(/,\s*$/, ",")
    .trim();

/** What the narrator is sent for a line: its directed `say`, else the script's text made plain. */
export const textFor = (l: VoiceLine) => l.narration?.say ?? plainText(l.text);

/** The delivery note: the narrator's own style, then the line's (short, as Google advises). Kokoro's per-line `speed` is
 *  not passed on: as "Slowly, with weight…" it made Gemini drawl ("it happened again." 4.1 s against Kokoro's 1.8). */
export const styleFor = (n: Narrator, l?: VoiceLine): string | undefined => [n.style, l?.narration?.style].filter(Boolean).join("; ") || undefined;

/** The spoken words, without delivery tags. */
export const wordsOf = (s: string) =>
  (s.replace(/<[^>]*>/g, " ").replace(/[’]/g, "'").match(/[\p{L}\p{N}'-]+/gu) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).map((w) => w.replace(/^['-]+|['-]+$/g, "").toLowerCase());

/** True when a `say` keeps the script's words (only tags, case and punctuation differ): what's sourced is what's said. */
export const sameWords = (say: string, text: string) => wordsOf(say).join(" ") === wordsOf(plainText(text)).join(" ");

export function paceOf(said: string, seconds: number) {
  const words = wordsOf(said).length, wps = words / Math.max(0.1, seconds);
  return { words, wps, flag: words < 2 ? undefined : wps < DRAWL ? ("drawl" as const) : wps > RUSH ? ("rush" as const) : undefined };
}

/** The folder a narrator's takes live in; an audition (`label`) gets its own. */
export const folderFor = (name: string, label?: string) => `voice-${voiceSlug(name)}${label ? `-${voiceSlug(label)}` : ""}`;

export function requestBody(n: Narrator, text: string, style: string | undefined) {
  const content: Record<string, unknown> = { type: "text", text };
  if (style) content.annotations = [{ type: "speech_metadata", style }];
  return { model: n.model, input: [{ type: "user_input", content: [content] }], response_format: { type: "audio" }, generation_config: { speech_config: [{ voice: n.voice }] } };
}

export const takeHash = (n: Narrator, text: string, style: string | undefined) => createHash("sha1").update(`${n.model}|${n.voice}|${style ?? ""}|${text}`).digest("hex").slice(0, 12);

/** The lines that need a (new) take: no take yet, its file gone, or its words, voice or delivery changed. */
export function toMake(n: Narrator, lines: VoiceLine[], made: { id: string; hash: string }[], hasFile: (id: string) => boolean) {
  return lines.filter((l) => {
    const m = made.find((x) => x.id === l.id);
    return !(m && hasFile(l.id) && m.hash === takeHash(n, textFor(l), styleFor(n, l)));
  });
}

/** Seconds of speech and dollars for reading `texts` (a ceiling: next year's price). */
export function estimate(n: Narrator, texts: string[]) {
  const words = texts.reduce((a, t) => a + wordsOf(t).length, 0), chars = texts.reduce((a, t) => a + t.length, 0);
  const seconds = words / WORDS_PER_SECOND, p = TTS_MODELS[n.model] ?? { input: 1, output: 20 };
  return { seconds, dollars: ((chars / 4) * p.input + seconds * AUDIO_TOKENS_PER_SECOND * p.output) / 1e6 };
}

/** A WAV (any format) or raw L16 bytes as 16-bit mono PCM. */
function pcmOf(buf: Buffer, mime?: string): Chunk {
  if (buf.toString("latin1", 0, 4) !== "RIFF") return { pcm: buf, rate: Number(/rate=(\d+)/i.exec(mime ?? "")?.[1] ?? 24000) };
  const w = parseWav(buf), x = w.channels[0], pcm = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32768))), i * 2);
  return { pcm, rate: w.rate };
}

/** The audio in a response, as 16-bit mono PCM chunks: Interactions (`steps[].content[]` of type audio, a WAV or raw
 *  L16), or generateContent's `candidates[].content.parts[].inlineData`. */
export function audioFrom(res: unknown): Chunk[] {
  const r = res as Record<string, any>, found: { data: string; mime?: string }[] = [];
  for (const step of r?.steps ?? []) for (const c of step?.content ?? []) if (c?.type === "audio" && c.data) found.push({ data: c.data, mime: c.mime_type ?? c.mimeType });
  if (!found.length && r?.output_audio?.data) found.push({ data: r.output_audio.data, mime: r.output_audio.mime_type });
  if (!found.length) for (const p of r?.candidates?.[0]?.content?.parts ?? []) if (p?.inlineData?.data) found.push({ data: p.inlineData.data, mime: p.inlineData.mimeType });
  if (!found.length) throw new Error(`no audio in Gemini's response (it had: ${Object.keys(r ?? {}).join(", ")}): ${JSON.stringify(r).slice(0, 300)}`);
  return found.map(({ data, mime }) => pcmOf(Buffer.from(data, "base64"), mime));
}

/** Chunks of 16-bit mono PCM (one rate) as one WAV file. */
export function toWav(chunks: Chunk[]) {
  const rate = chunks[0].rate;
  if (chunks.some((c) => c.rate !== rate)) throw new Error(`audio chunks at different rates: ${chunks.map((c) => c.rate).join(", ")}`);
  const data = Buffer.concat(chunks.map((c) => c.pcm)), h = Buffer.alloc(44);
  h.write("RIFF", 0, "latin1");
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVEfmt ", 8, "latin1");
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36, "latin1");
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

/** Float samples (−1 … 1) as a 16-bit mono WAV. */
export function floatWav(x: Float32Array, rate: number) {
  const pcm = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[i] * 32768))), i * 2);
  return toWav([{ pcm, rate }]);
}

/** Takes (WAV files) one after another with `gap` seconds of silence between: the narrator alone, to listen to. */
export function joinTakes(wavs: Buffer[], gap: number) {
  const chunks = wavs.map((w) => pcmOf(w)), rate = chunks[0].rate, silence = { pcm: Buffer.alloc(Math.round(gap * rate) * 2), rate };
  return toWav(chunks.flatMap((c, i) => (i ? [silence, c] : [c])));
}

/** Gemini's 429 for a daily quota (stop; it resets at midnight Pacific) rather than a per-minute one (wait and retry). */
export const isDailyLimit = (status: number, body: string) => status === 429 && /per ?day|daily/i.test(body);

/** The daily limit Google states in its 429 ("limit: 100 requests per day on Tier 1"). */
export const limitFrom = (body: string) => {
  const m = /limit:\s*(\d+)\s*requests?\s*per\s*day/i.exec(body);
  return m ? Number(m[1]) : undefined;
};

/** A model by its full id or short name (`main`, `lite`). */
export const resolveModel = (m: string) => MODEL_ALIASES[m] ?? m;

/** Refuses, before any request, a model we don't know or a custom voice (voice_…) on a model that only speaks prebuilt
 *  voices (only the 3.8 models speak custom voices). */
export function checkModel(n: Narrator) {
  const m = TTS_MODELS[n.model];
  if (!m) throw new Error(`unknown TTS model "${n.model}": known: ${Object.keys(TTS_MODELS).join(", ")} (or main, lite)`);
  if (/^voice(key)?_/.test(n.voice) && !m.customVoices) throw new Error(`${n.model} can't speak a custom voice (${n.voice}): use main (gemini-3.8-flash-tts) or lite (gemini-3.8-flash-lite-tts), or a prebuilt voice`);
}

/** Milliseconds between requests to stay under `rpm` requests a minute (default 10). */
export const gapMs = (rpm: number | undefined) => Math.round(60000 / (rpm || 10));

/** Gemini's daily quota was reached (Tier 1: 100 requests a day per model, 2026-12-02); it resets at midnight Pacific. */
export class DailyLimit extends Error {}

export function apiKey() {
  let key = process.env.GEMINI_API_KEY?.trim();
  const env = join(ROOT, ".env");
  if (!key && existsSync(env)) key = /^[ \t]*GEMINI_API_KEY[ \t]*=[ \t]*"?([^"\r\n]*)/m.exec(readFileSync(env, "utf8"))?.[1].trim();
  if (!key) throw new Error("GEMINI_API_KEY is empty: put your Gemini API key after GEMINI_API_KEY= in reelkit/.env");
  return key;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** When the last request went out (shared by every narrate() call in one run, so a whole film stays under the limit). */
let lastRequest = 0;

/** One line read by Gemini as a WAV, paced under `n.rpm` with every other request in this run; retries per-minute limits. */
export async function speak(n: Narrator, key: string, text: string, style: string | undefined) {
  for (let attempt = 0; ; attempt++) {
    const wait = lastRequest + gapMs(n.rpm) - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequest = Date.now();
    const res = await fetch(ENDPOINT, { method: "POST", headers: { "x-goog-api-key": key, "content-type": "application/json" }, body: JSON.stringify(requestBody(n, text, style)) });
    if (res.ok) {
      addUse(USAGE_FILE, n.model);
      return toWav(audioFrom(await res.json()));
    }
    const body = (await res.text()).slice(0, 600);
    if (isDailyLimit(res.status, body)) {
      const limit = limitFrom(body);
      if (limit) learnLimit(USAGE_FILE, n.model, limit);
      markSpent(USAGE_FILE, n.model, limit ?? TTS_MODELS[n.model]?.daily ?? 100);
      throw new DailyLimit(body);
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      const pause = Number(res.headers.get("retry-after")) || 30 * 2 ** attempt;
      console.log(`  Gemini ${res.status} (${res.status === 429 ? "per-minute limit" : "server"}), waiting ${pause} s`);
      await sleep(pause * 1000);
      continue;
    }
    throw new Error(`Gemini ${res.status}: ${body}`);
  }
}

