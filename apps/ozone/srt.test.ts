import { describe, expect, it } from "vitest";
import { starts } from "./chapters";
import { FILMS } from "./films";
import { ORDER } from "./parts";
import { filmCues, srtTime, toSrt } from "./srt";

describe("captions as an .srt (no captions burned into the picture)", () => {
  it("writes times as SubRip does", () => {
    expect(srtTime(62.5)).toBe("00:01:02,500");
    expect(srtTime(3725.04)).toBe("01:02:05,040");
    expect(srtTime(0)).toBe("00:00:00,000");
  });

  it("numbers the cues from 1, a blank line between them", () => {
    expect(toSrt([{ at: 1, to: 2.5, text: "A" }, { at: 3, to: 4, text: "B" }])).toBe(
      "1\n00:00:01,000 --> 00:00:02,500\nA\n\n2\n00:00:03,000 --> 00:00:04,000\nB\n",
    );
  });

  it("starts each part where the join puts it: the intro after the first, each dissolve overlapping", () => {
    expect(starts([{ seconds: 60 }, { seconds: 120 }, { seconds: 90 }], { after: 1, seconds: 6 }, 1)).toEqual([0, 64, 183]);
  });

  it("keeps the whole film's cues in order, never overlapping, and quiet through the silent re-enactments", () => {
    const lens = ORDER.map((id) => ({ seconds: FILMS[id].layout.seconds }));
    const at = starts(lens, { after: 1, seconds: 6 }, 1);
    const cues = filmCues(at);
    expect(cues.length).toBeGreaterThan(50);
    cues.forEach((c, i) => {
      expect(c.to, c.text).toBeGreaterThan(c.at);
      if (i > 0) expect(c.at, c.text).toBeGreaterThanOrEqual(cues[i - 1].to);
    });
    ORDER.forEach((id, p) => {
      const { script, layout } = FILMS[id];
      for (const l of script.lines) {
        if (l.hold < 45) continue;
        const from = at[p] + layout.lines[l.id] + layout.spoken[l.id] + 0.5, to = from + l.hold - 1;
        expect(cues.filter((c) => c.at < to && c.to > from), `cue inside ${l.id}'s silence`).toEqual([]);
      }
    });
  });
});
