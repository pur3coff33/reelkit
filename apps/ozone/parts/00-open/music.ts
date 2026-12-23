// Part 00-open (event first, 2026-12-04), the sound: calm on top, dread underneath (the user: "something looks fun but
// deep inside we feel something will go wrong").
//   Timog (0 – o4)          the night street (a real Philippine night soundscape), the friends' footsteps, laughs and a
//                           lighter (walk.ts, heard from the shots), a low drone that never resolves
//                           (contrabass A, cello B-flat a half step above, very soft), a high piano note now and then
//   they hear it (o4 – o7)  the club's track far off through the walls, growing as they near the doors
//   inside (o7 – o12)       the track open and loud once they pass the inner door, leaning back under the voice; the drone
//                           gone, then back under the smoke, a heartbeat-slow pulse under the cheer
//   outside (o12)           the street again, the track muffled behind the shut doors; the drone; the title's falling figure
import { readFileSync } from "node:fs";
import { leanBack } from "../../../../src/kit/music/narration";
import { SR, writeWav } from "../../../../src/kit/music/synth";
import { outDir } from "../../../../src/kit/paths";
import { listen } from "../../recon/hear";
import { checkFresh, clubBand, clubTrack, loadHits, loadInstruments, narrate, peopleFoley, street, throughWalls, finish, partSession } from "../../sound";
import { LAYOUT } from "./layout.gen";
import { SCRIPT } from "./script";
import { events } from "./times";
import { walkShots } from "./walk";

export async function writeMusic(file: string) {
  const L = LAYOUT, l = L.lines, e = events(L), title = L.end;
  checkFresh(SCRIPT, L, JSON.parse(readFileSync(outDir("ozone", "parts", SCRIPT.id, "voice.json"), "utf8")).lines);
  const { upright, cellos, contra } = await loadInstruments();
  const hits = await loadHits(), band = await clubBand();
  const s = partSession(L, 18);
  const lines = narrate(s, SCRIPT, L);
  const env = (t: number, pts: [number, number][]) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + ((vb - va) * (t - a)) / (b - a); }
    return pts[pts.length - 1][1];
  };

  // ── The street: up from black, outside until the doors, then gone; back for the last shot.
  const night = s.stem("street", { lufs: -27, high: 6000 });
  const [nl, nr] = street(L.seconds, 5);
  const streetLevel = (t: number) => env(t, [[0, 0], [2.5, 1], [e.doors + 2, 1], [e.swing + 0.8, 0.15], [e.inside, 0], [e.outside - 0.1, 0], [e.outside + 0.6, 0.9], [title, 0.9], [title + 2.5, 0]]);
  for (let i = 0; i < nl.length; i++) { const g = streetLevel(i / SR); nl[i] *= g; nr[i] *= g; }
  night.add([nl, nr], 0);

  // ── The friends, heard from the shots themselves (walk.ts → recon/hear.ts): every footfall on the concrete, a laugh
  // now and then, the lighter on the drag that lights the cigarette; near the camera loud, far off faint, panned where
  // they walk in the frame. A short slap off the buildings.
  const people = s.stem("people", { lufs: -29, low: 70, high: 10000, hall: { seconds: 0.9, mix: 0.16, gap: 0.012 } });
  await peopleFoley(people, listen(Object.values(walkShots(L))));

  // ── The club's track, one take: far through the walls from "they could already hear it", louder at the front, open
  // once they're inside, leaning back under the voice; muffled again outside at the end.
  const [tl, tr] = clubTrack(L.seconds, 21, band), ml = throughWalls(tl), mr = throughWalls(tr);
  const far = (t: number) => env(t, [[e.hear, 0], [e.hear + 3, 0.35], [e.front, 0.55], [e.doors, 0.8], [e.in, 1], [e.in + 0.4, 0], [e.outside, 0], [e.outside + 0.3, 0.75], [title + 3, 0.4]]);
  const open = (t: number) => env(t, [[e.in, 0], [e.in + 0.4, 1], [e.outside - 0.05, 1], [e.outside, 0]]);
  const cl = new Float32Array(tl.length), cr = new Float32Array(tr.length);
  for (let i = 0; i < tl.length; i++) {
    const t = i / SR, f = far(t) * 1.7, o = open(t);
    cl[i] = f * ml[i] + o * tl[i];
    cr[i] = f * mr[i] + o * tr[i];
  }
  const club = s.stem("club track", { lufs: -21, high: 12000 });
  club.add([cl, cr], 0);
  club.ride(leanBack(lines.filter((x) => x.at > e.inside - 1 && x.at < e.outside), 0.5));

  // ── The drone: A and the B-flat above it, never resolving, under the street; back under the smoke; and at the end.
  const drone = s.stem("drone", { lufs: -29, low: 30, high: 1800, warmth: 0.35, hall: { seconds: 5, mix: 0.6, gap: 0.03 }, loose: { time: 0.1, velocity: 0.04 } });
  drone.note(contra, "A1", 1.5, e.in - 1.5, 0.22, { attack: 6, release: 2.5 });
  drone.note(cellos, "A#2", 8, e.hear - 8 + 2, 0.13, { attack: 7, release: 4, swell: 0.3 });
  drone.note(cellos, "E3", e.ahead + 1, e.approach - e.ahead + 1, 0.1, { attack: 5, release: 3, swell: 0.5 });
  drone.note(contra, "A1", e.smoke - 0.5, e.outside - e.smoke + 0.5, 0.2, { attack: 2.5, release: 1.5 });
  drone.note(cellos, "A#2", e.cheer, e.outside - e.cheer + 1, 0.16, { attack: 2, release: 2, swell: 0.5 });
  drone.note(contra, "A1", e.outside + 0.3, title - e.outside + 6, 0.24, { attack: 1.5, release: 3 });
  drone.note(cellos, "A2", e.outside + 1, title - e.outside + 5, 0.26, { attack: 2, release: 3, swell: 0.4 });

  // ── A high piano note now and then on the street, far away: a minor second that doesn't settle.
  const piano = s.stem("piano", { lufs: -27, low: 80, high: 5000, hall: { seconds: 5.5, mix: 0.6, gap: 0.05 }, loose: { time: 0.03, velocity: 0.06 } });
  for (const [at, n, v] of [[4.5, "E5", 0.16], [12.5, "F5", 0.14], [l.o2 + 2.5, "E5", 0.15], [l.o3 + 3.5, "F5", 0.15], [e.ahead + 6.5, "E5", 0.13], [l.o7 + 2.2, "F4", 0.16]] as const) piano.note(upright, n, at, 4, v, { attack: 0.003, release: 3 });

  // ── Under the cheer: a slow pulse, like a heartbeat, the track still playing.
  const pulse = s.stem("pulse", { lufs: -31, high: 900 });
  for (let t = e.cheered, i = 0; t < e.outside - 0.4; t += 1.05, i++) pulse.add(hits.beats[i % hits.beats.length], t, 0.55);

  // The title: A – G – E … D – E, falling home (the film's figure; chapter 6 ends on it).
  for (const [dt, nn, d, v] of [[0.2, "A4", 1.6, 0.34], [1.8, "G4", 0.9, 0.3], [2.7, "E4", 1.8, 0.32], [4.5, "D4", 1, 0.28], [5.5, "E4", 2.6, 0.3]] as const) if (title + dt < L.seconds - 0.3) piano.note(upright, nn, title + dt, d + 2, v, { attack: 0.003, release: 2.4 });
  piano.note(upright, "A2", title + 0.2, 6, 0.24, { attack: 0.003, release: 2.6 });

  const { L: left, R: right, reduced, loudness } = finish(s, 1.5);
  writeWav(file, left, right);
  console.log(`  ${SCRIPT.id}: ${L.seconds.toFixed(1)} s, ${loudness.toFixed(1)} LUFS, limiter took ${reduced.toFixed(1)} dB (club heard ${e.hear.toFixed(1)}, inside ${e.in.toFixed(1)}, title ${title.toFixed(1)})`);
}
