// The intro's sound, in the house style (dark ambient, no braams): a low cello and bass on A from the first frame; one
// sparse, reverbed piano note as each pin rises; the cellos lifting a fifth as the camera dives; under the focus film's
// shots, that film's own sound (Ozone: the club's track, muffled through the walls); a real keystroke on each letter of
// the name; the rubber stamp, and one low piano chord ringing out. Mastered to −15 LUFS (the film's join makes −14).
import { Session } from "../../src/kit/music/studio";
import { writeWav } from "../../src/kit/music/synth";
import { loadTypewriter, typeOn } from "../../src/kit/music/typewriter";
import { clubBand, clubTrack, fades, loadHits, loadInstruments, throughWalls } from "../ozone/sound";
import { FOCUS, INTRO, NAME, NAME_TIMES } from "./cases";

export async function writeIntroMusic(file: string) {
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), tw = await loadTypewriter();
  const s = new Session(INTRO.seconds, 31);
  const [o0, o1] = INTRO.dive, [[a0, a1]] = INTRO.shots;

  const strings = s.stem("strings", { lufs: -19, low: 40, high: 4000, warmth: 0.3, hall: { seconds: 4, mix: 0.5, gap: 0.03 }, loose: { time: 0.02, velocity: 0.04 } });
  strings.note(cellos, "A2", 0.1, INTRO.seconds - 0.3, 0.32, { attack: 1.6, release: 1.2, swell: 0.35 });
  strings.note(contra, "A1", 0.4, INTRO.seconds - 0.7, 0.28, { attack: 1.8, release: 1.2 });
  strings.note(cellos, "E3", o0, INTRO.back - o0 + 0.6, 0.24, { attack: o1 - o0, release: 1.4, swell: 0.3 });
  strings.note(cellos, "C3", INTRO.back, INTRO.seconds - INTRO.back - 0.2, 0.22, { attack: 1.2, release: 1, swell: 0.2 });

  const piano = s.stem("piano", { lufs: -22, low: 50, high: 6000, hall: { seconds: 3.6, mix: 0.5, gap: 0.04 }, loose: { time: 0.01, velocity: 0.05 } });
  for (const [i, n] of (["E3", "C3", "A2"] as const).entries()) piano.note(upright, n, INTRO.pins[i] + 0.05, 2.6, 0.22, { attack: 0.003, release: 2 });
  for (const [n, v] of [["A1", 0.36], ["A2", 0.28], ["E3", 0.22], ["C4", 0.17]] as const) piano.note(upright, n, INTRO.stamp + 0.01, 2.5, v, { attack: 0.003, release: 1.2 });

  if (FOCUS === "ozone") {
    // The club's own track, heard from the street through the walls, while the camera is outside it.
    const club = s.stem("club, through the walls", { lufs: -27 });
    const [l, r] = clubTrack(a1 - a0 + 0.6, 5, await clubBand());
    const wl = throughWalls(l), wr = throughWalls(r);
    fades(wl, 0.9, 1.2);
    fades(wr, 0.9, 1.2);
    club.add([wl, wr], a0 - 0.2);
  }

  const fx = s.stem("effects", { lufs: -25, high: 12000, hall: { seconds: 2.4, mix: 0.25, gap: 0.02 } });
  fx.add(hits.stamps[2], INTRO.stamp - 0.002, 1);

  const keys = s.stem("typewriter", { lufs: -25, low: 80, high: 9000 });
  typeOn(keys, tw, NAME, NAME_TIMES, INTRO.name, { seed: 5 });

  const { L, R, reduced, loudness } = s.master({ target: -15, fade: 0.6, ceilingDb: -1.5 });
  writeWav(file, L, R);
  console.log(`  oddi intro: ${INTRO.seconds} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB`);
}
