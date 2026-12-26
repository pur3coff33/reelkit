// "Torque o horsepower: alin ang mag-aakyat sa 'yo sa Kennon?" A carabao against a racehorse. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Torque o horsepower? | Alin ang mag-aakyat sa 'yo | sa Kennon?", cap: "*Torque* o *horsepower?*|Alin ang mag-aakyat sa 'yo|sa *Kennon?*" },
  { id: "sulok", gap: 0.5, say: "Sa kaliwa, | ang kalabaw. | Sa kanan, | ang kabayo. | Tig-isang kariton, | tig-isang pasahero.", cap: "Sa kaliwa,|ang *kalabaw.*|Sa kanan,|ang *kabayo.*|Tig-isang kariton,|tig-isang *pasahero.*" },
  { id: "takbo", gap: 1.0, say: "At umalis na sila! | Nauna ang kabayo! | Ang layo na!", cap: "At umalis na sila!|*Nauna* ang kabayo!|Ang layo na!" },
  { id: "hinto", gap: 1.6, say: "At, | tumirik ang kabayo.", cap: "At,|*tumirik* ang kabayo." },
  { id: "kalabaw", gap: 0.9, say: "Ang kalabaw, | hindi man lang tumingin.", cap: "Ang kalabaw,|hindi man lang *tumingin.*" },
  // HP is torque times how often it is done.
  { id: "torque", gap: 0.8, say: "Ang torque, | lakas ng isang tulak. | Ang horsepower, | gaano karaming tulak | sa isang minuto.", cap: "Ang *torque,*|lakas ng *isang* tulak.|Ang *horsepower,*|gaano karaming tulak|sa isang *minuto.*" },
  { id: "panalo", gap: 0.7, say: "Kaya kalabaw ang panalo? | Hindi pa.", cap: "Kaya kalabaw ang panalo?|*Hindi pa.*" },
  { id: "sapatos", gap: 0.8, say: "Palitan natin | ang sapatos ng kabayo. | Maliit na hakbang, | pero ang dami.", cap: "Palitan natin|ang *sapatos* ng kabayo.|*Maliit* na hakbang,|pero ang *dami.*" },
  { id: "lipad", gap: 1.4, say: "Ayan na siya!", cap: "*Ayan na siya!*" },
  { id: "sagot", gap: 0.8, say: "Trick question pala. | Ang sagot: | kambyo.", cap: "Trick question pala.|Ang sagot:|*kambyo.*" },
  // Suzuki Smash 115 owner's manual ratios: 1st 26.0 to 1 at the wheel, 4th 9.5 to 1.
  { id: "gear", gap: 0.9, say: "Sa primera, | pinaparami ng gear | ang tulak sa gulong. | Halos tatlong beses | ng sa kuwarta.", cap: "Sa *primera,*|pinaparami ng gear|ang tulak sa gulong.|Halos *tatlong beses*|ng sa kuwarta." },
  { id: "gawin", gap: 0.8, say: "Kaya sa akyat, | magbaba ng kambyo | bago mabitin. | Hindi pagkatapos.", cap: "Kaya sa akyat,|magbaba ng kambyo|*bago* mabitin.|Hindi *pagkatapos.*" },
  { id: "follow", gap: 1.5, say: "Follow, | bago ka maunahan | ng kalabaw. | Ano'ng gear mo | sa pinakamatarik sa inyo?", cap: "*Follow,*|bago ka maunahan|ng kalabaw.|Ano'ng *gear* mo|sa pinakamatarik sa inyo?" },
];
