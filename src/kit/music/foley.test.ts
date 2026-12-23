import { describe, expect, it } from "vitest";
import { cutHits, foleyCredits, loopTo } from "./foley";
import { FOLEY_SOURCES } from "./foley-sources";
import { SR } from "./synth";

describe("cutHits", () => {
  it("finds each click in silence and starts each piece just before it", () => {
    const x = new Float32Array(Math.round(SR * 1.8));
    const clicks = [0.1, 0.4, 0.7, 1.0, 1.3];
    for (const c of clicks) {
      const a = Math.round(c * SR);
      for (let i = 0; i < 400; i++) x[a + i] = Math.sin(i * 0.3) * Math.exp(-i / 80);
    }
    const hits = cutHits(x);
    expect(hits.length).toBe(5);
    for (const h of hits) {
      let peak = 0;
      for (let i = 1; i < h.length; i++) if (Math.abs(h[i]) > Math.abs(h[peak])) peak = i;
      expect(peak / SR).toBeLessThan(0.004 + 0.002);
    }
  });
});

describe("loopTo", () => {
  it("stretches a recording to a length by looping it, with no jump at the joins", () => {
    const n = 2 * SR, L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 0; i < n; i++) L[i] = R[i] = 0.5 * Math.sin((2 * Math.PI * 220.7 * i) / SR);
    const [l, r] = loopTo([L, R], 7);
    expect(l.length).toBe(7 * SR);
    expect(r.length).toBe(7 * SR);
    let jump = 0;
    for (let i = 1; i < l.length; i++) jump = Math.max(jump, Math.abs(l[i] - l[i - 1]));
    expect(jump).toBeLessThan(0.1);
  });
});

describe("foley credits", () => {
  it("credits CC BY and CC BY-SA recordings and nothing else", () => {
    const lines = foleyCredits(["tr909", "bassDrum5a", "door", "night"]);
    expect(lines.length).toBe(2);
    expect(lines.join("\n")).toContain("TR-909.ogg");
    expect(lines.join("\n")).toContain("CC BY-SA 4.0");
  });

  it("has a licence and a credit for every source", () => {
    for (const s of Object.values(FOLEY_SOURCES)) {
      expect(s.licence.length).toBeGreaterThan(1);
      expect(s.credit.length).toBeGreaterThan(3);
    }
  });
});
