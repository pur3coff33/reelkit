// "Naka-lock ang motor mo. Pero saan?" A heist film where the lock works and the motorcycle still goes. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Naka-lock ang motor mo. | Pero saan?", cap: "*Naka-lock* ang motor mo.|Pero *saan?*" },
  { id: "plano", gap: 0.6, say: "Alas-tres ng umaga. | Dalawang lalaki. | Isang plano.", cap: "Alas-*tres* ng umaga.|*Dalawang* lalaki.|Isang *plano.*" },
  { id: "cone", gap: 0.7, say: "Ikinandado niya | sa traffic cone.", cap: "Ikinandado niya|sa *traffic cone.*" },
  { id: "buhat", gap: 1.8, say: "Binuhat nila. | Pati cone.", cap: "*Binuhat* nila.|*Pati* cone." },
  // Philippine National Police Highway Patrol Group, January to June 2025: 964 motorcycles stolen.
  { id: "bilang", gap: 0.9, say: "Unang kalahati ng dalawang libo dalawampu't lima: | siyam na raan animnapu't apat | na motor ang ninakaw.", cap: "Unang kalahati ng *2025:*|*964*|na motor ang *ninakaw.*" },
  { id: "kambing", gap: 1.1, say: "Parang kambing. | Itali mo sa poste, | nandiyan pa bukas. | Itali mo sa isa pang kambing, | dalawa na ang wala.", cap: "Parang *kambing.*|Itali mo sa *poste,*|nandiyan pa bukas.|Itali mo sa *isa pang kambing,*|*dalawa* na ang wala." },
  { id: "sagot", gap: 0.9, say: "Kaya hindi laki ng kandado | ang tanong. | Kundi saan nakakabit. | Dapat sa hindi nabubuhat.", cap: "Kaya hindi *laki* ng kandado|ang tanong.|Kundi *saan* nakakabit.|Dapat sa *hindi nabubuhat.*" },
  { id: "patong", gap: 0.8, say: "Tapos, patong-patong. | Takip. | Disc lock. | Kadena. | Tracker.", cap: "Tapos, patong-patong.|*Takip.*|*Disc lock.*|*Kadena.*|*Tracker.*" },
  { id: "ulti", gap: 2.0, say: "At ang ulti:", cap: "At ang *ulti:*" },
  { id: "gising", gap: 0.9, say: "Gising na | ang buong barangay.", cap: "*Gising* na|ang buong barangay." },
  { id: "follow", gap: 1.5, say: "Follow, | at silipin mo ang motor mo. | Saan mo 'to ikinakabit?", cap: "*Follow,*|at silipin mo ang motor mo.|*Saan* mo 'to ikinakabit?" },
];
