// Plays one part: its shots (crossfading unless a shot cuts) and its sound (out/parts/<id>/music.wav).
import type { ReactNode } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadDocFonts } from "../../src/kit/doc/Text";
import { FILMS } from "./films";
import { ChapterTitle, ClockStamp } from "./Boards";
import { CLOCKS } from "./clocks";
import { Grain, Vignette } from "./Grade";
import { ORDER, type PartId } from "./parts";

/** Chapter numbers as the titles spell them: part 1 of ORDER is chapter one (part 0 is the cold open, untitled). */
const NUMBERS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** `draw` gets the seconds into the shot and the shot's length. `cut`: starts hard instead of fading in. */
export type Shot = { from: number; to: number; cut?: boolean; draw: (t: number, len: number) => ReactNode };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const Shade = ({ o }: { o: number }) => <AbsoluteFill style={{ background: "#000", opacity: clamp(o) }} />;
export const Black = () => <AbsoluteFill style={{ background: "#000" }} />;

const FADE = 0.6;

/** `step` > 1 draws every `step`th frame (composition `ozone-part-<id>-contact`, silent): a quick preview at about 1/15th
 *  of a full render's cost; preview.ts holds each frame `step` frames long under the part's music.wav. (Not `<Freeze>`:
 *  it clamps to the short composition's length.) */
export function PartFilm({ id, step = 1 }: { id: PartId; step?: number }) {
  loadDocFonts();
  const f = useCurrentFrame() * step;
  const { fps } = useVideoConfig();
  const t = f / fps;
  const { script, layout, shots } = FILMS[id];
  const chapter = ORDER.indexOf(id);
  const list = shots(layout);
  const live = list
    .map((s, i) => {
      const next = list[i + 1];
      // A shot stays on through the next one's fade unless the next one cuts.
      const end = next && !next.cut ? s.to + FADE : s.to;
      if (t < s.from || t >= end) return null;
      return { s, i, o: s.cut || i === 0 ? 1 : clamp((t - s.from) / FADE) };
    })
    .filter((x) => x !== null);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {live.map(({ s, o, i }) => (
        <AbsoluteFill key={i} style={{ opacity: o }}>{s.draw(t - s.from, s.to - s.from)}</AbsoluteFill>
      ))}
      <Vignette />
      {(CLOCKS[id]?.(layout) ?? []).map((c, i) => <ClockStamp key={i} t={t} {...c} />)}
      {chapter > 0 && t < script.intro + 0.5 ? <ChapterTitle t={t} n={NUMBERS[chapter]} title={script.title} until={script.intro} /> : null}
      <Grain frame={f} />
      {step === 1 ? <Audio src={staticFile(`out/parts/${id}/music.wav`)} /> : null}
    </AbsoluteFill>
  );
}
