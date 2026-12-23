// The text rule (the user, 2026-12-03): no burned-in narration captions, no photo tags, credit lines, typed quotes or
// corner labels; a real person's name card only the first time their photo appears. Credits live in the description.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { Mark } from "./Boards";
import { CREDITS, MODELS, creditList, nameCards } from "./credits";

const here = import.meta.dirname;
const read = (f: string) => readFileSync(join(here, f), "utf8");
const shotFiles = readdirSync(join(here, "parts")).map((id) => `parts/${id}/shots.tsx`);
const boardFiles = readdirSync(here).filter((f) => /^Boards.*\.tsx$/.test(f));
const ASSET = /assets\/[^"'`\s)]+\.(?:jpg|jpeg|png)/g;

describe("text on screen", () => {
  it("draws no narration captions", () => {
    const film = read("PartFilm.tsx");
    expect(film).not.toMatch(/DocCaptions|captionCues/);
  });

  it("puts no tags, credits or typed quotes on screen", () => {
    for (const f of [...shotFiles, ...boardFiles]) {
      const src = read(f);
      expect(src, f).not.toMatch(/\b(tag|credit|quote|typed)=/);
      expect(src, f).not.toMatch(/<Spoken\b|<Credit\b/);
    }
  });

  it("draws no corner labels", () => {
    expect(Mark({ text: "Illustration" })).toBeNull();
  });

  it("credits every picture the film shows, and nothing it doesn't", () => {
    const shown = new Set([...shotFiles, ...boardFiles].flatMap((f) => read(f).match(ASSET) ?? []));
    for (const a of shown) expect(CREDITS[a], `${a} has no credit`).toBeDefined();
    for (const a of Object.keys(CREDITS)) expect(shown.has(a), `${a} is credited but never shown`).toBe(true);
    expect(creditList().length).toBe(new Set(Object.values(CREDITS)).size + MODELS.length);
  });

  it("shows a person's name card once in the whole film", () => {
    const people = nameCards().map((c) => c.src.replace(/^.*\//, "").replace(/(-\d{4})?\.\w+$/, ""));
    expect(people.length).toBeGreaterThan(0);
    expect(people.length).toBe(new Set(people).size);
  });
});
