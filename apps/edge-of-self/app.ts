import type { AppModule } from "../../src/kit/config";
import { writeMusic } from "./music";
import { config } from "./reel.config";

// Drawn, not captured: voice, layout, music, render and export.
export const app: AppModule = {
  config,
  serve: () => {
    throw new Error("edge-of-self is drawn, not captured");
  },
  shots: [],
  music: writeMusic,
};
