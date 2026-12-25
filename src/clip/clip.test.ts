import { describe, expect, it } from "vitest";
import { assTime, buildAss, chunkWords, windowWords, type Segment, type Word } from "./captions";
import { clock, parseTime } from "./config";
import { filterGraph, filterPath, H, plan, W } from "./layout";

const seg = (words: [string, number, number][]): Segment => ({
  s: words[0][1],
  e: words.at(-1)![2],
  text: words.map((w) => w[0]).join(""),
  words: words.map(([w, s, e]) => ({ w, s, e })),
});

describe("times", () => {
  it("parses seconds, m:ss and h:mm:ss", () => {
    expect(parseTime(637)).toBe(637);
    expect(parseTime("637.5")).toBe(637.5);
    expect(parseTime("10:37")).toBe(637);
    expect(parseTime("1:02:03.5")).toBe(3723.5);
    expect(() => parseTime("ten")).toThrow();
  });
  it("prints clocks", () => {
    expect(clock(637.9)).toBe("10:37");
    expect(clock(3723)).toBe("1:02:03");
  });
  it("formats ASS times", () => {
    expect(assTime(0)).toBe("0:00:00.00");
    expect(assTime(61.004)).toBe("0:01:01.00");
    expect(assTime(3725.456)).toBe("1:02:05.46");
    expect(assTime(-1)).toBe("0:00:00.00");
  });
});

describe("windowWords", () => {
  const segs = [
    seg([[" before", 9, 9.5]]),
    seg([[" Huwag", 10, 10.3], [" maglokuhan,", 10.4, 11], [" pasa", 11.2, 11.5], ["-ipasa.", 11.55, 12]]),
    seg([[" janasyala", 13, 13.5], [" um", 13.6, 13.7], [" after", 30, 31]]),
  ];
  it("keeps the window's words, timed from its start", () => {
    const w = windowWords(segs, 10, 14);
    expect(w.map((x) => x.w)).toEqual(["Huwag", "maglokuhan,", "pasa-ipasa.", "janasyala", "um"]);
    expect(w[0]).toEqual({ w: "Huwag", s: 0, e: expect.closeTo(0.3) });
  });
  it("glues split tokens and applies fixes, keeping punctuation", () => {
    const w = windowWords(segs, 10, 14, { maglokuhan: "maglokohan", janasyala: "…", um: "" });
    expect(w.map((x) => x.w)).toEqual(["Huwag", "maglokohan,", "pasa-ipasa.", "…"]);
    expect(w[2].e).toBeCloseTo(2);
  });
});

describe("chunkWords", () => {
  const words = (list: string[], gapAfter: number[] = []): Word[] => {
    let t = 0;
    return list.map((w, i) => {
      const x = { w, s: t, e: t + 0.3 };
      t += 0.35 + (gapAfter.includes(i) ? 1 : 0);
      return x;
    });
  };
  it("makes groups of up to three words", () => {
    expect(chunkWords(words(["a", "b", "c", "d", "e"])).map((c) => c.length)).toEqual([3, 2]);
  });
  it("breaks at punctuation, pauses and long words", () => {
    expect(chunkWords(words(["one,", "two", "three"])).map((c) => c.length)).toEqual([1, 2]);
    expect(chunkWords(words(["one", "two", "three"], [0])).map((c) => c.length)).toEqual([1, 2]);
    expect(chunkWords(words(["extraordinarily", "long", "x"])).map((c) => c.length)).toEqual([2, 1]);
  });
});

describe("buildAss", () => {
  it("highlights each word in turn and holds a line until the next", () => {
    const chunks = [[{ w: "huwag", s: 0, e: 0.4 }, { w: "na", s: 0.5, e: 0.7 }], [{ w: "po", s: 3, e: 3.2 }]];
    const ass = buildAss({ chunks, duration: 5, width: W, height: H, capY: 1400, titleY: 400, title: ["TITLE"], credit: "Source: x" });
    const caps = ass.split("\n").filter((l) => l.includes(",Cap,"));
    expect(caps).toHaveLength(3);
    expect(caps[0]).toContain("0:00:00.00,0:00:00.50");
    expect(caps[0]).toMatch(/\\c&H0000E5FF&}HUWAG\{\\c&H00FFFFFF&} NA$/);
    expect(caps[1]).toContain("0:00:00.50,0:00:01.70"); // the line ends a second after its last word
    expect(caps[2]).toContain("0:00:03.00,0:00:04.20");
    expect(ass).toContain(",Title,,0,0,0,,{\\pos(540,400)}TITLE");
    expect(ass).toContain(",Credit,,0,0,0,,Source: x");
  });
});

describe("plan", () => {
  it("puts a 16:9 panel a bit above centre, the title above and captions below", () => {
    const p = plan([{ x: 0, y: 0, w: 1280, h: 720 }]);
    expect(p.panels[0].h).toBe(608);
    expect(p.top).toBe(576);
    expect(p.titleY).toBe(546); // bottom of the title, just above the video
    expect(p.capY).toBe(1384);
  });
  it("fills the screen with a 9:16 panel and keeps text out of the UI zones", () => {
    const p = plan([{ x: 437, y: 0, w: 405, h: 720 }]);
    expect(p.panels[0].h).toBeGreaterThanOrEqual(H);
    expect(p.top).toBeLessThanOrEqual(0);
    expect(p.titleY).toBeGreaterThanOrEqual(250 + 150); // room for two lines under the UI zone
    expect(p.capY).toBeLessThanOrEqual(H - 350 - 100);
  });
  it("stacks a facecam over gameplay", () => {
    const p = plan([{ x: 960, y: 0, w: 320, h: 180 }, { x: 160, y: 0, w: 960, h: 720 }]);
    expect(p.panels.map((x) => x.h)).toEqual([608, 810]);
    expect(p.panels[1].y).toBe(p.panels[0].y + 608);
  });
});

describe("filterGraph", () => {
  it("escapes Windows paths and wires every panel", () => {
    expect(filterPath("D:\\a\\b.ass")).toBe("D\\:/a/b.ass");
    const g = filterGraph(plan([{ x: 0, y: 0, w: 640, h: 360 }, { x: 0, y: 360, w: 640, h: 360 }]), { ass: "D:\\x.ass", fontsDir: "C:/Windows/Fonts", duration: 10 });
    expect(g).toContain("split=3[bgsrc][p0src][p1src]");
    expect(g).toContain("[o0][p1]overlay=0:");
    expect(g).toContain("ass='D\\:/x.ass':fontsdir='C\\:/Windows/Fonts'");
    expect(g).toContain("fade=t=out:st=9.60:d=0.4");
    expect(g).toMatch(/\[v\];\[0:a\].*\[a\]$/);
  });
  it("uses the measured loudness for a second, exact pass", () => {
    const m = { input_i: "-22.5", input_tp: "-4.1", input_lra: "9.0", input_thresh: "-33.0", target_offset: "0.3" };
    const g = filterGraph(plan([{ x: 0, y: 0, w: 640, h: 360 }]), { ass: "x.ass", duration: 5, loudness: m });
    expect(g).toContain("loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=-22.5:measured_TP=-4.1:measured_LRA=9.0:measured_thresh=-33.0:offset=0.3:linear=true");
  });
});
