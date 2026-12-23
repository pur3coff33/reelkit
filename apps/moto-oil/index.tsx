// Standalone Remotion entry for "Paano Gumagana ang Engine Oil sa Motor" (Taglish narrated)
import { Composition, registerRoot } from "remotion";
import { FPS, Reel, SECONDS } from "./Reel";

const size = { width: 1080, height: 1920, fps: FPS };
const totalFrames = Math.round(SECONDS * FPS);

registerRoot(() => (
  <>
    <Composition id="moto-oil" component={Reel} {...size} durationInFrames={totalFrames} defaultProps={{ step: 1, music: true }} />
    {/* 16 stills evenly spread across the reel for quick visual check */}
    <Composition id="moto-oil-preview" component={Reel} {...size} durationInFrames={16} defaultProps={{ step: Math.floor(totalFrames / 16), music: false }} />
  </>
));
