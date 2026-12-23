import { createElement } from "react";
// @ts-expect-error react-dom ships no type declarations in this repo
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PaperStack, type Sheet } from "./Boards";

const sheets: Sheet[] = [
  { title: "Building permit", sub: "1991", stamp: "Approved", in: 0, at: 0.5 },
  { title: "Building permit", sub: "1992", stamp: "Approved", in: 0, at: 0.5 },
  { title: "Certificate", sub: "1992", stamp: "Approved", in: 0, at: 0.5 },
];

/** The inline style of each sheet (the absolutely placed paper boxes), in order. */
function sheetStyles(html: string) {
  return [...html.matchAll(/<div style="(position:absolute;left:[^"]*?)"/g)].map((m) => m[1]).filter((s) => s.includes("rotate("));
}

describe("PaperStack", () => {
  it("darkens the papers it dims but keeps them solid, so the ones underneath never show through", () => {
    const html = renderToStaticMarkup(createElement(PaperStack, { t: 5, sheets, focus: 2, dim: 1 }));
    const styles = sheetStyles(html);
    expect(styles.length).toBe(3);
    for (const s of styles.slice(0, 2)) {
      expect(s).toMatch(/opacity:1(;|$)/);
      expect(s).toMatch(/brightness\(0\.[0-9]+\)/);
    }
    expect(styles[2]).not.toMatch(/brightness\(0\./);
  });

  it("makes a paper solid soon after it starts sliding in, so it doesn't show the ones beneath as it moves", () => {
    const late: Sheet[] = [...sheets.slice(0, 2), { ...sheets[2], in: 4.8, at: 5.5 }];
    const styles = sheetStyles(renderToStaticMarkup(createElement(PaperStack, { t: 5, sheets: late })));
    expect(styles[2]).toMatch(/opacity:1(;|$)/);
  });
});

describe("portrait framing", () => {
  it("frames the person, not a nearer foreground object (Boy Abunda's garland)", async () => {
    const { subjectOf } = await import("./photoLooks");
    const { DEPTHS } = await import("./depths");
    const [x, y] = subjectOf(DEPTHS["assets/people/boy-abunda-2018.jpg"]);
    expect(y).toBeLessThan(0.4);
    expect(x).toBeGreaterThan(0.4);
  });
});
