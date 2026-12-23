import type { AppModule } from "../../src/kit/config";
import { writeMusic } from "./music";
import { config } from "./reel.config";

// Drawn, not captured: voice, then `npx tsx apps/your-green/layout.ts`, then music, render and export.
export const app: AppModule = {
  config,
  serve: () => {
    throw new Error("your-green is drawn, not captured: run voice, layout, music, render and export");
  },
  shots: [],
  music: writeMusic,
};
