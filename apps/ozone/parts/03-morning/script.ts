// Part 03-morning: chapter 4, "Morning on Timog" (rework 2026-12-04). The fire out after about two hours; firefighters
// separating the dead by hand, stopping now and then for a sip of gin; six hours to bring everyone out; sixteen of the
// dead named by morning; what was found laid out for the families; Erlinda Mandap and her daughter's shoes; the door guard
// whose son, a waiter, was known only by his shoes; President Ramos naming the inward doors and ordering inspections. Then the third
// silent re-enactment (m14's hold): dawn down the corridor, the table, one pair of shoes. The candles close it.
//
// Disagreements: the fire was "extinguished about two hours later" (AP) or "under control an hour later" (Manila Bulletin,
// police): the line follows AP. The guard is "Remy Menguis" (AP) or "Remy Mendez, 38" (Manila Bulletin): not named. AP
// has his son Russel "among the dead"; the Bulletin that the son was a waiter, "only recognized through his shoes". Bodies
// carried out (mb1996: "government personnel and volunteers… retrieve the victims' bodies"); survivors carried is not shown.
// The silent stretch is m14's hold.
import type { PartScript } from "../../parts";

const MANDAP = "[Erlinda](/ɛɾlˈinda/) [Mandap](/mandˈap/)";

export const SCRIPT: PartScript = {
  id: "03-morning",
  title: "Morning on Timog",
  intro: 4.0,
  tail: 1.5,
  lines: [
    { id: "m1", text: "About two hours after it started, the fire was out.", caption: "About two hours after it started, the fire was out.", speed: 0.94, hold: 1.2, sources: ["ap"] },
    { id: "m2", text: "Inside, firefighters separated the dead… with their bare hands.", caption: "Inside, firefighters separated the dead with their bare hands.", speed: 0.88, hold: 1.0, sources: ["ap"] },
    { id: "m3", text: "The work was so much that, now and then, they had to stop… and share sips of gin.", caption: "The work was so much that, now and then, they had to stop and share sips of gin.", speed: 0.94, hold: 1.0, sources: ["ap"] },
    { id: "m4", text: "It took six hours to bring everyone out.", caption: "It took six hours to bring everyone out.", speed: 0.88, hold: 2.5, sources: ["mb1996"] },
    { id: "m6", text: "The injured filled the hospitals. When the wards ran out of room, the rest were sent farther… across the city.", caption: "The injured filled the hospitals. When the wards ran out of room, the rest were sent farther, across the city.", speed: 0.95, hold: 1.0, sources: ["ap", "mb1996"] },
    { id: "m7", text: "By morning, only sixteen of the dead had been named.", caption: "By morning, only 16 of the dead had been named.", speed: 0.9, hold: 0.8, sources: ["ap"] },
    { id: "m8", text: "What was found was laid out for the families. Shoes… makeup kits… jewelry.", caption: "What was found was laid out for the families. Shoes, makeup kits, jewelry.", speed: 0.9, hold: 1.4, sources: ["ap"] },
    { id: "m9", text: `${MANDAP} found only her daughter's shoes.`, caption: "Erlinda Mandap found only her daughter's shoes.", speed: 0.84, hold: 3.2, sources: ["ap"] },
    { id: "m10", text: "A guard at the door that night said he could not do anything.", caption: "A guard at the door that night said he could not do anything.", speed: 0.92, hold: 0.7, sources: ["ap", "mb1996"] },
    { id: "m11", text: "His son had been working inside, as a waiter. He was recognised… only by his shoes.", caption: "His son had been working inside, as a waiter. He was recognised only by his shoes.", speed: 0.87, hold: 3, sources: ["ap", "mb1996"] },
    { id: "m12", text: "That afternoon, President Fidel Ramos walked through what was left.", caption: "That afternoon, President Fidel Ramos walked through what was left.", speed: 0.95, hold: 0.5, sources: ["mb1996", "ap1996photos"] },
    { id: "m13", text: "He called it a terrible tragedy. And he named what he saw. One fire exit… no exit lights… and doors that opened inward.", caption: "He called it “a terrible tragedy”. And he named what he saw: one fire exit, no exit lights, and doors that opened inward.", speed: 0.92, hold: 1.4, sources: ["ap", "mb1996"] },
    { id: "m14", text: "He ordered places of entertainment inspected, to make sure they kept to the building code.", caption: "He ordered places of entertainment inspected, to make sure they kept to the building code.", speed: 0.95, hold: 55, sources: ["ap"] },
    { id: "m15", text: "In the days after, people gathered… with candles.", caption: "In the days after, people gathered with candles.", speed: 0.86, hold: 3.2, sources: ["ap1996photos"] },
  ],
};
