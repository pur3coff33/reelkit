// Part 01-graduation: chapter 2, "Graduation Night" (rework 2026-12-04). Monday 18 March 1996: the end of the school year,
// Fire Prevention Month (one line), a half-price promotion; Sherilyn Bruan (18) walking in the only way in; the room
// packed by eight or nine; Jhunie Mallari with a cousin and friends, who would lose seventeen of them; by midnight about
// 390 people in a room approved for 35. Then the first silent re-enactment (g10's hold): the party at its height, the
// club's track, the camera through the crowd to the booth.
//
// Jhunie Mallari is a man (photos; "Kuya Jhunie"); the narration names him rather than using pronouns.
import type { PartScript } from "../../parts";

const JHUNIE = "[Jhunie](/dʒˈuːni/) [Mallari](/maljˈaɾi/)", BRUAN = "Sherilyn [Bruan](/bɹuˈan/)";

export const SCRIPT: PartScript = {
  id: "01-graduation",
  title: "Graduation Night",
  intro: 4.0,
  tail: 0.5,
  lines: [
    { id: "g0", text: "Earlier that evening.", caption: "Earlier that evening.", speed: 0.9, hold: 1.5, sources: ["esquire"] },
    { id: "g2", text: "The school year was ending. All over the city, students were celebrating their graduation.", caption: "The school year was ending. All over the city, students were celebrating their graduation.", speed: 0.95, hold: 0.8, sources: ["upi", "wiki"] },
    { id: "g1a", text: "In the Philippines, March is Fire Prevention Month.", caption: "In the Philippines, March is Fire Prevention Month.", speed: 0.93, hold: 1.4, sources: ["flip"] },
    { id: "g3", text: "That night, Ozone was running a promotion. Half off the entrance… and half off the drinks.", caption: "That night, Ozone was running a promotion: half off the entrance, and half off the drinks.", speed: 0.96, hold: 1.0, sources: ["upi", "esquire"] },
    { id: "g4", text: `${BRUAN} was eighteen.`, caption: "Sherilyn Bruan was eighteen.", speed: 0.92, hold: 0.6, sources: ["esquire"] },
    { id: "g5", text: "She went in from the street through a door, down a long hallway, and through another door, into the club. There was a semi-circular bar, off to one side.", caption: "She went in from the street through a door, down a long hallway, and through another door, into the club. There was a semi-circular bar, off to one side.", speed: 0.95, hold: 0.6, sources: ["esquire"] },
    { id: "g5b", text: "Across the room was the dance floor, and in front of it, the DJ booth. Mezzanines ran halfway up the walls.", caption: "Across the room was the dance floor, and in front of it, the DJ booth. Mezzanines ran halfway up the walls.", speed: 0.95, hold: 0.8, sources: ["flip", "ca2005", "inqbefore"] },
    { id: "f18", text: "The walls around the DJ booth were lined with acoustic foam. The ceiling, reportedly, was covered in egg cartons.", caption: "The walls around the DJ booth were lined with acoustic foam. The ceiling, reportedly, was covered in egg cartons.", speed: 0.95, hold: 1.4, sources: ["flip"] },
    { id: "p5", text: "There was a fire exit, beside a VIP room. But a new building had gone up next door… and blocked it.", caption: "There was a fire exit, beside a VIP room. But a new building had gone up next door, and blocked it.", speed: 0.95, hold: 1.0, sources: ["flip", "ap"] },
    { id: "g5a", text: "The hallway everyone came in by… would be the only way out.", caption: "The hallway everyone came in by would be the only way out.", speed: 0.9, hold: 2.2, sources: ["ap", "court"] },
    { id: "g6", text: "On a Monday night, by eight or nine o'clock, the place was already packed.", caption: "On a Monday night, by eight or nine o'clock, the place was already packed.", speed: 0.96, hold: 1.0, sources: ["esquire"] },
    { id: "g7", text: `${JHUNIE} had just finished high school, and came with a cousin… and friends.`, caption: "Jhunie Mallari had just finished high school, and came with a cousin and friends.", speed: 0.93, hold: 1.0, sources: ["gma2026"] },
    { id: "g7a", text: "[Jhunie](/dʒˈuːni/) remembers three doors on the way in. The second opened onto a small lobby, where you paid.", caption: "Jhunie remembers three doors on the way in. The second opened onto a small lobby, where you paid.", speed: 0.95, hold: 0.8, sources: ["gma2026"] },
    { id: "g8", text: "[Jhunie](/dʒˈuːni/) would lose seventeen friends that night.", caption: "Jhunie would lose 17 friends that night.", speed: 0.84, hold: 2.8, sources: ["gma2026"] },
    { id: "g9", text: "By midnight, there were about three hundred and fifty customers inside… and forty staff.", caption: "By midnight, there were about 350 customers inside, and 40 staff.", speed: 0.95, hold: 0.8, sources: ["ap"] },
    { id: "g10", text: "In a room the city had approved for thirty-five.", caption: "In a room the city had approved for 35.", speed: 0.9, hold: 65, sources: ["ap"] },
  ],
};
