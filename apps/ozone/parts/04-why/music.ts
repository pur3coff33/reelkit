// Part 04-why, "But Why?" (event first, 2026-12-04), the sound: a tension bed that tightens as the trap is explained.
//   the questions (w1–w4)        the club's track far off through the walls, the night remembered, gone by the photo
//   the jazz club, Chua (b1–b12)   one low piano note under the card, a soft cello drone on D, the piano now and then
//   the papers (p2–p3)             a real rubber stamp for each paper, a clock ticking under them
//   the doors (p7–p9)              the drone climbs to E; a real door handle creaking as the door is turned; one low note on "Inward."
//   foam, 1995, yes (p10–p13)      the drone back to D, the clock again, a stamp for 1995, a low note on "Every paper said yes."
import { readFileSync } from "node:fs";
import { loadFoley, mono } from "../../../../src/kit/music/foley";
import { leanBack } from "../../../../src/kit/music/narration";
import { SR, svf, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, clubBand, clubTrack, loadHits, loadInstruments, narrate, throughWalls, finish, partSession } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), band = await clubBand();
  const s = partSession(L, 22);
  const lines = narrate(s, SCRIPT, L);

  // ── The drone: D under the history and the papers, up to E for the way in and the doors, back to D for the rest.
  const strings = s.stem("strings", { lufs: -25, low: 40, high: 3200, warmth: 0.3, hall: { seconds: 4.5, mix: 0.55, gap: 0.03 }, loose: { time: 0.1, velocity: 0.06 } });
  const step = l.p7 - 0.3, back = l.p10 - 0.3, end = L.seconds;
  strings.note(cellos, "D2", 1.2, step - 1.2 + 1.5, 0.26, { attack: 3, release: 2, swell: 0.4 });
  strings.note(contra, "D1", 2.2, step - 2.2, 0.2, { attack: 3, release: 2 });
  strings.note(cellos, "E2", step, back - step + 1.5, 0.3, { attack: 2, release: 2, swell: 0.4 });
  strings.note(cellos, "B2", l.p8, back - l.p8, 0.2, { attack: 2.5, release: 2, swell: 0.3 });
  strings.note(cellos, "D2", back, end - back, 0.3, { attack: 2, release: 2.5, swell: 0.4 });
  strings.note(contra, "D1", back + 0.6, end - back - 0.6, 0.24, { attack: 3, release: 2.5 });
  strings.note(cellos, "A2", l.p13 - 1.5, end - l.p13 + 1.5, 0.22, { attack: 2, release: 2.5, swell: 0.3 });

  // ── Piano: under the card, after the good luck, on "Inward.", after the waiter's words, on "Every paper said yes."
  const piano = s.stem("piano", { lufs: -24, low: 50, high: 4500, hall: { seconds: 3.4, mix: 0.45, gap: 0.04 }, loose: { time: 0.02, velocity: 0.08 } });
  piano.note(upright, "D2", 0.5, 6, 0.3, { attack: 0.003, release: 2.8 });
  for (const [dt, n, v] of [[0.2, "A3", 0.2], [1.1, "F3", 0.18], [2.2, "D3", 0.2]] as const) piano.note(upright, n, l.b10 + S.b10 + dt, 3, v, { attack: 0.003, release: 2.4 });
  piano.note(upright, "E2", e.inward, 5, 0.32, { attack: 0.003, release: 2.6 });
  piano.note(upright, "E3", e.inward + 0.02, 5, 0.18, { attack: 0.003, release: 2.6 });
  piano.note(upright, "F2", l.p9 + S.p9 + 0.2, 5, 0.26, { attack: 0.003, release: 2.6 });
  piano.note(upright, "D2", l.p13 + 0.1, 6, 0.3, { attack: 0.003, release: 3 });
  piano.note(upright, "A2", l.p13 + 0.14, 6, 0.2, { attack: 0.003, release: 3 });

  // ── Effects, all real: a clock under the papers, stamps, the building site, the door.
  const fx = s.stem("effects", { lufs: -29, high: 8000 });
  for (let t = l.p2 + 0.2; t < l.p7 - 0.2; t += 1.0) fx.add(hits.tick, t, 0.4);
  for (let t = l.p11 + 0.2; t < L.seconds - 1.5; t += 1.0) fx.add(hits.tick, t, 0.35);
  const stamps = s.stem("stamps", { lufs: -27, high: 6000 });
  const thud = (at: number, k: number) => {
    stamps.add(hits.stamps[k % hits.stamps.length], at - 0.002, 0.9);
    stamps.add(svf(hits.booms[k % 2], 200, 0.7, "low"), at, 0.3);
  };
  e.stamps.forEach((t, i) => thud(t, i + 1));
  thud(e.stamp1995, 20);
  const creak = mono(loadFoley("door"));
  fx.add(creak.slice(0, Math.min(creak.length, Math.round(1.8 * SR))), e.inward - 1.1, 0.8);

  // ── The questions: the club's track far off through the walls, the night remembered, gone before the photo.
  const club = s.stem("club track", { lufs: -29 });
  const len = l.w4 + 1.5;
  const [cl, cr] = clubTrack(len, 13, band);
  const fl = throughWalls(cl), fr = throughWalls(cr);
  for (let i = 0; i < fl.length; i++) {
    const g = Math.min(1, i / SR / 2.5) * Math.max(0, Math.min(1, (len - i / SR) / 2.5));
    fl[i] *= g;
    fr[i] *= g;
  }
  club.add([fl, fr], 0);
  club.ride(leanBack(lines.filter((x) => x.at < len), 0.5));

  const { L: left, R: right, reduced, loudness } = finish(s, 1.2);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB`);
}
