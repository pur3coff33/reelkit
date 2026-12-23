// PureCoffee page art. Stills: `brand-profile` (1080×1080, reads in a circle) and `brand-cover` (1640×924: a phone shows
// all of it, a desktop shows the middle ~624 px band, so everything that matters sits between y 160 and 760).
// Render: npx remotion still apps/brand/index.tsx brand-cover apps/brand/out/cover.png --public-dir apps/brand
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadLookFonts } from "../../src/kit/looks/Film";
import { paintCover, paintProfile, type CoverPlan } from "./art";

function Canvas({ w, h, paint }: { w: number; h: number; paint: (g: CanvasRenderingContext2D) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => paint(ref.current!.getContext("2d", { willReadFrequently: true })!), []);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", inset: 0 }} />;
}

export function BrandProfile() {
  return (
    <AbsoluteFill>
      <Canvas w={1080} h={1080} paint={paintProfile} />
    </AbsoluteFill>
  );
}

/** Stills from the films, fanned like a hand of cards with the middle one on top: [file in assets/frames, turn in degrees]. */
export const FRAMES: [string, number][] = [
  ["whatif-blackout.jpg", -10],
  ["middle.jpg", -5],
  ["ocean-bluewhale.jpg", 0],
  ["cosmic-egg.jpg", 5],
  ["whatif-ai.jpg", 10],
];

const PLAN: CoverPlan = { cup: [300, 560], scale: 1, steamTo: [1360, 300] };

export function BrandCover() {
  loadLookFonts();
  const cw = 190, ch = Math.round((cw * 16) / 9), fx = 1330, fy = 470;
  return (
    <AbsoluteFill style={{ background: "#0d0710" }}>
      <Canvas w={1640} h={924} paint={(g) => paintCover(g, PLAN)} />
      {FRAMES.map(([file, deg], i) => (
        <Img
          key={file}
          src={staticFile(`assets/frames/${file}`)}
          style={{
            position: "absolute",
            left: fx - cw / 2,
            top: fy - ch / 2,
            width: cw,
            height: ch,
            objectFit: "cover",
            borderRadius: 14,
            border: "3px solid rgba(255,240,220,0.85)",
            boxShadow: "0 18px 40px rgba(0,0,0,0.7)",
            transformOrigin: "50% 220%",
            zIndex: 10 - Math.abs(i - (FRAMES.length - 1) / 2) * 2,
            transform: `translateX(${(i - (FRAMES.length - 1) / 2) * 30}px) rotate(${deg}deg)`,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 500, width: 540, top: 318, textAlign: "center" }}>
        <div style={{ fontFamily: "Look Serif", fontWeight: 700, fontSize: 118, lineHeight: 1, letterSpacing: -1, textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>
          <span style={{ color: "#fbf1e1" }}>Pure</span>
          <span style={{ color: "#f2a65a" }}>Coffee</span>
        </div>
        <div style={{ fontFamily: "Look Italic", fontStyle: "italic", fontWeight: 600, fontSize: 38, color: "#ead7bd", marginTop: 18 }}>
          short films worth a cup of coffee
        </div>
        <div style={{ fontFamily: "Look Sans", fontWeight: 700, fontSize: 22, letterSpacing: 5, color: "rgba(242,166,90,0.9)", marginTop: 26 }}>
          WHAT IF? · NATURE · COSMOS · HISTORY
        </div>
      </div>
    </AbsoluteFill>
  );
}
