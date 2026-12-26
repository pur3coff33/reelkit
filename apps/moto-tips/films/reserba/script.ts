// "Kumukurap na ang gas mo. Ilang kilometro pa?" A survival thriller with one bar of fuel. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.4, say: "Kumukurap na ang gas mo. | Ilang kilometro pa?", cap: "*Kumukurap* na ang gas mo.|Ilang *kilometro* pa?" },
  { id: "wala", gap: 0.6, say: "Walang signal. | Walang bahay. | Walang barya.", cap: "Walang *signal.*|Walang *bahay.*|Walang *barya.*" },
  { id: "yuko", gap: 0.8, say: "Yumuko siya, | bawas-hangin daw. | Ang manok, | pigil-hininga.", cap: "*Yumuko* siya,|bawas-hangin daw.|Ang manok,|*pigil-hininga.*" },
  { id: "piso", gap: 0.9, say: "May gasolinahan! | Mas mahal ng piso. | Nilampasan.", cap: "May gasolinahan!|Mas mahal ng *piso.*|*Nilampasan.*" },
  { id: "tirik", gap: 1.6, say: "Ayan.", cap: "*Ayan.*" },
  { id: "bigas", gap: 0.9, say: "Ang ilaw na 'yan, | parang bigasan. | Kita mo na ang ilalim, | pero may isang takal pa.", cap: "Ang ilaw na 'yan,|parang *bigasan.*|*Kita* mo na ang ilalim,|pero may *isang takal* pa." },
  // Honda Click125i manual: about 1.2 litres left when the last bar blinks. 1.2 x 50.3 km per litre is 60 km.
  { id: "sagot", gap: 0.9, say: "Sa Click, | mahigit isang litro pa. | Sa papel, animnapung kilometro. | Sa trapik, | trenta y singko hanggang kuwarenta lang.", cap: "Sa *Click,*|mahigit *isang litro* pa.|Sa papel, *60 km.*|Sa trapik,|*35 hanggang 40* lang." },
  { id: "gawin", gap: 0.8, say: "Kaya pagkurap, | sunod na gasolinahan na. | Kahit mahal ng piso.", cap: "Kaya pagkurap,|*sunod* na gasolinahan na.|Kahit mahal ng *piso.*" },
  { id: "follow", gap: 1.4, say: "Follow, | bago ka tumirik. | Ilan na ang pinakamalayo mo | na kumukurap?", cap: "*Follow,*|bago ka *tumirik.*|*Ilan* na ang pinakamalayo mo|na kumukurap?" },
];
