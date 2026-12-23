import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { SR, svf } from "../../src/kit/music/synth";
import { ROOT } from "../../src/kit/paths";
import { BEAT, clubBand, clubTrack } from "./sound";

const fetched = existsSync(join(ROOT, ".state", "samples", "foley", `tr909-${SR}.wav`));

describe("the club's track", () => {
  it.skipIf(!fetched)("is the same for the same seed and never clips", async () => {
    const band = await clubBand();
    const [a] = clubTrack(8, 3, band), [b] = clubTrack(8, 3, band);
    expect(a.length).toBe(8 * SR);
    for (const i of [1000, 50_000, 200_000, 380_000]) expect(a[i]).toBe(b[i]);
    expect(a.reduce((m, v) => Math.max(m, Math.abs(v)), 0)).toBeLessThanOrEqual(1);
  });

  it.skipIf(!fetched)("puts the real drum machine's kicks on the beat, starting on a downbeat", async () => {
    const [l] = clubTrack(8, 3, await clubBand());
    const low = svf(l, 110, 0.7, "low"), hop = 240, env: number[] = [];
    for (let i = 0; i + hop < low.length; i += hop) {
      let m = 0;
      for (let j = 0; j < hop; j++) m = Math.max(m, Math.abs(low[i + j]));
      env.push(m);
    }
    const peak = Math.max(...env), onsets: number[] = [];
    let quiet = true;
    env.forEach((v, f) => {
      if (quiet && v > peak * 0.4) { onsets.push((f * hop) / SR); quiet = false; }
      else if (v < peak * 0.12) quiet = true;
    });
    expect(onsets.length).toBeGreaterThan(10);
    for (const t of onsets) expect(Math.abs(t - Math.round(t / BEAT) * BEAT)).toBeLessThan(0.02);
  });
});

describe("Ozone's sound", () => {
  it("uses no synthesized drums or effects anywhere", () => {
    const files: string[] = [];
    const walk = (d: string) => readdirSync(d).forEach((f) => {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { if (f !== "out" && f !== "assets") walk(p); }
      else if (/\.tsx?$/.test(f) && !f.endsWith(".test.ts")) files.push(p);
    });
    walk(join(ROOT, "apps", "ozone"));
    const banned: string[] = [];
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*"[^"]*(music\/synth|music\/sfx|whatif\/campsound)"/g)) {
        const names = m[1].split(",").map((s) => s.trim()).filter(Boolean);
        const bad = m[2] === "music/synth" ? names.filter((n) => /^(kick|clap|hat|bass|chord|pluck|riser|impact|noise)$/.test(n)) : names;
        if (bad.length) banned.push(`${f.replace(ROOT, "")}: ${bad.join(", ")}`);
      }
    }
    expect(banned).toEqual([]);
  });
});

describe("the scores", () => {
  // The master cuts below 30 Hz (studio.ts), so a note in octave 0 (A0 is 27.5 Hz) is silence: the "bass alone" passages
  // in chapters 5–8 were holes in the score until 2026-12-03. Octave 1 (C1 is 32.7 Hz) is the lowest a score may write.
  it("write no notes under the 30 Hz cut (octave 0)", () => {
    const dir = join(ROOT, "apps", "ozone", "parts"), low: string[] = [];
    for (const p of readdirSync(dir)) {
      const f = join(dir, p, "music.ts");
      if (!existsSync(f)) continue;
      for (const m of readFileSync(f, "utf8").matchAll(/"([A-G][b#]?)(-?\d)"/g)) if (+m[2] < 1) low.push(`${p}: ${m[0]}`);
    }
    expect(low).toEqual([]);
  });
});
