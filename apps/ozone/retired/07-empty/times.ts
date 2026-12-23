// When things happen in part 07-empty, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
// Cues inside lines are found by their words in the take (`said`, from the layout's phrases).
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines;
  // "Shops came and went at the front.": three shops, one after another, before "The club itself".
  const s0 = said(L, "y4", "shops came"), s1 = said(L, "y4", "the club itself") - 0.2, third = (s1 - s0) / 3;
  return {
    years: l.y1,
    came: said(L, "y2", "at first"),
    photos: said(L, "y2", "they put up photographs"),
    gone: l.y3,
    unrented: l.y4,
    shops: [0, 1, 2].map((k) => [s0 + k * third, s0 + (k + 1) * third - 0.05] as const),
    back: said(L, "y4", "the club itself"),
    haunted: said(L, "y4", "some said it was haunted"),
    column: l.y5,
    bare: l.y6,
    noMarker: said(L, "y6", "no marker"),
    plaque: l.y7,
    honors: said(L, "y7", "it honors"),
    nothing: l.y8,
    sold: l.y9,
    down: said(L, "y9", "in march twenty fifteen"),
    torn: said(L, "y9", "the building was torn down"),
    anniversary: l.y9a,
    candles: said(L, "y9a", "with candles"),
    shop: l.y10,
    slogan: said(L, "y10", "it belonged to a chain"),
    abunda: l.y11,
    spirits: l.y12,
    /** y13's three phrases: "Excuse us." "Forgive us…" "and may you bless us." */
    prayer: ["excuse us", "forgive us", "and may you bless us"].map((w) => said(L, "y13", w)),
    still: l.y14,
    forgiven: said(L, "y14", "and still"),
    families: l.y15,
    officers: said(L, "y15", "almost all our officers"),
    left: l.y16,
    today: l.y17,
    end: L.seconds,
  };
}
