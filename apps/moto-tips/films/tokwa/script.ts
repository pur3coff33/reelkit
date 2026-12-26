// "Malapit lang naman, kaya naka-shorts at tsinelas ka?" Abrasion as a cooking show. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.5, say: "Malapit lang naman, | kaya naka-shorts | at tsinelas ka?", cap: "*Malapit* lang naman,|kaya naka-*shorts*|at *tsinelas* ka?" },
  { id: "kusina", gap: 0.5, say: "Ngayon sa ating kusina: | tokwa.", cap: "Ngayon sa ating *kusina:*|*tokwa.*" },
  { id: "sharmaine", gap: 1.1, say: "Ayaw niyang | tawaging tokwa. | Sharmaine raw.", cap: "Ayaw niyang|tawaging tokwa.|*Sharmaine* raw." },
  { id: "kalsada", gap: 0.6, say: "Siya muna ang balat mo. | At eto | ang kalsada.", cap: "Siya muna ang *balat* mo.|At eto|ang *kalsada.*" },
  { id: "handa", gap: 2.0, say: "Handa ka na ba, | Sharmaine?", cap: "Handa ka na ba,|*Sharmaine?*" },
  { id: "wala", gap: 1.0, say: "Wala na | si Sharmaine.", cap: "Wala na|si *Sharmaine.*" },
  // Jeans: about half a second on the abrasion belt (a gear shop's figure). Leather 7.31 s (lab test, EN 13595 method).
  { id: "maong", gap: 0.8, say: "Ordinaryong maong, | mga kalahating segundo. | Leather, | mahigit pitong segundo.", cap: "Ordinaryong *maong,*|mga *kalahating segundo.*|*Leather,*|mahigit *pitong* segundo." },
  { id: "sagot", gap: 0.9, say: "Kaya hindi mahalaga | kung malapit lang. | Ang semento sa kanto, | kasing-gaspang | ng sa highway.", cap: "Kaya *hindi* mahalaga|kung malapit lang.|Ang semento sa *kanto,*|kasing-gaspang|ng sa *highway.*" },
  { id: "multa", gap: 0.7, say: "At ang tsinelas, | may multa pa. | Limang daan sa una.", cap: "At ang *tsinelas,*|may multa pa.|*₱500* sa una." },
  { id: "follow", gap: 1.5, say: "Follow, | para kay Sharmaine. | Ano'ng suot mo | kapag sa kanto lang?", cap: "*Follow,*|para kay *Sharmaine.*|Ano'ng suot mo|kapag sa *kanto* lang?" },
];
