// "Bilangin mo ang jeep. Ilan ang dumaan?" The viewer misses the motorcycle, then learns why drivers do. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 5.6, say: "Bilangin mo ang jeep. | Ilan ang dumaan?", cap: "*Bilangin* mo ang jeep.|*Ilan* ang dumaan?" },
  { id: "lima", gap: 0.6, say: "Apat. | Tama ka ba?", cap: "*Apat.*|Tama ka ba?" },
  { id: "motor", gap: 1.1, say: "Pero nakita mo ba | ang motor?", cap: "Pero nakita mo ba|ang *motor?*" },
  { id: "ulit", gap: 3.2, say: "Ulitin natin.", cap: "*Ulitin* natin." },
  { id: "ayan", gap: 0.8, say: "Ayan siya. | Kumakaway pa ang manok.", cap: "Ayan siya.|*Kumakaway* pa ang manok." },
  // Pammer et al. 2018: 65% missed the added motorcycle, 31% the added taxi.
  { id: "pagsubok", gap: 0.9, say: "Hindi ka nag-iisa. | Sa isang pagsubok, | animnapu't limang porsiyento | ang hindi nakakita sa motor. | Sa taxi, | tatlumpu't isa lang.", cap: "*Hindi* ka nag-iisa.|Sa isang pagsubok,|*65%*|ang hindi nakakita sa *motor.*|Sa taxi,|*31%* lang." },
  { id: "mata", gap: 0.9, say: "Ang mata mo kasi, | patalon-talon. | At sa bawat talon, | bulag ka saglit.", cap: "Ang *mata* mo kasi,|*patalon-talon.*|At sa bawat talon,|*bulag* ka saglit." },
  { id: "payat", gap: 0.9, say: "Tapos ang motor, | payat. | Kapag pasalubong, | parang malayo, | parang mabagal.", cap: "Tapos ang motor,|*payat.*|Kapag pasalubong,|parang *malayo,*|parang *mabagal.*" },
  { id: "sagot", gap: 0.9, say: "Kaya yung tumawid sa harap mo, | tumingin siya. | Hindi ka lang niya nakita.", cap: "Kaya yung *tumawid* sa harap mo,|tumingin siya.|*Hindi* ka lang niya *nakita.*" },
  { id: "gawin", gap: 0.8, say: "Kaya umandar ka | na parang hindi ka kita. | Bagal sa kanto, | daliri sa preno.", cap: "Kaya umandar ka|na parang *hindi ka kita.*|*Bagal* sa kanto,|daliri sa *preno.*" },
  { id: "kotse", gap: 0.7, say: "At kung ikaw ang naka-kotse, | dalawang beses tumingin.", cap: "At kung ikaw ang naka-kotse,|*dalawang beses* tumingin." },
  { id: "follow", gap: 1.6, say: "Follow, | kung nakita mo 'to. | Sa unang bilang, | nakita mo ba | ang motor?", cap: "*Follow,*|kung nakita mo 'to.|Sa unang bilang,|nakita mo ba|ang *motor?*" },
];
