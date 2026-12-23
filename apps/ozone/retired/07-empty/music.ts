// Part 07-empty, the sound: Timog at night under every street shot (pulled right back under the record and the faces).
// The years: a low bass and cello in D, and one soft high piano note each time the year in the corner turns over; slow
// notes as the photographs go up. "Some said it was haunted": the club's own track, far off and muffled, for a few seconds,
// then gone. The column and the bare shutter on a cello alone. The Scout memorial's plaque: the film's falling figure
// (chapter 1 played it for the scouts). "Nothing": the music stops; only the street. The demolition: distant machinery,
// heavy falls, a rumble. The anniversary a week later: low strings, a note as the candles are lit. The shop: a lighter chord, a faint hum as its lights come on. Abunda and the words to the dead:
// almost nothing, one piano note for each phrase. The families: the bass alone, a note after "only us left". Today: the
// falling figure once more, ending a step short of home.
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { seeded } from "../../../../src/kit/music/studio";
import { SR, svf, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { said } from "../../parts";
import { checkFresh, clubBand, clubTrack, demolition, fades, loadHits, loadInstruments, narrate, street, throughWalls, finish, partSession, RING, titleSwell } from "../../sound";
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

  const strings = s.stem("strings", { lufs: -24, low: 40, high: 3600, warmth: 0.3, hall: { seconds: 4.8, mix: 0.55, gap: 0.03 }, loose: { time: 0.06, velocity: 0.05 } });
  titleSwell(strings, cellos, contra, SCRIPT.intro, "A"); // under the chapter title
  const piano = s.stem("piano", { lufs: -25, low: 50, high: 5000, hall: { seconds: 4.6, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.07 } });
  const P = (n: string, at: number, v = 0.2, len = 3.5) => piano.note(upright, n, at, len, v, { attack: 0.003, release: 2.6 });
  const C = (n: string, at: number, len: number, v = 0.26, o: { attack?: number; release?: number; swell?: number } = {}) => strings.note(cellos, n, at, len, v, { attack: 2, release: 1.2, swell: 0.3, ...o });
  const B = (n: string, at: number, len: number, v = 0.2) => strings.note(contra, n, at, len, v, { attack: 2.4, release: 1.4 });
  const motif = s.stem("motif", { lufs: -26, low: 60, high: 5000, hall: { seconds: 4.8, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.06 } });
  /** The film's falling figure (A – G – E … D – E); `home` false ends it on the G, a step short. */
  const falling = (at: number, home = true) => {
    const notes: [number, string, number, number][] = home
      ? [[0, "A4", 1.6, 0.26], [1.6, "G4", 0.9, 0.23], [2.5, "E4", 1.8, 0.25], [4.3, "D4", 1, 0.21], [5.3, "E4", 2.6, 0.23]]
      : [[0, "A4", 1.6, 0.24], [1.6, "G4", 0.9, 0.21], [2.5, "E4", 1.8, 0.23], [4.3, "D4", 1, 0.2], [5.3, "G4", 3.2, 0.2]];
    for (const [dt, n, d, v] of notes) motif.note(upright, n, at + dt, d + 2, v, { attack: 0.003, release: 2.4 });
    motif.note(upright, "A2", at, 6, 0.18, { attack: 0.003, release: 2.6 });
  };

  // ── Timog at night: traffic under the street shots, pulled back under the record, the faces and the words.
  const town = s.stem("street", { lufs: -36, high: 2600 });
  const quiet: [number, number][] = [[0, l.y1], [l.y5, l.y6], [l.y7, l.y8], [l.y11, l.y14]];
  const len = Math.ceil(L.seconds + RING) + 1, bedL = new Float32Array(len * SR), bedR = new Float32Array(len * SR);
  for (let at = 0, k = 0; at < len; at += 18, k++) {
    const [a, b] = street(20, 40 + k);
    fades(a, 1, 1);
    fades(b, 1, 1);
    for (let i = 0; i < a.length && at * SR + i < bedL.length; i++) {
      bedL[at * SR + i] += a[i];
      bedR[at * SR + i] += b[i];
    }
  }
  /** Down to a quarter inside each quiet span, ramped over 0.6 s around its edges. */
  const gainAt = (t: number) => {
    let g = 1;
    for (const [a, b] of quiet) {
      const inside = Math.max(0, Math.min(1, Math.min(t - a, b - t) / 0.6 + 0.5));
      g = Math.min(g, 1 - 0.75 * inside);
    }
    return g;
  };
  for (let i = 0; i < bedL.length; i++) {
    const g = gainAt(i / SR);
    bedL[i] *= g;
    bedR[i] *= g;
  }
  town.add([bedL, bedR], 0);

  // ── The card, then the years: bass and cello in D; slow notes as the photographs go up; a high note per year.
  P("D2", 0.3, 0.22, 5);
  B("D1", e.years - 0.6, e.unrented - e.years + 1.2, 0.22);
  C("D2", e.years, e.gone - e.years + 0.6, 0.24);
  C("F2", e.gone, e.unrented - e.gone + 0.8, 0.26);
  for (const [dt, n] of [[0.4, "A3"], [2.2, "F3"], [3.8, "E3"]] as const) P(n, e.photos + dt, 0.15);
  // The year in the corner (shots.tsx `first`): 1996 → 2000 over the memorial going up, 2000 → 2014 as it comes down.
  const yearAt = (T: number) => (T < e.came ? 1996 : T < e.gone ? 1996 + (4 * (T - e.came)) / (e.gone - e.came) : 2000 + (14 * Math.min(1, (T - e.gone) / (e.unrented - 0.6 - e.gone))));
  for (let T = e.came, last = 1996; T < e.unrented; T += 0.02) {
    const y = Math.floor(yearAt(T));
    if (y !== last) P(y % 2 ? "E5" : "D5", T, 0.07, 1.8);
    last = y;
  }

  // ── "Some said it was haunted": the club's own track, far off behind walls, for a few seconds.
  const ghost = s.stem("ghost", { lufs: -38, high: 1200, hall: { seconds: 3.5, mix: 0.6, gap: 0.05 } });
  const [gl, gr] = clubTrack(5.5, 21, band);
  const wl = throughWalls(gl), wr = throughWalls(gr);
  fades(wl, 1.6, 2.4);
  fades(wr, 1.6, 2.4);
  ghost.add([wl, wr], e.haunted + 0.2);
  B("A1", e.unrented, e.column - e.unrented + 0.5, 0.16);

  // ── The column, the bare shutter: a cello alone; a note on "Not one name."
  C("A2", e.column, e.plaque - e.column + 0.4, 0.22, { attack: 2.4 });
  B("D1", e.bare, e.plaque - e.bare + 0.4, 0.16);
  P("F3", said(L, "y6", "not one name"), 0.15, 4);

  // ── The plaque: the falling figure, as for the scouts in chapter 1. Then, for "nothing", everything stops.
  falling(e.plaque + 0.6);
  C("D2", e.plaque, e.nothing - e.plaque - 0.6, 0.2, { release: 0.8 });

  // ── The demolition: distant machinery, heavy falls, a rumble swelling and settling.
  const works = s.stem("works", { lufs: -30, high: 3000, hall: { seconds: 2.6, mix: 0.35, gap: 0.03 } });
  // All real: an excavator on gravel over a crushing plant, swelling and settling, far off (the hall); a concert bass drum
  // for each wall that falls.
  const r = seeded(9), dn = e.torn + 1.4 - e.down, [ml, mr] = demolition(dn, 9);
  for (let i = 0; i < ml.length; i++) {
    const env = Math.sin(Math.PI * Math.min(1, i / ml.length)) ** 1.5;
    ml[i] *= env;
    mr[i] *= env;
  }
  works.add([svf(ml, 1800, 0.7, "low"), svf(mr, 1800, 0.7, "low")], e.down + 0.2, 1.2);
  for (const [dt, g] of [[0.9, 0.8], [2.1, 1.0], [3.3, 0.7], [4.4, 0.9]] as const) {
    works.add(svf(hits.impacts[Math.round(dt) % 2], 260, 0.7, "low"), e.down + dt, g, r() * 0.4 - 0.2);
  }

  // ── The anniversary, a week later: the bass and a cello low; a note as the candles are lit.
  B("D1", e.anniversary - 0.4, e.shop - e.anniversary + 0.6, 0.16);
  C("F2", e.anniversary + 0.4, e.shop - e.anniversary, 0.2, { attack: 2.6 });
  P("A3", e.candles + 0.3, 0.15, 4.5);
  P("D3", e.candles + 0.32, 0.1, 4.5);

  // ── The shop: a lighter chord; a faint electrical hum as its lights come on, staying under the shop shots.
  C("E2", e.shop, e.abunda - e.shop + 0.6, 0.22);
  C("B2", e.shop + 0.8, e.abunda - e.shop, 0.16);
  // The lit shop: the street at night around it (a real recording; no free recording of a sign's hum was found).
  const hum = s.stem("hum", { lufs: -40, high: 3000 });
  const lit = e.slogan - 0.4;
  const humAt = (from: number, to: number) => {
    const [a, b] = street(to - from, Math.round(from * 10));
    fades(a, 0.4, 0.6);
    fades(b, 0.4, 0.6);
    hum.add([a, b], from);
  };
  humAt(lit, e.abunda);
  humAt(e.still, L.seconds + RING - 1);
  P("B3", lit, 0.12, 3);

  // ── Abunda: almost nothing. The words to the dead: one note on each phrase, a cello under them.
  B("E1", e.abunda, e.spirits - e.abunda + 0.4, 0.14);
  P("G3", e.spirits + S.y12 - 0.4, 0.13, 4);
  C("D2", e.prayer[0] - 0.8, e.still - e.prayer[0] + 1.0, 0.18, { attack: 2.6 });
  for (const [i, n] of [[0, "A3"], [1, "G3"], [2, "D3"]] as const) P(n, e.prayer[i] + 0.1, 0.16, 4);

  // ── "Someone asked to be forgiven": the chord opens, once.
  C("D2", e.still, e.families - e.still + 0.6, 0.24);
  C("A2", e.forgiven, e.families - e.forgiven + 0.4, 0.18);
  P("D3", e.forgiven + 1.4, 0.15, 5);
  P("A3", e.forgiven + 1.42, 0.11, 5);

  // ── The families: the bass alone; the figures going; one note after "only us left".
  B("D1", e.families, e.today - e.families + 0.6, 0.18);
  P("F3", e.left + S.y16 + 0.5, 0.15, 5);

  // ── Today: the falling figure once more, a step short of home; a cello under it, a long tail.
  falling(e.today + 0.8, false);
  C("D2", e.today, e.end - e.today, 0.22, { attack: 2.4, release: 2.5 });
  C("A2", e.today + 1.0, L.seconds + RING - e.today - 1, 0.16, { attack: 2.4, release: 2.5 });

  strings.ride(leanBack(lines, 0.7));
  const { L: left, R: right, reduced, loudness } = finish(s, 2.5);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB`);
}
