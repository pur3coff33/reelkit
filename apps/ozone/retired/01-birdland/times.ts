// Part 01-birdland: the court's words, typed key by key, shared by the picture (shots.tsx) and the typewriter (music.ts).
import type { Layout } from "../../parts";
import { typed } from "../../typed";

export function quotes(L: Layout) {
  const l = L.lines;
  return {
    /** Court of Appeals, Chua v. Pua (2005): typed over b10, the highlight on "good luck" before b11. */
    goodLuck: typed({ before: "“Since Pua is his brother-in-law and purportedly the use of his name would be “", mark: "good luck", after: "”, Chua acceded to this request.”" }, l.b10 + 0.25, 6.2, 1),
  };
}
