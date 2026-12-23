// Part 01-graduation (event first, 2026-12-04), the sound: a pulse building under the club's own track.
//   the empty club (g0–g1a)     the track softly from the booth, the room empty (a sound check)
//   the lobby, Sherilyn (g3–g5) the track muffled through the inner door until she passes it, then open into the room
//   the fire exit (p5)          a building site (an excavator, a crusher) as the wall goes up next door
//   the floor (g5b–g7a)         the room at full tilt, leaning back under the voice
//   seventeen friends (g8)      the track falls away; one long cello note, the piano once
//   the count (g9–g10)          the track back; a heartbeat quickening with the count, stopping on "thirty-five"
//   the first silence           the track up full, a low cello pulse under it growing, out by the part's end
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { SR, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, clubBand, clubTrack, demolition, fades, loadHits, loadInstruments, narrate, throughWalls, finish, partSession } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), band = await clubBand();
  const s = partSession(L, 23);
  const lines = narrate(s, SCRIPT, L);

  // ── The club's track: one take for the whole part, muffled outside, open inside, gone for the lost friends.
  const quiet = l.g8 - 0.4, back = l.g9 - 0.2;
  const [tl, tr] = clubTrack(L.seconds, 17, band);
  const ml = throughWalls(tl), mr = throughWalls(tr);
  const lobby = l.g3 - 0.2;
  const open = (t: number) => (t < lobby ? 1 : t < e.inside ? 0 : t < e.inside + 0.35 ? (t - e.inside) / 0.35 : 1);
  const inside = (t: number) => {
    if (t < 1.5) return 0.3 * (t / 1.5);
    if (t < lobby) return 0.3;
    if (t < quiet) return 1;
    if (t < quiet + 1.4) return 1 - (t - quiet) / 1.4;
    if (t < back) return 0;
    if (t < e.silent) return Math.min(0.75, (t - back) / 2.5);
    return 0.75 + 0.25 * Math.min(1, (t - e.silent) / 3);
  };
  // Out by the picture's end (chapter 3 opens on its own take of the track).
  const level = (t: number) => Math.max(0, Math.min(1, (L.seconds - t) / 1.2)) * inside(t);
  const outL = new Float32Array(tl.length), outR = new Float32Array(tr.length);
  for (let i = 0; i < tl.length; i++) {
    const t = i / SR, o = open(t), g = level(t);
    outL[i] = g * (o * tl[i] + (1 - o) * ml[i] * 1.6);
    outR[i] = g * (o * tr[i] + (1 - o) * mr[i] * 1.6);
  }
  const club = s.stem("club track", { lufs: -23 });
  club.add([outL, outR], 0);
  club.ride(leanBack(lines, 0.5));

  // ── The building site next door as the wall goes up against the fire exit.
  const site = s.stem("building site", { lufs: -31, high: 5000 });
  const siteLen = l.g5a - e.rises + 0.5, [dl, dr] = demolition(siteLen, 9);
  fades(dl, 1.2, 1.5);
  fades(dr, 1.2, 1.5);
  site.add([dl, dr], e.rises - 0.3);

  // ── Seventeen friends: one long cello note, the piano once.
  const strings = s.stem("strings", { lufs: -25, low: 40, high: 3200, warmth: 0.3, hall: { seconds: 4.5, mix: 0.55, gap: 0.03 }, loose: { time: 0.08, velocity: 0.05 } });
  strings.note(cellos, "A2", quiet + 0.4, back - quiet + 2, 0.32, { attack: 1.4, release: 2.5, swell: 0.4 });
  strings.note(contra, "A1", quiet + 1, back - quiet + 1.5, 0.22, { attack: 2, release: 2.5 });
  const piano = s.stem("piano", { lufs: -25, low: 50, high: 4500, hall: { seconds: 3.6, mix: 0.5, gap: 0.04 }, loose: { time: 0.02, velocity: 0.06 } });
  for (const [dt, n, v] of [[1.0, "E4", 0.24], [2.0, "D4", 0.21], [3.2, "A3", 0.24]] as const) piano.note(upright, n, l.g8 + dt, 3, v, { attack: 0.003, release: 2.4 });

  // ── The count: a heartbeat quickening with the number, stopping on "thirty-five".
  const pulse = s.stem("pulse", { lufs: -30, high: 900 });
  const stop = e.count.to - 0.5;
  for (let t = e.count.from; t < stop; ) {
    const k = (t - e.count.from) / (stop - e.count.from);
    pulse.add(hits.beats[Math.round(t) % hits.beats.length], t, 0.5 + 0.4 * k);
    t += 0.95 - 0.4 * k;
  }
  // ── The first silence: under the party, a low cello and bass that grow toward the booth, then stop with the picture.
  const dark = s.stem("under the party", { lufs: -27, low: 35, high: 2500, warmth: 0.3, hall: { seconds: 4, mix: 0.5, gap: 0.03 } });
  const len = L.seconds - e.silent;
  dark.note(cellos, "D2", e.silent + 2, len * 0.55, 0.22, { attack: 6, release: 1.5, swell: 0.5 });
  dark.note(cellos, "D#2", e.silent + 2 + len * 0.5, len * 0.5 - 2.4, 0.3, { attack: 5, release: 0.6, swell: 0.6 });
  dark.note(contra, "D1", e.silent + 4, len - 5, 0.24, { attack: 8, release: 0.8 });

  const { L: left, R: right, reduced, loudness } = finish(s, 0.5);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB (inside at ${e.inside.toFixed(2)}, silence ${e.silent.toFixed(1)}–${L.seconds.toFixed(1)})`);
}
