// Film 10: when did you last clean your chain? (Sniper 150). Facts: .state/moto/facts/kadena.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1.3, say: "Kelan mo huling nilinis | ang kadena mo? | Natahimik ka. | Pati kadena mo, | umiiyak.", cap: "Kelan mo huling *nilinis*|ang *kadena* mo?|*Natahimik* ka.|Pati kadena mo,|*umiiyak.*" },
  { id: "kayod", gap: 0.8, say: "Lahat ng lakas ng makina, | dito dumadaan. | Siya ang kumakayod, | ikaw ang pogi.", cap: "Lahat ng *lakas* ng makina,|*dito* dumadaan.|Siya ang *kumakayod,*|ikaw ang *pogi.*" },
  { id: "kilo", gap: 0.9, say: "Sabi sa manual, | linisin at langisan | kada one thousand kilometers. | Hindi | kada eleksyon.", cap: "Sabi sa *manual,*|*linisin* at *langisan*|kada *1,000 km.*|Hindi|kada *eleksyon.*" },
  { id: "ulan", gap: 1.1, say: "'Pag naulanan, | langisan ulit. | Ang kadena, | parang kilikili. | 'Pag napabayaan, | alam ng lahat.", cap: "'Pag *naulanan,*|langisan *ulit.*|Ang kadena,|parang *kilikili.*|'Pag napabayaan,|*alam ng lahat.*" },
  { id: "gaas", gap: 0.7, say: "Panlinis? | Huwag gasolina. | Huwag gaas. | Bawal 'yan | sa manual ng Raider.", cap: "Panlinis?|Huwag *gasolina.*|Huwag *gaas.*|*Bawal* 'yan|sa manual ng *Raider.*" },
  { id: "goma", gap: 0.8, say: "May maliliit na goma | sa loob ng kadena. | Pwede 'yang masira.", cap: "May maliliit na *goma*|sa loob ng kadena.|Pwede 'yang *masira.*" },
  { id: "brush", gap: 1.2, say: "Chain cleaner, | at malambot na brush. | Hindi 'yung toothbrush | ng kapatid mo.", cap: "*Chain cleaner,*|at *malambot* na brush.|*Hindi* 'yung toothbrush|ng *kapatid* mo." },
  { id: "lube", gap: 0.8, say: "Tapos, chain lube. | Hindi 'yung lumang langis. | Dumi na nga, | ipapahid mo pa.", cap: "Tapos, *chain lube.*|Hindi 'yung *lumang langis.*|*Dumi* na nga,|*ipapahid* mo pa." },
  { id: "luwag", gap: 1.2, say: "Sa Sniper, | ang tamang luwag, | twenty to thirty millimeters. | Sobrang luwag, | pwedeng kumalas. | Parang garter ng brief mo.", cap: "Sa *Sniper,*|ang tamang *luwag,*|*20 hanggang 30 mm.*|Sobrang luwag,|pwedeng *kumalas.*|Parang *garter* ng brief mo." },
  { id: "daliri", gap: 0.9, say: "At patayin mo ang makina! | Sa isang ospital, | fourteen ang nasugatan ang daliri | sa umiikot na kadena. | Siyam na buwan lang.", cap: "At *patayin* mo ang makina!|Sa *isang ospital,*|*14* ang nasugatan ang *daliri*|sa umiikot na kadena.|*Siyam na buwan* lang." },
  { id: "minuto", gap: 0.8, say: "Saglit lang 'yan. | Mas matagal ka pang | pumili ng filter.", cap: "*Saglit* lang 'yan.|Mas matagal ka pang|pumili ng *filter.*" },
  { id: "teka", gap: 2.8, say: "Teka. | 'Yung isa mong kadena, | ang linis, ah. | 'Yung nasa leeg.", cap: "*Teka.*|'Yung isa mong *kadena,*|ang *linis,* ah.|'Yung nasa *leeg.*" },
];
