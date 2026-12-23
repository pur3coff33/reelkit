// Standalone entry: npx remotion render apps/home5m/index.tsx home5m-preview apps/home5m/out/prev --sequence --public-dir apps/home5m --gl=swangle
import { Composition, registerRoot } from "remotion";
import { FPS, Reel, SECONDS } from "./Reel";

const size = { width: 1080, height: 1920, fps: FPS };

registerRoot(() => (
  <>
    <Composition id="home5m" component={Reel} {...size} durationInFrames={SECONDS * FPS} defaultProps={{ step: 1, music: true }} />
    {/* every 2 s: 15 frames, for a contact sheet */}
    <Composition id="home5m-preview" component={Reel} {...size} durationInFrames={15} defaultProps={{ step: 60, music: false }} />
  </>
));
