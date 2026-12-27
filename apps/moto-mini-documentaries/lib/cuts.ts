// The first, third and last picture of every shot of a finished film, in two sheets.   npx tsx apps/moto-mini-documentaries/lib/cuts.ts <film>
import { execFileSync } from "node:child_process";
import ff from "ffmpeg-static";
async function main() {
  const id = process.argv[2], O = `apps/moto-mini-documentaries/out/${id}`, { CUTS, SECONDS } = (await import(`../films/${id}/cues`)) as { CUTS: Record<string, number>; SECONDS: number }, c = Object.values(CUTS), fr: number[] = [];
  c.forEach((a, i) => { const f = Math.ceil(a * 30 - 1e-6), e = Math.ceil((c[i + 1] ?? SECONDS) * 30 - 1e-6); fr.push(f, f + 2, e - 1); }); const half = Math.ceil(c.length / 2) * 3;
  [fr.slice(0, half), fr.slice(half)].forEach((q, k) => { const u = [...new Set(q)]; execFileSync(ff as unknown as string, ["-y", "-loglevel", "error", "-i", `${O}/${id}-9x16.mp4`, "-vf", `select='${u.map((x) => `eq(n\\,${x})`).join("+")}',scale=112:-1,tile=18x${Math.ceil(u.length / 18)}`, "-frames:v", "1", "-vsync", "0", "-q:v", "3", `${O}/cuts${k}.jpg`]); });
}
main().catch((e) => { console.error(e); process.exit(1); });
