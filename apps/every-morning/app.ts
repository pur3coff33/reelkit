import type { AppModule } from "../../src/kit/config";
import { config } from "./reel.config";

// Drawn, not captured.
export const app: AppModule = {
  config,
  serve: () => {
    throw new Error("every-morning is drawn, not captured");
  },
  shots: [],
};
