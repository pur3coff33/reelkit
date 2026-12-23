// Part 05-answers: chapter 5, "Who Answers" (rework 2026-12-04). The owner's certificate; the first verdict (2001, two
// owners, "too light"); the money as three lines (₱150,000 ordered, at most ₱20,000 paid, Jhunie's ₱13,000 against half a
// million); the graft verdict (2014: seven engineering officials and two owners, "slapdash"); Chua acquitted, "the man
// whose name was put on the company for luck" (the payoff of chapter 1); two convicted engineers still at City Hall;
// Jhunie: "No one was jailed"; our own finding, no record of prison. Then the building: empty for nineteen years, some said
// haunted, torn down in 2015; a restaurant; its co-owner Boy Abunda asking the spirits to forgive them.
//
// What we could not find: any record that anyone convicted (2001 or 2014) served time, or of an appeal to the Supreme
// Court. The line says so as our own finding ("We found no record"), not as a fact. The ₱25 million each (2001) was a fine,
// not money for the victims: the rework leaves it out. The acquitted are four in Philstar, three in the Inquirer:
// "Others". "Haunted": Korina Sanchez's 2014 column ("Some even say…"). Jhunie is never given a pronoun.
import type { PartScript } from "../../parts";

const OCAMPO = "[Hermilo Ocampo](/ɛɾmˈilo okˈampo/)", OC = "[Ocampo](/okˈampo/)", NG = "[Ramon Ng](/ɹamˈon ˈɛŋ/)", NG1 = "[Ng](/ˈɛŋ/)";
const CHUA = "[Alfredo Chua](/alfɹˈɛdo tʃˈuːa/)", JHUNIE = "[Jhunie](/dʒˈuːni/)", JM = "[Jhunie](/dʒˈuːni/) [Mallari](/maljˈaɾi/)";
const ABUNDA = "[Boy Abunda](/bˈɔɪ abˈunda/)", AB = "[Abunda](/abˈunda/)";

export const SCRIPT: PartScript = {
  id: "05-answers",
  title: "Who Answers",
  intro: 4.0,
  tail: 2.0,
  lines: [
    { id: "e1", text: "A hundred and sixty-two people were dead. Someone would have to answer for it.", caption: "162 people were dead. Someone would have to answer for it.", speed: 0.9, hold: 1.0, sources: ["wiki"] },
    { id: "e2", text: `The owner's answer came the next day. The club, ${OCAMPO} said, had a fire safety certificate.`, caption: "The owner's answer came the next day. The club, Hermilo Ocampo said, had a fire safety certificate.", speed: 0.95, hold: 1.4, sources: ["ap"] },
    { id: "e6", text: `Five years later, a court found two of the owners, ${OC} and ${NG}, guilty of reckless imprudence.`, caption: "Five years later, a court found two of the owners, Ocampo and Ramon Ng, guilty of reckless imprudence.", speed: 0.95, hold: 0.5, sources: ["philstar2001", "philstar2014"] },
    { id: "e7", text: "Four years in prison. And for each life, the families were to get a hundred and fifty thousand pesos.", caption: "Four years in prison. And for each life, the families were to get ₱150,000.", speed: 0.92, hold: 0.8, sources: ["philstar2014", "inqmoney", "wiki"] },
    { id: "e8", text: "Some of the families said the sentence was too light.", caption: "Some of the families said the sentence was too light.", speed: 0.93, hold: 1.2, sources: ["philstar2001"] },
    { id: "e9", text: "But the money was never there. The company that ran the club had gone bankrupt.", caption: "But the money was never there. The company that ran the club had gone bankrupt.", speed: 0.95, hold: 0.8, sources: ["inqmoney"] },
    { id: "e11", text: "For each life… the families got at most twenty thousand pesos.", caption: "For each life, the families got at most ₱20,000.", speed: 0.86, hold: 2.6, sources: ["inqmoney"] },
    { id: "e13", text: `${JM} spent almost half a million pesos. The insurance paid thirteen thousand.`, caption: "Jhunie Mallari spent almost half a million pesos. The insurance paid ₱13,000.", speed: 0.92, hold: 1.6, sources: ["gma2026"] },
    { id: "e15", text: "Then, in November twenty fourteen, eighteen years after the fire, the anti-graft court ruled on the papers.", caption: "Then, in November 2014, eighteen years after the fire, the anti-graft court ruled on the papers.", speed: 0.94, hold: 0.6, sources: ["gma2014", "philstar2014", "sandiganbayan2023"] },
    { id: "e16", text: `Seven former city engineering officials were convicted of graft. So were ${OC} and ${NG1}.`, caption: "Seven former city engineering officials were convicted of graft. So were Ocampo and Ng.", speed: 0.95, hold: 0.7, sources: ["gma2014", "philstar2014"] },
    { id: "e17", text: "The permits had been approved without the inspections the law required. “There can never be,” the court wrote, “a slapdash approval of a building permit… and certificate of occupancy.”", caption: "The permits had been approved without the inspections the law required. “There can never be,” the court wrote, “a slapdash approval of a building permit and certificate of occupancy.”", speed: 0.93, hold: 1.0, sources: ["gma2014", "gma2015"] },
    { id: "e18", text: "Six to ten years in prison, each.", caption: "Six to ten years in prison, each.", speed: 0.9, hold: 0.8, sources: ["gma2015", "philstar2014"] },
    { id: "e19", text: `Others were acquitted. Among them was ${CHUA}… the man whose name was put on the company for luck.`, caption: "Others were acquitted. Among them was Alfredo Chua, the man whose name was put on the company for luck.", speed: 0.92, hold: 1.6, sources: ["philstar2014", "ca2005"] },
    { id: "e20", text: "Two of the convicted engineers were still working at City Hall.", caption: "Two of the convicted engineers were still working at City Hall.", speed: 0.93, hold: 1.4, sources: ["inqmoney", "philstar2014"] },
    { id: "e22", text: `Thirty years after the fire, ${JHUNIE} was asked whether they had found justice.`, caption: "Thirty years after the fire, Jhunie was asked whether they had found justice.", speed: 0.93, hold: 0.6, sources: ["gma2026"] },
    { id: "e23", text: "“Didn't they say we won?” … “Nothing happened. No one was jailed.”", caption: "“Didn't they say we won? Nothing happened. No one was jailed.”", speed: 0.88, hold: 1.8, sources: ["gma2026"] },
    { id: "e24", text: "We found no record that anyone convicted over Ozone… ever went to prison.", caption: "We found no record that anyone convicted over Ozone ever went to prison.", speed: 0.88, hold: 3.0, sources: ["philstar2014", "gma2026"] },
    { id: "h1", text: "The club never opened again. For almost nineteen years, the site was abandoned. Some said it was haunted.", caption: "The club never opened again. For almost nineteen years, the site was abandoned. Some said it was haunted.", speed: 0.92, hold: 1.2, sources: ["abscbn2015", "sanchez2014", "roamer"] },
    { id: "y9", text: "In twenty fifteen, it was torn down.", caption: "In 2015, it was torn down.", speed: 0.92, hold: 0.8, sources: ["abscbn2015", "rappler2015", "flip"] },
    { id: "y10", text: "The next year, a restaurant opened on the spot.", caption: "The next year, a restaurant opened on the spot.", speed: 0.94, hold: 0.5, sources: ["pep2016", "philstar2016"] },
    { id: "y11", text: `Before it opened, its co-owner, the TV host ${ABUNDA}, went there when no one was around.`, caption: "Before it opened, its co-owner, the TV host Boy Abunda, went there when no one was around.", speed: 0.95, hold: 0.6, sources: ["pep2016"] },
    { id: "y12", text: `“Quietly,” ${AB} said, “I spoke to the spirits.”`, caption: "“Quietly,” Abunda said, “I spoke to the spirits.”", speed: 0.9, hold: 0.8, sources: ["pep2016"] },
    { id: "y13", text: "“Excuse us. Forgive us… and may you bless us.”", caption: "“Excuse us. Forgive us, and may you bless us.”", speed: 0.86, hold: 3.0, sources: ["pep2016"] },
  ],
};
