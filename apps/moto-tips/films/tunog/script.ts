// "Mahuhulaan mo ba ang makina kahit nakapikit ka?" Firing order as a fiesta band quiz. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Mahuhulaan mo ba | ang makina | kahit nakapikit ka?", cap: "*Mahuhulaan* mo ba|ang makina|kahit *nakapikit* ka?" },
  { id: "tambol", gap: 0.6, say: "Eto ang tambol. | Dalawang ikot ng makina, | hinati sa walo. | Bawat putok, | isang palo.", cap: "Eto ang *tambol.*|Dalawang ikot ng makina,|hinati sa *walo.*|Bawat *putok,*|isang palo." },
  { id: "una", gap: 3.0, say: "Unang tunog.", cap: "*Unang* tunog." },
  { id: "tmx", gap: 0.9, say: "Tricycle. | Isang silindro. | Isang palo, | tapos mahabang pahinga.", cap: "*Tricycle.*|*Isang* silindro.|Isang palo,|tapos mahabang *pahinga.*" },
  { id: "ikalawa", gap: 3.0, say: "Pangalawa.", cap: "*Pangalawa.*" },
  // Yamaha YZF-R3: parallel twin with a 180-degree crank, so it fires 180 then 540 degrees apart.
  { id: "r3", gap: 0.9, say: "R-three. | Dalawang silindro. | Dalawang palong magkadikit, | tapos pahinga.", cap: "*R3.*|*Dalawang* silindro.|Dalawang palong *magkadikit,*|tapos pahinga." },
  { id: "ikatlo", gap: 3.0, say: "Pangatlo. | Medyo pilay.", cap: "*Pangatlo.*|Medyo *pilay.*" },
  { id: "pilay", gap: 0.9, say: "Big bike na twin. | Dalawa rin, | pero hindi pantay ang hati. | Kaya parang kumakaldag.", cap: "Big bike na *twin.*|Dalawa rin,|pero *hindi pantay* ang hati.|Kaya parang *kumakaldag.*" },
  { id: "ikaapat", gap: 3.0, say: "Pang-apat.", cap: "*Pang-apat.*" },
  { id: "apat", gap: 0.8, say: "Apat na silindro. | Pantay ang palo. | Kaya kapag bumilis, | nagiging sigaw.", cap: "*Apat* na silindro.|*Pantay* ang palo.|Kaya kapag bumilis,|nagiging *sigaw.*" },
  { id: "sagot", gap: 0.9, say: "Kaya hindi lakas | ang pagkakaiba. | Layo ng palo. | Kung gaano kalayo | ang putok ng bawat silindro.", cap: "Kaya hindi *lakas*|ang pagkakaiba.|*Layo* ng palo.|Kung gaano kalayo|ang putok ng *bawat silindro.*" },
  { id: "sabay", gap: 6.0, say: "Pagsabay-sabayin natin.", cap: "Pagsabay-sabayin *natin.*" },
  { id: "kapit", gap: 1.0, say: "May tumawag na | sa barangay.", cap: "May *tumawag* na|sa barangay." },
  { id: "ikaw", gap: 3.6, say: "Huling tanong. | Pumikit ka. | Alin 'to?", cap: "Huling tanong.|*Pumikit* ka.|Alin 'to?" },
  { id: "follow", gap: 1.6, say: "I-comment ang sagot. | At follow, | para malaman | kung tama ka.", cap: "I-comment ang *sagot.*|At *follow,*|para malaman|kung tama ka." },
];
