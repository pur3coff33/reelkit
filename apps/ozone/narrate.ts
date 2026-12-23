// npx tsx apps/ozone/narrate.ts [--go] [--final] [--groups "k1-b15;p1-g10;…"] [--parts 00-open,04-why]
//                                [--model lite|main] [--narrator theoddiefiles] [--as x] [--style "…"] [--rpm n]
// The narrator (Gemini) reads the whole film in one run, as Claude plans it: `--groups` says which lines share a request
// (ranges of line ids in film order; a group may cross parts), each take is saved in its own part's folder. Without
// --groups, a line a request. Without --go it's a dry run: the lines that need a take, the requests as asked, today's
// quota. A group that can't be cut apart, or Gemini's daily limit, stops the run and spends nothing more. Do it once the
// script is final (src/kit/voice/CLAUDE.md says how to plan the groups); then per part `part.ts <id> layout music`,
// previews, one full render.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { appDir } from "../../src/kit/paths";
import { narrateParts } from "../../src/kit/voice/narrator";
import { ORDER, type PartScript, voiceLines } from "./parts";
import { config } from "./reel.config";

const args = process.argv.slice(2);
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const name = flag("--narrator") ?? "theoddiefiles";
const go = args.includes("--go");
const ids = flag("--parts")?.split(",") ?? [...ORDER];
const unknown = ids.filter((id) => !(ORDER as readonly string[]).includes(id));
if (unknown.length) throw new Error(`unknown parts ${unknown.join(", ")}: parts are ${ORDER.join(", ")}`);

const parts = await Promise.all(ids.map(async (id) => {
  const { SCRIPT } = (await import(pathToFileURL(join(appDir("ozone"), "parts", id, "script.ts")).href)) as { SCRIPT: PartScript };
  return { config: { ...config, voice: { ...config.voice, lines: voiceLines(SCRIPT) } }, under: `parts/${id}` };
}));
const r = await narrateParts(parts, name, { go, final: args.includes("--final") && go, groups: flag("--groups"), model: flag("--model"), as: flag("--as"), style: flag("--style"), rpm: flag("--rpm") ? Number(flag("--rpm")) : undefined });
if (r.stopped) process.exitCode = 2;
