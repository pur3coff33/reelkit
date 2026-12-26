// "Bibili ka ng second hand na motor?" What to look at, and the 20 working days to transfer it. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Bibili ka ba | ng second hand na motor?", cap: "Bibili ka ba|ng *second hand* na motor?" },
  { id: "lola", gap: 0.6, say: "Mura. | Makinis. | Isang lola lang daw | ang gumamit. | Pang-simba lang.", cap: "*Mura.*|*Makinis.*|Isang *lola* lang daw|ang gumamit.|*Pang-simba* lang." },
  { id: "kaso", gap: 0.7, say: "Pero may deadline | na hindi niya babanggitin. | Kapag lumampas ka, | ikaw ang magmumulta.", cap: "Pero may *deadline*|na hindi niya babanggitin.|Kapag *lumampas* ka,|*ikaw* ang magmumulta." },
  { id: "mangga", gap: 0.5, say: "Ang lumang motor, | parang mangga. | Makinis ang balat, | pero loob ang tingnan.", cap: "Ang lumang motor,|parang *mangga.*|Makinis ang *balat,*|pero *loob* ang tingnan." },
  { id: "malamig", gap: 0.6, say: "Dapat malamig ang makina | pagdating mo. | Mainit na? | Baka may tinatago.", cap: "Dapat *malamig* ang makina|pagdating mo.|*Mainit* na?|Baka may *tinatago.*" },
  { id: "usok", gap: 0.6, say: "Paandarin mo. | Asul ang usok? | Kumakain 'yan ng langis.", cap: "*Paandarin* mo.|*Asul* ang usok?|Kumakain 'yan ng *langis.*" },
  { id: "wheelie", gap: 2.4, say: "Tapos, | dumating si lola.", cap: "Tapos,|dumating si *lola.*" },
  { id: "papel", gap: 0.5, say: "Bago magbayad, papel. | Ang numero sa makina, | dapat kapareho sa O-R C-R.", cap: "Bago magbayad, *papel.*|Ang *numero* sa makina,|dapat *kapareho* sa OR/CR." },
  // RA 12209 (2025), sec. 4: transfer within 20 working days; up to 5,000 pesos.
  { id: "araw", gap: 0.7, say: "At eto ang deadline. | Dalawampung araw ng trabaho, | dapat nasa pangalan mo na. | Kung hindi, | hanggang limang libo.", cap: "At eto ang *deadline.*|*20 araw* ng trabaho,|dapat nasa *pangalan mo* na.|Kung hindi,|hanggang *₱5,000.*" },
  { id: "follow", gap: 1.4, say: "Follow bago ka magbayad. | Pang-ilang may-ari ka na | ng motor mo?", cap: "*Follow* bago ka magbayad.|*Pang-ilang* may-ari ka na|ng motor mo?" },
];
