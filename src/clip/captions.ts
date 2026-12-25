// Word-by-word captions from a Whisper transcript, as an ASS file that ffmpeg burns in: a few words at a time,
// the word being said in yellow, the first word of each group popping in.

/** A word with its start and end in seconds. */
export type Word = { w: string; s: number; e: number };
export type Segment = { s: number; e: number; text: string; words: Word[] };
export type Transcript = { language: string; duration: number; segments: Segment[] };

const PUNCT = /^(.*?)([.,?!;:…]*)$/s;

/**
 * The words spoken between `start` and `end` (source seconds), timed from `start`. Applies `fixes` (whole words,
 * trailing punctuation kept; "" drops the word) and glues Whisper's split tokens back on ("pasa" + "-ipasa").
 */
export function windowWords(segments: Segment[], start: number, end: number, fixes: Record<string, string> = {}): Word[] {
  const out: Word[] = [];
  for (const seg of segments) {
    if (seg.e < start || seg.s > end) continue;
    for (const w of seg.words) {
      if (w.s < start - 0.05 || w.e > end + 0.05) continue;
      const [, core, punct] = PUNCT.exec(w.w.trim())!;
      const fixed = core in fixes ? fixes[core] : core;
      if (!fixed) continue;
      const text = fixed + punct;
      const s = w.s - start;
      const e = w.e - start;
      const prev = out.at(-1);
      if (prev && /^[-']/.test(text) && s - prev.e < 0.3) {
        prev.w += text;
        prev.e = e;
      } else out.push({ w: text, s, e });
    }
  }
  return out;
}

export type ChunkOptions = { maxWords?: number; maxChars?: number; gap?: number };

/** Groups words into short caption lines: at most `maxWords`/`maxChars`, broken at punctuation and pauses. */
export function chunkWords(words: Word[], { maxWords = 3, maxChars = 16, gap = 0.45 }: ChunkOptions = {}): Word[][] {
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const chars = cur.reduce((n, x) => n + x.w.length, 0);
    if (!next || cur.length >= maxWords || chars >= maxChars || next.s - w.e > gap || /[.,?!;:]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  });
  return chunks;
}

/** Seconds → ASS time, "h:mm:ss.cc". */
export function assTime(t: number): string {
  const cs = Math.round(Math.max(t, 0) * 100);
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = (cs % 6000) / 100;
  return `${h}:${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
}

const escText = (s: string) => s.replace(/\\/g, "").replace(/\{/g, "(").replace(/\}/g, ")");
const YELLOW = "&H0000E5FF&";
const WHITE = "&H00FFFFFF&";

export type AssOptions = {
  chunks: Word[][];
  duration: number;
  width: number;
  height: number;
  /** Centre of the caption line. */
  capY: number;
  title?: string[];
  /** Bottom edge of the title block. */
  titleY: number;
  credit?: string;
  font?: string;
};

export function buildAss(o: AssOptions): string {
  const font = o.font ?? "Arial Black";
  const lines = [
    "[Script Info]", "ScriptType: v4.00+", `PlayResX: ${o.width}`, `PlayResY: ${o.height}`, "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Cap,${font},84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1`,
    // Alignment 2: \pos is the title's bottom centre, so extra lines grow upward, away from the video.
    `Style: Title,${font},64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,2,60,60,0,1`,
    "Style: Credit,Arial,30,&H00D0D0D0,&H00D0D0D0,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,2,40,40,40,1",
    "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];
  const cx = Math.round(o.width / 2);
  o.chunks.forEach((chunk, ci) => {
    const last = chunk.at(-1)!;
    const nextStart = o.chunks[ci + 1]?.[0].s ?? o.duration;
    // A line stays up until the next one starts, but not more than a second after its last word.
    const chunkEnd = Math.min(nextStart, last.e + 1, o.duration);
    chunk.forEach((w, wi) => {
      const end = wi + 1 < chunk.length ? chunk[wi + 1].s : chunkEnd;
      const text = chunk.map((x, k) => (k === wi ? `{\\c${YELLOW}}${escText(x.w.toUpperCase())}{\\c${WHITE}}` : escText(x.w.toUpperCase()))).join(" ");
      const pop = wi === 0 ? "{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}" : "";
      lines.push(`Dialogue: 1,${assTime(w.s)},${assTime(end)},Cap,,0,0,0,,{\\pos(${cx},${Math.round(o.capY)})}${pop}${text}`);
    });
  });
  if (o.title?.length) lines.push(`Dialogue: 2,${assTime(0)},${assTime(o.duration)},Title,,0,0,0,,{\\pos(${cx},${Math.round(o.titleY)})}${o.title.join("\\N")}`);
  if (o.credit) lines.push(`Dialogue: 2,${assTime(0)},${assTime(o.duration)},Credit,,0,0,0,,${escText(o.credit)}`);
  return lines.join("\n") + "\n";
}
