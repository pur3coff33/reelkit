// When things happen in part 05-answers, from its layout: the picture (shots.tsx) and the sound (music.ts) both read these.
import { type Layout, said } from "../../parts";

export function events(L: Layout) {
  const l = L.lines;
  return {
    /** The money board (e9–e13): what was ordered, stamped bankrupt, what was paid, Jhunie's. */
    money: l.e9,
    bankrupt: said(L, "e9", "had gone bankrupt"),
    life: l.e11,
    paid: said(L, "e11", "at most twenty thousand pesos"),
    spent: said(L, "e13", "almost half a million pesos"),
    insurance: said(L, "e13", "the insurance paid"),
    /** "…for luck." */
    luck: said(L, "e19", "for luck"),
    /** The building's years (h1): the memorial up and down, the front weathering, the camera rising to the dark windows. */
    years: l.h1,
    down: l.y9,
    shop: l.y10,
    forgive: l.y13,
  };
}
