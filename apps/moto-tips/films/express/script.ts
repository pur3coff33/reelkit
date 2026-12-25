// Film 13: why are motorcycles kept off expressways? (R3, NMAX). Facts: .state/moto/facts/express.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.9, say: "Bakit bawal ang motor | sa expressway? | Hindi naman bawal. | Basta | four hundred c-c pataas.", cap: "Bakit *bawal* ang motor|sa *expressway?*|Hindi naman bawal.|Basta|*400 cc* pataas." },
  { id: "uwi", gap: 1, say: "'Yung Yamaha R three, | porma, pangkarera. | Three twenty-one c-c. | Uwi.", cap: "'Yung *Yamaha R3,*|porma, *pangkarera.*|*321 cc.*|*Uwi.*" },
  { id: "kulang", gap: 1.1, say: "Eh three ninety-nine? | Uwi din. | Isang c-c lang ang kulang. | Wala pang kalahating kutsarita.", cap: "Eh *399?*|*Uwi* din.|*Isang* *cc* lang ang kulang.|Wala pang kalahating *kutsarita.*" },
  { id: "nmax", gap: 1.1, say: "'Yung N-max mo, | one fifty-five. | Huwag ka nang magtanong.", cap: "'Yung *NMAX* mo,|*155.*|Huwag ka nang *magtanong.*" },
  { id: "korte", gap: 1, say: "Umabot pa 'yan sa Supreme Court. | Sabi ng korte, | kahit bata, alam | na magkaiba | ang motor at kotse.", cap: "Umabot pa 'yan sa *Supreme Court.*|Sabi ng korte,|kahit *bata,* alam|na *magkaiba*|ang motor at kotse." },
  { id: "void", gap: 0.8, say: "Binasura pa nga ng korte | 'yung unang four hundred c-c rule. | Walang kapangyarihan ang gumawa. | Bumalik, | ibang ahensya na.", cap: "*Binasura* pa nga ng korte|'yung *unang* *400 cc* rule.|Walang *kapangyarihan* ang gumawa.|Bumalik,|*ibang ahensya* na." },
  { id: "bakit", gap: 1.3, say: "Eh bakit four hundred? | Bakit hindi three fifty? | Hinanap namin | ang opisyal na paliwanag. | Wala kaming nakita.", cap: "Eh bakit *400?*|Bakit hindi *350?*|*Hinanap* namin|ang opisyal na paliwanag.|*Wala* kaming nakita." },
  { id: "bansa", gap: 0.7, say: "Sa Japan, | lampas one twenty-five, pwede na. | Sa Malaysia, | pwede, | libre pa ang toll. | Sa Vietnam, | bawal lahat.", cap: "Sa *Japan,*|lampas *125,* pwede na.|Sa *Malaysia,*|pwede,|*libre* pa ang toll.|Sa *Vietnam,*|*bawal* lahat." },
  { id: "cebu", gap: 0.7, say: "Dito sa atin, | may isang pumapayag. | C-C-lex sa Cebu. | One ten c-c, | pasok.", cap: "Dito sa atin,|may *isang* pumapayag.|*CCLEX* sa *Cebu.*|*110 cc,*|*pasok.*" },
  { id: "ligaw", gap: 1.2, say: "Sa Cavitex, twenty twenty-three, | two hundred seventy-three ang naharang | sa isang buwan. | Eighty-three percent, | naligaw daw.", cap: "Sa *Cavitex,* *2023,*|*273* ang naharang|sa *isang buwan.*|*83%,*|*naligaw* daw." },
  { id: "papel", gap: 0.9, say: "Kaya tingnan mo ang papel. | 'Yung totoong c-c. | Hindi 'yung nasa sticker.", cap: "Kaya tingnan mo ang *papel.*|'Yung *totoong* *cc.*|Hindi 'yung nasa *sticker.*" },
  { id: "hoy", gap: 2.8, say: "Hoy! | 'Yung manok, | zero c-c. | Paano nakapasok 'yan?", cap: "*Hoy!*|'Yung *manok,*|*0 cc.*|Paano *nakapasok* 'yan?" },
];
