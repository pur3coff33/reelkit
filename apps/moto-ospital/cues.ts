// "Huling Patak": what happens when, read by the picture (Reel.tsx) and the sound (sound.ts). Seconds. Nothing here is timed
// by hand: each shot starts where the line before it ended, so a new take of a line moves everything after it.
import { TRIM } from "./lines.gen";

export type Place = "hall" | "bay" | "street" | "sunset" | "xray";
/** Every shot, in order, and where it is. */
export const WHERE = {
  run: "hall", wipe: "street", bath: "street", side: "hall", drip: "hall", doors: "hall", ask: "hall", opo: "hall", kailan: "hall", zoom: "hall",
  rain: "street", fish: "street", sunset: "sunset",
  stick: "bay", kape: "bay", dapat: "bay", xray: "xray", ex: "bay", focus: "bay", hope: "bay", yun: "bay",
  op1: "bay", nurse1: "bay", drain: "bay", op2: "bay", nurse2: "bay", pour: "bay", full: "bay", cheer: "bay", flat: "bay", hala: "bay", plug: "bay", sorry: "bay", start: "bay",
  exit: "hall", gate: "hall", zoom2: "hall", stare: "hall",
} as const satisfies Record<string, Place>;
export type ShotId = keyof typeof WHERE;
type Line = { id: string; take: string; at: number; from: number; to: number };
export const CUTS = {} as Record<ShotId, number>, VOICE: Line[] = [], CAPTIONS: { from: number; to: number; text: string }[] = [];

let t = 0;
const cut = (id: ShotId) => { CUTS[id] = t; }, wait = (s: number) => (t += s);
/** A line, its captions (each with where in the take it starts), then a gap. */
function say(id: string, text: (string | [string, number])[], gap = 0.08, part?: [number, number], take = id) {
  const [from, to] = part ?? TRIM[take], at = t, end = at + to - from; VOICE.push({ id, take, at, from, to });
  const starts = text.map((x) => (typeof x === "string" ? at : at + x[1] - from)); text.forEach((x, i) => CAPTIONS.push({ from: starts[i], to: starts[i + 1] ?? end + Math.min(0.1, gap), text: typeof x === "string" ? x : x[0] })); t = end + gap;
}
const word = (at: number, id: string) => { const v = VOICE.find((x) => x.id === id)!; return v.at + at - v.from; };

cut("run"); wait(0.12); say("n1", ["Eto si *Bebang.*", ["Araw-araw pinupunasan,", 1.05], ["linggo-linggo *pinapaliguan!*", 2.64]], 0.05); CUTS.wipe = word(1.02, "n1"); CUTS.bath = word(2.62, "n1");
cut("side"); wait(0.06); say("n2", ["Isa lang ang *nakalimutan* ng amo niya."], 0.02);
cut("drip"); const title = t + 0.12, drop = t + 0.75; wait(1.75);
cut("doors"); wait(1.15); cut("ask"); wait(0.06); say("d1", ["Sino po ang may‑ari kay *Bebang?*"]);
cut("opo"); say("r1", ["Ako po, Dok! Kumusta po siya?"], 0.12); cut("kailan"); wait(0.1); say("d2", ["Kailan ang huling *change oil?*"], 0.22);
cut("zoom"); const sting = [t, t + 0.38, t + 0.76], away = t + 0.95; wait(1.7); say("stammer", ["M-may…"], 0.0, [0.55, 1.8], "ganun"); say("ganun", ["May *ganun* po ba?"], 0.1, [3.33, 4.47]);
const song: [number, number] = [t, t + 7.0]; cut("rain"); wait(2.35); cut("fish"); wait(2.3); cut("sunset"); wait(2.35);
cut("stick"); wait(0.2); say("d3", ["Tingnan mo ang langis niya."], 0.1); cut("kape"); wait(0.35); say("r3", ["Ay! *Kape* po ’yan, Dok?"], 0.2); cut("dapat"); wait(0.1); say("d4", ["*Langis* ’yan.", ["Dapat.", 1.6]], 0.3);
cut("xray"); wait(0.3); say("d5", ["Ang langis,", ["*pinapadulas* at *pinapalamig* ang makina.", 0.98]], 0.25); const old = t; say("d6", ["Pag luma na,", ["marumi na ’yan.", 1.4], ["Kaya *nagkikiskisan* ang bakal.", 2.55]], 0.25);
cut("ex"); wait(0.35); say("r4", ["Parang kami po ng *ex* ko."], 0.4); cut("focus"); wait(0.12); say("d7", ["Focus tayo."], 0.1);
cut("hope"); wait(0.1); say("r5", ["May pag-asa pa po ba siya?"], 0.3); say("d8", ["Oo. *Bagong langis* lang."], 0.12); cut("yun"); wait(0.2); say("r6", ["Ay. ’Yun lang po pala?"], 0.12);
cut("op1"); wait(0.15); say("d9", ["*Palanggana.*"], 0.03); cut("nurse1"); say("r7", ["Palanggana po!"], 0.05); cut("drain"); wait(1.6);
cut("op2"); wait(0.05); say("d10", ["*Langis.*"], 0.03); cut("nurse2"); say("r8", ["Langis po!"], 0.28); cut("pour"); wait(1.7);
cut("full"); const fill: [number, number] = [t + 0.1, t + 1.25]; wait(1.65); cut("cheer"); const flat = t + 0.85; wait(1.35); cut("flat"); wait(0.75);
cut("hala"); say("r9", ["Hala! *Bebang!*"], 0.15); cut("plug"); const look = t + 1.05; wait(1.95); cut("sorry"); wait(0.1); say("r10", ["Ay, sorry po.", ["*Charger* ko po ’yan.", 1.6]], 0.15);
cut("start"); const crank = t + 0.3; wait(2.0); cut("exit"); wait(0.15); say("n3", ["Kaya i-check ang *langis,*", ["at sundin ang *change oil* sa manual!", 1.45]], 0.35);
cut("gate"); wait(0.25); say("d11", ["Eh ’yung *kadena,*", ["kailan mo huling *nilangisan?*", 1.0]], 0.18); cut("zoom2"); const sting2 = [t, t + 0.34, t + 0.68]; wait(1.45); say("r12", ["May ganun *din* po?"], 0.15); cut("stare"); wait(1.1);

export const SECONDS = Math.ceil(t * 30) / 30;
/** Moments inside the shots. `song`: where the chorus of "Panaginip" goes. */
export const AT = { title, drop, sting, away, song, old, rub: word(2.55, "d6"), fill, flat, look, crank, sting2 };
const order = (Object.entries(CUTS) as [ShotId, number][]).sort((a, b) => a[1] - b[1]);
export function shotAt(t: number) {
  let i = 0; while (i + 1 < order.length && t >= order[i + 1][1] - 1e-6) i++;
  const from = order[i][1], to = order[i + 1]?.[1] ?? SECONDS;
  return { id: order[i][0], from, to, k: Math.min(1, Math.max(0, (t - from) / (to - from))) };
}
