# Voice: Kokoro and the narrator

## Kokoro

Kokoro has no emotion setting. To change the delivery, use the voice, the speed, and punctuation (`!`, `?`, `…`, `—`). A
voice `name` can be a blend: `"af_heart:0.7,af_bella:0.3"` (a blend reads with the first voice's accent; `--voice`
takes blends too). A line can set its own `speed`, which overrides `voice.speed`.

Names espeak gets wrong (Filipino names, places) can be given as phonemes inside a line's `text`: `[Timog](/timˈoɡ/)`.
The rest of the line is phonemised exactly as kokoro-js does it (checked identical on 14 lines), so only the marked word
changes. Find the phonemes with `npx tsx apps/ozone/say.ts "Timog" "Tee-mog"` (prints what Kokoro will read for each
spelling); every symbol in Kokoro's vocabulary works (ɾ, ɔ, ʎ…). Skip markup in lines with digits or abbreviations: that
path skips kokoro-js's own text clean-up.

## The narrator (Gemini): voice the whole script once it is final

**2026-12-11: the voice is not settled.** On the finished Ozone the user found `theoddiefiles` (a Voice Design custom
voice) "weird, too AI". The user now picks every film's voice by ear from 2–3 raw readings of the same paragraph (Gemini
stock or custom, ElevenLabs, a recorded human); never by pitch measurements. What made Ozone's read worse, so don't
repeat it: a blanket "unhurried and understated" note (flat), takes cut apart and re-spaced on our timeline (the
reader's rhythm lost), and heavy processing (−27 dBFS 3.5:1 compression, per-line peak limiting, reverb, a 70 Hz–11 kHz
band). Now: long takes with the reader's own pauses, cut only at scene breaks; gentle compression (about −22 dBFS, 2:1)
and a high-pass, nothing else.

`theoddiefiles` is a Gemini TTS custom voice (`src/kit/voice/narrators.ts`, code in
`src/kit/voice/gemini.ts`). **Order (the user, 2026-12-02):** draft and fix the script with Kokoro → when the script is
final, the narrator voices the whole film in one paced run → review with 2 fps previews → render in full **once**. A full
render takes about a day on this PC (no usable GPU), so never render a film twice (Kokoro, then Gemini). Never use the
narrator while the script is still changing: API usage stays minimal.

- **Whole film:** `npx tsx apps/ozone/narrate.ts --groups "…"` is a dry run (the lines that need a take, the requests as
  planned, today's count); `--go` sends them, paced under `rpm` (default 10 a minute); `--final` then points every part's
  `voice.json` at the narrator. At Gemini's daily limit it stops and keeps what it read; the same command carries on
  after the reset. Then per part `part.ts <id> layout music`. (`narrateParts` in `narrator.ts`.)
- **One part / other films:** `part.ts <id> voice --narrator theoddiefiles [--go] [--final] [--groups …] [--only k1,k7]`;
  `npm run voice -- <app> --narrator theoddiefiles …`. Takes are cached by words, voice and delivery: re-running sends
  only changed lines; the plain voice step goes back to Kokoro for free.
- **Directing a line** (`narration` on a script line; Kokoro ignores it): `say` is the same words with Google's marks:
  `<short pause>`, `<long pause>`, `<breath>`, `<exhales>`, `<sigh>`, `<whispers>`, CAPITALS to stress a word, `--` to
  hang a line; `style` is a short note for that line ("hushed", "quiet, final"). A test checks every `say` keeps the
  script's words (what's sourced is what's said). Keep notes short: Google says long "director's notes" make the voice
  drift; the voice's character belongs to its design in AI Studio.
- **Auditions:** `--as <label> --style "<note>"` records into its own folder (`voice-theoddiefiles-<label>/`); every run
  writes `…-all.wav` (the narrator alone, line after line) to listen to, and flags takes that drawl (< 1.5 words/s) or
  rush (> 4.5). Measured 2026-12-02 on the cold open (pitch movement): directed 7.2 semitones, 44 s; "hushed and
  intimate" 4.2 (flattest), 50 s; "a gripping storyteller" 5.8, 53 s, two lines drawling.
- **Tone: restrained, not performed, not flat.** The user found the directed read "too performative": CAPITALS, a breath and mood
  notes on most lines; the "unhurried and understated" read that followed sounded AI. Choose a delivery with the user by ear. Direct sparingly: a `<short pause>` where a sentence turns, on a few lines a minute; let the edit's
  silences carry the weight. Restrained auditions: no note 6.6 semitones, 42 s; "understated and sincere" 5.1, 46 s;
  "calm and conversational" 7.1, 45 s.
- Without a `say`, Gemini reads `[word](/ipa/)` as the plain word and "…" as a comma; a line's Kokoro `speed` is never
  passed on (as "Slowly, with weight…" it made Gemini drawl: "it happened again." 4.1 s against Kokoro's 1.8). The voice
  is deep (about 90–100 Hz) by design.
- **Previews with the narrator:** render `ozone-part-<id>-contact` (every 15th frame, `--muted`), then put the part's
  music.wav under it with ffmpeg `setpts=15*PTS,fps=30` (about 6 min for the cold open instead of 1½ h).
- **Limits: be smart with the quota (the user's top concern).** The key is Tier 1: **100 requests a day per model**,
  reset at midnight Pacific (about 4 pm in the Philippines); a day of one-line-per-request auditions used it all on
  2026-12-02.
- **Claude decides how to spend it, not the code** (the user, 2026-12-02: "just use claude to decide how to use it. not
  by code"). The code only does what it's told and reports: `--groups "k1-b15;p1-g10"` says which lines share a request
  (ranges of ids in film order, may cross parts; without it, a line a request); `split.ts` cuts a reply back into lines;
  a reply it can't cut saves nothing and stops the run; every request is counted in `.state/gemini-usage.json` (this
  machine only). No automatic grouping, retries or re-reads. Before every `--go`, plan it yourself:
  - **Dry run first**, and check today's count. Ask the user whether they used AI Studio today (the counter can't see it).
  - **Group by story:** whole scenes or chapters together so the narrator reads with their flow; break where the film
    breaks (between chapters), never mid-scene. A line with its own `narration.style` goes alone (one style a request).
  - **Size:** start at 1–3 minutes of speech a request. Ozone in 5 requests: `k1-b15;p1-g10;f1-m15;e1-y17;z1-z23` (two
    chapters each). Go longer only after a long read has come back whole; Google states no length limit.
  - **New voice or a longer group than before:** send one group first, check it (cut lengths, pace flags, the `-all.wav`
    for clipped words), then the rest.
  - **A failed cut:** nothing was saved. Decide from the report: send the same group again (the reply may have been cut
    short), or split it at a scene break. Tell the user what it cost.
  - **Auditions:** 2–3 lines, or `design.ts`'s test script (one request). Never a whole part to try a delivery. Leave
    headroom in the day for fixes.
- **Test on lite, read the film on main** (the user, 2026-12-02). Every model has its own daily quota; `--model lite|main`
  (or a full id) picks one for a run (`narrate.ts`, `part.ts`, `npm run voice`, `design.ts test`). Voice checks,
  deliveries, cut checks and first groups go on `lite` (`gemini-3.8-flash-lite-tts`: speaks the same custom voice,
  sounds a little different); only when they're good is the film read on `main` (`gemini-3.8-flash-tts`). Takes remember
  their model, so the main read replaces lite takes. Don't mix models inside a chapter. The 3.1 and 2.5 models only speak
  prebuilt voices: `checkModel` refuses a `voice_…` on them before sending. `TTS_MODELS` in `narrators.ts` lists them;
  a model's limit is learned from Google's first daily-limit 429; dry runs show today's count per model.
- **First real test of the cutting (2026-12-02, lite):** deep's 8-line test script (English, names, Tagalog, Taglish) in
  one request came back cut cleanly: ~0.05 s of silence before and ~0.16 s after every line, no clipped words.
- **New voices:** `npx tsx src/kit/voice/design.ts create <name> "<1–2 sentences: age, gender, timbre, accent, manner>"
  [--base voice_… to remix] [--lang …] [--pitch low|medium|high]` makes a stored voice (creating seems not to count
  against the TTS quota), saves Google's `preview.wav` and reads a fixed test script (documentary English, Filipino
  names, Tagalog, Taglish) into `apps/oddifiles/out/voices/<name>/test-all.wav`; `design.ts test <name> <voice_…>` carries
  on after the daily limit. The four candidates are listed in `narrators.ts`; the user first picked **deep**
  (`voice_k01ub2bchiw5`, 2026-12-02), then after hearing Ozone read in it made **clear** (`voice_z4ymenhlj9m7`) the
  default (2026-12-03; no longer the default since 2026-12-11, see above). `theoddiefiles` is clear; `theoddiefiles-deep` keeps deep.
- The key is `GEMINI_API_KEY` in `reelkit/.env`. The user fills it in themselves: never ask for it or write it.

## When a phrase is said (`phrases.ts`)

`speechRuns` finds where the reader speaks in a take (10 ms frames over a floor 22 dB under the loud frames: Kokoro's
pauses sit 20–24 dB down, not at silence; dips under 0.14 s are bridged); `alignPhrases` matches those pauses to the
script's punctuation (a breath inside a phrase and a comma read without a pause are both allowed) and spreads time by
length inside a phrase; `phraseAt` finds words in them. Checked against 19 cues measured by hand on Kokoro takes: 15 to
the frame, the rest within 0.27 s. Ozone uses it through `said()` (apps/ozone/CLAUDE.md).
