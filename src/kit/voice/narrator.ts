// Reading a film with the Gemini narrator (narrators.ts). The code only carries out what it's told and reports; Claude
// decides how to spend the quota (which lines share a request, how many requests, what to do when a cut fails), following
// src/kit/voice/CLAUDE.md. The API side is gemini.ts.
//
//   --narrator <name>           dry run: the lines that need a take, the requests as asked, today's quota; sends nothing
//   --narrator <name> --go      reads them into out/[<under>/]voice-<name>/ (+ .json, + -all.wav to listen to); Kokoro's
//                               takes stay
//   ... --groups "k1-k6;k7-k12" which lines share a request (ranges in the film's order, across parts); without it, a
//                               line a request
//   ... --final                 also points [<under>/]voice.json at the narrator's takes, so layout, music and render use them
//   ... --only a1,a2            just these lines
//   ... --as <label>            an audition in its own folder (voice-<name>-<label>/), so it never overwrites the takes in use
//   ... --style "<note>"        the narrator's style for this run
//   ... --rpm <n>               requests a minute (default the narrator's `rpm`, else 10)
//
// Every take is kept with a hash of its words, voice and delivery: re-running sends only lines that need it. A group whose
// reply can't be cut apart saves nothing and stops the run (nothing more is spent); so does Gemini's daily limit.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ReelConfig, VoiceLine } from "../config";
import { parseWav } from "../music/sampler";
import { ensureOut, outDir } from "../paths";
import { DailyLimit, apiKey, checkModel, estimate, floatWav, folderFor, joinTakes, paceOf, sameWords, speak, styleFor, takeHash, textFor, toMake, resolveModel, wordsOf } from "./gemini";
import { type VoiceManifest, clashingIds, speechStart, trimmedLength } from "./kokoro";
import { MODEL_ALIASES, NARRATORS, type Narrator, TTS_MODELS } from "./narrators";
import { joinedText, splitTake } from "./split";
import { USAGE_FILE, knownLimit, used, usedOn } from "./usage";

type Take = VoiceManifest["lines"][number] & { hash: string };
export type NarratorManifest = { voice: string; narrator: string; model: string; lines: Take[] };

/** Lines read in one request and cut back into lines. When the reply can't be cut apart (cut short, a line skipped),
 *  `wavs` is null and `why` says what came back: nothing more is sent. */
export async function speakLines(texts: string[], style: string | undefined, say: (text: string, style?: string) => Promise<Buffer>): Promise<{ wavs: Buffer[] | null; why?: string }> {
  if (texts.length === 1) return { wavs: [await say(texts[0], style)] };
  const whole = parseWav(await say(joinedText(texts), style)), x = whole.channels[0];
  const words = texts.map((t) => wordsOf(t).length), cuts = splitTake(x, whole.rate, words);
  if (cuts) return { wavs: cuts.map((c) => floatWav(x.subarray(c.from, c.to), whole.rate)) };
  const expected = words.reduce((a, b) => a + b, 0) / 2.3;
  return { wavs: null, why: `couldn't cut the reply into its ${texts.length} lines: it was ${(x.length / whole.rate).toFixed(1)} s, about ${expected.toFixed(0)} s of speech expected` };
}

/** "k1-k6;k7;b0-b3": requests as ranges of line ids in the film's `order` (a range may cross parts). */
export function parseGroups(spec: string, order: string[]): string[][] {
  const seen = new Set<string>();
  return spec.split(";").map((g) => g.trim()).filter(Boolean).map((g) => {
    const [a, b = a] = g.split("-").map((s) => s.trim());
    const i = order.indexOf(a), j = order.indexOf(b);
    for (const [id, k] of [[a, i], [b, j]] as const) if (k < 0) throw new Error(`--groups: no line "${id}"`);
    if (j < i) throw new Error(`--groups: "${g}" runs backwards`);
    const ids = order.slice(i, j + 1);
    for (const id of ids) {
      if (seen.has(id)) throw new Error(`--groups: ${id} is in two groups`);
      seen.add(id);
    }
    return ids;
  });
}

/** Today's count for every model that can speak `voice` (the one in use marked), e.g. "lite 3/? · main* 0/100". */
export function quotaLine(voice: string, inUse: string) {
  const today = usedOn(USAGE_FILE), custom = /^voice(key)?_/.test(voice), short = Object.fromEntries(Object.entries(MODEL_ALIASES).map(([a, m]) => [m, a]));
  return Object.entries(TTS_MODELS).filter(([, m]) => m.customVoices || !custom).map(([id]) => `${short[id] ?? id}${id === inUse ? "*" : ""} ${today[id] ?? 0}/${quotaToday(id).limit ?? "?"}`).join(" · ");
}

/** Requests used today on this machine against the model's daily quota. */
export function quotaToday(model: string) {
  const limit = TTS_MODELS[model]?.daily ?? knownLimit(USAGE_FILE, model), spent = used(USAGE_FILE, model);
  return { spent, limit, left: limit === undefined ? Infinity : Math.max(0, limit - spent) };
}

export type NarrateOptions = { under?: string; go?: boolean; final?: boolean; only?: string[]; as?: string; style?: string; rpm?: number; groups?: string; model?: string };
export type NarrateResult = { toRead: number; requests: number; seconds: number; dollars: number; left: number; stopped?: "daily-limit" | "cut" };

/** One part's (or film's) takes: what it has, what it needs, where they go. */
type Job = { config: ReelConfig; part: string; pre: string; folder: string; index: string; dir: string; all: VoiceLine[]; wanted: number; make: VoiceLine[]; takes: Map<string, Take> };

function openJob(config: ReelConfig, name: string, n: Narrator, opts: NarrateOptions, under?: string): Job {
  const all = config.voice.lines;
  const clash = clashingIds(all.map((l) => l.id));
  if (clash.length) throw new Error(`voice line ids ${clash.join(", ")} clash with others that differ only in case`);
  const drift = all.filter((l) => l.narration?.say && !sameWords(l.narration.say, l.text)).map((l) => l.id);
  if (drift.length) throw new Error(`narration.say must keep the script's words (only tags, case and punctuation may change): ${drift.join(", ")}`);
  const pre = under ? `${under}/` : "", folder = pre + folderFor(name, opts.as);
  const index = outDir(config.app, `${folder}.json`), dir = ensureOut(config.app, folder);
  const old: Take[] = existsSync(index) ? (JSON.parse(readFileSync(index, "utf8")) as NarratorManifest).lines : [];
  const wanted = opts.only ? all.filter((l) => opts.only!.includes(l.id)) : all;
  const make = toMake(n, wanted, old, (id) => existsSync(join(dir, `${id}.wav`)));
  return { config, part: under?.replace(/^parts\//, "") ?? config.app, pre, folder, index, dir, all, wanted: wanted.length, make, takes: new Map(old.map((t) => [t.id, t])) };
}

/** A job's takes in the film's order, with today's captions and beats (they can change without the words changing). */
const current = (j: Job) => j.all.flatMap((l) => {
  const t = j.takes.get(l.id);
  return t ? [{ ...t, caption: l.caption, beat: l.beat }] : [];
});

export async function narrate(config: ReelConfig, name: string, opts: NarrateOptions = {}): Promise<NarrateResult> {
  return narrateParts([{ config, under: opts.under }], name, opts);
}

/** Reads several parts of a film in one run: a group may run across parts, each take goes to its own part. */
export async function narrateParts(parts: { config: ReelConfig; under?: string }[], name: string, opts: NarrateOptions = {}): Promise<NarrateResult> {
  const base = NARRATORS[name];
  if (!base) throw new Error(`unknown narrator "${name}": narrators are ${Object.keys(NARRATORS).join(", ")} (src/kit/voice/narrators.ts)`);
  const n: Narrator = { ...base, model: resolveModel(opts.model ?? base.model), style: opts.style ?? base.style, rpm: opts.rpm ?? base.rpm };
  checkModel(n);
  const jobs = parts.map((p) => openJob(p.config, name, n, opts, p.under));
  const lineOf = new Map<string, VoiceLine>(), owner = new Map<VoiceLine, Job>();
  for (const j of jobs) for (const l of j.all) { lineOf.set(l.id, l); owner.set(l, j); }
  const unknown = (opts.only ?? []).filter((id) => !lineOf.has(id));
  if (unknown.length) throw new Error(`--only: no lines ${unknown.join(", ")}`);
  const make = jobs.flatMap((j) => j.make), needs = new Set(make);

  // The requests: the groups as asked (lines that already have a current take are left out), else a line a request.
  const asked = opts.groups ? parseGroups(opts.groups, jobs.flatMap((j) => j.all.map((l) => l.id))).map((g) => g.map((id) => lineOf.get(id)!)) : make.map((l) => [l]);
  const groups = asked.map((g) => g.filter((l) => needs.has(l))).filter((g) => g.length);
  const left = make.filter((l) => !groups.some((g) => g.includes(l)));
  const mixed = groups.filter((g) => new Set(g.map((l) => styleFor(n, l) ?? "")).size > 1);
  if (mixed.length) throw new Error(`a request carries one style: these groups mix lines with their own narration.style: ${mixed.map((g) => g.map((l) => l.id).join(",")).join("; ")}`);

  const reading = groups.flat(), est = estimate(n, reading.map(textFor));
  const label = `${name}${opts.as ? ` (${opts.as})` : ""}`, voiceName = `${label} (gemini ${n.voice})`;
  const span = (g: VoiceLine[]) => [...new Set(g.map((l) => owner.get(l)!))].map((j) => { const ls = g.filter((l) => owner.get(l) === j); return `${jobs.length > 1 ? `${j.part} ` : ""}${ls[0].id}${ls.length > 1 ? `–${ls.at(-1)!.id}` : ""}`; }).join(", ");
  if (jobs.length > 1) for (const j of jobs) console.log(`  ${j.part}: ${j.make.length} of ${j.wanted} lines need a take`);
  console.log(`  narrator ${label}, ${n.model}, ${n.voice}${n.style ? `, style "${n.style}"` : ""}: ${make.length} lines need a take; ${groups.length} requests as asked (~${Math.round(est.seconds)} s of speech, about $${est.dollars.toFixed(3)} at most)`);
  console.log(`  quota today (this machine; resets ~4 pm in the Philippines): ${quotaLine(n.voice, n.model)}`);
  if (left.length) console.log(`  not in any group (not read this run): ${left.map((l) => l.id).join(", ")}`);
  const result: NarrateResult = { toRead: reading.length, requests: groups.length, seconds: est.seconds, dollars: est.dollars, left: reading.length };

  if (!opts.go) {
    groups.forEach((g, i) => console.log(`    request ${i + 1}: ${span(g)} (${g.length} lines, ${g.reduce((a, l) => a + wordsOf(textFor(l)).length, 0)} words, ~${Math.round(g.reduce((a, l) => a + wordsOf(textFor(l)).length, 0) / 2.3)} s)`));
    if (opts.final && make.length) throw new Error(`${make.length} lines have no take yet: add --go to read them (nothing was sent)`);
    console.log("  dry run: nothing was sent. Add --go to send these requests.");
    return result;
  }

  const save = (j: Job) => writeFileSync(j.index, JSON.stringify({ voice: voiceName, narrator: name, model: n.model, lines: current(j) } satisfies NarratorManifest, null, 2));
  const flagged: string[] = [];
  if (groups.length) {
    const key = apiKey();
    try {
      for (const [gi, g] of groups.entries()) {
        const style = styleFor(n, g[0]), r = await speakLines(g.map(textFor), style, (t, s) => speak(n, key, t, s));
        if (!r.wavs) {
          result.stopped = "cut";
          console.log(`  request ${gi + 1} (${span(g)}): ${r.why}. Nothing from it was saved, and the run stopped there.`);
          break;
        }
        g.forEach((l, i) => {
          const j = owner.get(l)!, text = textFor(l), wav = r.wavs![i];
          writeFileSync(join(j.dir, `${l.id}.wav`), wav);
          const w = parseWav(wav), x = w.channels[0];
          const take: Take = { id: l.id, caption: l.caption, beat: l.beat, file: `out/${j.folder}/${l.id}.wav`, seconds: trimmedLength(x, w.rate), lead: speechStart(x, w.rate), hash: takeHash(n, text, style) };
          j.takes.set(l.id, take);
          result.left--;
          const p = paceOf(text, take.seconds - take.lead);
          if (p.flag) flagged.push(`${l.id} ${p.flag}s (${p.wps.toFixed(1)} words/s)`);
          console.log(`  ${jobs.length > 1 ? `${j.part} ` : ""}${l.id}: ${take.seconds.toFixed(2)}s${g.length > 1 ? ` (${i + 1}/${g.length})` : ""}${p.flag ? `  ⚠ ${p.flag}s, ${p.wps.toFixed(1)} words/s` : ""}  "${text}"`);
        });
        for (const j of new Set(g.map((l) => owner.get(l)!))) save(j);
      }
    } catch (e) {
      if (!(e instanceof DailyLimit)) throw e;
      result.stopped = "daily-limit";
      console.log(`  stopped at Gemini's daily limit: ${reading.length - result.left} lines read this run, ${result.left} not. It resets at midnight Pacific (about 4 pm in the Philippines); lines already read won't be sent again.`);
    }
  }
  for (const j of jobs) {
    save(j);
    const files = current(j).map((t) => join(j.dir, `${t.id}.wav`)).filter(existsSync);
    if (files.length) writeFileSync(outDir(j.config.app, `${j.folder}-all.wav`), joinTakes(files.map((f) => readFileSync(f)), 0.7));
  }
  if (flagged.length) console.log(`  pace check (Kokoro reads about 2.2 words/s): ${flagged.join(", ")}`);
  console.log(`  listen: ${jobs.map((j) => `out/${j.folder}-all.wav`).join(", ")}; today ${quotaToday(n.model).spent} requests used`);

  if (opts.final && !result.stopped)
    for (const j of jobs) {
      const lines = current(j), missing = toMake(n, j.all, lines, (id) => existsSync(join(j.dir, `${id}.wav`))).map((l) => l.id);
      if (missing.length) throw new Error(`${j.part}: can't switch to the narrator: no current take for ${missing.join(", ")}`);
      writeFileSync(outDir(j.config.app, `${j.pre}voice.json`), JSON.stringify({ voice: voiceName, lines: lines.map(({ hash: _h, ...t }) => t) } satisfies VoiceManifest, null, 2));
      console.log(`  ${j.pre}voice.json now uses ${label}: run layout, music and render again (the plain voice step goes back to Kokoro)`);
    }
  return result;
}
