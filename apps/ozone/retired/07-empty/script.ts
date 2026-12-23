// Part 07-empty: chapter 7, "The Empty Building". What a city does with a place where 162 people died: the burnt club
// stands for nineteen more years; a makeshift memorial of their photographs, flowers and notes goes up and is gone by
// 2014; no one rents it; people say it's haunted; a columnist calls it "a quiet, eerie monument"; there is no marker,
// while the Scout memorial outside carries a mayor's words for lives "nipped in their prime"; torn down in 2015; in 2016 a
// restaurant from a chain that's "Open 25 Hours"; its co-owner Boy Abunda went alone to ask the dead's forgiveness; thirty
// years on, almost all the officers of the victims' foundation have died ("only we are left"); no marker today.
//
// The front vs the back: shops came and went at the front of the property; the club, behind them, stood abandoned
// (ABS-CBN, 17 February 2015). The land was sold and cleared; residents told Rappler it came down a week before the 19th
// anniversary, and survivors gathered there with candles on 18 March 2015.
// Not used: a TV ghost-story crew at the site (Manila Bulletin 2020: its bot check can't be passed). Boy Abunda is given
// no pronoun: the lines quote Abunda's own words. Jhunie is never given a pronoun (see PROGRESS).
import type { PartScript } from "../../parts";

const ABUNDA = "[Boy Abunda](/bˈɔɪ abˈunda/)", AB = "[Abunda](/abˈunda/)", JM = "[Jhunie](/dʒˈuːni/) [Mallari](/maljˈaɾi/)";

export const SCRIPT: PartScript = {
  id: "07-empty",
  title: "The Empty Building",
  intro: 4.0,
  tail: 2.5,
  lines: [
    { id: "y1", text: "The fire lasted one night. The building would stand for nineteen more years.", caption: "The fire lasted one night. The building would stand for 19 more years.", speed: 0.92, hold: 1.2, sources: ["ap", "flip"] },
    { id: "y2", text: "At first, people came. They put up photographs of the dead… with flowers, and notes.", caption: "At first, people came. They put up photographs of the dead, with flowers and notes.", speed: 0.9, hold: 1.0, sources: ["sanchez2014", "flip"] },
    { id: "y3", text: "By twenty fourteen, it was all gone.", caption: "By 2014, it was all gone.", speed: 0.88, hold: 1.2, sources: ["sanchez2014", "roamer"] },
    { id: "y4", text: "Shops came and went at the front. The club itself, at the back, was never used again. Some said it was haunted.", caption: "Shops came and went at the front. The club itself, at the back, was never used again. Some said it was haunted.", speed: 0.92, hold: 1.0, sources: ["abscbn2015", "sanchez2014"] },
    { id: "y5", text: "Passing it in twenty fourteen, the journalist Korina Sanchez called it “a quiet, eerie monument”… to a tragedy that could have been prevented.", caption: "Passing it in 2014, the journalist Korina Sanchez called it “a quiet, eerie monument” to a tragedy that could have been prevented.", speed: 0.94, hold: 0.9, sources: ["sanchez2014"] },
    { id: "y6", text: "A monument with no names on it. No marker. Not one name.", caption: "A monument with no names on it. No marker. Not one name.", speed: 0.88, hold: 2.5, sources: ["roamer", "wiki"] },
    { id: "y7", text: "Right outside, the memorial to the twenty-four scouts carries a mayor's words. It honors “all those whose lives were nipped in their prime.”", caption: "Right outside, the memorial to the 24 scouts carries a mayor's words. It honors “all those whose lives were nipped in their prime.”", speed: 0.92, hold: 1.0, sources: ["plaque2014", "scouts"] },
    { id: "y8", text: "For the hundred and sixty-two… nothing.", caption: "For the 162, nothing.", speed: 0.84, hold: 3, sources: ["roamer", "wiki"] },
    { id: "y9", text: "The land was sold. In March twenty fifteen, a week before the nineteenth anniversary, the building was torn down.", caption: "The land was sold. In March 2015, a week before the 19th anniversary, the building was torn down.", speed: 0.93, hold: 1.0, sources: ["abscbn2015", "rappler2015", "flip"] },
    { id: "y9a", text: "On the anniversary, survivors and families came anyway… with candles.", caption: "On the anniversary, survivors and families came anyway, with candles.", speed: 0.9, hold: 1.4, sources: ["rappler2015"] },
    { id: "y10", text: "The next year, a restaurant opened on the spot. It belonged to a chain whose slogan is “Open twenty-five hours.”", caption: "The next year, a restaurant opened on the spot. It belonged to a chain whose slogan is “Open 25 Hours.”", speed: 0.94, hold: 1.0, sources: ["pep2016", "philstar2016"] },
    { id: "y11", text: `Before it opened, its co-owner, the TV host ${ABUNDA}, went there when no one was around.`, caption: "Before it opened, its co-owner, the TV host Boy Abunda, went there when no one was around.", speed: 0.93, hold: 0.5, sources: ["pep2016"] },
    { id: "y12", text: `“Quietly,” ${AB} said, “I spoke to the spirits.”`, caption: "“Quietly,” Abunda said, “I spoke to the spirits.”", speed: 0.9, hold: 0.8, sources: ["pep2016"] },
    { id: "y13", text: "“Excuse us. Forgive us… and may you bless us.”", caption: "“Excuse us. Forgive us, and may you bless us.”", speed: 0.84, hold: 1.6, sources: ["pep2016"] },
    { id: "y14", text: `The company, ${AB} said, had nothing to do with Ozone. And still, at that address, someone asked to be forgiven.`, caption: "The company, Abunda said, had nothing to do with Ozone. And still, at that address, someone asked to be forgiven.", speed: 0.9, hold: 1.8, sources: ["pep2016"] },
    { id: "y15", text: `Thirty years on, the foundation the families formed is dwindling. “Almost all our officers have died,” ${JM} says.`, caption: "30 years on, the foundation the families formed is dwindling. “Almost all our officers have died,” Jhunie Mallari says.", speed: 0.92, hold: 0.7, sources: ["gma2026", "flip"] },
    { id: "y16", text: "“It's only us left now.”", caption: "“It's only us left now.”", speed: 0.86, hold: 2.8, sources: ["gma2026"] },
    { id: "y17", text: "A restaurant stands on the spot today. There's no marker… nothing to tell anyone what happened there.", caption: "A restaurant stands on the spot today. There's no marker, nothing to tell anyone what happened there.", speed: 0.88, hold: 3.0, sources: ["flip", "wiki"] },
  ],
};
