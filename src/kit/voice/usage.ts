// Gemini TTS requests sent from this machine, per model and Pacific day (Google resets the daily quota at midnight
// Pacific; the user's tier allows 100 a day per model). Only this machine's requests are counted: AI Studio or another
// computer spends the same quota unseen. Kept in .state/gemini-usage.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT } from "../paths";

export const USAGE_FILE = join(ROOT, ".state", "gemini-usage.json");

export const pacificDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

const read = (file: string): Record<string, number> => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const write = (file: string, u: Record<string, number>) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(u, null, 2));
};

export const used = (file: string, model: string, day = pacificDay()) => read(file)[`${day} ${model}`] ?? 0;

export function addUse(file: string, model: string, k = 1, day = pacificDay()) {
  const u = read(file);
  u[`${day} ${model}`] = (u[`${day} ${model}`] ?? 0) + k;
  write(file, u);
}

/** Google said the day's quota is spent: count it as used up, whatever this machine counted. */
export function markSpent(file: string, model: string, limit: number, day = pacificDay()) {
  const u = read(file);
  u[`${day} ${model}`] = Math.max(limit, u[`${day} ${model}`] ?? 0);
  write(file, u);
}

/** A model's daily limit as Google stated it in a 429 ("limit: 100 requests per day"), remembered for later dry runs. */
export function learnLimit(file: string, model: string, limit: number) {
  const u = read(file);
  u[`limit ${model}`] = limit;
  write(file, u);
}

export const knownLimit = (file: string, model: string): number | undefined => read(file)[`limit ${model}`];

/** Every model's count on a day. */
export function usedOn(file: string, day = pacificDay()) {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(read(file))) if (k.startsWith(`${day} `)) out[k.slice(day.length + 1)] = v;
  return out;
}
