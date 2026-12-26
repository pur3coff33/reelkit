// "Bakit parang mabagal na ang otsenta kapag matagal ka nang tumatakbo?" Speed adaptation and stopping distance. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.4, say: "Bakit parang mabagal na | ang otsenta | kapag matagal ka nang tumatakbo?", cap: "Bakit parang *mabagal* na|ang *80*|kapag *matagal* ka nang tumatakbo?" },
  { id: "kape", gap: 0.5, say: "Otsenta. | Nagkakape pa ang manok.", cap: "*80.*|*Nagkakape* pa ang manok." },
  { id: "preno", gap: 0.7, say: "Tapos, may pusa. | Preno!", cap: "Tapos, may *pusa.*|*Preno!*" },
  { id: "lampas", gap: 1.2, say: "Lampas sa kwek-kwek. | Lampas sa court. | Kabilang barangay na.", cap: "Lampas sa *kwek-kwek.*|Lampas sa *court.*|*Kabilang barangay* na." },
  { id: "tabo", gap: 0.8, say: "Parang unang tabo sa umaga. | Ang lamig! | Sa ikasampu, | wala na. | Nasanay ka lang.", cap: "Parang *unang tabo* sa umaga.|Ang *lamig!*|Sa ikasampu,|wala na.|*Nasanay* ka lang." },
  { id: "sagot", gap: 0.9, say: "Ganoon ang mata mo | sa bilis. | Nasasanay. | Ang preno mo, | hindi.", cap: "Ganoon ang *mata* mo|sa bilis.|*Nasasanay.*|Ang *preno* mo,|*hindi.*" },
  // Queensland Government, stopping distances on a dry road (a family car, 1.5 s to react): 40 km/h 26 m, 80 km/h 69 m.
  { id: "layo", gap: 0.9, say: "Sa kuwarenta, | dalawampu't anim na metro bago huminto. | Sa otsenta, | animnapu't siyam.", cap: "Sa *40,*|*26 metro* bago huminto.|Sa *80,*|*69.*" },
  { id: "gawin", gap: 0.7, say: "Kaya paglabas ng highway, | huwag pakiramdam. | Speedometer.", cap: "Kaya paglabas ng highway,|*huwag* pakiramdam.|*Speedometer.*" },
  { id: "follow", gap: 1.4, say: "Follow, | at bumalik ka | sa kwek-kwek. | Anong bilis ang mabagal na sa 'yo?", cap: "*Follow,*|at bumalik ka|sa kwek-kwek.|Anong bilis ang *mabagal* na sa 'yo?" },
];
