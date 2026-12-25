// Uploads files to wormhole.app in a private Chrome window and prints the share link (end-to-end encrypted; by default it
// expires after 24 hours). The window has to stay open until the upload is done, so this waits for it.
//   node apps/moto-tips/wormhole.mjs <file> [file ...]
import { statSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const files = process.argv.slice(2).map((f) => resolve(f)), mb = files.reduce((a, f) => a + statSync(f).size, 0) / 1e6, shot = process.env.SHOT;
const browser = await chromium.launch({ channel: "chrome", headless: true }), page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
try {
  await page.goto("https://wormhole.app/", { waitUntil: "domcontentloaded" }); await page.waitForTimeout(3000);
  await page.locator('input[type="file"]').first().setInputFiles(files); console.log(`sending ${files.length} file(s), ${mb.toFixed(1)} MB`);
  let link = ""; const end = Date.now() + Number(process.env.MINUTES ?? 25) * 60e3;
  while (Date.now() < end) {
    await page.waitForTimeout(1500); if (/wormhole\.app\/.+#/.test(page.url())) link = page.url();
    const text = await page.locator("body").innerText(), inputs = await page.locator("input").evaluateAll((x) => x.map((i) => i.value)); link ||= inputs.find((v) => /wormhole\.app\/.+#/.test(v)) ?? "";
    if (link && !/uploading|encrypting|keep (this|the) (page|tab|window)|don.t close|remaining|\d+\s*%/i.test(text)) { console.log(`LINK ${link}`); break; }
    if (process.env.VERBOSE) console.log(page.url(), "|", text.replace(/\s+/g, " ").slice(0, 400));
  }
  if (shot) await page.screenshot({ path: shot }); console.log((await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 500)); if (!link) process.exitCode = 1;
} finally { await browser.close(); }
