// "Your Green": the picture, and what he says in soft type under it (none while the viewer is staring at the dot).
import { LookFilm, type Film, type FilmProps } from "../../src/kit/looks/Film";
import { captions } from "../../src/kit/looks/narration";
import { LAYOUT } from "./layout.gen";
import { picture } from "./shots";
import { BLASTS, LINES, SECONDS, at } from "./timeline";

const FILM: Film = { seconds: SECONDS, bg: "#020104", music: true, scenes: [{ from: 0, to: SECONDS, paint: picture }], lines: captions(LINES.filter((l) => l.caption), LAYOUT.seconds) };

/** A still from the middle of every line: the contact sheet. */
export const STILLS = [0, ...LINES.map((l) => at(l.id, 0.6)), SECONDS - 2.4, SECONDS - 0.6];

/** Eight moments of every explosion, for checking them. */
export const BURSTS = BLASTS.flatMap((b) => [-0.03, 0.06, 0.16, 0.35, 0.65, 1, 1.35, 1.72].map((d) => b.at + d));

export const YourGreenReel = (props: FilmProps) => <LookFilm film={FILM} {...props} />;
