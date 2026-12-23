// Part 06-same-room (rework 2026-12-04), the sound: the last chapter, on A.
//   Crans-Montana (z1–z7)     the party through the walls (the club's own track, a different take), sparks on the
//                             sparklers, the foam's crackle growing; cut dead as "It opened inward." begins
//   the dead (z8)             one low note, nothing else
//   the same room (z10–z11)   the cello, slow, opening on the rows
//   Timog (y7–y16)            the piano, sparse; the street far off; the cello under "It's only us left now."
//   the questions (r1–r2)     near silence: a low bass, a heartbeat once after each
//   the door (z22–z23)        the party again, a ghost of it, faint and low under the empty floor; the title's falling
//                             figure on the upright for "…never came home."; the memorial on a long A
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { svf, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, clubBand, clubTrack, fades, fireBed, loadHits, loadInstruments, narrate, street, throughWalls, finish, partSession, RING } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), band = await clubBand();
  const s = partSession(L, 37);
  const lines = narrate(s, SCRIPT, L);

  const strings = s.stem("strings", { lufs: -24.5, low: 40, high: 3600, warmth: 0.3, hall: { seconds: 5, mix: 0.55, gap: 0.03 }, loose: { time: 0.06, velocity: 0.05 } });
  const piano = s.stem("piano", { lufs: -25, low: 50, high: 5000, hall: { seconds: 4.8, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.07 } });
  const P = (n: string, at: number, v = 0.2, len = 3.5) => piano.note(upright, n, at, len, v, { attack: 0.003, release: 2.6 });
  const fx = s.stem("effects", { lufs: -27, high: 9000 });
  const walls = (stemName: string, lufs: number, seed: number, from: number, to: number, rise: number, fall: number, gain = 0.55, extraLow = false) => {
    const st = s.stem(stemName, { lufs });
    const [a, b] = clubTrack(to - from, seed, band);
    let wl = throughWalls(a), wr = throughWalls(b);
    if (extraLow) { wl = svf(wl, 180, 0.7, "low"); wr = svf(wr, 180, 0.7, "low"); }
    fades(wl, rise, fall);
    fades(wr, rise, fall);
    for (let i = 0; i < wl.length; i++) { wl[i] *= gain; wr[i] *= gain; }
    st.add([wl, wr], from);
    return st;
  };

  // ── Crans-Montana: the party through the walls, cut dead as "It opened inward." begins.
  P("A2", 0.3, 0.2, 5);
  const cut = l.z7 + L.lead.z7 - 0.08;
  const party = walls("party", -25.5, 27, l.z1 - 1.0, cut, 2.5, 0.06);
  party.ride(leanBack(lines.filter((x) => x.at < cut), 0.5));
  hits.sparks.slice(0, 8).forEach((sp, i) => fx.add(sp, e.raised + 0.3 + i * 0.16, 0.55 - i * 0.05));
  const burn = fireBed(cut - e.foam, 43);
  fades(burn[0], (cut - e.foam) * 0.7, 0.05);
  fades(burn[1], (cut - e.foam) * 0.7, 0.05);
  fx.add(burn, e.foam, 0.8);
  strings.note(cellos, "E2", e.burning, cut - e.burning, 0.24, { attack: 2, release: 0.1, swell: 0.6 });
  // The dead: one low note.
  P("A1", e.died + 0.2, 0.3, 6);
  P("A2", e.died + 0.22, 0.18, 6);
  // The same room: the cello opening on the rows.
  strings.note(cellos, "A2", e.same, e.plaque - e.same, 0.26, { attack: 2, release: 1.5, swell: 0.3 });
  strings.note(contra, "A1", e.same + 0.6, e.plaque - e.same - 0.6, 0.2, { attack: 2.5, release: 1.5 });
  e.rows.forEach((at, i) => P(["E3", "E3", "C3", "D3", "B2"][i], at + 0.1, 0.14, 3));
  // Timog: the street far off; the piano, sparse; the cello under "It's only us left now."
  const town = s.stem("street", { lufs: -37, high: 2600 });
  const [sl, sr] = street(e.outward - e.plaque + 1, 15);
  fades(sl, 2, 2);
  fades(sr, 2, 2);
  town.add([sl, sr], e.plaque - 0.5);
  for (const [dt, n] of [[0.6, "E3"], [3.4, "C3"], [6.8, "A2"]] as const) if (e.plaque + dt < e.marker) P(n, e.plaque + dt, 0.15);
  P("A2", e.marker + S.y8 + 0.2, 0.2, 5);
  strings.note(cellos, "F2", l.y15, e.outward - l.y15, 0.24, { attack: 2, release: 1.8, swell: 0.3 });
  strings.note(cellos, "E2", e.left, e.outward - e.left + 1, 0.3, { attack: 0.8, release: 2, swell: 0.4 });
  // The questions: a low bass, one heartbeat after each.
  strings.note(contra, "A1", e.outward, l.z22 - e.outward, 0.2, { attack: 2, release: 1.5 });
  fx.add(hits.beats[0], l.r1 + S.r1 + 0.5, 0.7);
  fx.add(hits.beats[1], l.r2 + S.r2 + 0.5, 0.7);
  strings.ride(leanBack(lines, 0.7));
  // The door: a ghost of the party, low; the falling figure for "…never came home."; the memorial on a long A.
  walls("ghost", -37, 3, l.z22 - 0.5, e.look + 0.4, 2.5, 1.0, 0.35, true);
  P("A2", e.look + 0.6, 0.16, 5);
  const home = e.home + S.z23 * 0.6;
  for (const [dt, n, len, v] of [[0.2, "A4", 1.6, 0.3], [1.8, "G4", 0.9, 0.27], [2.7, "E4", 1.8, 0.29], [4.5, "D4", 1, 0.25], [5.5, "E4", 2.6, 0.27]] as const) piano.note(upright, n, home + dt, len + 2, v, { attack: 0.003, release: 2.4 });
  P("A2", home + 0.2, 0.22, 6);
  strings.note(cellos, "A2", e.memory - 0.5, L.seconds + RING - e.memory + 0.5, 0.26, { attack: 2.4, release: 3 });
  strings.note(contra, "A1", e.memory, L.seconds + RING - e.memory, 0.22, { attack: 2.5, release: 3 });

  const { L: left, R: right, reduced, loudness } = finish(s, 3.0);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB`);
}
