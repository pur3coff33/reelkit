// Part 00-open: the cold open ("event first", 2026-12-04). The user: start on the night, no facts yet, "start slow first
// but interesting enough", "a group of friends slowly walking to the bar, smoking, laughing… a little bit eerie…
// calm before the storm". So: picture first (`intro`), Timog at night, an unnamed group of friends (dramatised, not
// Jhunie's or Sherilyn's group) walking to the club, the bass leaking from down the street; a narrow door nobody looks at
// twice; inside, hot and packed; a thin line of smoke above the booth, a cheer; the toll; the title. Only two numbers (the
// date, the toll). The door's swing is planted, not told: "It opened inward" waits for chapter 2 (f9c) and chapter 6.
// The eeriness is in the picture and the sound (a camera that follows like someone watching, a drone under the fun, a
// light that flickers), not in the words: the narrator stays plain.
import type { PartScript } from "../../parts";

const QC = "[Quezon](/kˈɛsɔn/) City", TIMOG = "[Timog](/timˈoɡ/)";

export const SCRIPT: PartScript = {
  id: "00-open",
  title: "Cold open",
  intro: 18,
  tail: 5.0,
  lines: [
    { id: "o0", text: `${QC}. Monday night, the eighteenth of March, nineteen ninety-six.`, caption: "Quezon City. Monday night, 18 March 1996.", speed: 0.9, hold: 4.0, sources: ["ap", "wiki"] },
    { id: "o1", text: `On ${TIMOG} Avenue, a group of friends was walking to a club.`, caption: "On Timog Avenue, a group of friends was walking to a club.", speed: 0.9, hold: 3.0, sources: ["dramatised", "upi"] },
    { id: "o2", text: "Most of them were still in their teens.", caption: "Most of them were still in their teens.", speed: 0.9, hold: 2.0, sources: ["dramatised", "upi", "wiki"] },
    { id: "o3", text: "Tonight… nobody was going home early.", caption: "Tonight, nobody was going home early.", speed: 0.86, hold: 6.0, sources: ["dramatised"] },
    { id: "o4", text: "From down the street, they could already hear it.", caption: "From down the street, they could already hear it.", speed: 0.9, hold: 5.0, sources: ["dramatised"] },
    { id: "o5", text: "Ozone.", caption: "Ozone.", speed: 0.85, hold: 3.0, sources: ["ap", "photo"] },
    { id: "o6", text: "They went in through a narrow door, off the street.", caption: "They went in through a narrow door, off the street.", speed: 0.9, hold: 1.0, sources: ["ap", "esquire"] },
    { id: "o7", text: "Nobody looked at which way it swung.", caption: "Nobody looked at which way it swung.", speed: 0.85, hold: 4.0, sources: ["dramatised", "court"] },
    { id: "o8", text: "Inside, it was hot, and loud, and packed. Everyone was dancing.", caption: "Inside, it was hot, and loud, and packed. Everyone was dancing.", speed: 0.92, hold: 2.0, sources: ["esquire", "ap"] },
    { id: "o9", text: "Nobody there had any reason to be afraid.", caption: "Nobody there had any reason to be afraid.", speed: 0.86, hold: 5.0, sources: ["dramatised"] },
    { id: "o10", text: "Just before midnight, a thin line of smoke rose above the DJ booth.", caption: "Just before midnight, a thin line of smoke rose above the DJ booth.", speed: 0.9, hold: 1.5, sources: ["wiki", "esquire"] },
    { id: "o11", text: "Some of them cheered.", caption: "Some of them cheered.", speed: 0.88, hold: 3.5, sources: ["dramatised", "wiki", "gma2026"] },
    { id: "o12", text: "A hundred and sixty-two of them… would never come home.", caption: "162 of them would never come home.", speed: 0.82, hold: 3.0, sources: ["wiki"] },
  ],
};
