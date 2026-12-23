// Draws the clay islands (islands.ts) into the frame: one Islands (one WebGL context) per render tab, shared by both
// island shots, each copying the drawn frame into its own 2D canvas (as Ozone's Recon does).
import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { CASES } from "./cases";
import { Islands, type IslandPose } from "./islands";

export type { IslandCam } from "./islands";

let shared: Islands | null = null;

export function IslandView({ pose }: { pose: IslandPose }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { width, height } = useVideoConfig();
  useLayoutEffect(() => {
    shared ??= new Islands(document.createElement("canvas"), width, height, CASES.length);
    shared.draw(pose);
    ref.current!.getContext("2d")!.drawImage(shared.renderer.domElement, 0, 0, width, height);
  });
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
}
