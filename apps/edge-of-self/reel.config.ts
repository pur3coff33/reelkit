import type { ReelConfig } from "../../src/kit/config";
import { LINES, SECONDS } from "./timeline";

export const config: ReelConfig = {
  app: "edge-of-self",
  title: "The Edge of Your Self",
  url: "",
  tagline: "Where do you end?",
  fps: 30,
  width: 1080,
  height: 1920,
  seconds: SECONDS,
  voice: { name: "af_heart", speed: 0.9, lines: LINES },
  music: { bpm: 60, offset: 0, generated: true, file: "out/music.wav" },
  theme: { bg: "#020104" },
};
