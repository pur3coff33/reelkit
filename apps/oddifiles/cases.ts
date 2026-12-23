// TheOddiFiles: Philippine true stories. Each film on the channel is a case: a pin on the map in the channel intro, with a
// second of its own drawn footage (never press photos: fair use covers those only inside the film that comments on them).
// Add a film: one line here, then `npx tsx apps/oddifiles/make.ts`.
import { typist } from "../../src/kit/doc/typist";

export type Clip = {
  /** The film's finished video, from the repo root. */
  video: string;
  /** Seconds into it, and how long. */
  at: number;
  len: number;
  /** The film's frame size, and the part of it to keep (fractions): leave out burned-in captions. */
  size: [number, number];
  crop: { x: number; y: number; w: number; h: number };
};
export type Case = { id: string; title: string; year: number; place: string; lonLat: [number, number]; clip: Clip };

export const CASES: Case[] = [
  // The eruption column rising to 35 km (the HeightChart, drawn).
  { id: "pinatubo", title: "Pinatubo", year: 1991, place: "Mount Pinatubo", lonLat: [120.35, 15.13], clip: { video: "apps/pinatubo/out/pinatubo-16x9.mp4", at: 34.2, len: 1.6, size: [1920, 1080], crop: { x: 0, y: 0.04, w: 1, h: 0.78 } } },
  // The club's dance floor in coloured light (the clay reconstruction).
  { id: "ozone", title: "Ozone", year: 1996, place: "Timog Avenue, Quezon City", lonLat: [121.036, 14.636], clip: { video: "apps/ozone/out/parts/01-graduation.mp4", at: 135, len: 1.6, size: [1920, 1080], crop: { x: 0, y: 0.13, w: 1, h: 0.76 } } }, // the silent party, MakeHuman crowd (rework render, 2026-12-05)
  // The commandos through night-vision (the low-poly reconstruction).
  { id: "saf44", title: "SAF 44", year: 2015, place: "Mamasapano, Maguindanao", lonLat: [124.53, 6.93], clip: { video: "apps/saf44/out/saf44-9x16.mp4", at: 156.0, len: 1.6, size: [1080, 1920], crop: { x: 0, y: 0.1, w: 1, h: 0.55 } } },
];

export const FRAME = { w: 1920, h: 1080 };
/** A view of the map: the point at the frame's centre and pixels per degree of latitude. */
export type View = { lon: number; lat: number; scale: number };
/** The whole archipelago. */
export const OVERVIEW: View = { lon: 121.8, lat: 12.6, scale: 50 };
/** Close on central Luzon, where the first two cases are. */
export const LUZON: View = { lon: 120.9, lat: 15.0, scale: 110 };

export function project([lon, lat]: [number, number], v: View = OVERVIEW): [number, number] {
  const k = Math.cos((v.lat * Math.PI) / 180);
  return [FRAME.w / 2 + (lon - v.lon) * v.scale * k, FRAME.h / 2 - (lat - v.lat) * v.scale];
}

/** The intro's clock (seconds): the pins rise; the camera dives into the film's own pin (`dive`) and its two shots
 *  dissolve in turn; back to the islands from high above (`back`); the name types, the stamp lands. Slow moves and
 *  dissolves only (the house style: no quick cuts). */
export const INTRO = { seconds: 9.5, pins: [0.6, 1.2, 1.8], dive: [2.4, 3.7] as const, shots: [[3.4, 5.9], [5.5, 7.9]] as const, back: 7.5, name: 7.9, typing: 0.85, stamp: 8.9 };
/** The case the intro dives into: the film it's being put into (Ozone, the first upload). Its shots: Intro.tsx DIVES. */
export const FOCUS = "ozone";

/** The clip's width over its height, after the crop. */
export const clipAspect = (c: Case) => (c.clip.crop.w * c.clip.size[0]) / (c.clip.crop.h * c.clip.size[1]);

/** The channel's name, typed on in the intro with a real keystroke on each letter (music.ts), and its stamp's line. */
export const NAME = "THE ODDI FILES";
export const TAGLINE = "PHILIPPINE STORIES · FROM THE RECORD";
export const NAME_TIMES = typist(NAME, INTRO.typing, 3);
