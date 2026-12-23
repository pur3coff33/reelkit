// Part 02-fifteen (rework 2026-12-04), the sound: one low piano note under the chapter card; the club's track inside the
// room, bright; from the first smoke a low cello swells under it; the track dies like the power did (slows to a stop, a
// breaker thunks); in the dark a slow heartbeat and a pressure that never resolves, the door rattling against the crowd;
// everything drops out for "But why didn't it open?", one low note on "Because it opened inward."; driving cellos from the
// guards into the doors opening; a rush of air and the fire's surge. The second silence: no music, only the fire (a forge's
// roar), the crackle, a heartbeat that slows and stops, a low drone fading. Then a high thin note like ringing ears over
// Sherilyn; the cello for Jhunie, a step up on "almost half"; the foam crackling; a cold drone and slow piano for the smoke;
// near silence on the corridor, one low note.
import { readFileSync } from "node:fs";
import { loadFoley, mono } from "../../../../src/kit/music/foley";
import { leanBack } from "../../../../src/kit/music/narration";
import { instrument } from "../../../../src/kit/music/sampler";
import { SR, note as noteNumber, svf, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { checkFresh, clubBand, clubTrack, fades, fireBed, loadHits, loadInstruments, narrate, powerDown, roarBed, swellInto, finish, partSession } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, S = L.spoken, e = events(L);
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), band = await clubBand(), violin = await instrument("Strings/Solo Violin/Arco Vib");
  const s = partSession(L, 19);
  const lines = narrate(s, SCRIPT, L);

  // The track inside the room, from just before the first line to the power failing.
  const club = s.stem("club track", { lufs: -25.5 });
  const len = e.lightsOut - e.in;
  const [il, ir] = clubTrack(len + 0.05, 5, band);
  powerDown(il, len, 0.55);
  powerDown(ir, len, 0.55);
  fades(il, 1.2, 0);
  fades(ir, 1.2, 0);
  club.add([il, ir], e.in);
  club.ride(leanBack(lines.filter((x) => x.at < e.lightsOut), 0.5));

  const score = s.stem("score", { lufs: -23.5, low: 45, high: 4000, warmth: 0.25, hall: { seconds: 4.5, mix: 0.55, gap: 0.03 }, loose: { time: 0.05, velocity: 0.06 } });
  const piano = s.stem("piano", { lufs: -25, low: 60, high: 5000, hall: { seconds: 4.8, mix: 0.5, gap: 0.045 }, loose: { time: 0.02, velocity: 0.08 } });
  piano.note(upright, "A2", 0.3, 4, 0.22, { attack: 0.003, release: 2.6 });
  // From the first smoke to the dark: a low cello that rises a half step and grows, cut with the lights.
  score.note(cellos, "E2", e.smoke, Math.max(2, e.lightsOut - e.smoke - 6), 0.22, { attack: 3, release: 0.4, swell: 0.6 });
  score.note(cellos, "F2", e.lightsOut - 6.5, 6.5, 0.4, { attack: 1.5, release: 0.05, swell: 0.7 });
  // The crush: a low pressure growing until the door won't open; then nothing for "But why didn't it open?".
  score.note(contra, "F1", l.f6, e.why - 3.5 - l.f6, 0.3, { attack: 3, release: 1.5 });
  score.note(cellos, "C3", l.f7, e.why - 3.5 - l.f7, 0.22, { attack: 3, release: 1.5, swell: 0.5 });
  piano.note(upright, "A1", e.inward, 5, 0.34, { attack: 0.003, release: 2.6 });
  piano.note(upright, "A2", e.inward + 0.02, 5, 0.2, { attack: 0.003, release: 2.6 });
  // The guards to the doors opening: cellos driving in eighths, climbing, into the surge.
  for (let t = e.guards, k = 0; t < e.rush - 0.1; t += 0.32, k++) {
    const n = t < e.opened - 2 ? "A2" : t < e.opened ? "B2" : "C3";
    score.note(cellos, n, t, 0.3, 0.2 + 0.25 * Math.min(1, (t - e.guards) / (e.rush - e.guards)), { attack: 0.02, release: 0.08 });
  }
  score.note(contra, "A1", e.guards, e.rush - e.guards, 0.3, { attack: 1.0, release: 0.2, swell: 0.6 });
  // The second silence: no music but one low drone that fades as the smoke fills the room.
  score.note(contra, "D1", e.silent + 6, e.beats[4] - e.silent - 6, 0.16, { attack: 8, release: 6 });
  // Sherilyn: a high thin note like ringing ears; Jhunie: the cello, a step up on "almost half".
  score.note(cellos, "D2", e.hit - 1, e.jhunie - e.hit + 2, 0.3, { attack: 2, release: 2, swell: 0.3 });
  score.note(cellos, "A2", e.jhunie, e.burned - e.jhunie + 0.5, 0.36, { attack: 1.4, release: 1.2, swell: 0.4 });
  score.note(cellos, "B2", e.burned, e.foam - e.burned + 1, 0.38, { attack: 0.8, release: 2, swell: 0.4 });
  score.note(contra, "B1", e.burned + 0.3, e.foam - e.burned, 0.26, { attack: 1.4, release: 2 });
  // The smoke: a cold low drone, a few slow piano notes.
  score.note(cellos, "E2", e.co - 2, e.corridor - e.co + 2, 0.26, { attack: 2.5, release: 2, swell: 0.3 });
  score.note(contra, "E1", e.co - 1, e.corridor - e.co, 0.2, { attack: 3, release: 2 });
  for (const [dt, n] of [[0, "B3"], [4, "G3"], [9, "E3"], [14.5, "F#3"]] as const) if (e.co + dt < e.corridor - 1) piano.note(upright, n, e.co + dt, 3, 0.16, { attack: 0.003, release: 2.4 });
  piano.note(upright, "E1", e.corridor + 2.2, 6, 0.28, { attack: 0.003, release: 3.5 });

  // ── Effects, all real recordings.
  const fx = s.stem("effects", { lufs: -26, high: 10000 });
  const crackle = fireBed(4.5, 31);
  fx.add([svf(crackle[0], 5000, 0.7, "low"), svf(crackle[1], 5000, 0.7, "low")], e.sparks, 0.5);
  hits.sparks.slice(0, 6).forEach((sp, i) => fx.add(sp, e.sparks + 0.15 + i * 0.13, 0.6 - i * 0.06));
  fx.add(hits.clicks[3], e.micDead, 0.9);
  fx.add(hits.clicks[7], e.lightsOut, 0.8);
  fx.add(svf(hits.impacts[0], 180, 0.7, "low"), e.lightsOut + 0.02, 0.45);
  // The door against the crowd: its handle rattling, again and again, until the flashback.
  const rattle = mono(loadFoley("door"));
  for (let t = l.f9, k = 0; t < e.why - 0.5; t += 1.4 + 0.3 * (k % 3), k++) fx.add(rattle.slice(0, Math.round(0.9 * SR)), t, 0.5 + 0.1 * (k % 2));
  // The doors open: a rush (a short cymbal swell), then the fire's surge (a forge's roar) and a deep bass drum.
  fx.add(swellInto(hits.swellShort, 1.6), e.rush - 1.6, 0.25);
  const surge = roarBed(3.2, 61);
  fx.add([svf(surge[0], 3000, 0.7, "low"), svf(surge[1], 3000, 0.7, "low")], e.rush, 0.9);
  fx.add(svf(hits.impacts[1], 220, 0.7, "low"), e.rush + 0.1, 0.6);
  // Ringing ears after the hit, faint, fading over the crawl.
  fx.add(violin.play(noteNumber("B6"), e.jhunie - e.hit, 0.15, { attack: 0.04, release: 1.5 }), e.hit, 0.35);
  // The foam catching.
  const foam = fireBed(e.co - e.foam, 37);
  fades(foam[0], 1.0, 1.5);
  fades(foam[1], 1.0, 1.5);
  fx.add(foam, e.foam, 0.6);

  // In the dark: a slow heartbeat until the doors open; then the second silence: the fire's roar, the crackle, the heart.
  const dark = s.stem("dark", { lufs: -29, high: 3000 });
  const behind = roarBed(e.rush - e.lightsOut, 51);
  dark.add([svf(behind[0], 260, 0.7, "low"), svf(behind[1], 260, 0.7, "low")], e.lightsOut + 1.0, 1);
  for (let t = e.lightsOut + 2.2, k = 0; t < e.why - 0.6; t += 1.15, k++) dark.add(hits.beats[k % hits.beats.length], t, 0.9);
  const span = l.f13 - e.silent;
  const roar = roarBed(span + 1, 71), crack = fireBed(span + 1, 73);
  for (const x of [...roar, ...crack]) fades(x, 1.5, span * 0.3);
  dark.add([svf(roar[0], 1800, 0.7, "low"), svf(roar[1], 1800, 0.7, "low")], e.silent - 0.5, 1.1);
  dark.add(crack, e.silent - 0.5, 0.7);
  for (let t = e.beats[2], k = 0, gap = 1.1; t < e.beats[4] + 4; t += gap, gap *= 1.09, k++) dark.add(hits.beats[k % hits.beats.length], t, 0.8 - 0.03 * k);

  const { L: left, R: right, reduced, loudness } = finish(s, 2.5);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB (lights out ${e.lightsOut.toFixed(1)}, silence ${e.silent.toFixed(1)}–${l.f13.toFixed(1)})`);
}
