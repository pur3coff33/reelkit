// The three compositions of one film: <id> (the film), <id>-look (one still per time in `at`), <id>-contact (2 fps).
import { Composition } from "remotion";
import { FPS, Reel } from "./Film";
import type { Film } from "./world";
export function views(id: string, film: Film) {
  const size = { width: 1080, height: 1920, fps: FPS }, one = (p: { step?: number; at?: number[] }) => <Reel film={film} {...p} />, n = Math.round(film.SECONDS * FPS);
  return [
    <Composition key={id} id={id} component={one} {...size} durationInFrames={n} defaultProps={{}} />,
    <Composition key={`${id}-look`} id={`${id}-look`} component={one} {...size} durationInFrames={1} defaultProps={{ at: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, (props as { at: number[] }).at.length) })} />,
    <Composition key={`${id}-contact`} id={`${id}-contact`} component={one} {...size} durationInFrames={Math.floor(n / 15)} defaultProps={{ step: 15 }} />,
  ];
}
