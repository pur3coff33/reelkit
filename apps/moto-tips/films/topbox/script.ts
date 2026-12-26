// "Bakit gumegewang ang motor mo kapag puno ang topbox?" Weight behind the rear axle. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Bakit gumegewang | ang motor mo | kapag puno ang topbox?", cap: "Bakit *gumegewang*|ang motor mo|kapag *puno* ang topbox?" },
  { id: "probinsya", gap: 0.7, say: "Galing kang probinsya. | May bigas, | may buko, | may isang kilong tuyo. | Isang kurbada lang, | nasa kanal na ang pasalubong.", cap: "Galing kang *probinsya.*|May *bigas,*|may *buko,*|may isang kilong *tuyo.*|Isang *kurbada* lang,|nasa *kanal* na ang pasalubong." },
  { id: "bigat", gap: 0.7, say: "At hindi lang bigat | ang problema.", cap: "At hindi lang *bigat*|ang problema." },
  // Ontario and Saskatchewan rider handbooks: load behind the rear wheel affects turning and braking and can cause wobble.
  { id: "siso", gap: 0.7, say: "Ang topbox, | nasa likod ng gulong. | Kaya parang siso. | Bumaba ang likod, | gumaan ang harap.", cap: "Ang topbox,|nasa *likod* ng gulong.|Kaya parang *siso.*|*Bumaba* ang likod,|*gumaan* ang harap." },
  { id: "harap", gap: 0.6, say: "Eh ang gulong sa harap | ang nagmamaneho. | Kapag magaan, | sumasayaw ang manibela.", cap: "Eh ang gulong sa *harap*|ang nagmamaneho.|Kapag *magaan,*|*sumasayaw* ang manibela." },
  { id: "wheelie", gap: 1.7, say: "Pag-arangkada mo, | naka-wheelie ka na. | Hindi mo naman ginusto. | Pati tuyo, | lumipad.", cap: "Pag-*arangkada* mo,|naka-*wheelie* ka na.|Hindi mo naman ginusto.|Pati *tuyo,*|*lumipad.*" },
  { id: "puwesto", gap: 0.5, say: "Ang sagot, puwesto. | Mabigat, | sa baba, | malapit sa'yo. | Magaan, | sa topbox.", cap: "Ang sagot, *puwesto.*|*Mabigat,*|sa baba,|*malapit* sa'yo.|*Magaan,*|sa *topbox.*" },
  { id: "limit", gap: 0.8, say: "At basahin ang limit | sa manual ng box. | Oo, may limit 'yan. | Parang pasensya ni misis.", cap: "At basahin ang *limit*|sa manual ng box.|Oo, *may limit* 'yan.|Parang *pasensya* ni misis." },
  { id: "follow", gap: 1.4, say: "Follow, para buo ang pasalubong. | Ano ang pinakamabigat | na naisakay mo?", cap: "*Follow,* para buo ang pasalubong.|Ano ang *pinakamabigat*|na naisakay mo?" },
];
