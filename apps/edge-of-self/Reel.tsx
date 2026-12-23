// "The Edge of Your Self": eleven psychedelic worlds exploding into one another, with soft italic captions underneath.
import { LookFilm, type Film, type FilmProps } from "../../src/kit/looks/Film";
import { captions } from "../../src/kit/looks/narration";
import { LAYOUT } from "./layout.gen";
import { picture } from "./shots";
import { BLASTS, LINES, SECONDS } from "./timeline";

const lines = captions(LINES, LAYOUT.seconds, { y: 1445, size: 78 });
// Guarantee no two captions ever overlap on screen.
lines.forEach((l, i) => {
  const next = lines[i + 1];
  if (next) l.to = Math.min(l.to, next.at);
});

const FILM: Film = {
  seconds: SECONDS,
  bg: "#020104",
  music: true,
  scenes: [{ from: 0, to: SECONDS, paint: picture }],
  lines,
};

/** One still per scene (all 11 worlds) + a mid-burst shot: 12-frame contact sheet. */
export const STILLS = [
  0.85,  // 01: aperture ("Where do you end?")
  4.6,   // 02: cells ("shed thousands of cells")
  11.0,  // 03: canopy ("Every breath is borrowed")
  16.4,  // 04: veins ("The iron in your blood")
  20.1,  // 05: supernova ("made inside a dying star")
  25.2,  // 06: labyrinth ("search for the edge")
  31.6,  // 07: mandala ("pattern that holds its shape")
  37.6,  // 08: ocean ("wave that thinks it's separate")
  43.4,  // 09: aurora ("Close your eyes")
  47.6,  // 10: cosmos (3.2 s pause - cosmic web)
  50.8,  // 11: eclipse ("And who's the one still looking?")
  18.12, // 12: mid-burst into supernova!
];

/** Five moments of four key bursts, for checking the particle explosions. */
export const BURSTS = [BLASTS[0], BLASTS[3], BLASTS[6], BLASTS[10]].flatMap((b) => [0.06, 0.25, 0.55, 0.85].map((d) => b.at + d));

export const EdgeOfSelfReel = (props: FilmProps) => <LookFilm film={FILM} {...props} />;
