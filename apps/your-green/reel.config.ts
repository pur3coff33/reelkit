// "Your Green": what if your green is my red? About two minutes of points of light, with a trick played on the viewer's eyes.
import type { ReelConfig } from "../../src/kit/config";
import { LINES, SECONDS } from "./timeline";

export const config: ReelConfig = {
  app: "your-green",
  title: "Your Green",
  url: "",
  tagline: "What if your green is my red?",
  fps: 30,
  width: 1080,
  height: 1920,
  seconds: SECONDS,
  // Kokoro drafts; the final voice is the Gemini narrator (clear). A beat is a second.
  voice: { name: "am_michael", speed: 0.88, lines: LINES },
  music: { bpm: 60, offset: 0, generated: true, file: "out/music.wav" },
  theme: { bg: "#020104" },
};
