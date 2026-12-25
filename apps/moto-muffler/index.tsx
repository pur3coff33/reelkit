// Standalone Remotion entry for the muffler film (moto-muffler). Stills: composition moto-muffler-look (one frame per time in AT).
import { Composition, registerRoot } from "remotion";
import { CUTS } from "./cues";
import { FPS, Reel, SECONDS } from "./Reel";

const size = { width: 1080, height: 1920, fps: FPS };
const cuts = Object.values(CUTS), at = cuts.flatMap((a, i) => { const b = cuts[i + 1] ?? SECONDS; return [a + (b - a) * 0.25, a + (b - a) * 0.85]; });

registerRoot(() => (
  <>
    <Composition id="moto-muffler" component={Reel} {...size} durationInFrames={Math.round(SECONDS * FPS)} defaultProps={{ sound: true }} />
    <Composition id="moto-muffler-look" component={Reel} {...size} durationInFrames={at.length} defaultProps={{ at }} />
    <Composition id="moto-muffler-contact" component={Reel} {...size} durationInFrames={Math.floor((SECONDS * FPS) / 15)} defaultProps={{ step: 15 }} />
  </>
));
