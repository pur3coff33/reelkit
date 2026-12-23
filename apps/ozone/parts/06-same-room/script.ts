// Part 06-same-room: chapter 6, "The Same Room", the last (rework 2026-12-04). New Year's night 2026, Le Constellation, a
// basement bar in Crans-Montana, compressed: sparklers, a foam ceiling alight in 68 seconds, more people than allowed, an
// exit blocked with a bar stool, a narrowed staircase and, at the top, the only open door: it opened inward. 41 dead, half
// under 18. "Thirty years apart… the same room." Back on Timog: the Scout memorial's plaque, and for the 162 nothing; the
// families' foundation dwindling, "It's only us left now"; two rhetorical questions; look at which way the door opens; 162
// never came home (the cold open's line, closing the film).
//
// Sources: `crans` (Wikipedia, read in full), `bluewin2026` (the prosecutor's files via the NZZ: the counts, the bar
// stool, the inward door), `plaque2014` (the plaque's words), `scouts`. The staircase "apparently narrowed": Wikipedia only
// says renovation photos suggest it. The questions are rhetorical and claim nothing the sources don't hold: the door
// opened inward against the code (court), and the permits were approved without the required inspections (gma2014/2015).
import type { PartScript } from "../../parts";

const CONST = "[Le Constellation](/lə kɔnstɛlasjˈɔn/)", CRANS = "[Crans-Montana](/kɹˈɑn mɔntˈɑna/)";
const TIMOG = "[Timog](/timˈoɡ/)", JM = "[Jhunie](/dʒˈuːni/) [Mallari](/maljˈaɾi/)";

export const SCRIPT: PartScript = {
  id: "06-same-room",
  title: "The Same Room",
  intro: 4.0,
  tail: 9.0,
  lines: [
    { id: "z1", text: `On the first night of twenty twenty-six, in ${CRANS}, a ski town in the Swiss Alps, a basement bar called ${CONST} was full of young people.`, caption: "On the first night of 2026, in Crans-Montana, a ski town in the Swiss Alps, a basement bar called Le Constellation was full of young people.", speed: 0.95, hold: 0.8, sources: ["crans"] },
    { id: "z2", text: "Staff held up champagne bottles fitted with sparklers. The sparks reached the ceiling.", caption: "Staff held up champagne bottles fitted with sparklers. The sparks reached the ceiling.", speed: 0.95, hold: 0.5, sources: ["crans"] },
    { id: "z3", text: "It was lined with foam.", caption: "It was lined with foam.", speed: 0.9, hold: 0.8, sources: ["crans"] },
    { id: "z4", text: "Sixty-eight seconds later, the whole ceiling was burning.", caption: "68 seconds later, the whole ceiling was burning.", speed: 0.95, hold: 1.0, sources: ["crans"] },
    { id: "z5", text: "There were more people inside than the bar was allowed to hold. One emergency exit was blocked… with a bar stool.", caption: "There were more people inside than the bar was allowed to hold. One emergency exit was blocked with a bar stool.", speed: 1.0, hold: 0.6, sources: ["bluewin2026"] },
    { id: "z6", text: "That left one way out: up a staircase that had apparently been narrowed… and through the only open door at the top.", caption: "That left one way out: up a staircase that had apparently been narrowed, and through the only open door at the top.", speed: 1.0, hold: 0.5, sources: ["crans", "bluewin2026"] },
    { id: "z7", text: "It opened inward.", caption: "It opened inward.", speed: 0.86, hold: 2.8, sources: ["bluewin2026"] },
    { id: "z8", text: "Forty-one people died. Half of them were under eighteen.", caption: "41 people died. Half of them were under 18.", speed: 0.86, hold: 3.0, sources: ["crans"] },
    { id: "z10", text: "Thirty years apart… the same room. Young people celebrating, more of them than the room was allowed to hold.", caption: "Thirty years apart, the same room. Young people celebrating, more of them than the room was allowed to hold.", speed: 0.92, hold: 0.5, sources: ["crans", "bluewin2026", "ap", "wiki"] },
    { id: "z11", text: "A ceiling that caught. A fire exit no one could use. And one door, opening the wrong way.", caption: "A ceiling that caught. A fire exit no one could use. And one door, opening the wrong way.", speed: 0.92, hold: 2.0, sources: ["crans", "bluewin2026", "flip", "ap", "court"] },
    { id: "y7", text: `Back on ${TIMOG}, in the roundabout outside the old club, stands a memorial to twenty-four scouts, killed in a plane crash in nineteen sixty-three. Its plaque honors “all those whose lives were nipped in their prime.”`, caption: "Back on Timog, in the roundabout outside the old club, stands a memorial to 24 scouts, killed in a plane crash in 1963. Its plaque honors “all those whose lives were nipped in their prime.”", speed: 0.93, hold: 1.0, sources: ["scouts", "plaque2014"] },
    { id: "y8", text: "For the hundred and sixty-two… there is no marker at all.", caption: "For the 162, there is no marker at all.", speed: 0.86, hold: 2.8, sources: ["wiki", "roamer"] },
    { id: "y15", text: `Thirty years on, the foundation the families formed is dwindling. “Almost all our officers have died,” ${JM} says.`, caption: "Thirty years on, the foundation the families formed is dwindling. “Almost all our officers have died,” Jhunie Mallari says.", speed: 0.92, hold: 0.8, sources: ["gma2026", "flip"] },
    { id: "y16", text: "“It's only us left now.”", caption: "“It's only us left now.”", speed: 0.86, hold: 3.0, sources: ["gma2026"] },
    { id: "r1", text: "Would they have come home, if the door had opened outward?", caption: "Would they have come home, if the door had opened outward?", speed: 0.88, hold: 1.2, sources: ["court"] },
    { id: "r2", text: "If someone had inspected the building… before signing its papers?", caption: "If someone had inspected the building before signing its papers?", speed: 0.88, hold: 2.4, sources: ["gma2014", "gma2015"] },
    { id: "z22", text: "The next time you're in a crowded room, find the way out… and look at which way the door opens.", caption: "The next time you're in a crowded room, find the way out, and look at which way the door opens.", speed: 0.9, hold: 2.0, sources: ["court"] },
    { id: "z23", text: "A hundred and sixty-two people went out on a Monday night… and never came home.", caption: "162 people went out on a Monday night, and never came home.", speed: 0.84, hold: 3.0, sources: ["wiki", "esquire"] },
  ],
};
