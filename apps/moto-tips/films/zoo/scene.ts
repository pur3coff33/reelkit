// Not a film: every animal of lib/animals.ts beside the rooster, one a second (left: its side, it should look left; right half of the second: three-quarters).
//   bash apps/moto-tips/look.sh zoo all 0.25 10 0.2 0.7 1.2 1.7 …
import { rooster, studio } from "../../lib/kit";
import { type AnimalName, ANIMALS } from "../../lib/animals";
import type { Film, Shot, World } from "../../lib/world";
import { SECONDS } from "./timing.gen";

const names = Object.keys(ANIMALS) as AnimalName[];
function make(w: World): Record<string, Shot> {
  const all = Object.fromEntries(names.map((n) => [n, w.animal(n, "studio")]));
  return Object.fromEntries(names.map((n) => { const a = all[n], size = Math.max(0.5, a.long, a.top * 1.3); return [n, { bg: ["#fff1cf", "#d58f1e"], cam: (t, s) => studio(t, 0, size * 2.6, { az: s < 0.5 ? [0, 0] : [-0.7, -0.7], el: [0.12, 0.12], y: size * 0.4, x: 0.1 * size, push: 0 }), draw() { w.lit([0, size * 0.4, 0], size); w.show(a); rooster(w.cockS, 1, { at: [a.long / 2 + 0.28, 0, 0.1], turn: 0 }); } } satisfies Shot]; }));
}
export const film: Film = { SECONDS, CUTS: Object.fromEntries(names.map((n, i) => [n, i])), CAPTIONS: names.map((n, i) => ({ from: i, to: i + 1, text: `*${n}*` })), bikes: {}, animals: names, make };
