// "Nagtatapos ba sa 1 ang plaka mo?" The last two digits of a plate are the month and the week of renewal. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Nagtatapos ba sa one | ang plaka mo? | Ngayong January, | ikaw na.", cap: "Nagtatapos ba sa *1*|ang *plaka* mo?|Ngayong *January,*|*ikaw* na." },
  // Unregistered vehicle: 10,000 pesos for the owner (PhilSTAR Life, 23 Dec 2026).
  { id: "multa", gap: 0.6, say: "Mahuli kang paso ang rehistro, | sampung libo ang multa. | Paalam, | thirteenth month.", cap: "Mahuli kang *paso* ang rehistro,|*₱10,000* ang multa.|*Paalam,*|13th month." },
  { id: "isapa", gap: 0.7, say: "At may isa pang numero sa plaka | na hindi mo tinitingnan.", cap: "At may *isa pang numero* sa plaka|na hindi mo tinitingnan." },
  { id: "bakit", gap: 0.5, say: "Bakit ba may emission test? | Kasi humihinga ang makina. | Parang check-up. | Inhale. | Exhale.", cap: "Bakit ba may *emission test?*|Kasi *humihinga* ang makina.|Parang *check-up.*|*Inhale.*|*Exhale.*" },
  { id: "usok", gap: 0.6, say: "Sinusukat sa tambutso | ang gasolinang hindi nasunog. | Kapag marami, | baka marumi ang filter.", cap: "Sinusukat sa *tambutso*|ang gasolinang *hindi nasunog.*|Kapag marami,|baka marumi ang *filter.*" },
  { id: "doc", gap: 1.3, say: "Dok, may ubo po ba siya? | Wala. | Utot lang.", cap: "Dok, may *ubo* po ba siya?|Wala.|*Utot* lang." },
  { id: "buwan", gap: 0.5, say: "Ngayon, 'yung dalawang numero. | Ang huli, buwan. | One, January. | Two, February. | Zero, October.", cap: "Ngayon, 'yung *dalawang* numero.|Ang *huli,* buwan.|*1,* January.|*2,* February.|*0,* October." },
  { id: "linggo", gap: 0.7, say: "'Yung katabi niya, linggo. | One to three, una. | Four to six, pangalawa. | Seven, eight, pangatlo. | Nine, zero, huli.", cap: "'Yung *katabi* niya, *linggo.*|*1-3,* una.|*4-6,* pangalawa.|*7-8,* pangatlo.|*9-0,* huli." },
  { id: "follow", gap: 1.4, say: "Follow, para may magpaalala sa'yo. | Anong dalawang numero | ang dulo ng plaka mo?", cap: "*Follow,* para may magpaalala sa'yo.|Anong *dalawang numero*|ang dulo ng plaka mo?" },
];
