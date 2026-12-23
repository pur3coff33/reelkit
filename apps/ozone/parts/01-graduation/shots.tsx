// Part 01-graduation (event first, 2026-12-04), the picture. The cold open has the street and the friends; this chapter
// goes back a few hours and lets the viewer see the trap the people don't: the club before anyone came, lights on, the
// floor empty → the small lobby, people paying the half price → Sherilyn Bruan (2015, name card: her first appearance) →
// behind her down the corridor, through the inner door → the floor from the back mezzanine → the foam around the booth,
// the cartons overhead → the new building rising against the fire exit → from the booth back to the door, the only way
// out → the floor filling → Jhunie Mallari (2026, name card: his first appearance) → the three doors from above → a knot
// of friends dancing → the whole model packed with 390 → the first silence: the party at its height.
import { Portrait } from "../../Boards";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { R } from "../../recon/poses";
import { events } from "./times";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function shots(L: Layout): Shot[] {
  const l = L.lines, e = events(L);
  return [
    { from: 0, to: l.g3, draw: (t, len) => <Recon pose={R.emptyFloor(t, len)} /> },
    { from: l.g3, to: l.g4, cut: true, draw: (t, len) => <Recon pose={R.lobby(t, len)} /> },
    { from: l.g4, to: l.g5, cut: true, draw: (t, len) => <Portrait src="assets/people/sherilyn-bruan-2015.jpg" card k={t / (len + 1)} pos="33% 28%" zoom={1.35} box={{ w: 700, h: 760 }} name="Sherilyn Bruan" role="Survivor · 18 in 1996" /> },
    { from: l.g5, to: l.g5b, cut: true, draw: (t, len) => <Recon pose={R.followIn(t, len)} /> },
    { from: l.g5b, to: l.f18, draw: (t, len) => <Recon pose={R.mezz(t, len)} /> },
    { from: l.f18, to: l.p5, cut: true, draw: (t, len) => <Recon pose={R.foam(t, len)} /> },
    { from: l.p5, to: l.g5a, draw: (t, len) => <Recon pose={R.nextDoor(t, len, clamp((l.p5 + t - e.rises) / (e.blocked + 0.6 - e.rises)))} /> },
    { from: l.g5a, to: l.g6, draw: (t, len) => <Recon pose={R.reverse(t, len)} /> },
    { from: l.g6, to: l.g7, draw: (t, len) => <Recon pose={R.filling(t, len, t / len)} /> },
    { from: l.g7, to: l.g7a, cut: true, draw: (t, len) => <Portrait src="assets/people/jhunie-mallari-2026.jpg" card k={t / (len + 1)} name="Jhunie Mallari" role="Survivor" /> },
    { from: l.g7a, to: l.g8, cut: true, draw: (t, len) => <Recon pose={R.wayIn(t, len)} /> },
    { from: l.g8, to: l.g9, cut: true, draw: (t, len) => <Recon pose={R.knot(t, len)} /> },
    { from: l.g9, to: e.silent, draw: (t, len) => <Recon pose={R.model(t, len)} /> },
    { from: e.silent, to: L.seconds, draw: (t, len) => (<><Recon pose={R.throughCrowd(t, len)} /><Shade o={(t - (len - 1.2)) / 1.2} /></>) },
  ];
}
