// YouTube chapters for the joined film: one per part, the channel intro counted inside the part it follows. YouTube only
// shows chapters when the first is at 0:00, there are at least three, and each lasts 10 seconds or more.

/** Seconds as YouTube writes a time: m:ss, or h:mm:ss from an hour on. */
export function stamp(seconds: number) {
  const s = Math.round(seconds), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** `parts` in film order with their lengths; `intro` goes in after the first `after` parts. `overlap`: the seconds each
 *  dissolve between two pieces takes (join.ts), which starts the next piece that much earlier. Lines like "1:01 Birdland". */
export function chapters(parts: { title: string; seconds: number }[], intro: { after: number; seconds: number }, overlap = 0): string[] {
  if (parts.length < 3) throw new Error("YouTube needs at least three chapters");
  const at = starts(parts, intro, overlap), lens = spans(parts, intro, overlap);
  return parts.map((p, i) => {
    const len = lens[i];
    if (len < 10) throw new Error(`chapter "${p.title}" lasts ${len.toFixed(1)} s: YouTube needs 10 s or more`);
    return `${stamp(at[i])} ${p.title}`;
  });
}

/** How long each part holds the screen before the next begins: its own length, plus the intro if the intro follows it,
 *  less each dissolve (`overlap`) into what comes next. */
function spans(parts: { seconds: number }[], intro: { after: number; seconds: number }, overlap: number) {
  return parts.map((p, i) => p.seconds + (i === intro.after - 1 && intro.seconds > 0 ? intro.seconds - overlap : 0) - overlap);
}

/** When each part starts in the joined film (seconds), the intro going in after the first `intro.after` parts. */
export function starts(parts: { seconds: number }[], intro: { after: number; seconds: number }, overlap = 0): number[] {
  const len = spans(parts, intro, overlap);
  let t = 0;
  return len.map((l) => {
    const at = t;
    t += l;
    return at;
  });
}
