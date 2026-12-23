// The join's ffmpeg filter graph (join.ts), kept apart so it can be tried on short clips without a render.
// Inputs 0…n−1 are the pieces' videos, n…2n−1 their sounds (a part's music.wav, the intro's own file).

/** Seconds each dissolve between two pieces takes. */
export const DISSOLVE = 1;

export type Piece = { file: string; full: boolean; seconds: number; sound: string };

/** When each piece starts in the joined film: each dissolve starts the next piece DISSOLVE seconds before the last ends. */
export function startsOf(pieces: { seconds: number }[], dissolve = DISSOLVE) {
  const starts: number[] = [];
  pieces.forEach((p, i) => starts.push(i === 0 ? 0 : starts[i - 1] + pieces[i - 1].seconds - dissolve));
  return starts;
}

/** Loudness of the finished film: −14 LUFS. join.ts measures the mix first, then sets it with plain gain and a limiter
 *  run at 4× the rate (so it catches the peaks between samples) under full scale: loudnorm alone, one pass or
 *  two, let the AAC land at −14.8/−14.9 LUFS with true peaks of −0.4/−0.2 dB (2026-12-11). */
export const LOUD = "I=-14:TP=-2:LRA=11";
export const limited = (gainDb: number, ceilingDb = -2) =>
  `volume=${gainDb.toFixed(2)}dB,aresample=192000,alimiter=limit=${(10 ** (ceilingDb / 20)).toFixed(4)}:attack=1:release=80:level=0:latency=1,aresample=48000`;

/** Sound: each piece's sound (inputs first…first+n−1) delayed to its start, summed (a part's ring overlaps the next),
 *  then `loud`, the loudness filter. Outputs [an]. */
export function soundGraph(pieces: { seconds: number }[], loud: string, first = pieces.length, dissolve = DISSOLVE) {
  const starts = startsOf(pieces, dissolve);
  const a = pieces.map((_, i) => {
    const ms = Math.round(starts[i] * 1000);
    return `[${first + i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${ms}|${ms}[a${i}]`;
  });
  a.push(`${pieces.map((_, i) => `[a${i}]`).join("")}amix=inputs=${pieces.length}:normalize=0:duration=longest,${loud},aresample=48000[an]`);
  return a.join(";");
}

/** Video: normalised, each piece dissolving into the next, black held `tail` seconds at the end; the sound as in
 *  soundGraph. Outputs [vo] and [an]. */
export function filterGraph(pieces: Piece[], tail: number, dissolve = DISSOLVE, loud = `loudnorm=${LOUD}`) {
  const starts = startsOf(pieces, dissolve), n = pieces.length;
  const v = pieces.map((x, i) => `[${i}:v]scale=1920:1080:in_range=${x.full ? "full" : "tv"}:out_range=tv,fps=30,setsar=1,format=yuv420p,settb=AVTB[v${i}]`);
  let last = "v0";
  for (let i = 1; i < n; i++) {
    v.push(`[${last}][v${i}]xfade=transition=fade:duration=${dissolve}:offset=${starts[i].toFixed(3)}[x${i}]`);
    last = `x${i}`;
  }
  v.push(`[${last}]tpad=stop_mode=add:stop_duration=${tail}:color=black,format=yuv420p[vo]`);
  return { graph: [...v, soundGraph(pieces, loud, n, dissolve)].join(";"), starts, seconds: starts[n - 1] + pieces[n - 1].seconds + tail };
}
