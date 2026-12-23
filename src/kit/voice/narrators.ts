// Narrators read by an API instead of Kokoro. Films are built with Kokoro (free, on the CPU); a narrator reads the film
// once, at the very end, when the user is happy with the whole video (the user's rule: keeps API usage minimal).
// `npm run voice -- <app> --narrator <name>` or `npx tsx apps/ozone/part.ts <id> voice --narrator <name>`: see gemini.ts.

export type Narrator = {
  provider: "gemini";
  /** A Gemini custom voice id (`voice_…`, made with Voice Design in AI Studio) or a prebuilt voice name ("Kore"). */
  voice: string;
  /** A TTS model that can speak custom voices. */
  model: string;
  /** A short delivery note sent with every line (Google: keep it short; the voice's own design carries who it is). */
  style?: string;
  /** Requests per minute to stay under (default 10; the free tier's limits show at aistudio.google.com/rate-limit). */
  rpm?: number;
};

// Voice Design candidates for "a versatile 25-year-old Filipino man, Tagalog and English, a hint of a British accent"
// (the user, 2026-12-02; made with design.ts, which logs the full descriptions in apps/oddifiles/out/voices/voices.json):
//   warm   voice_8q0j284whk41  "A warm, grounded Filipino man in his mid-twenties from Manila, fluent in English and
//                              Tagalog, whose English carries a light British polish; calm, sincere and natural…" (~110 Hz)
//   clear  voice_z4ymenhlj9m7  "A clear, mellow young Filipino man, about 25, bilingual…, only a hint of a British
//                              accent…; relaxed and conversational…" (fil-PH, pitch medium; ~109 Hz)
//   remix  voice_omjhfgi4llcj  the current voice made about 25, Filipino, bilingual, less theatrical (~99 Hz)
//   deep   voice_k01ub2bchiw5  "A 25-year-old Filipino man with a smooth, slightly deep voice…" (pitch low; ~95 Hz)
// The user picked deep (2026-12-02) for TheOddiFiles, then, after hearing Ozone read in it, made clear the default
// (2026-12-03: "the clear voice will fit much better"). The first voice, voice_l9r7ouv3xxdy, stays in the user's project.
export const NARRATORS: Record<string, Narrator> = {
  /** TheOddiFiles' narrator until 2026-12-11 ("too AI" on Ozone; now one candidate the user hears among others): "clear", a mellow young Filipino man, about 25, bilingual, a
   *  hint of British, relaxed and conversational (2026-12-03). `style`: the house style asks for 130–145 wpm;
   *  "understated" measured slowest of the restrained auditions (2026-12-02, on deep). */
  theoddiefiles: { provider: "gemini", voice: "voice_z4ymenhlj9m7", model: "gemini-3.8-flash-tts", style: "unhurried and understated" },
  /** "deep", the voice Ozone's finished cut was read in (2026-12-03; those takes are in Ozone's
   *  `out/parts/<id>/voice-theoddiefiles/` until the film is read again in clear). */
  "theoddiefiles-deep": { provider: "gemini", voice: "voice_k01ub2bchiw5", model: "gemini-3.8-flash-tts", style: "unhurried and understated" },
  /** Google's stock voices, tried for "Every Morning" (2026-12-16): a warm woman to tell it, and a youthful one for the child's lines. */
  sulafat: { provider: "gemini", voice: "Sulafat", model: "gemini-3.8-flash-tts", style: "a quiet bedtime story with something wrong in it" },
  leda: { provider: "gemini", voice: "Leda", model: "gemini-3.8-flash-tts", style: "a small child of six at bedtime, soft, curious and sleepy" },
};

/** The TTS models a narrator can use, each with its own daily quota. Only the 3.8 models speak custom voices (voice_…);
 *  the others only Google's prebuilt voices (Charon, Kore, Puck…). The user's rule (2026-12-02): test on lite (voice
 *  checks, deliveries, cuts, a first group), and read the film on main only once the tests are good. `daily`: requests a
 *  day on the user's key (Tier 1), where known; the others are learned from Google's 429 (.state/gemini-usage.json).
 *  Prices: USD per 1M tokens, Standard tier (the 3.8 ones from 1 January 2027, double today's); 25 audio tokens a second.
 *  Check ai.google.dev/gemini-api/docs/pricing before trusting them. */
export const TTS_MODELS: Record<string, { customVoices: boolean; daily?: number; input: number; output: number }> = {
  "gemini-3.8-flash-tts": { customVoices: true, daily: 100, input: 1, output: 18 },
  "gemini-3.8-flash-lite-tts": { customVoices: true, input: 1, output: 12 },
  "gemini-3.1-flash-tts-preview": { customVoices: false, input: 1, output: 20 },
  "gemini-2.5-pro-preview-tts": { customVoices: false, input: 1, output: 20 },
  "gemini-2.5-flash-preview-tts": { customVoices: false, input: 0.5, output: 10 },
};

/** Short names for `--model`: `lite` for tests, `main` for the film. */
export const MODEL_ALIASES: Record<string, string> = { main: "gemini-3.8-flash-tts", lite: "gemini-3.8-flash-lite-tts" };
