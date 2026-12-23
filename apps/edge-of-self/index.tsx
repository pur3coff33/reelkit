// Standalone Remotion entry for quick stills, burst checks, previews, and full renders:
//   npx remotion render apps/edge-of-self/index.tsx edge-of-self-contact apps/edge-of-self/out/contact --sequence --public-dir apps/edge-of-self
import { Composition, registerRoot } from "remotion";
import { loadLookFonts } from "../../src/kit/looks/Film";
import { BURSTS, EdgeOfSelfReel, STILLS } from "./Reel";
import { config } from "./reel.config";

const size = {
  width: config.width,
  height: config.height,
  fps: config.fps,
  calculateMetadata: async () => (await loadLookFonts(), {}),
};

registerRoot(() => (
  <>
    <Composition id="edge-of-self" component={EdgeOfSelfReel} {...size} durationInFrames={Math.round(config.seconds * config.fps)} defaultProps={{ step: 1 }} />
    <Composition id="edge-of-self-contact" component={EdgeOfSelfReel} {...size} durationInFrames={STILLS.length} defaultProps={{ at: STILLS }} />
    <Composition id="edge-of-self-bursts" component={EdgeOfSelfReel} {...size} durationInFrames={BURSTS.length} defaultProps={{ at: BURSTS }} />
    <Composition id="edge-of-self-preview" component={EdgeOfSelfReel} {...size} durationInFrames={Math.round(config.seconds * 2)} defaultProps={{ step: 15 }} />
  </>
));
