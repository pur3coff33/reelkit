// Part 00-open (event first, 2026-12-04), the picture. Slow and eerie, calm before the storm (the user: "a group of
// friends slowly walking to the bar, smoking, laughing… a little bit eerie"): Timog at night, high and wide, the lamp
// failing, five friends far up the street → low behind them, following like someone watching → across the road (the
// date) → beside them (a drag on the cigarette, laughter) → ahead of them under the failing lamp, coming right up to the
// lens → behind them nearing the lit doors → "Ozone.", low under the front → in at the doors → the inner door swinging to
// behind them → inside among the dancers → straight down on the floor → the booth, a thin line of smoke → the cheer →
// the empty street outside, the doors shut → the title. Every framing here is used nowhere else.
import { Disclaimer, TitleCard } from "../../Boards";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { R, ease } from "../../recon/poses";
import { events } from "./times";
import { walkShots } from "./walk";

export function shots(L: Layout): Shot[] {
  const e = events(L), w = walkShots(L);
  return [
    { from: 0, to: e.trail, cut: true, draw: (t, len) => (<><Recon pose={w.wide.pose(t, len)} /><Disclaimer t={t} until={e.disclaimer} /><Shade o={1 - t / 2.5} /></>) },
    { from: e.trail, to: e.across, cut: true, draw: (t, len) => <Recon pose={w.trail.pose(t, len)} /> },
    { from: e.across, to: e.beside, cut: true, draw: (t, len) => <Recon pose={w.across.pose(t, len)} /> },
    { from: e.beside, to: e.ahead, cut: true, draw: (t, len) => <Recon pose={w.beside.pose(t, len)} /> },
    { from: e.ahead, to: e.approach, cut: true, draw: (t, len) => <Recon pose={w.ahead.pose(t, len)} /> },
    { from: e.approach, to: e.front, cut: true, draw: (t, len) => <Recon pose={w.approach.pose(t, len)} /> },
    { from: e.front, to: e.doors, cut: true, draw: (t, len) => <Recon pose={w.front.pose(t, len)} /> },
    { from: e.doors, to: e.swing, cut: true, draw: (t, len) => <Recon pose={w.doors.pose(t, len)} /> },
    { from: e.swing, to: e.inside, cut: true, draw: (t, len) => <Recon pose={w.swing.pose(t, len)} /> },
    { from: e.inside, to: e.above, cut: true, draw: (t, len) => <Recon pose={R.dancers(t, len)} /> },
    { from: e.above, to: e.smoke, cut: true, draw: (t, len) => <Recon pose={R.above(t, len)} /> },
    { from: e.smoke, to: e.cheer, cut: true, draw: (t, len) => <Recon pose={R.booth(t, len, 0.12 * ease(t / len))} /> },
    { from: e.cheer, to: e.outside, cut: true, draw: (t, len) => <Recon pose={R.cheer(t, len)} /> },
    { from: e.outside, to: L.end, cut: true, draw: (t, len) => (<><Recon pose={R.streetAfter(t, len)} /><Shade o={(t - (len - 1.5)) / 1.5} /></>) },
    { from: L.end, to: L.seconds, cut: true, draw: (t, len) => (<><TitleCard t={t} /><Shade o={(t - (len - 1)) / 1} /></>) },
  ];
}
