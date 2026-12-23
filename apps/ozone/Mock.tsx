// The look boards: one still per kind of picture the film uses (ozone-boards), to judge the look without rendering a part.
import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DateLine, DocCaptions, loadDocFonts } from "../../src/kit/doc/Text";
import { ChapterCard, MapBoard, Mark, NameTag, PlanBoard, QuoteBoard, SectionBoard, TitleCard, WarningCard } from "./Boards";
import { Recon } from "./recon/Recon";
import type { Act } from "./recon/motion";
import { R } from "./recon/poses";
import type { Actor, Pose } from "./recon/scene";

export const loadOzone = async () => {
  await loadDocFonts();
  return {};
};

const caption = (text: string) => <DocCaptions cues={[{ at: 0, to: 9, text }]} t={1} />;
export const BOARDS: (() => ReactNode)[] = [
  () => <WarningCard t={3} />,
  () => (<><Recon pose={R.street(3, 9)} /><Mark text="Reconstruction" /><DateLine text="Timog Avenue, Quezon City · Monday, 18 March 1996" t={2} to={9} /></>),
  () => <MapBoard k={1} />,
  () => (<><PlanBoard k={1} />{caption("It had been approved for 35.")}</>),
  () => (<><Recon pose={R.model(2, 8)} /><Mark text="Reconstruction · illustrative layout" /></>),
  () => (<><Recon pose={R.party(2, 6)} /><Mark text="Reconstruction" />{caption("Most of them were students, celebrating the end of the school year.")}</>),
  () => <PlanBoard k={1} flow={1} />,
  () => (<><Recon pose={R.arc(4, 6)} /><Mark text="Reconstruction · illustrative layout" />{caption("It opened inward.")}</>),
  () => <TitleCard t={3} />,
  () => <ChapterCard t={3} n="Four" title="Fifteen Seconds" />,
  () => <SectionBoard smoke={2.5} seconds={11} heat={0.7} />,
  () => (<><Recon pose={R.party(3, 6, 0.55, 3.0)} /><Mark text="Reconstruction" />{caption("On the dance floor, people saw the smoke and thought it was part of the show.")}</>),
  () => (<><Recon pose={R.jam(2, 6)} /><Mark text="Reconstruction" /></>),
  () => (<><Recon pose={R.crowd(3, 6)} /><Mark text="Reconstruction" /><NameTag name="Jhunie Mallari" role="Survivor · had just finished high school" t={3} /></>),
  () => (<><Recon pose={R.handle(4, 6, 1)} /><Mark text="Reconstruction" />{caption("Everyone around her was pushing. She found the handle, and pulled.")}</>),
  () => <QuoteBoard k={1} before="“There can never be a " mark="slapdash approval" after=" of a building permit and certificate of occupancy.”" source="Sandiganbayan, Fifth Division · November 2014" />,
  // The rework's moving figures (recon/motion.ts), every motion side by side: in the white model, then in the smoke.
  () => <Recon pose={LINE_UP("study")} />,
  () => <Recon pose={LINE_UP("dark")} />,
];

/** Ten people in a row across the dance floor, facing the camera, one per motion (and kit), caught mid-move. */
function LINE_UP(mode: "study" | "dark"): Pose {
  const acts: [Act, Actor["kit"]?][] = [
    [{ motion: "walk", t: 1.2, seed: 1 }], [{ motion: "carry", t: 0.6, seed: 2 }, "firefighter"], [{ motion: "push", t: 0.9, seed: 3 }],
    [{ motion: "fall", t: 0.9, seed: 4, k: 0.55 }], [{ motion: "crawl", t: 0.4, seed: 5 }], [{ motion: "lie", t: 0, seed: 6 }],
    [{ motion: "kneel", t: 2, seed: 7 }], [{ motion: "dance", t: 0.3, seed: 8, variant: 0 }], [{ motion: "dj", t: 2.1, seed: 9, k: 0.8 }],
    [{ motion: "idle", t: 1, seed: 10 }, "guard"],
  ];
  const cast: Actor[] = acts.map(([act, kit], i) => ({ at: [0.9 + i * 0.68, 13], face: Math.PI, act, kit }));
  return mode === "study"
    ? { mode, t: 1, cut: 2.4, people: 0, cast, cam: { pos: [4, 1.7, 8.2], look: [4, 0.7, 13], fov: 50 } }
    : { mode, t: 1, people: 0, smoke: 2.2, fire: 0.8, cast, cam: { pos: [4, 1.7, 8.2], look: [4, 0.7, 13], fov: 50 } };
}

export function OzoneBoards() {
  loadDocFonts();
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>{BOARDS[Math.min(f, BOARDS.length - 1)]()}</AbsoluteFill>;
}
