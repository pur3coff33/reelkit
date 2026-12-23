// npx tsx apps/ozone/stills.ts <part>@<seconds> | <composition>#<frame> …   e.g. 04-why@2.4 ozone-thumb#1
// One still per argument → out/stills/<part>@<seconds>.png, bundling once (`remotion still` re-bundles per frame).
// Asks nothing: stills need no yes from the user (only full renders and the Gemini narrator do, 2026-12-04).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { join, resolve } from "node:path";
import { appDir, ensureOut, outDir } from "../../src/kit/paths";

const wants = process.argv.slice(2).map((a) => {
  if (a.includes("#")) { const [id, f] = a.split("#"); return { id, name: a.replace("#", "-"), at: () => Number(f) }; }
  const [part, s] = a.split("@");
  return { id: `ozone-part-${part}`, name: a, at: (fps: number) => Math.round(Number(s) * fps) };
});
if (!wants.length || wants.some((w) => !w.id || Number.isNaN(w.at(30)))) throw new Error("usage: stills.ts <part>@<seconds> | <composition>#<frame> …");
ensureOut("ozone", "stills");
const serveUrl = await bundle({ entryPoint: resolve("src/index.ts"), publicDir: appDir("ozone") });
for (const { id, name, at } of wants) {
  const inputProps = {};
  const composition = await selectComposition({ serveUrl, id, inputProps, chromiumOptions: { gl: "angle" } });
  const output = join(outDir("ozone", "stills"), `${name}.png`);
  const t0 = performance.now();
  await renderStill({ serveUrl, composition, output, frame: at(composition.fps), inputProps, chromiumOptions: { gl: "angle" } });
  console.log(`  ${output} (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
}
