// The film's three compositions (as lib/register.tsx), with the footage and labels laid over the 3D.
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { FPS, Reel } from "../../../moto-tips/lib/Film";
import { Overlay } from "./overlay";
import { film } from "./scene";
function View({ step = 1, at }: { step?: number; at?: number[] }) { const f = useCurrentFrame(), t = at ? at[Math.min(at.length - 1, f)] : (f * step) / FPS; return <AbsoluteFill><Reel film={film} step={step} at={at} /><Overlay t={t} /></AbsoluteFill>; }
export function views() {
  const size = { width: 1080, height: 1920, fps: FPS }, n = Math.round(film.SECONDS * FPS);
  return [
    <Composition key="a" id="sniper" component={View} {...size} durationInFrames={n} defaultProps={{}} />,
    <Composition key="b" id="sniper-look" component={View} {...size} durationInFrames={1} defaultProps={{ at: [0] }} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(1, (props as { at: number[] }).at.length) })} />,
    <Composition key="c" id="sniper-contact" component={View} {...size} durationInFrames={Math.floor(n / 15)} defaultProps={{ step: 15 }} />,
  ];
}
