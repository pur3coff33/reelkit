// Photo treatment mocks for the user's pick (PROGRESS, "Photo treatment"): three press photos, four looks each, 4 s a shot.
//   A parallax only · B the world falls away · C a torch searching the print · D rack focus on an aged press print
// Render: npx remotion render src/index.ts ozone-photo-mocks apps/ozone/out/mocks/photo-mocks.mp4 --public-dir apps/ozone --gl angle
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { DepthPhoto } from "../../src/kit/doc/DepthPhoto";
import type { Look } from "../../src/kit/doc/look";
import { Grade } from "../../src/kit/doc/Still";
import { DEPTHS } from "./depths";

export const SHOT = 120;

type Mock = { src: string; looks: Record<"A" | "B" | "C" | "D", Look> };
const MOCKS: Mock[] = [
  {
    src: "assets/ap-1996-rooftop.jpg",
    looks: {
      A: { from: { x: 0.44, y: 0.62, zoom: 1.08 }, to: { x: 0.58, y: 0.4, zoom: 1.32 }, parallax: 45 },
      B: { from: { x: 0.5, y: 0.5, zoom: 1.1 }, to: { x: 0.56, y: 0.32, zoom: 1.5 }, parallax: 30, dim: 0.85 },
      C: { from: { x: 0.5, y: 0.45, zoom: 1.15 }, to: { x: 0.54, y: 0.35, zoom: 1.3 }, parallax: 30, sweep: { from: [0.15, 0.75], to: [0.58, 0.3], r: 0.2, gain: 0.85 } },
      D: { from: { x: 0.52, y: 0.5, zoom: 1.12 }, to: { x: 0.56, y: 0.33, zoom: 1.4 }, parallax: 30, focus: { from: 0.75, at: 0.36, amount: 16 }, archive: 1 },
    },
  },
  {
    src: "assets/ap-1996-ramos.jpg",
    looks: {
      A: { from: { x: 0.4, y: 0.55, zoom: 1.05 }, to: { x: 0.62, y: 0.45, zoom: 1.25 }, parallax: 45 },
      B: { from: { x: 0.6, y: 0.55, zoom: 1.1 }, to: { x: 0.72, y: 0.42, zoom: 1.55 }, parallax: 30, dim: 0.85 },
      C: { from: { x: 0.55, y: 0.5, zoom: 1.12 }, to: { x: 0.68, y: 0.45, zoom: 1.3 }, parallax: 30, sweep: { from: [0.2, 0.35], to: [0.72, 0.38], r: 0.18, gain: 0.85 } },
      D: { from: { x: 0.5, y: 0.5, zoom: 1.1 }, to: { x: 0.7, y: 0.42, zoom: 1.45 }, parallax: 30, focus: { from: 0.85, at: 1, amount: 18 }, archive: 1 },
    },
  },
  {
    src: "assets/afp-1996-doorway.jpg",
    looks: {
      A: { from: { x: 0.42, y: 0.45, zoom: 1.05 }, to: { x: 0.55, y: 0.6, zoom: 1.25 }, parallax: 45 },
      B: { from: { x: 0.5, y: 0.5, zoom: 1.08 }, to: { x: 0.52, y: 0.62, zoom: 1.4 }, parallax: 30, dim: 0.85 },
      C: { from: { x: 0.5, y: 0.55, zoom: 1.12 }, to: { x: 0.45, y: 0.72, zoom: 1.35 }, parallax: 30, sweep: { from: [0.85, 0.25], to: [0.38, 0.8], r: 0.18, gain: 0.9 } },
      D: { from: { x: 0.5, y: 0.45, zoom: 1.08 }, to: { x: 0.45, y: 0.72, zoom: 1.45 }, parallax: 30, focus: { from: 0.1, at: 0.92, amount: 16 }, archive: 1 },
    },
  },
];

const NAMES = { A: "Parallax", B: "World falls away", C: "Torch on the print", D: "Rack focus · aged print" };

function Label({ id, name }: { id: string; name: string }) {
  return (
    <div style={{ position: "absolute", left: 56, top: 44, fontFamily: "Barlow Condensed, Arial Narrow, sans-serif", color: "#fff", textShadow: "0 2px 8px #000" }}>
      <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1 }}>{id}</div>
      <div style={{ fontSize: 34, letterSpacing: "0.08em", textTransform: "uppercase", opacity: 0.85 }}>{name}</div>
    </div>
  );
}

function Shot({ src, look, id, name }: { src: string; look: Look; id: string; name: string }) {
  const f = useCurrentFrame();
  return (
    <DepthPhoto src={src} depth={DEPTHS[src]} look={look} k={f / (SHOT - 1)}>
      <Grade />
      <Label id={id} name={name} />
    </DepthPhoto>
  );
}

export const MOCK_FRAMES = MOCKS.length * 4 * SHOT;

export function PhotoMocks() {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {MOCKS.flatMap((m, i) =>
        (["A", "B", "C", "D"] as const).map((L, j) => (
          <Sequence key={`${i}${L}`} from={(i * 4 + j) * SHOT} durationInFrames={SHOT}>
            <Shot src={m.src} look={m.looks[L]} id={`${i + 1}${L}`} name={NAMES[L]} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
}
