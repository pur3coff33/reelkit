// The film on its own, for quick stills and previews without the other apps:
// npx remotion render apps/your-green/index.tsx your-green-contact apps/your-green/out/contact --sequence --public-dir apps/your-green
import { Composition, registerRoot } from "remotion";
import { loadLookFonts } from "../../src/kit/looks/Film";
import { BURSTS, STILLS, YourGreenReel } from "./Reel";
import { config } from "./reel.config";

const size = { width: config.width, height: config.height, fps: config.fps, calculateMetadata: async () => (await loadLookFonts(), {}) };
registerRoot(() => (
  <>
    <Composition id="your-green" component={YourGreenReel} {...size} durationInFrames={config.seconds * config.fps} defaultProps={{ step: 1 }} />
    <Composition id="your-green-contact" component={YourGreenReel} {...size} durationInFrames={STILLS.length} defaultProps={{ at: STILLS }} />
    <Composition id="your-green-bursts" component={YourGreenReel} {...size} durationInFrames={BURSTS.length} defaultProps={{ at: BURSTS }} />
    {/* Every 15th frame, silent: 2 fps, to check how it moves. */}
    <Composition id="your-green-preview" component={YourGreenReel} {...size} durationInFrames={config.seconds * 2} defaultProps={{ step: 15 }} />
  </>
));
