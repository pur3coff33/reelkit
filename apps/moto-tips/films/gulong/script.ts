// "Ilang taon na ang gulong mo?" The last four digits after DOT are its week and year. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Ilang taon na | ang gulong mo? | Hindi mo alam, 'no?", cap: "*Ilang taon* na|ang *gulong* mo?|Hindi mo alam, 'no?" },
  { id: "kapal", gap: 0.7, say: "Makapal pa ang ukit. | Mukhang bago. | Pero sa basang kalsada, | parang sabon.", cap: "*Makapal* pa ang ukit.|Mukhang *bago.*|Pero sa *basang* kalsada,|parang *sabon.*" },
  { id: "bday", gap: 0.7, say: "May birthday 'yan. | At nakasulat mismo | sa gulong mo.", cap: "May *birthday* 'yan.|At *nakasulat* mismo|sa gulong mo." },
  { id: "pandesal", gap: 0.6, say: "Ang goma, | parang pandesal. | Sa umaga, malambot. | Pagkalipas ng tatlong araw, | pamukpok na ng pako.", cap: "Ang *goma,*|parang *pandesal.*|Sa umaga, *malambot.*|Pagkalipas ng tatlong araw,|*pamukpok* na ng pako." },
  { id: "tigas", gap: 0.6, say: "Tumitigas ang goma | kahit nakaparada lang. | Ang matigas, | hindi na kumakapit | sa kalsada.", cap: "*Tumitigas* ang goma|kahit *nakaparada* lang.|Ang matigas,|hindi na *kumakapit*|sa kalsada." },
  { id: "throwback", gap: 1.6, say: "Throwback twenty sixteen. | Ang payat mo pa. | 'Yung gulong mo, | nandoon na.", cap: "*Throwback 2016.*|Ang *payat* mo pa.|'Yung gulong mo,|*nandoon na.*" },
  { id: "dot", gap: 0.6, say: "Hanapin ang D-O-T. | Huling apat na numero. | Thirty-five, | ika-tatlumpu't limang linggo. | Twenty-two, | taong twenty twenty-two.", cap: "Hanapin ang *DOT.*|*Huling apat* na numero.|*35,*|ika-35 na *linggo.*|*22,*|*taong 2022.*" },
  // Michelin: a professional check every year after five years of use; replace at ten years from manufacture whatever the tread.
  { id: "palit", gap: 0.7, say: "Limang taon na? | Ipasuri mo taon-taon. | Sampung taon? | Palitan na, | kahit makapal pa.", cap: "*5 taon* na?|*Ipasuri* mo taon-taon.|*10 taon?*|*Palitan* na,|kahit makapal pa." },
  { id: "follow", gap: 1.4, say: "Follow, tapos silipin mo na. | Anong apat na numero | ang nakita mo?", cap: "*Follow,* tapos *silipin* mo na.|Anong *apat na numero*|ang nakita mo?" },
];
