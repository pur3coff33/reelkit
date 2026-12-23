// Part 06-same-room (rework 2026-12-04), the picture: Le Constellation (2 January 2026 photo) → the drawn section of the
// basement: the sparklers, the foam alight, the crowd, the blocked exit, the stairs, the door at the top swinging in, the
// fallen → the memorial outside the bar (8 January) → the two rooms side by side, thirty years apart → back on Timog: the
// Scout memorial's plaque (2014), its words ringed → the restaurant on the spot today, no marker → the families on the
// pavement, going one by one → the doors drawn in red on the white model (the first question) → the model from straight
// above (the second) → the empty floor, the door swinging in, the party lights still turning → the memorial: 162.
import { Photo, camBetween } from "../../Boards";
import { ConstellationSection, InMemory, SameRoom } from "../../BoardsSame";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { ACROSS, R } from "../../recon/poses";
import { events } from "./times";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const fade = (t: number, at: number, len = 0.7) => clamp((t - at) / len);
/** The front today: the building gone, the restaurant lit. */
const TODAY = { memorial: 1, cleared: 1, age: 0.9, down: 1, shop: 1 };

export function shots(L: Layout): Shot[] {
  const l = L.lines, S = L.spoken, E = events(L);

  const sectionCam = (T: number) =>
    camBetween(
      [
        { at: l.z2 - 1, cam: { x: 1000, y: 560, z: 1.45 } },
        { at: E.raised, cam: { x: 1010, y: 545, z: 1.7 } },
        { at: E.burning - 0.4, cam: { x: 960, y: 520, z: 1.04 } },
        { at: E.counts + 0.2, cam: { x: 1000, y: 650, z: 1.25 } },
        { at: E.blocked - 0.2, cam: { x: 1380, y: 640, z: 1.5 } },
        { at: E.stairs - 0.8, cam: { x: 860, y: 500, z: 1.22 } },
        { at: E.inward - 0.4, cam: { x: 1200, y: 370, z: 1.75 } },
      ],
      T,
      2.4,
    );
  const section = (T: number) => (
    <ConstellationSection
      view={sectionCam(T)}
      t={T - l.z2}
      crowd={1}
      sparks={(T - E.raised) / 3.2}
      burn={T < E.burning ? 0.04 * clamp((T - E.reached) / 3) : 0.04 + 0.96 * clamp((T - E.burning) / (S.z4 + 0.6))}
      counts={0}
      blocked={fade(T, E.blocked, 0.8)}
      stairs={fade(T, E.stairs, 0.8)}
      door={(T - E.inward) / (S.z7 + 0.8) + 0.25 * fade(T, E.door, 0.6)}
      flow={(T - E.counts) / (E.inward + 1.5 - E.counts)}
      fallen={0}
    />
  );

  return [
    { from: 0, to: l.z2, draw: (t, len) => <Photo src="assets/crans/constellation-2026-01-02.jpg" size={{ width: 2560, height: 1920 }} move={{ from: [0.5, 0.5, 1.0], to: [0.43, 0.66, 1.8] }} k={t / (len + 0.4)} box={{ x0: 0.315, y0: 0.678, x1: 0.505, y1: 0.722 }} boxed={(t - E.bar) / 1.2} /> },
    { from: l.z2, to: E.died, cut: true, draw: (t) => section(l.z2 + t) },
    { from: E.died, to: E.same, cut: true, draw: (t, len) => <Photo src="assets/crans/memorial-2026-01-08.jpg" size={{ width: 2560, height: 1724 }} move={{ from: [0.45, 0.5, 1.0], to: [0.33, 0.6, 1.35] }} k={t / (len + 0.5)} /> },
    {
      from: E.same, to: E.plaque, cut: true, draw: (t) => {
        const T = E.same + t, r = E.rows;
        const view = camBetween([{ at: -1, cam: { x: 960, y: 450, z: 1.0 } }, { at: r[0] - 0.3, cam: { x: 960, y: 400, z: 1.1 } }, { at: r[2] - 0.3, cam: { x: 960, y: 470, z: 1.12 } }, { at: r[4] - 0.3, cam: { x: 960, y: 550, z: 1.18 } }], T, 2.6);
        return <SameRoom view={view} t={t} rows={r.reduce((n, at) => n + fade(T, at, 0.6), 0)} />;
      },
    },
    { from: E.plaque, to: E.marker, cut: true, draw: (t, len) => <Photo src="assets/scout-plaque-belmonte-2014.jpg" size={{ width: 2700, height: 1519 }} move={{ from: [0.505, 0.4, 1.35], to: [0.5, 0.3, 2.1] }} k={t / (len + 0.5)} box={{ x0: 0.39, y0: 0.231, x1: 0.612, y1: 0.284 }} boxed={(E.plaque + t - E.honors) / 1.2} /> },
    { from: E.marker, to: l.y15, cut: true, draw: (t, len) => <Recon pose={R.years(t, len, TODAY, ACROSS.oblique, ACROSS.obliqueIn)} /> },
    { from: l.y15, to: E.outward, cut: true, draw: (t, len) => <Recon pose={R.years(t, len, { ...TODAY, visitors: 1, gone: (l.y15 + t - E.officers) / 3.2 }, ACROSS.behind, ACROSS.behindIn)} /> },
    { from: E.outward, to: E.inspected, cut: true, draw: (t, len) => <Recon pose={R.arc(t, len)} /> },
    { from: E.inspected, to: l.z22, draw: (t, len) => <Recon pose={R.inspect(t, len)} /> },
    { from: l.z22, to: E.memory, cut: true, draw: (t, len) => { const T = l.z22 + t; return (<><Recon pose={R.last(t, len, (T - E.look) / 2.6)} /><Shade o={(t - (len - 1.2)) / 1.2} /></>); } },
    { from: E.memory, to: L.seconds, cut: true, draw: (t) => <InMemory t={t} /> },
  ];
}
