import { describe, expect, it } from "vitest";
import { sameWords } from "../../src/kit/voice/gemini";
import { FILMS } from "./films";
import { ORDER, lineIdClashes } from "./parts";
import { SOURCES } from "./sources";

describe("ozone scripts", () => {
  const scripts = ORDER.map((id) => FILMS[id].script);

  it("has a film entry for every part, in order", () => {
    expect(scripts.map((s) => s.id)).toEqual([...ORDER]);
  });

  it("names a source for every line, and every source exists", () => {
    for (const s of scripts)
      for (const l of s.lines) {
        expect(l.sources.length, `${l.id} has no source`).toBeGreaterThan(0);
        for (const id of l.sources) expect(SOURCES[id], `${l.id} names unknown source "${id}"`).toBeDefined();
      }
  });

  it("keeps line ids unique across the film", () => {
    expect(lineIdClashes(scripts)).toEqual([]);
  });

  // The cold open was a fast hook (words in the first second); the user then asked for a slow, eerie start on the night
  // itself (2026-12-04, "calm before the storm"): shape.test holds the slow start; this holds the lines that rhyme.
  it("ends the cold open on the toll chapter 6 mirrors, and keeps 'It opened inward' for the fire and Crans-Montana", () => {
    const open = FILMS["00-open"].script;
    expect(open.lines.at(-1)!.caption).toMatch(/never come home\.$/);
    expect(FILMS["06-same-room"].script.lines.some((l) => /never came home\.$/.test(l.caption))).toBe(true);
    expect(FILMS["02-fifteen"].script.lines.some((l) => /opened inward\.$/.test(l.caption))).toBe(true);
    expect(FILMS["06-same-room"].script.lines.some((l) => l.caption === "It opened inward.")).toBe(true);
  });

  it("directs the narrator with the script's own words: a `say` may add pauses, breaths and stress, never change a word", () => {
    for (const s of scripts)
      for (const l of s.lines) if (l.narration?.say) expect(sameWords(l.narration.say, l.text), `${l.id}: "${l.narration.say}"`).toBe(true);
  });

  // The fact check of 2026-12-01 (PROGRESS.md, "the fix list"): each of these was wrong or said more than its source.
  describe("the fact-check fixes", () => {
    const line = (id: string) => scripts.flatMap((s) => s.lines).find((l) => l.id === id);
    it("calls the ₱25 million a fine, never money for the victims", () => {
      for (const s of scripts) for (const l of s.lines) expect(/25 million/.test(l.caption) && /victims/.test(l.caption), l.id).toBe(false);
      for (const s of scripts) for (const l of s.lines) if (/25 million/.test(l.caption)) expect(l.caption, l.id).toMatch(/fine/);
    });
    // Film-wide, not by line id: the rework (2026-12-04) moves and rewrites lines.
    const every = (re: RegExp) => scripts.flatMap((s) => s.lines).filter((l) => re.test(l.caption)).map((l) => l.id);
    it("doesn't put 'good luck' in Pua's mouth", () => expect(every(/had said that/)).toEqual([]));
    it("tells the owner's certificate once, in chapter 6 (p12 cut)", () => expect(line("p12")).toBeUndefined());
    it("doesn't say most of the smoke is carbon monoxide", () => expect(every(/most of the smoke/i)).toEqual([]));
    it("gives Bunye's column its SunStar date", () => expect(SOURCES.bunye2026).toMatch(/5 January 2026/));
    it("has one GMA 2026 source, with no pronoun for Jhunie", () => {
      expect(SOURCES.gma).toBeUndefined();
      expect(SOURCES.gma2026).not.toMatch(/\b(she|her|he|his)\b/i);
    });
  });

  it("puts digits in captions, not in the voice", () => {
    for (const s of scripts) for (const l of s.lines) expect(l.text.replace(/\(\/[^/]+\/\)/g, ""), `${l.id} speaks a digit`).not.toMatch(/\d/);
  });
});
