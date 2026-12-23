import type { ReelConfig } from "../../src/kit/config";
import { LINES } from "./timeline";

export const config: ReelConfig = {
  app: "every-morning",
  title: "Every Morning",
  url: "",
  tagline: "Teleporting doesn't move you. It copies you.",
  fps: 30,
  width: 1080,
  height: 1920,
  seconds: 50,
  voice: { name: "af_heart", speed: 0.9, lines: LINES },
  music: { bpm: 60, offset: 0, generated: true, file: "out/music.wav" },
  theme: { bg: "#020104" },
};
