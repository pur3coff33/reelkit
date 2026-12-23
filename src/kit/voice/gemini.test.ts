import { describe, expect, it } from "vitest";
import { parseWav } from "../music/sampler";
import { audioFrom, checkModel, estimate, folderFor, gapMs, isDailyLimit, limitFrom, joinTakes, paceOf, plainText, requestBody, sameWords, styleFor, takeHash, textFor, toWav, toMake } from "./gemini";
import { NARRATORS } from "./narrators";

const N = { provider: "gemini" as const, voice: "voice_test", model: "gemini-3.8-flash-tts" };

/** A WAV holding `n` samples of 16-bit mono PCM at `rate`. */
function wav(n: number, rate = 24000) {
  return toWav([{ pcm: Buffer.alloc(n * 2, 1), rate }]);
}

describe("gemini narrator", () => {
  it("registers TheOddiFiles' narrator with the voice the user made the default (clear, 2026-12-03), deep kept", () => {
    expect(NARRATORS.theoddiefiles).toMatchObject({ provider: "gemini", voice: "voice_z4ymenhlj9m7" });
    expect(NARRATORS["theoddiefiles-deep"]).toMatchObject({ provider: "gemini", voice: "voice_k01ub2bchiw5" });
  });

  it("reads Kokoro's phoneme markup as the plain word", () => {
    expect(plainText("On [Timog](/timˈoɡ/) Avenue, [Quezon](/kˈɛsɔn/) City.")).toBe("On Timog Avenue, Quezon City.");
  });

  it("turns Kokoro's '…' pauses into commas (Gemini holds a '…' far too long)", () => {
    expect(plainText("Three hundred and ninety people… in a room.")).toBe("Three hundred and ninety people, in a room.");
    expect(plainText("on the other side of the world…")).toBe("on the other side of the world,");
    expect(plainText("Wait… . Gone")).toBe("Wait. Gone");
  });

  it("sends only the narrator's own style: Kokoro's per-line speed is not turned into a pace (it made Gemini drawl)", () => {
    expect(styleFor(N)).toBeUndefined();
    expect(styleFor({ ...N, style: "Calm documentary narration." })).toBe("Calm documentary narration.");
    const slow = { id: "s", text: "Gone.", caption: "Gone.", beat: 0, speed: 0.82 };
    expect(toMake(N, [slow], [{ id: "s", hash: takeHash(N, "Gone.", undefined) }], () => true)).toEqual([]);
  });

  it("lets a line set what the narrator says (tags, CAPITALS for stress) and how, without touching Kokoro's text", () => {
    const plain = { id: "a", text: "Three hundred… people.", caption: "300 people.", beat: 0 };
    const directed = { ...plain, narration: { say: "Three hundred <short pause> PEOPLE.", style: "hushed" } };
    expect(textFor(plain)).toBe("Three hundred, people.");
    expect(textFor(directed)).toBe("Three hundred <short pause> PEOPLE.");
    expect(styleFor(N, directed)).toBe("hushed");
    expect(styleFor({ ...N, style: "low and close" }, directed)).toBe("low and close; hushed");
    expect(styleFor({ ...N, style: "low and close" }, plain)).toBe("low and close");
  });

  it("checks a line's `say` keeps the script's words (only tags, case and punctuation may differ)", () => {
    expect(sameWords("A hundred and sixty-two people <long pause> never came HOME.", "A hundred and sixty-two people… never came home.")).toBe(true);
    expect(sameWords("<breath> It opened... INWARD.", "It opened inward.")).toBe(true);
    expect(sameWords("It swung inward.", "It opened inward.")).toBe(false);
    expect(sameWords("on the other side of the world --", "on the other side of the world…")).toBe(true);
  });

  it("flags a take that drawls or rushes, counting words without the tags", () => {
    expect(paceOf("it happened AGAIN. <long pause>", 4.1)).toMatchObject({ words: 3, flag: "drawl" });
    expect(paceOf("People thought it was part of the show.", 1.85)).toMatchObject({ flag: undefined });
    expect(paceOf("one two three four five six seven eight nine ten", 2)).toMatchObject({ flag: "rush" });
  });

  it("keeps an audition in its own folder, so trying a delivery never overwrites the takes in use", () => {
    expect(folderFor("theoddiefiles")).toBe("voice-theoddiefiles");
    expect(folderFor("theoddiefiles", "hushed 2")).toBe("voice-theoddiefiles-hushed-2");
  });

  it("tells a daily quota (stop, resume tomorrow) from a per-minute limit (wait and retry)", () => {
    expect(isDailyLimit(429, '{"error":{"status":"RESOURCE_EXHAUSTED","message":"Quota exceeded for metric: requests per day"}}')).toBe(true);
    expect(isDailyLimit(429, '{"details":[{"quotaId":"GenerateRequestsPerDayPerProjectPerModel"}]}')).toBe(true);
    expect(isDailyLimit(429, '{"message":"Quota exceeded: requests per minute"}')).toBe(false);
    expect(isDailyLimit(500, "per day")).toBe(false);
  });

  it("refuses a custom voice on a model that can't speak it, before any request is spent", () => {
    expect(() => checkModel({ ...N, model: "gemini-3.8-flash-lite-tts" })).not.toThrow();
    expect(() => checkModel({ ...N, model: "gemini-2.5-pro-preview-tts" })).toThrow(/custom voice/);
    expect(() => checkModel({ ...N, voice: "Charon", model: "gemini-2.5-pro-preview-tts" })).not.toThrow();
    expect(() => checkModel({ ...N, model: "gemini-9-tts" })).toThrow(/unknown TTS model/);
  });

  it("reads the daily limit out of Google's 429", () => {
    const body = '{"error":{"message":"Rate limit exceeded for model gemini-3.8-flash-tts (limit: 100 requests per day on Tier 1). Please retry in 10h59m41s or upgrade your tier at https://ai.dev/rate-limit.","code":"too_many_requests"}}';
    expect(isDailyLimit(429, body)).toBe(true);
    expect(limitFrom(body)).toBe(100);
    expect(limitFrom("{}")).toBeUndefined();
  });

  it("spaces requests to stay under the narrator's requests per minute", () => {
    expect(gapMs(10)).toBe(6000);
    expect(gapMs(undefined)).toBe(6000);
    expect(gapMs(60)).toBe(1000);
  });

  it("joins takes into one listening file with a gap between lines", () => {
    const one = toWav([{ pcm: Buffer.alloc(2400 * 2), rate: 24000 }]);
    const w = parseWav(joinTakes([one, one], 0.5));
    expect(w.channels[0].length).toBe(2400 + 12000 + 2400);
  });

  it("builds an Interactions request with the voice id, and a style only when there is one", () => {
    const b = requestBody(N, "It opened inward.", undefined) as any;
    expect(b.model).toBe("gemini-3.8-flash-tts");
    expect(b.generation_config.speech_config[0].voice).toBe("voice_test");
    expect(b.input[0].content[0]).toEqual({ type: "text", text: "It opened inward." });
    expect(b.response_format).toEqual({ type: "audio" });
    const s = requestBody(N, "Hi.", "Slowly.") as any;
    expect(s.input[0].content[0].annotations).toEqual([{ type: "speech_metadata", style: "Slowly." }]);
  });

  it("finds the audio in an Interactions response (WAV or raw PCM), or says what came back instead", () => {
    const riff = wav(2400).toString("base64");
    const a = audioFrom({ steps: [{ type: "user_input" }, { type: "model_output", content: [{ type: "audio", data: riff }] }] });
    expect(a).toEqual([{ pcm: expect.any(Buffer), rate: 24000 }]);
    expect(a[0].pcm.length).toBe(4800);
    const raw = audioFrom({ steps: [{ type: "model_output", content: [{ type: "audio", mime_type: "audio/l16;rate=16000", data: Buffer.alloc(320).toString("base64") }] }] });
    expect(raw[0]).toMatchObject({ rate: 16000 });
    const old = audioFrom({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;codec=pcm;rate=24000", data: Buffer.alloc(48).toString("base64") } }] } }] });
    expect(old[0].pcm.length).toBe(48);
    expect(() => audioFrom({ steps: [{ type: "model_output", content: [{ type: "text", text: "no" }] }] })).toThrow(/no audio.*steps/);
  });

  it("writes chunks as one mono 16-bit WAV that the mixer can read", () => {
    const w = parseWav(toWav([{ pcm: Buffer.alloc(200), rate: 24000 }, { pcm: Buffer.alloc(100), rate: 24000 }]));
    expect(w.rate).toBe(24000);
    expect(w.channels).toHaveLength(1);
    expect(w.channels[0].length).toBe(150);
  });

  it("only sends lines whose words, voice or style changed since the last take", () => {
    const lines = [
      { id: "a", text: "One.", caption: "One.", beat: 0 },
      { id: "b", text: "Two.", caption: "Two.", beat: 0, speed: 0.82 },
    ];
    const hashA = takeHash(N, "One.", undefined);
    const made = [{ id: "a", hash: hashA }, { id: "b", hash: "stale" }];
    expect(toMake(N, lines, made, () => true).map((l) => l.id)).toEqual(["b"]);
    expect(toMake(N, lines, made, (id) => id !== "a").map((l) => l.id)).toEqual(["a", "b"]);
    expect(takeHash({ ...N, voice: "voice_other" }, "One.", undefined)).not.toBe(hashA);
  });

  it("estimates the audio seconds and the cost of what it would send", () => {
    const e = estimate(N, ["one two three four five six seven eight nine ten"]);
    expect(e.seconds).toBeCloseTo(10 / 2.3, 1);
    expect(e.dollars).toBeGreaterThan(0);
    expect(e.dollars).toBeLessThan(0.01);
  });
});
