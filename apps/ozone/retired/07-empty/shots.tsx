// Part 07-empty, the picture: the chapter card → across Timog at night, the club's shuttered front, the years running in
// the corner: the memorial going up on the shutter (blank photographs, notes, flowers) and coming down, scraps left, the
// front weathering → 2014, the camera rising to the dark windows ("haunted") → the column's words → the bare shutter, close
// → the Scout memorial's plaque (real photo, 2014), its words ringed → the front from up the street, low → the hoarding, the building
// coming down in its dust (March 2015) → a week later, survivors in front of the hoarding, candles lit at its foot → the
// new shop rising and lighting up (2016) → Boy Abunda (real photo), "I spoke to the
// spirits" → the words to the dead in Tagalog, lit one by one → the lit shop, closer → the families on the pavement, going
// one by one; Jhunie's words beside them → the empty pavement, the camera pulling away, to black.
// The years shot is the chapter's spine, as the ribbon was chapter 6's: one place, met five times, further on each time.
import { Mark, NewsClip, Photo, Portrait, Prayer, SaidBeside, YearStamp } from "../../Boards";
import type { Layout } from "../../parts";
import { Shade, type Shot } from "../../PartFilm";
import { Recon } from "../../recon/Recon";
import { ACROSS, R, ease, type Frame } from "../../recon/poses";
import { events } from "./times";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
/** The memorial gone, the front weathered: how it stood from 2014 until it came down. */
const BARE = { memorial: 1, cleared: 1, age: 0.9 };

export function shots(L: Layout): Shot[] {
  const l = L.lines, S = L.spoken, E = events(L);

  // The years: 1996 while y1 speaks, to 2000 as the memorial goes up, to 2014 as it comes down and the front weathers.
  const first = (T: number) => {
    const year = T < E.came ? 1996 : T < E.gone ? lerp(1996, 2000, (T - E.came) / (E.gone - E.came)) : lerp(2000, 2014, (T - E.gone) / (E.unrented - 0.6 - E.gone));
    const yr = {
      memorial: ease((T - E.came) / (E.gone - E.came - 0.4)),
      cleared: (T - (E.gone + 0.4)) / (E.unrented - E.gone - 1.2),
      age: 0.9 * clamp((T - E.photos) / (E.unrented - E.photos)),
    };
    return { year: String(Math.floor(year)), yr };
  };
  const haunted: [Frame, Frame] = [{ pos: [4.3, 1.5, -8.6], look: [4, 2.1, 0], fov: 40 }, { pos: [4.2, 1.6, -6.9], look: [4, 5.0, 0], fov: 40 }];
  const pavement: Frame = { pos: [4.05, 1.3, -5.2], look: [4, 1.7, 0], fov: 42 };

  return [
    {
      from: 0, to: l.y4, draw: (t, len) => {
        const f = first(Math.max(t, l.y1));
        return (<><Recon pose={R.years(t, len, f.yr, ACROSS.wide, ACROSS.wideIn)} /><Mark text="Reconstruction" /><YearStamp year={f.year} o={(t - l.y1 + 0.4) / 0.8} /></>);
      },
    },
    // Shops came and went at the front (three, one after another), then the camera rises to the dark club above. Each
    // shop is its own shot so one dissolves into the next: switching them inside one shot left a frame of bare shutter
    // between shops, which read as a flicker. The camera runs on one clock across all four.
    ...[...E.shops.map(([a], i) => ({ from: i ? a : l.y4, tenant: i + 1 })), { from: E.shops[2][1], tenant: 0 }].map(({ from, tenant }, i, all) => ({
      from,
      to: i < all.length - 1 ? all[i + 1].from : l.y5,
      draw: (t: number) => {
        const T = from + t;
        return (<><Recon pose={R.years(T - l.y4, l.y5 - l.y4, { ...BARE, tenant }, ...haunted)} /><Mark text="Reconstruction" /><YearStamp year="1996 – 2014" /></>);
      },
    })),
    { from: l.y5, to: l.y6, cut: true, draw: (t) => <NewsClip k={t / (S.y5 * 0.85)} outlet="The Freeman · The Philippine Star" date="5 March 2014" headline="Ozone Disco fire" byline="Korina Sanchez · column" before="“It now stands as " mark="a quiet, eerie monument" after=" to a tragedy that could have well been prevented, if not for greed, carelessness and poor governance.”" /> },
    { from: l.y6, to: l.y7, cut: true, draw: (t, len) => (<><Recon pose={R.years(t, len, BARE, ACROSS.near, ACROSS.close)} /><Mark text="Reconstruction" /><YearStamp year="2014" /></>) },
    // The plaque on the Scout memorial outside (Belmonte, 2001–2010): its words for lives "nipped in their prime" ringed.
    { from: l.y7, to: l.y8, cut: true, draw: (t, len) => <Photo src="assets/scout-plaque-belmonte-2014.jpg" size={{ width: 2700, height: 1519 }} move={{ from: [0.505, 0.4, 1.35], to: [0.5, 0.3, 2.1] }} k={t / (len + 0.5)} box={{ x0: 0.39, y0: 0.231, x1: 0.612, y1: 0.284 }} boxed={(l.y7 + t - E.honors) / 1.2} /> },
    { from: l.y8, to: l.y9, cut: true, draw: (t, len) => (<><Recon pose={R.years(t, len, BARE, ACROSS.oblique, ACROSS.obliqueIn)} /><Mark text="Reconstruction" /><YearStamp year="2014" /></>) },
    {
      from: l.y9, to: l.y9a, cut: true, draw: (t, len) => {
        const down = (l.y9 + t - E.down) / (E.torn + 1.4 - E.down);
        return (<><Recon pose={R.years(t, len, { ...BARE, down }, ACROSS.high, ACROSS.highIn)} /><Mark text="Reconstruction" /><YearStamp year={l.y9 + t < E.down ? "2015" : "March 2015"} /></>);
      },
    },
    // The anniversary, a week later: survivors in front of the hoarding, candles lit at its foot.
    {
      from: l.y9a, to: l.y10, cut: true, draw: (t, len) => {
        const T = l.y9a + t;
        return (<><Recon pose={R.years(t, len, { ...BARE, down: 1, visitors: (t - 0.2) / 1.6, candles: (T - E.candles + 0.2) / 2.2 }, ACROSS.vigil, ACROSS.vigilIn)} /><Mark text="Reconstruction · illustrative" /><YearStamp year="18 March 2015" /></>);
      },
    },
    {
      from: l.y10, to: l.y11, draw: (t, len) => {
        const shop = (t + 0.2) / (E.slogan + 1.0 - l.y10);
        return (<><Recon pose={R.years(t, len, { ...BARE, down: 1, shop }, ACROSS.low, ACROSS.lowIn)} /><Mark text="Reconstruction · illustrative" /><YearStamp year="2016" /></>);
      },
    },
    { from: l.y11, to: l.y13, cut: true, draw: (t, len) => <Portrait src="assets/people/boy-abunda-2018.jpg" card k={t / (len + 1)} pos="50% 22%" zoom={1.1} box={{ w: 720, h: 820 }} name="Boy Abunda" role="TV host · co-owner of the chain" /> },
    { from: l.y13, to: l.y14, cut: true, draw: (t) => <Prayer t={t} phrases={[{ text: "Tabi-tabi,", at: E.prayer[0] - l.y13 }, { text: "patawad,", at: E.prayer[1] - l.y13 }, { text: "at sana'y basbasan ninyo kami.", at: E.prayer[2] - l.y13 }]} who="Boy Abunda, to the spirits · as told to PEP.ph, October 2016" /> },
    { from: l.y14, to: l.y15, cut: true, draw: (t, len) => (<><Recon pose={R.years(t, len, { ...BARE, down: 1, shop: 1 }, ACROSS.lowIn, pavement)} /><Mark text="Reconstruction · illustrative" /><YearStamp year="2016" /></>) },
    {
      from: l.y15, to: l.y17, cut: true, draw: (t, len) => {
        const gone = (l.y15 + t - E.officers) / 3.2;
        return (
          <>
            <Recon pose={R.years(t, len, { ...BARE, down: 1, shop: 1, visitors: 1, gone }, ACROSS.behind, ACROSS.behindIn)} />
            <Mark text="Reconstruction · illustrative" />
            <YearStamp year="2026" />
            <SaidBeside t={t} kicker="Jhunie Mallari · GMA News, May 2026" lines={[{ text: "“Kami-kami na lang ang andito.”", at: E.left - l.y15 }]} />
          </>
        );
      },
    },
    {
      from: l.y17, to: L.seconds, draw: (t, len) => (
        <>
          <Recon pose={R.years(t, len, { ...BARE, down: 1, shop: 1 }, pavement, ACROSS.far)} />
          <Mark text="Reconstruction · illustrative" />
          <YearStamp year="Today" />
        </>
      ),
    },
  ];
}
