// "Bakit pumuputok ang tambutso kapag binitiwan mo ang silinyador?" Leftover fuel, a late match and a lola with a tabo. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 1.0, say: "Bakit pumuputok | ang tambutso | kapag binitiwan mo | ang silinyador?", cap: "Bakit *pumuputok*|ang tambutso|kapag *binitiwan* mo|ang silinyador?" },
  { id: "dapa", gap: 0.7, say: "Isang putok. | Buong kalye, | nakadapa.", cap: "*Isang* putok.|Buong kalye,|*nakadapa.*" },
  { id: "lola", gap: 1.6, say: "Si Lola, | may dala nang tubig.", cap: "Si *Lola,*|may dala nang tubig." },
  { id: "kalan", gap: 1.3, say: "Parang kalan. | Binuksan mo ang gas, | nahuli ang posporo.", cap: "Parang *kalan.*|Binuksan mo ang gas,|*nahuli* ang posporo." },
  { id: "tira", gap: 0.7, say: "Ganoon sa tambutso. | Pagbitaw mo, | may gasolinang | hindi nasunog.", cap: "Ganoon sa *tambutso.*|Pagbitaw mo,|may *gasolinang*|hindi nasunog." },
  { id: "sagot", gap: 1.0, say: "Dumiretso siya | sa mainit na tubo. | At doon siya | sumindi.", cap: "Dumiretso siya|sa *mainit na tubo.*|At doon siya|*sumindi.*" },
  { id: "normal", gap: 0.7, say: "Maliit na pitik, | normal.", cap: "Maliit na *pitik,*|normal." },
  { id: "malakas", gap: 0.8, say: "Malakas at madalas? | May singaw ang tambutso, | o mali ang timpla.", cap: "*Malakas* at madalas?|May *singaw* ang tambutso,|o mali ang *timpla.*" },
  { id: "multa", gap: 0.8, say: "At kapag sobrang ingay, | may multa pa. | Limang libo pataas.", cap: "At kapag sobrang ingay,|may *multa* pa.|*₱5,000* pataas." },
  { id: "follow", gap: 1.4, say: "Follow, | pero tahimik lang. | Pumuputok din ba ang sa 'yo?", cap: "*Follow,*|pero tahimik lang.|*Pumuputok* din ba ang sa 'yo?" },
];
