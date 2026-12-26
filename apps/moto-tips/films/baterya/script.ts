// "Nagbakasyon ka lang, ayaw nang umandar?" Small drains on a parked battery. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Nagbakasyon ka lang, | bakit ayaw nang umandar | ng motor mo?", cap: "*Nagbakasyon* ka lang,|bakit *ayaw nang umandar*|ng motor mo?" },
  { id: "klik", gap: 0.7, say: "Klik. | Klik. | Klik. | Bibili ka na naman | ng bagong baterya? | Teka muna.", cap: "*Klik.*|*Klik.*|*Klik.*|Bibili ka na naman|ng *bagong baterya?*|*Teka* muna." },
  { id: "kain", gap: 0.7, say: "May kumakain diyan | habang wala ka.", cap: "May *kumakain* diyan|habang *wala* ka." },
  { id: "timba", gap: 0.6, say: "Ang baterya, | parang timbang may butas. | Walang gumagamit, | pero nauubos.", cap: "Ang *baterya,*|parang timbang *may butas.*|Walang gumagamit,|pero *nauubos.*" },
  // Yuasa's example: a 30 mA draw takes about half of a battery in 12 days.
  { id: "higop", gap: 0.7, say: "Alarm. | G-P-S. | Relo sa panel. | Kaunti lang ang higop, | pero bente-kuwatro oras.", cap: "*Alarm.*|*GPS.*|*Relo* sa panel.|*Kaunti* lang ang higop,|pero *24 oras.*" },
  { id: "tulak", gap: 1.6, say: "Itulak natin! | Eh automatic 'yan. | Aabot kayo ng Bulacan, | hindi pa rin 'yan aandar.", cap: "*Itulak* natin!|Eh *automatic* 'yan.|Aabot kayo ng *Bulacan,*|hindi pa rin 'yan aandar." },
  { id: "negative", gap: 0.6, say: "Bago umalis nang matagal, | tanggalin ang negative. | 'Yung itim. | Unang tatanggalin, | huling ikakabit.", cap: "Bago umalis nang *matagal,*|tanggalin ang *negative.*|'Yung *itim.*|*Unang* tatanggalin,|*huling* ikakabit." },
  { id: "takbo", gap: 0.8, say: "Nasa bahay ka lang? | Itakbo mo linggo-linggo. | Hindi sapat | ang idle sa garahe.", cap: "Nasa bahay ka lang?|*Itakbo* mo linggo-linggo.|*Hindi sapat*|ang *idle* sa garahe." },
  { id: "follow", gap: 1.4, say: "Follow, bago ka gumastos. | Ilang araw nang nakatengga | ang motor mo?", cap: "*Follow,* bago ka gumastos.|*Ilang araw* nang nakatengga|ang motor mo?" },
];
