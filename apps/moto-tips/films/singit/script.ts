// "Kasya ka ba sa pagitan ng dalawang truck?" Blind spots as hide and seek. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Kasya ka ba | sa pagitan | ng dalawang truck?", cap: "*Kasya* ka ba|sa pagitan|ng *dalawang truck?*" },
  { id: "kasya", gap: 0.6, say: "Kasya ang motor. | Kasya ang manibela. | Pero sa salamin ng driver, | wala ka.", cap: "Kasya ang *motor.*|Kasya ang *manibela.*|Pero sa *salamin* ng driver,|*wala* ka." },
  { id: "tingin", gap: 0.7, say: "Isang tingin lang | para malaman mo | kung ligtas ka. | Sandali, | ituturo ko.", cap: "*Isang tingin* lang|para malaman mo|kung *ligtas* ka.|Sandali,|ituturo ko." },
  // FMCSA: big blind spots at the front, the back and both sides.
  { id: "taguan", gap: 0.7, say: "Ang truck, | may apat na bulag na puwesto. | Harap. | Likod. | Kaliwa. | Kanan.", cap: "Ang truck,|may *apat* na bulag na puwesto.|*Harap.*|*Likod.*|*Kaliwa.*|*Kanan.*" },
  { id: "laro", gap: 0.7, say: "Parang taguan. | Ang galing mong magtago. | Ang problema, | hindi niya alam | na naglalaro kayo.", cap: "Parang *taguan.*|Ang galing mong *magtago.*|Ang problema,|*hindi niya alam*|na naglalaro kayo." },
  { id: "liko", gap: 0.5, say: "At kapag lumiko siya, | pumapaloob ang likod. | Sumisikip ang daan mo.", cap: "At kapag *lumiko* siya,|pumapaloob ang *likod.*|*Sumisikip* ang daan mo." },
  { id: "fold", gap: 1.8, say: "Kanina, scooter. | Ngayon, | foldable.", cap: "Kanina, *scooter.*|Ngayon,|*foldable.*" },
  // FMCSA: if you can't see the driver in the truck's side mirror, assume the driver can't see you.
  { id: "mukha", gap: 0.8, say: "Eto ang isang tingin. | Hanapin ang mukha ng driver | sa side mirror niya. | Hindi mo makita? | Hindi ka rin niya nakikita. | Multo ka.", cap: "Eto ang *isang tingin.*|Hanapin ang *mukha* ng driver|sa *side mirror* niya.|Hindi mo makita?|Hindi ka rin niya *nakikita.*|*Multo* ka." },
  { id: "likod", gap: 0.7, say: "Kaya huwag tatabi. | Sa likod muna, | malayo.", cap: "Kaya *huwag tatabi.*|Sa likod muna,|*malayo.*" },
  { id: "follow", gap: 1.4, say: "Follow, para umabot ka | sa susunod na video. | Naipit ka na ba | sa gitna ng truck?", cap: "*Follow,* para umabot ka|sa susunod na video.|*Naipit* ka na ba|sa gitna ng truck?" },
];
