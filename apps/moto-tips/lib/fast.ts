// Draws a bundled film (bundle.sh) straight from the graphics card into one ffmpeg, without screenshots.   npx tsx apps/moto-tips/lib/fast.ts <film> <out> [key=value …]
//   from=0 to=<frame>   part of the film, by frame       step=15   every 15th frame       at=1.5,3.2   only these seconds, or pieces: at=0-4,20-26
//   Any other key goes to ffmpeg as an output option: crf=21 preset=slow vf=scale=216:-1,tile=16x10
import { createServer } from "node:http";
import { createReadStream, existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { spawn } from "node:child_process";
import { extname, join, resolve } from "node:path";
import ff from "ffmpeg-static";
import { chromium } from "playwright-core";
// @ts-expect-error: no types installed for ws
import { WebSocketServer } from "ws";

const [film, out, ...rest] = process.argv.slice(2), opt = Object.fromEntries(rest.map((x) => [x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)])), W = 1080, H = 1920, FPS = 30;
const root = resolve(`.state/moto/b/${film}/bundle`), seconds = Number(/SECONDS = ([\d.]+)/.exec(readFileSync(`apps/moto-tips/films/${film}/timing.gen.ts`, "utf8"))![1]), total = Math.round(seconds * FPS);
const { from = "0", to = String(total - 1), step = "1", at, ...enc } = opt, last = Math.min(total - 1, Number(to));
const at30 = (x: string) => Math.max(0, Math.min(total - 1, Math.round(Number(x) * FPS))), frames: number[] = at ? at.split(",").flatMap((x) => { const [a, b] = x.split("-"); return b === undefined ? [at30(a)] : Array.from({ length: at30(b) - at30(a) }, (_, i) => at30(a) + i); }) : []; if (!at) for (let f = Number(from); f <= last; f += Number(step)) frames.push(f);
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".jpg": "image/jpeg", ".png": "image/png", ".json": "application/json", ".wasm": "application/wasm" };
const web = createServer((q, r) => { const p = resolve(join(root, decodeURIComponent(new URL(q.url!, "http://x").pathname))); if (!p.startsWith(root)) return void r.writeHead(403).end(); const f = existsSync(p) && statSync(p).isFile() ? p : extname(p) ? null : join(root, "index.html"); if (!f) return void r.writeHead(404).end(); r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }); createReadStream(f).pipe(r); });
await new Promise<void>((ok) => web.listen(0, "127.0.0.1", ok)); const port = (web.address() as { port: number }).port;

const tags = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"], still = /\.(jpg|png)$/.test(out);
const x = spawn(ff as unknown as string, ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", `${W}x${H}`, "-r", String(FPS), ...tags, "-i", "-", ...Object.entries({ ...(still ? { "q:v": "3" } : { "c:v": "libx264", crf: "21", preset: "slow", pix_fmt: "yuv420p" }), ...enc }).flatMap(([k, v]) => [`-${k}`, v]), ...(still ? ["-frames:v", "1", "-update", "1"] : tags), out], { stdio: ["pipe", "inherit", "inherit"] });
const packed = new Promise<number>((ok) => x.on("close", (c) => ok(c ?? 1))); let got = 0; x.stdin.on("error", () => {});
const wss = new WebSocketServer({ host: "127.0.0.1", port: 0, maxPayload: 1 << 24, perMessageDeflate: false }); await new Promise((ok) => wss.on("listening", ok));
wss.on("connection", (s: { on: (e: string, f: (d: Buffer) => void) => void; readyState: number; send: (x: string) => void }) => s.on("message", (d: Buffer) => { got++; x.stdin.write(d, () => s.readyState === 1 && s.send("1")); }));

const shell = join("node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe");
const browser = await chromium.launch({ executablePath: existsSync(shell) ? resolve(shell) : undefined, args: ["--use-gl=angle", "--ignore-gpu-blocklist", "--force-gpu-mem-available-mb=4096", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-gpu-vsync", "--disable-frame-rate-limit", "--disable-background-timer-throttling", "--disable-renderer-backgrounding"] });
const stop = async (why: unknown) => { console.error(`${film}: ${why instanceof Error ? why.message : why}`); x.kill(); await browser.close().catch(() => {}); if (existsSync(out)) rmSync(out); process.exit(1); };
try {
  const t0 = Date.now(), page = await browser.newPage({ viewport: { width: W, height: H } }); page.setDefaultTimeout(120000); page.on("pageerror", (e) => void stop(e)); page.on("crash", () => void stop("the page crashed"));
  const font = "data:font/woff2;base64," + readFileSync(join(root, readdirSync(root).find((f) => f.endsWith(".woff2"))!)).toString("base64");
  await page.addInitScript(`Object.assign(window, { remotion_puppeteerTimeout: 120000, remotion_isMainTab: true, remotion_mediaCacheSizeInBytes: null, remotion_initialMemoryAvailable: 8e9, remotion_sampleRate: 48000, remotion_inputProps: "{}", remotion_initialFrame: ${frames[0]}, remotion_attempt: 1, remotion_proxyPort: 0, remotion_audioEnabled: false, remotion_videoEnabled: true, remotion_logLevel: "error", process: { env: { NODE_ENV: "production" } } }); window.remotion_broadcastChannel = new BroadcastChannel("remotion-video-frame-extraction");`);
  await page.goto(`http://127.0.0.1:${port}/index.html`); await page.waitForFunction("typeof window.remotion_setBundleMode === 'function'");
  await page.evaluate(`window.remotion_setBundleMode({ type: "composition", compositionName: ${JSON.stringify(film)}, serializedResolvedPropsWithSchema: "{}", compositionDurationInFrames: ${total}, compositionFps: ${FPS}, compositionHeight: ${H}, compositionWidth: ${W}, compositionDefaultCodec: null, compositionDefaultOutName: null, compositionDefaultVideoImageFormat: null, compositionDefaultPixelFormat: null, compositionDefaultProResProfile: null, compositionDefaultSampleRate: null })`);
  await page.waitForFunction("window.remotion_cancelledError || (window.remotion_renderReady === true && document.querySelectorAll('canvas').length > 1)"); const bad = await page.evaluate("window.remotion_cancelledError"); if (bad) throw new Error(String(bad));
  await page.evaluate("document.fonts.ready.then(() => 1)"); await page.evaluate(readFileSync("apps/moto-tips/lib/fast-page.js", "utf8") + ";0"); const t1 = Date.now();
  const r = (await page.evaluate(`window.fast(${JSON.stringify({ id: film, frames, W, H, port: (wss.address() as { port: number }).port, font })})`)) as { sent: number; time: Record<string, number>; gpu: string }, t2 = Date.now();
  x.stdin.end(); const code = await packed; if (code) throw new Error(`ffmpeg ended with ${code}`); if (got !== frames.length || r.sent !== got) throw new Error(`${got} of ${frames.length} frames arrived`);
  console.log(`${film}: ${got} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s (start ${((t1 - t0) / 1000).toFixed(1)}, ${(got / ((t2 - t1) / 1000)).toFixed(1)} frames/s) | ms per frame: ${Object.entries(r.time).map(([k, v]) => `${k} ${(v / got).toFixed(1)}`).join(", ")} | ${r.gpu}`);
} catch (e) { await stop(e); }
await browser.close(); wss.close(); web.close(); process.exit(0);
