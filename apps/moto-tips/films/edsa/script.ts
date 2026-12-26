// "1000cc o Mio: sino ang unang makakauwi sa EDSA?" The hare, the turtle and a rush hour. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Isang libong c-c o Mio? | Sino ang unang makakauwi | sa EDSA?", cap: "*1000cc* o *Mio?*|Sino ang *unang* makakauwi|sa *EDSA?*" },
  { id: "kuneho", gap: 0.7, say: "Ang kuneho, | dalawang daang horsepower. | Ang pagong, | may dalang ulam.", cap: "Ang *kuneho,*|*200* horsepower.|Ang *pagong,*|may dalang *ulam.*" },
  { id: "berde", gap: 1.5, say: "Berde na!", cap: "*Berde* na!" },
  { id: "tapos", gap: 0.9, say: "Sampung metro. | Tapos na ang karera.", cap: "*Sampung metro.*|Tapos na ang karera." },
  { id: "init", gap: 0.9, say: "Ang makina niya, | kumukulo. | Ang hita niya, | lechon.", cap: "Ang makina niya,|*kumukulo.*|Ang hita niya,|*lechon.*" },
  // TomTom Traffic Index, Metro Manila: evening rush 13.8 km/h.
  { id: "bilis", gap: 0.8, say: "Kapag rush hour sa gabi, | ang takbo sa Metro Manila, | trese punto otsong kilometro kada oras.", cap: "Kapag *rush hour* sa gabi,|ang takbo sa Metro Manila,|*13.8 km* kada oras." },
  { id: "ref", gap: 0.9, say: "Parang bumili ka | ng ref na pang-hotel, | para sa isang itlog.", cap: "Parang bumili ka|ng ref na pang-*hotel,*|para sa *isang itlog.*" },
  { id: "sagot", gap: 0.9, say: "Kaya ang sagot? | Halos sabay sila. | Sa trese, walang gumagamit | ng dalawang daang horsepower.", cap: "Kaya ang sagot?|*Halos sabay* sila.|Sa trese, *walang* gumagamit|ng *200* horsepower." },
  { id: "panalo", gap: 0.9, say: "Ang mas magaan, | mas malamig, | mas tipid sa gas, | siya ang hindi pagod.", cap: "Ang mas *magaan,*|mas *malamig,*|mas tipid sa *gas,*|siya ang hindi pagod." },
  { id: "ulam", gap: 1.0, say: "Mainit pa | ang ulam.", cap: "*Mainit* pa|ang ulam." },
  { id: "follow", gap: 1.5, say: "Follow, | habang nasa trapik ka. | Ilang oras ka kanina?", cap: "*Follow,*|habang nasa trapik ka.|*Ilang oras* ka kanina?" },
];
