// "Isang bote lang, magmomotor ka pa?" Drink driving on a motorcycle: the limit is zero, a car's is not. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Isang bote lang, | magmomotor ka pa?", cap: "*Isang bote* lang,|*magmomotor* ka pa?" },
  { id: "bilang", gap: 0.6, say: "Kung kotse ang dala mo, | may palugit ang batas. | Kung motor, | iba ang bilang. | Mamaya, sasabihin ko.", cap: "Kung *kotse* ang dala mo,|may *palugit* ang batas.|Kung *motor,*|iba ang *bilang.*|Mamaya, sasabihin ko." },
  { id: "tayo", gap: 0.5, say: "Ang motor, | hindi tatayo mag-isa. | Utak mo | ang bumabalanse.", cap: "Ang motor,|hindi *tatayo* mag-isa.|*Utak mo*|ang bumabalanse." },
  { id: "ping", gap: 0.9, say: "Eh ang alak, | parang mahinang signal. | Preno! | Loading.", cap: "Eh ang *alak,*|parang mahinang *signal.*|*Preno!*|*Loading…*" },
  // NHTSA DOT HS 810 877: slower to react at BAC .05 and .08 than sober, on a closed track.
  { id: "test", gap: 0.6, say: "Sinubukan 'yan sa track. | Kahit kaunti lang ang inom, | huli na umiwas.", cap: "*Sinubukan* 'yan sa track.|Kahit *kaunti* lang ang inom,|*huli na* umiwas." },
  { id: "lakad", gap: 1.6, say: "Lakad nga nang diretso. | 'Yung manok, pasado. | Ikaw, | kausap mo 'yung poste.", cap: "Lakad nga nang *diretso.*|'Yung manok, *pasado.*|Ikaw,|kausap mo 'yung *poste.*" },
  // IRR of RA 10586: private cars above 0.05%, motorcycles anything above 0.0%.
  { id: "zero", gap: 0.8, say: "Sa kotse, | hanggang point zero five. | Sa motor, | zero. | Kahit isang bote, | huli ka.", cap: "Sa *kotse,*|hanggang *0.05%.*|Sa *motor,*|*zero.*|Kahit *isang bote,*|*huli* ka." },
  // RA 10586 sec. 12: with nobody hurt, three months in jail and a fine from 20,000 pesos.
  { id: "multa", gap: 0.7, say: "Tatlong buwang kulong, | at multang bente mil pataas. | Matulog ka na lang | sa sahig ng pinsan mo.", cap: "*Tatlong buwang* kulong,|at multang *₱20,000* pataas.|*Matulog* ka na lang|sa sahig ng pinsan mo." },
  { id: "follow", gap: 1.4, say: "Follow, para sa batas | na hindi itinuro sa'yo. | Sino ang driver n'yo | sa New Year?", cap: "*Follow,* para sa batas|na hindi itinuro sa'yo.|Sino ang *driver* n'yo|sa *New Year?*" },
];
