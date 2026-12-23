// Its own entry, so the page art renders without bundling every film:
//   npx remotion still apps/brand/index.tsx brand-cover apps/brand/out/cover.png --public-dir apps/brand
import { Composition, registerRoot } from "remotion";
import { loadLookFonts } from "../../src/kit/looks/Film";
import { BrandCover, BrandProfile } from "./Brand";

function BrandRoot() {
  return (
    <>
      <Composition id="brand-profile" component={BrandProfile} width={1080} height={1080} fps={30} durationInFrames={1} />
      <Composition id="brand-cover" component={BrandCover} width={1640} height={924} fps={30} durationInFrames={1} calculateMetadata={async () => (await loadLookFonts(), {})} />
    </>
  );
}

registerRoot(BrandRoot);
