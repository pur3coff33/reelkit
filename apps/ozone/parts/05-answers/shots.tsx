// Part 05-answers (rework 2026-12-04), the picture: the front across Timog the day after → the main doors, shut, under the
// owner's words → the memorial on the shutter, people at it (2001) → the one board: the money, to scale (₱150,000 ordered,
// stamped bankrupt and emptied; ₱20,000 paid; Jhunie's half a million against ₱13,000) → the Sandiganbayan (2023 photo),
// its name ringed → the papers from chapter 1, approved → the empty white model again for Chua (chapter 1's shot) → Quezon
// City Hall (2021) → Jhunie (2026) → the bare shutter, close → the years: the memorial going up and coming down, the front
// weathering, the camera rising to the dark windows → the building coming down (2015) → the new shop rising → Boy Abunda
// (2018, name card: his first appearance) → the lit shop, close, as he asks to be forgiven.
import { MoneyScale, PaperStack, Photo, Portrait, camBetween, type Pesos, type Sheet } from "../../Boards";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { ACROSS, R, ease, type Frame } from "../../recon/poses";
import { events } from "./times";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const fade = (t: number, at: number, len = 0.7) => clamp((t - at) / len);
/** The memorial gone, the front weathered: how it stood from 2014 until it came down. */
const BARE = { memorial: 1, cleared: 1, age: 0.9 };

export function shots(L: Layout): Shot[] {
  const l = L.lines, E = events(L);

  const money = (at: number) => {
    const cam = camBetween([{ at: -1, cam: { x: 22, y: -26, z: 9 } }, { at: E.life + 0.2, cam: { x: 36, y: -26, z: 14 } }, { at: E.spent - 0.3, cam: { x: 470, y: -60, z: 4.5 } }], at, 1.7);
    const items: Pesos[] = [
      { v: 150_000, x: 0, value: "₱150,000", label: "Ordered, for each life", o: fade(at, E.money - 0.2, 0.6), hollow: fade(at, E.bankrupt + 0.5, 1.2) },
      { v: 20_000, x: 52, value: "₱20,000", label: "At most, paid", o: fade(at, E.paid), color: "#e9b25c" },
      { v: 500_000, x: 420, value: "≈ ₱500,000", label: "Spent by Jhunie Mallari", o: fade(at, E.spent + 0.4) },
      { v: 13_000, x: 505, value: "₱13,000", label: "The insurance paid", o: fade(at, E.insurance + 0.3), color: "#e9b25c" },
    ];
    return <MoneyScale cam={cam} items={items} stamp={fade(at, E.bankrupt, 0.35) * (1 - fade(at, E.life - 0.6, 0.5))} note="" />;
  };
  /** Chapter 1's papers, already stamped. */
  const papers: Sheet[] = [
    { title: "Building permit", sub: "Construction · 1991", stamp: "Approved", in: -3, at: -2 },
    { title: "Building permit", sub: "Renovation · 1992", stamp: "Approved", in: -3, at: -2 },
    { title: "Certificate of occupancy", sub: "Ozone Disco · Timog Avenue", stamp: "Approved", in: -3, at: -2 },
  ];
  const haunted: [Frame, Frame] = [{ pos: [4.3, 1.5, -8.6], look: [4, 2.1, 0], fov: 40 }, { pos: [4.2, 1.6, -6.9], look: [4, 5.0, 0], fov: 40 }];
  const pavement: Frame = { pos: [4.05, 1.3, -5.2], look: [4, 1.7, 0], fov: 42 };

  return [
    { from: 0, to: l.e2, draw: (t, len) => <Recon pose={R.years(t, len + 2, {}, ACROSS.wide, ACROSS.wideIn)} /> },
    { from: l.e2, to: l.e6, cut: true, draw: (t, len) => <Recon pose={R.shut(t, len)} /> },
    { from: l.e6, to: E.money, cut: true, draw: (t, len) => <Recon pose={R.years(t, len, { memorial: 1, age: 0.3, visitors: 1 }, ACROSS.behind, ACROSS.behindIn)} /> },
    { from: E.money, to: l.e15, cut: true, draw: (t) => money(E.money + t) },
    { from: l.e15, to: l.e17, cut: true, draw: (t, len) => <Photo src="assets/sandiganbayan-2023.jpg" size={{ width: 3840, height: 2714 }} move={{ from: [0.5, 0.62, 1.05], to: [0.45, 0.68, 1.25] }} k={t / (len + 0.5)} box={{ x0: 0.27, y0: 0.765, x1: 0.58, y1: 0.825 }} boxed={(t - 1.8) / 1.2} /> },
    { from: l.e17, to: l.e19, cut: true, draw: (t) => <PaperStack t={t} sheets={papers} focus={2} /> },
    { from: l.e19, to: l.e20, cut: true, draw: (t, len) => <Recon pose={R.capacity(t, len, 0)} /> },
    { from: l.e20, to: l.e22, cut: true, draw: (t, len) => <Photo src="assets/qc-hall-2021.jpg" size={{ width: 2700, height: 2026 }} move={{ from: [0.5, 0.45, 1.0], to: [0.52, 0.38, 1.12] }} k={t / (len + 0.6)} /> },
    { from: l.e22, to: l.e24, cut: true, draw: (t, len) => <Photo src="assets/people/jhunie-mallari-2026.jpg" size={{ width: 800, height: 460 }} move={{ from: [0.42, 0.5, 1.0], to: [0.34, 0.42, 1.14] }} k={t / (len + 0.5)} /> },
    { from: l.e24, to: E.years, cut: true, draw: (t, len) => <Recon pose={R.years(t, len, BARE, ACROSS.near, ACROSS.close)} /> },
    {
      from: E.years, to: E.down, cut: true, draw: (t, len) => {
        const k = t / len;
        return <Recon pose={R.years(t, len, { memorial: ease(k / 0.3), cleared: (k - 0.38) / 0.35, age: 0.9 * clamp(k / 0.85) }, ...haunted)} />;
      },
    },
    { from: E.down, to: E.shop, cut: true, draw: (t, len) => <Recon pose={R.years(t, len, { ...BARE, down: clamp((t - 0.3) / (len * 0.85)) }, ACROSS.high, ACROSS.highIn)} /> },
    { from: E.shop, to: l.y11, draw: (t, len) => <Recon pose={R.years(t, len, { ...BARE, down: 1, shop: (t + 0.2) / len }, ACROSS.low, ACROSS.lowIn)} /> },
    { from: l.y11, to: E.forgive, cut: true, draw: (t, len) => <Portrait src="assets/people/boy-abunda-2018.jpg" card k={t / (len + 1)} pos="50% 22%" zoom={1.1} box={{ w: 720, h: 820 }} name="Boy Abunda" role="TV host · co-owner of the restaurant" /> },
    { from: E.forgive, to: L.seconds, cut: true, draw: (t, len) => (<><Recon pose={R.years(t, len, { ...BARE, down: 1, shop: 1 }, ACROSS.lowIn, pavement)} /><Shade o={(t - (len - 1.2)) / 1.2} /></>) },
  ];
}
