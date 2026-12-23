// The YouTube thumbnail, three ideas from the film's own 3D (composition ozone-thumb, one frame each): the style guide's
// one landmark on a dark, foggy ground, rule of thirds, 0–3 words of white sans. No faces, arrows, circles or gore.
//   0  the shuttered front across Timog at night, the building on the right third: "OZONE" / 1996
//   1  the candles at the foot of the hoarding (the anniversary, 2015): "162"
//   2  the inner door from inside, its swing in red: "IT OPENED INWARD"
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DOC_FONT, loadDocFonts } from "../../src/kit/doc/Text";
import { RED } from "./Boards";
import { Grain, Vignette } from "./Grade";
import { Recon } from "./recon/Recon";
import { R } from "./recon/poses";

const BARE = { memorial: 1, cleared: 1, age: 0.9 };

const Fog = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(58,66,78,0.55) 0%, rgba(40,46,56,0.25) 28%, rgba(0,0,0,0) 52%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,5,8,0.65) 0%, rgba(4,5,8,0) 35%)" }} />
  </>
);

const Words = ({ big, small, size = 200 }: { big: string; small?: string; size?: number }) => (
  <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 120 }}>
    <div style={{ fontFamily: DOC_FONT, fontWeight: 800, fontSize: size, lineHeight: 0.92, color: "#f4f1ea", letterSpacing: "0.01em", textShadow: "0 6px 40px rgba(0,0,0,0.8)", maxWidth: 900 }}>{big}</div>
    {small ? <div style={{ fontFamily: DOC_FONT, fontWeight: 700, fontSize: 64, color: RED, marginTop: 18, letterSpacing: "0.12em", textShadow: "0 4px 24px rgba(0,0,0,0.8)" }}>{small}</div> : null}
  </AbsoluteFill>
);

export function OzoneThumb() {
  loadDocFonts();
  const f = useCurrentFrame();
  const scene =
    f === 0 ? <Recon pose={R.years(0, 1, BARE, { pos: [7.2, 1.3, -26], look: [1.2, 4.2, 0], fov: 34 })} />
    : f === 1 ? <Recon pose={R.years(0, 1, { ...BARE, down: 1, candles: 1 }, { pos: [5.4, 0.9, -10.5], look: [7.6, 1.6, 0], fov: 38 })} />
    : <Recon pose={R.last(3, 6, 0.9)} />;
  const words = f === 0 ? <Words big="OZONE" small="1996" size={230} /> : f === 1 ? <Words big="162" size={300} /> : <Words big="IT OPENED INWARD" size={150} />;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scene}
      {f < 2 ? <AbsoluteFill style={{ background: "rgb(70,86,112)", mixBlendMode: "multiply" }} /> : null}
      <Fog />
      <Vignette />
      {words}
      <Grain frame={3} strength={0.05} />
    </AbsoluteFill>
  );
}
