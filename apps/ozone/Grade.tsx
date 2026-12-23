// The film's grade over every shot (the style guide: low saturation, subtle grain, the edges falling into shadow).
// Grain is a tiled noise tile, one of six seeds per frame so it moves like film; each tile is rasterised once and
// cached by the browser, so it costs next to nothing per frame. The vignette sits under the captions, the grain over all.
import { AbsoluteFill } from "remotion";

const tile = (seed: number) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='256' height='256' filter='url(#n)'/></svg>`,
  )}")`;
const TILES = [1, 2, 3, 4, 5, 6].map(tile);

/** Edges darkened, the middle untouched: pulls the eye in and sinks the frame into the dark. */
export const Vignette = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)", pointerEvents: "none" }} />
);

/** Film grain, `frame` picks the tile and its offset so it changes every frame. */
export const Grain = ({ frame, strength = 0.07 }: { frame: number; strength?: number }) => {
  const i = frame % TILES.length, dx = (frame * 97) % 256, dy = (frame * 53) % 256;
  return <AbsoluteFill style={{ backgroundImage: TILES[i], backgroundPosition: `${dx}px ${dy}px`, opacity: strength, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};
