// The film is made in parts (one per chapter, plus the cold open), each scripted, voiced, timed, scored and rendered on its
// own, then joined (join.ts). A part lives in parts/<id>/: script.ts (lines), layout.gen.ts (written by part.ts from the
// voice), shots.tsx (the picture), music.ts (the sound).
//
//   npx tsx apps/ozone/part.ts <id> voice | layout | music | render | all     one part
//   npx tsx apps/ozone/join.ts                                                 every part in ORDER → out/ozone-16x9.mp4
import type { VoiceLine } from "../../src/kit/config";
import { type Phrase, phraseAt } from "../../src/kit/voice/phrases";

/** The parts in the order the film plays them. Add a part here when its folder exists. */
export const ORDER = ["00-open", "01-graduation", "02-fifteen", "03-morning", "04-why", "05-answers", "06-same-room"] as const;
export type PartId = (typeof ORDER)[number];

/** A silent re-enactment (the house style, TrageDiaries' method): a line's `hold` of this many seconds, no narrator,
 *  only picture, effects and music. Three in the film. */
export const SILENT_MIN = 45;
export const SILENT_MAX = 75;

/** A narration line: `text` is what Kokoro reads (numbers in words; Filipino names as [Name](/ipa/), checked with say.ts),
 *  `caption` what the screen shows, `hold` the seconds of quiet after it, `sources` the ids in sources.ts it rests on. */
export type PartLine = Omit<VoiceLine, "beat"> & { hold: number; sources: string[] };
/** `intro`: seconds of picture before the first line. `tail`: seconds after the last line's hold (a title, a fade). */
export type PartScript = { id: PartId; title: string; intro: number; tail: number; lines: PartLine[] };
/** A part's lines as the voice step reads them (Kokoro or the narrator). */
export const voiceLines = (s: PartScript): VoiceLine[] => s.lines.map(({ hold: _h, sources: _s, ...l }) => ({ ...l, beat: 0 }));

/** When each line starts and how long it took to say; `end` is after the last hold, `seconds` the whole part. `phrases`:
 *  each line's phrases with when they're said (seconds from the line's start), from its take (src/kit/voice/phrases.ts). */
export type Layout = { lines: Record<string, number>; spoken: Record<string, number>; lead: Record<string, number>; phrases?: Record<string, Phrase[]>; end: number; seconds: number };

/** When `words` are said in line `id`, in seconds from the part's start: cues follow the take instead of a number
 *  measured from one recording. Throws if the line doesn't say them. */
export function said(L: Layout, id: string, words: string): number {
  const p = L.phrases?.[id];
  if (!p) throw new Error(`no phrases for ${id}: run part.ts <id> layout again`);
  return L.lines[id] + phraseAt(p, words);
}

export function layOutPart(script: PartScript, made: { id: string; seconds: number; lead: number; phrases: Phrase[] }[]): Layout {
  const lines: Record<string, number> = {}, spoken: Record<string, number> = {}, lead: Record<string, number> = {}, phrases: Record<string, Phrase[]> = {};
  let t = script.intro;
  for (const l of script.lines) {
    const m = made.find((x) => x.id === l.id);
    if (!m) throw new Error(`${script.id}: no voice for ${l.id}`);
    lines[l.id] = +t.toFixed(3);
    spoken[l.id] = +m.seconds.toFixed(3);
    lead[l.id] = +m.lead.toFixed(3);
    phrases[l.id] = m.phrases.map((p) => ({ text: p.text, at: +p.at.toFixed(3), end: +p.end.toFixed(3) }));
    t += m.seconds + l.hold;
  }
  return { lines, spoken, lead, phrases, end: +t.toFixed(3), seconds: +(t + script.tail).toFixed(3) };
}

/** Line ids must be unique across the whole film (their WAVs and captions are keyed by them) and differ by more than case. */
export function lineIdClashes(scripts: PartScript[]) {
  const seen = new Map<string, string>(), out: string[] = [];
  for (const s of scripts)
    for (const l of s.lines) {
      const k = l.id.toLowerCase();
      if (seen.has(k)) out.push(`${l.id} (${seen.get(k)} and ${s.id})`);
      else seen.set(k, s.id);
    }
  return out;
}
