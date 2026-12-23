// `npm test`: vitest, started from the upper-case spelling of the working folder. On Windows a shell in "c:\…"
// (lower-case drive, as VS Code and Git Bash's /c/ give it) made vitest load itself twice, once per spelling, and every
// file failed at its first `describe` ("Cannot read properties of undefined (reading 'config')"; since 2026-12-03).
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cwd = process.cwd().replace(/^[a-z]:/, (d) => d.toUpperCase());
const cli = fileURLToPath(new URL("../node_modules/vitest/vitest.mjs", import.meta.url)).replace(/^[a-z]:/, (d) => d.toUpperCase());
const r = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(r.status ?? 1);
