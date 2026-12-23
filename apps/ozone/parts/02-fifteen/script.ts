// Part 02-fifteen: chapter 3, "Fifteen Seconds" (rework 2026-12-04). The spark Sherilyn saw above the DJ booth, the smoke
// taken for the show, the dead microphone, fifteen seconds to dark; the crush at one door, Jhunie in it, and the door
// that won't open. "But why didn't it open?": the flashback to chapter 1's inward door. The guards (hedged), the doors
// opening, the fire coming in with the air. Then the second silent re-enactment (f12's hold): dark, crush, backdraft,
// the crawl. Then who got out: Sherilyn crawling, Jhunie at the handle, through three doors. The late twist pays off the
// foam from chapter 1: in fires like that, the smoke kills, not the flames. The corridor, waist-deep.
//
// Disagreements: the DJ is "Marvin Reyes" (AP) or "Mervyn Reyes" (FlipScience): not named. The guards holding the doors
// is "some reports" (FlipScience, Esquire) / bouncers who thought it was a riot (Wikipedia): the line says so. Jhunie's
// account is translated from Filipino (GMA, 2026); in it the crush starts before the lights go, and Jhunie bends down,
// feels the fire come in, and only then, burning, pulls the door: f6, f9 and f16 keep that order. Why the smoke kills:
// University of Utah Health (2018) and FlipScience; smoke is not "mostly" CO.
import type { PartScript } from "../../parts";

const JHUNIE = "[Jhunie](/dʒˈuːni/)", BRUAN = "Sherilyn [Bruan](/bɹuˈan/)";

export const SCRIPT: PartScript = {
  id: "02-fifteen",
  title: "Fifteen Seconds",
  intro: 4.0,
  tail: 1.0,
  lines: [
    { id: "f1", text: "Just before midnight, Sherilyn saw a spark on the ceiling… above the DJ booth.", caption: "Just before midnight, Sherilyn saw a spark on the ceiling, above the DJ booth.", speed: 0.96, hold: 0.8, sources: ["esquire", "wiki", "flip"] },
    { id: "f2", text: "On the dance floor, people saw the smoke… and thought it was part of the show.", caption: "On the dance floor, people saw the smoke and thought it was part of the show.", speed: 1.0, hold: 0.9, sources: ["wiki", "gma2026"] },
    { id: "f3", text: "The DJ reached for his microphone, to warn them.", caption: "The DJ reached for his microphone, to warn them.", speed: 1.02, hold: 0.5, sources: ["flip"] },
    { id: "f4", text: "It had stopped working.", caption: "It had stopped working.", speed: 0.9, hold: 2.5, sources: ["flip"] },
    { id: "f5", text: "About fifteen seconds later, the power failed… and the lights went out.", caption: "About 15 seconds later, the power failed and the lights went out.", speed: 0.95, hold: 3, sources: ["flip", "wiki"] },
    { id: "f6", text: "In the dark, hundreds of people were already pushing toward one door.", caption: "In the dark, hundreds of people were already pushing toward one door.", speed: 1.0, hold: 1.2, sources: ["gma2026", "court"] },
    { id: "f7", text: `${JHUNIE} was in that crush. Almost three hundred people, ${JHUNIE} remembers… at one door.`, caption: "Jhunie was in that crush. Almost 300 people, Jhunie remembers, at one door.", speed: 0.93, hold: 0.9, sources: ["gma2026"] },
    { id: "f9", text: "Everyone was pushing.", caption: "Everyone was pushing.", speed: 0.9, hold: 1.0, sources: ["gma2026"] },
    { id: "f9a", text: "And the door would not open.", caption: "And the door would not open.", speed: 0.86, hold: 2.6, sources: ["gma2026", "court"] },
    { id: "f9b", text: "But why didn't it open?", caption: "But why didn't it open?", speed: 0.88, hold: 1.6, sources: ["court"] },
    { id: "f9c", text: "Because it opened inward.", caption: "Because it opened inward.", speed: 0.86, hold: 1.6, sources: ["court", "inqdoor"] },
    { id: "f8", text: `To open it, the people at the front had to pull it toward themselves… against everyone behind them. Even ten people pushing, ${JHUNIE} says, could not have opened it.`, caption: "To open it, the people at the front had to pull it toward themselves, against everyone behind them. Even ten people pushing, Jhunie says, could not have opened it.", speed: 0.94, hold: 1.4, sources: ["gma2026", "court"] },
    { id: "f10", text: "Outside, the guards heard the noise. Some reports say they thought it was a riot… and held the doors shut.", caption: "Outside, the guards heard the noise. Some reports say they thought it was a riot, and held the doors shut.", speed: 0.96, hold: 1.0, sources: ["flip", "wiki", "esquire"] },
    { id: "f11", text: "Inside, the fire had used up the air. When the doors finally opened, fresh air rushed in…", caption: "Inside, the fire had used up the air. When the doors finally opened, fresh air rushed in.", speed: 0.96, hold: 0.3, sources: ["flip"] },
    { id: "f12", text: "and the fire came with it.", caption: "And the fire came with it.", speed: 0.86, hold: 75, sources: ["flip", "esquire", "gma2026"] },
    { id: "f13", text: `${BRUAN} was in the hallway.`, caption: "Sherilyn Bruan was in the hallway.", speed: 0.94, hold: 0.4, sources: ["esquire", "flip"] },
    { id: "f14", text: "The impact was so strong, she said, everyone in the hallway was hit… and fell down.", caption: "“The impact was so strong,” she said, “everyone in the hallway was hit and fell down.”", speed: 0.9, hold: 1.2, sources: ["esquire", "flip"] },
    { id: "f15", text: "She crawled out… past the people who could not.", caption: "She crawled out, past the people who could not.", speed: 0.86, hold: 2.6, sources: ["flip"] },
    { id: "f16", text: `At the door, ${JHUNIE} bent down, and felt the fire come in. Burning, ${JHUNIE} found the handle… and pulled. Then through the first door… the second… and the third.`, caption: "At the door, Jhunie bent down, and felt the fire come in. Burning, Jhunie found the handle, and pulled. Then through the first door, the second, and the third.", speed: 0.92, hold: 0.9, sources: ["gma2026"] },
    { id: "f17", text: "The burns covered almost half of [Jhunie's](/dʒˈuːniz/) body.", caption: "The burns covered almost half of Jhunie's body.", speed: 0.86, hold: 2.8, sources: ["gma2026"] },
    { id: "f18b", text: "And remember the foam on the walls.", caption: "And remember the foam on the walls.", speed: 0.9, hold: 1.0, sources: ["flip"] },
    { id: "f19", text: "In fires like that, most of the dead are killed by the smoke, not the flames. One of its two deadliest gases is carbon monoxide. It takes the place of oxygen in the blood.", caption: "In fires like that, most of the dead are killed by the smoke, not the flames. One of its two deadliest gases is carbon monoxide. It takes the place of oxygen in the blood.", speed: 0.95, hold: 0.7, sources: ["utah2018", "flip"] },
    { id: "f20", text: "The other is hydrogen cyanide, from burning foam and fabric. Enough of it… kills within minutes.", caption: "The other is hydrogen cyanide, from burning foam and fabric. Enough of it kills within minutes.", speed: 0.94, hold: 1.4, sources: ["utah2018", "flip"] },
    { id: "f21", text: "In the corridor to the only way out, the bodies were piled waist-deep.", caption: "In the corridor to the only way out, the bodies were piled waist-deep.", speed: 0.84, hold: 3.5, sources: ["ap"] },
  ],
};
