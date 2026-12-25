// `npm run clip -- <step> <name> [args]`: long videos (podcasts, streams, hearings) cut into 9:16 shorts.
// Files live in clips/<name>/: clips.json and <id>.md are kept in git; source/, work/ and out/ are not.
import { fetchVideo, frame, render, sheet, transcribe } from "./steps";

const [step, name, ...rest] = process.argv.slice(2);
// Flags as `--key value` or `key=value`. Windows PowerShell drops the `--` in `npm run clip -- …`, so npm eats
// `--key` flags before they get here; `key=value` gets through any shell.
const KV = /^([a-z][a-z-]*)=(.*)$/;
const positional = rest.filter((a, i) => !a.startsWith("--") && !rest[i - 1]?.startsWith("--") && !(KV.test(a) && !a.includes("://")));

function flag(key: string) {
  const i = rest.indexOf(`--${key}`);
  if (i >= 0) return rest[i + 1];
  for (const a of rest) {
    const m = KV.exec(a);
    if (m && m[1] === key) return m[2];
  }
  return undefined;
}

const USAGE = `usage: npm run clip -- <step> <name> ...   (flags also as key=value, e.g. lang=tl: needed in PowerShell)
  fetch <name> <url> [--section 1:02:00-1:20:00] [--max-height 1080]   download (yt-dlp: YouTube, Twitch, Kick, …)
  transcribe <name> [--model large-v3-turbo] [--lang auto|en|tl|…]     word-timed transcript → work/transcript.txt
  prep <name> <url> [fetch and transcribe flags]                        fetch + transcribe + an overview sheet
  sheet <name> [--from 10:00 --to 11:00] [--every 2.5]                  contact sheet of frames → work/frames/
  frame <name> <time>                                                   one frame with a pixel grid, for panel regions
  render <name> [id ...]                                                render the clips in clips.json → out/`;

async function main() {
  if (!step || !name) throw new Error(USAGE);
  switch (step) {
    case "fetch":
    case "prep": {
      const url = positional[0];
      if (!url) throw new Error(USAGE);
      await fetchVideo(name, url, { section: flag("section"), maxHeight: flag("max-height") ? Number(flag("max-height")) : undefined });
      if (step === "fetch") break;
      await transcribe(name, { model: flag("model"), lang: flag("lang") });
      await sheet(name);
      break;
    }
    case "transcribe":
      await transcribe(name, { model: flag("model"), lang: flag("lang") });
      break;
    case "sheet":
      await sheet(name, { from: flag("from"), to: flag("to"), every: flag("every") });
      break;
    case "frame":
      if (!positional[0]) throw new Error(USAGE);
      await frame(name, positional[0]);
      break;
    case "render":
      await render(name, positional);
      break;
    default:
      throw new Error(USAGE);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
