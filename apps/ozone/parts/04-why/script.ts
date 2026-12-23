// Part 04-why: chapter 1, "The Club" (rework 2026-12-04). How the trap was set, one decision at a time: the jazz club
// becomes a disco (1990); Alfredo Chua's name put on the company "for good luck" (set up here, paid off at his acquittal
// in ch 5); the city engineer's office signs two permits and a certificate of occupancy; room on paper for 35; one way in;
// the fire exit built over next door; doors that swing in "to bring the money in"; no sprinklers, dead extinguishers; the
// foam and egg cartons, said once and left (paid off in ch 3); the 1995 certificate. "All the building needed now… was a
// crowd."
//
// Who signed (PROGRESS.md, source checks): the city engineering office; the papers point to an assistant city engineer
// (philstar2007). Two doors (FlipScience, Bruan) or three (Jhunie, Tomenio): "one door, then another" claims only the two
// everyone agrees on. The egg cartons are "reportedly" (FlipScience).
import type { PartScript } from "../../parts";

const TIMOG = "[Timog](/timˈoɡ/)", MORATO = "[Tomas Morato](/tomˈas moɾˈato/)", PUA = "[Serafin Pua](/sɛɾafˈin pˈuːa/)";
const CHUA = "[Alfredo Chua](/alfɹˈɛdo tʃˈuːa/)", CH = "[Chua](/tʃˈuːa/)";

export const SCRIPT: PartScript = {
  id: "04-why",
  title: "But Why?",
  intro: 4.0,
  tail: 1.0,
  lines: [
    { id: "w1", text: "How had almost four hundred people been let into a room approved for thirty-five?", caption: "How had almost 400 people been let into a room approved for 35?", speed: 0.92, hold: 1.2, sources: ["ap"] },
    { id: "w2", text: "Why did the doors open the wrong way?", caption: "Why did the doors open the wrong way?", speed: 0.9, hold: 1.2, sources: ["court", "mb1996"] },
    { id: "w3", text: "And how had a place like that passed every inspection?", caption: "And how had a place like that passed every inspection?", speed: 0.9, hold: 2.0, sources: ["wiki2001", "gma2014"] },
    { id: "w4", text: "The answers began years before that night.", caption: "The answers began years before that night.", speed: 0.9, hold: 1.5, sources: ["ca2005", "philstar2010"] },
    { id: "b1", text: `Before it was Ozone, the building near the corner of ${TIMOG} and ${MORATO} was a jazz club, called Birdland.`, caption: "Before it was Ozone, the building near the corner of Timog and Tomas Morato was a jazz club, called Birdland.", speed: 0.95, hold: 0.8, sources: ["flip", "ca2005", "philstar2010"] },
    { id: "b6", text: "In nineteen ninety, the jazz stopped. A new company was set up to turn the building into a disco.", caption: "In 1990, the jazz stopped. A new company was set up to turn the building into a disco.", speed: 0.95, hold: 0.8, sources: ["wiki", "flip", "ca2005"] },
    { id: "b9", text: `On its founding papers was a man who never sat in on a single board meeting. ${CHUA}… brother-in-law of the jazz club's owner, ${PUA}.`, caption: "On its founding papers was a man who never sat in on a single board meeting: Alfredo Chua, brother-in-law of the jazz club's owner, Serafin Pua.", speed: 0.95, hold: 0.8, sources: ["ca2005"] },
    { id: "b10", text: `${CH} later told a court why he had agreed. Using his name… was supposed to bring good luck.`, caption: "Chua later told a court why he had agreed: using his name was supposed to bring good luck.", speed: 0.92, hold: 2.2, sources: ["ca2005"] },
    { id: "b12", text: "Ozone opened in nineteen ninety-one. By the mid-nineties, it was where students came to dance.", caption: "Ozone opened in 1991. By the mid-nineties, it was where students came to dance.", speed: 0.95, hold: 0.8, sources: ["ca2005", "wiki", "esquire"] },
    { id: "p2", text: "When it was built, and again when it was renovated, the city engineer's office signed off. Two building permits… and a certificate of occupancy.", caption: "When it was built, and again when it was renovated, the city engineer's office signed off: two building permits, and a certificate of occupancy.", speed: 0.95, hold: 0.9, sources: ["gma2014", "philstar2007", "inqbefore"] },
    { id: "p3", text: "The city's own safety engineer later said what that paper allowed. Thirty-five people.", caption: "The city's own safety engineer later said what that paper allowed: 35 people.", speed: 0.93, hold: 2.5, sources: ["ap"] },
    { id: "p7", text: "And the doors in the club all swung the same way. Inward.", caption: "And the doors in the club all swung the same way. Inward.", speed: 0.92, hold: 2.6, sources: ["court", "roamer", "inqdoor"] },
    { id: "p8", text: "A former waiter later explained why. The owners, he said, believed it was good feng shui.", caption: "A former waiter later explained why. The owners, he said, believed it was good feng shui.", speed: 0.95, hold: 0.5, sources: ["inqdoor"] },
    { id: "p9", text: "It would bring the money in.", caption: "“It would bring the money in.”", speed: 0.88, hold: 2.6, sources: ["inqdoor"] },
    { id: "p10", text: "There were no sprinklers. The fire extinguishers, the trial court found, were defective.", caption: "There were no sprinklers. The fire extinguishers, the trial court found, were defective.", speed: 0.94, hold: 1.0, sources: ["wiki2001"] },
    { id: "p11", text: "And in nineteen ninety-five, the city gave Ozone a certificate of annual inspection. Prosecutors would later call the papers behind it inadequate… and improper.", caption: "And in 1995, the city gave Ozone a certificate of annual inspection. Prosecutors would later call the papers behind it inadequate and improper.", speed: 0.94, hold: 1.2, sources: ["wiki2001"] },
    { id: "p13", text: "Every paper said yes.", caption: "Every paper said yes.", speed: 0.85, hold: 2.5, sources: ["gma2014", "wiki2001"] },
  ],
};
