// Film 11: how many fit in a tricycle? (TMX-style 125 with sidecar). Facts: .state/moto/facts/trike.md. See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1, say: "Ilan ang kasya | sa tricycle? | Sagot ng driver, | 'Isa pa!'", cap: "*Ilan* ang kasya|sa *tricycle?*|Sagot ng driver,|*'Isa pa!'*" },
  { id: "kyusi", gap: 0.7, say: "Sa Quezon City, | tatlong pasahero, | plus driver. | Apat lahat. | Nasa ordinansa 'yan.", cap: "Sa *Quezon City,*|*tatlong* pasahero,|plus *driver.*|*Apat* lahat.|Nasa *ordinansa* 'yan." },
  { id: "naga", gap: 0.6, say: "Sa Naga, Cebu, | anim na pasahero. | Kaya depende | kung nasaan ka.", cap: "Sa Naga, *Cebu,*|*anim* na pasahero.|Kaya depende|kung *nasaan* ka." },
  { id: "buhay", gap: 1.3, say: "Sa totoong buhay? | Dalawa sa loob. | Dalawa sa harap nila. | Dalawa sa likod. | 'Yung bubong, bakante pa. | 'Isa pa!'", cap: "Sa *totoong buhay?*|*Dalawa* sa loob.|*Dalawa* sa harap nila.|*Dalawa* sa likod.|'Yung *bubong,* bakante pa.|*'Isa pa!'*" },
  { id: "laoag", gap: 1, say: "Sa Laoag, twenty sixteen, | may nakitang sampu. | Sampu! | Barangay na 'yan.", cap: "Sa *Laoag,* *2016,*|may nakitang *sampu.*|*Sampu!*|*Barangay* na 'yan." },
  { id: "kilo", gap: 0.8, say: "'Pag anim ang sakay, | lampas six hundred kilos na lahat. | Pang-kotse na 'yan. | Hinihila | ng one twenty-five c-c.", cap: "'Pag *anim* ang sakay,|lampas *600 kilo* na lahat.|Pang-*kotse* na 'yan.|Hinihila|ng *125 cc.*" },
  { id: "kabayo", gap: 0.9, say: "Wala pang sampung horsepower. | Wala pang sampung kabayo, | hila ang buong angkan.", cap: "Wala pang *sampung* *horsepower.*|Wala pang sampung *kabayo,*|hila ang *buong angkan.*" },
  { id: "honda", gap: 1.3, say: "Nineteen seventy-four, | naglibot dito | ang mga engineer ng Honda. | May nakita silang motor. | Sakay, buong pamilya, | gulay, | manok, | at baboy.", cap: "*1974,*|naglibot dito|ang mga engineer ng *Honda.*|May nakita silang motor.|Sakay, buong *pamilya,*|*gulay,*|*manok,*|at *baboy.*" },
  { id: "gawa", gap: 0.7, say: "Kaya nineteen seventy-six, | gumawa sila ng motor | na pang-tricycle talaga.", cap: "Kaya *1976,*|gumawa sila ng motor|na *pang-tricycle* talaga." },
  { id: "biro", gap: 0.7, say: "Pero eto, hindi biro. | Mas mabigat, | mas mahaba ang hinto. | Pati preno, hirap.", cap: "Pero eto, *hindi biro.*|Mas *mabigat,*|mas *mahaba* ang hinto.|Pati *preno,* hirap." },
  { id: "multa", gap: 0.8, say: "At sa Q-C, | may multa. | One thousand hanggang five thousand. | Pati prangkisa, pwedeng mawala.", cap: "At sa *QC,*|may *multa.*|*₱1,000* hanggang *₱5,000.*|Pati *prangkisa,* pwedeng mawala." },
  { id: "puno", gap: 0.9, say: "Kaya 'pag puno na, | puno na. | May kasunod naman.", cap: "Kaya 'pag *puno* na,|*puno na.*|May *kasunod* naman." },
  { id: "teka", gap: 2.8, say: "'Kuya! | Isa pa!' | Hay. | Sige na nga. | Manok lang naman 'yan.", cap: "*'Kuya!*|*Isa pa!'*|Hay.|Sige na nga.|*Manok* lang naman 'yan." },
];
