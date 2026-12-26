// "May sumemplang sa harap mo. Tatanggalin mo ba ang helmet niya?" The calm one: what to do in order. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.6, say: "May sumemplang | sa harap mo. | Tatanggalin mo ba | ang helmet niya?", cap: "May *sumemplang*|sa harap mo.|Tatanggalin mo ba|ang *helmet* niya?" },
  { id: "anim", gap: 0.9, say: "Anim ang nagvi-video. | Walang tumatawag.", cap: "*Anim* ang nagvi-video.|*Walang* tumatawag." },
  { id: "ligtas", gap: 0.8, say: "Una, | gawing ligtas ang lugar. | Hazard. | Patigilin ang mga sasakyan.", cap: "Una,|gawing *ligtas* ang lugar.|Hazard.|*Patigilin* ang mga sasakyan." },
  { id: "tawag", gap: 0.9, say: "Ituro mo ang isa. | Ikaw, | tumawag ka. | Nine-one-one, | o one-four-three ng Red Cross.", cap: "*Ituro* mo ang isa.|Ikaw,|*tumawag* ka.|*911,*|o *143* ng Red Cross." },
  { id: "huwag", gap: 0.8, say: "Huwag siyang itatayo. | Huwag hihilahin. | Huwag paiinumin.", cap: "*Huwag* siyang itatayo.|*Huwag* hihilahin.|*Huwag* paiinumin." },
  { id: "visor", gap: 1.0, say: "Ngayon, ang helmet. | Buksan ang visor. | Humihinga ba? | Sumasagot ba?", cap: "Ngayon, ang helmet.|Buksan ang *visor.*|*Humihinga* ba?|Sumasagot ba?" },
  // NSW Health and the Canadian Red Cross: leave it on unless the airway or breathing needs it off; two people.
  { id: "sagot", gap: 1.0, say: "Kung oo, | iwan ang helmet. | Hawakan ang ulo, | huwag igalaw. | Baka may tama ang leeg.", cap: "Kung *oo,*|*iwan* ang helmet.|Hawakan ang ulo,|huwag igalaw.|Baka may tama ang *leeg.*" },
  { id: "hindi", gap: 0.9, say: "Kung hindi humihinga, | doon lang tatanggalin. | Dalawang tao. | Isa, hawak ang leeg. | Isa, dahan-dahang humihila.", cap: "Kung *hindi* humihinga,|doon lang *tatanggalin.*|*Dalawang* tao.|Isa, hawak ang leeg.|Isa, *dahan-dahang* humihila." },
  { id: "cpr", gap: 0.8, say: "Sundin ang utos | ng 911 sa telepono.", cap: "Sundin ang utos|ng *911* sa telepono." },
  { id: "kausap", gap: 0.9, say: "At kausapin mo siya | hanggang dumating | ang tulong.", cap: "At *kausapin* mo siya|hanggang dumating|ang *tulong.*" },
  { id: "follow", gap: 1.6, say: "Ipasa mo 'to | sa kasama mong mag-ride. | At follow. | May first aid kit ba | ang motor mo?", cap: "*Ipasa* mo 'to|sa kasama mong mag-ride.|At *follow.*|May *first aid kit* ba|ang motor mo?" },
];
