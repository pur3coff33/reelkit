// "Bakit yung lubak na iniiwasan mo, yun pa ang tinatamaan mo?" Target fixation as a love story. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Bakit yung lubak | na iniiwasan mo, | yun pa ang tinatamaan mo?", cap: "Bakit yung *lubak*|na iniiwasan mo,|yun pa ang *tinatamaan* mo?" },
  { id: "lapad", gap: 0.6, say: "Ang lapad ng kalsada. | Isa lang ang lubak.", cap: "Ang *lapad* ng kalsada.|*Isa* lang ang lubak." },
  { id: "tingin", gap: 5.2, say: "Tapos, | nagkatinginan kayo.", cap: "Tapos,|*nagkatinginan* kayo." },
  { id: "aray", gap: 0.9, say: "Aray ko po.", cap: "*Aray* ko po." },
  { id: "ex", gap: 0.8, say: "Parang ex. | Alam mong masakit, | binalikan mo pa rin.", cap: "Parang *ex.*|Alam mong *masakit,*|binalikan mo pa rin." },
  // Motorcycle Safety Foundation: look where you want to go; target fixation.
  { id: "sagot", gap: 0.7, say: "Eto ang dahilan. | Kung saan ka nakatitig, | doon pumupunta | ang motor.", cap: "Eto ang dahilan.|Kung saan ka *nakatitig,*|doon pumupunta|ang *motor.*" },
  { id: "sunod", gap: 0.6, say: "Sumusunod ang ulo, | ang balikat, | ang kamay.", cap: "Sumusunod ang ulo,|ang balikat,|ang *kamay.*" },
  { id: "gawin", gap: 0.9, say: "Kaya huwag titigan | ang lubak. | Titigan ang daan | sa tabi niya.", cap: "Kaya huwag titigan|ang *lubak.*|Titigan ang *daan*|sa tabi niya." },
  { id: "follow", gap: 1.4, say: "Follow, | kung may lubak sa inyo | na may pangalan na. | Ano'ng pangalan niya?", cap: "*Follow,*|kung may lubak sa inyo|na may *pangalan* na.|Ano'ng pangalan niya?" },
];
