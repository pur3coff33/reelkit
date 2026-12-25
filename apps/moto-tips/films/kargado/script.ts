// Film 3: "Kargado na ang motor mo?" See films/oil/script.ts for how a script is written.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1.3, say: "Kargado na ang motor mo? | Congrats! | May bago kang bisyo.", cap: "*Kargado* na ang motor mo?|*Congrats!*|May bago kang *bisyo.*" },
  { id: "gym", gap: 0.6, say: "Kapag sinabing kargado, | pinalaki ang loob ng makina. | Mas malaking butas, | mas malaking piston. | Parang nag-gym.", cap: "Kapag sinabing *kargado,*|pinalaki ang *loob* ng makina.|Mas malaking *butas,*|mas malaking *piston.*|Parang *nag-gym.*" },
  { id: "math", gap: 0.45, say: "Halimbawa, | one twenty-five c-c na scooter. | Kabitan mo ng | fifty-nine millimeter na piston, | one fifty-eight c-c na siya.", cap: "Halimbawa,|*125 cc* na scooter.|Kabitan mo ng|*59 mm* na piston,|*158 cc* na siya." },
  { id: "kain", gap: 1.4, say: "Mas malaki ang higop ng hangin at gasolina, | kaya mas malakas. | Mas malakas din kumain. | Extra rice. | Kada kanto.", cap: "Mas malaki ang higop ng *hangin at gasolina,*|kaya *mas malakas.*|Mas malakas din *kumain.*|*Extra rice.*|*Kada kanto.*" },
  { id: "init", gap: 0.6, say: "Mas maraming sunog, | mas mainit. | Pero 'yung radiator mo, | pang-one twenty-five pa rin ang sahod.", cap: "Mas maraming sunog,|mas *mainit.*|Pero 'yung *radiator* mo,|pang-*125* pa rin ang *sahod.*" },
  { id: "domino", gap: 0.7, say: "Kaya hindi 'yan natatapos sa piston. | Injector. | E-C-U. | Radiator. | Oil pump.", cap: "Kaya hindi 'yan natatapos sa *piston.*|*Injector.*|*ECU.*|*Radiator.*|*Oil pump.*" },
  { id: "wallet", gap: 1.5, say: "Tapos 'yung wallet mo, | binore-up din. | Butas.", cap: "Tapos 'yung *wallet* mo,|*binore-up* din.|*Butas.*" },
  { id: "preno", gap: 1.6, say: "Bumilis nga ang motor, | pero 'yung preno, | pang-stock pa rin. | Good luck.", cap: "*Bumilis* nga ang motor,|pero 'yung *preno,*|pang-*stock* pa rin.|*Good luck.*" },
  { id: "taho", gap: 1.7, say: "At saan mo ba gagamitin? | Sa traffic. | Nilagpasan ka | ng magtataho.", cap: "At saan mo ba gagamitin?|Sa *traffic.*|*Nilagpasan* ka|ng *magtataho.*" },
  { id: "lto", gap: 0.5, say: "Sa listahan ng multa ng L-T-O, | five thousand pesos | ang modification na walang pahintulot. | Pwede pang ma-impound.", cap: "Sa listahan ng multa ng *LTO,*|*₱5,000*|ang modification na walang *pahintulot.*|Pwede pang *ma-impound.*" },
  { id: "patas", gap: 0.5, say: "Masama ba ang kargado? | Hindi naman, | kung pang-track, | tama ang tono, | at alam mo ang gastos.", cap: "Masama ba ang *kargado?*|*Hindi naman,*|kung pang-*track,*|tama ang *tono,*|at alam mo ang *gastos.*" },
  { id: "jowa", gap: 0.55, say: "Pero kung pang-sundo lang ng jowa, | stock na 'yan.", cap: "Pero kung pang-sundo lang ng *jowa,*|*stock* na 'yan." },
  { id: "teka", gap: 2.8, say: "Teka. | May jowa ka ba?", cap: "*Teka.*|May *jowa* ka ba?" },
];
