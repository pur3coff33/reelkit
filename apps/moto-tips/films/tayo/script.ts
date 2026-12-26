// "Tumatayo ka ba kapag dumadaan sa humps?" Knees as suspension, with a bowl of lugaw. Sources in post.md; how a script is written: films/oil/script.ts.
import type { Script } from "../../lib/script";

export const script: Script = [
  { id: "hook", gap: 0.4, say: "Tumatayo ka ba | kapag dumadaan sa humps?", cap: "*Tumatayo* ka ba|kapag dumadaan sa *humps?*" },
  { id: "lugaw", gap: 0.5, say: "May dala tayong lugaw. | Mainit. | Walang takip.", cap: "May dala tayong *lugaw.*|Mainit.|Walang *takip.*" },
  { id: "upo", gap: 1.7, say: "Una, | nakaupo.", cap: "Una,|*nakaupo.*" },
  { id: "caldo", gap: 0.9, say: "Lugaw na may manok. | Arroz caldo na.", cap: "Lugaw na may manok.|*Arroz caldo* na." },
  { id: "mali", gap: 0.6, say: "Sabi nila, | bumababa ang bigat | kapag tumayo ka. | Hindi totoo.", cap: "Sabi nila,|*bumababa* ang bigat|kapag tumayo ka.|*Hindi* totoo." },
  { id: "sagot", gap: 0.7, say: "Ang tuhod mo | ang dagdag na suspension. | Umaakyat ang motor, | naiiwan ang katawan.", cap: "Ang *tuhod* mo|ang dagdag na *suspension.*|Umaakyat ang motor,|naiiwan ang katawan." },
  { id: "ulit", gap: 1.5, say: "Ulitin natin. | Angat nang kaunti, | malambot ang tuhod.", cap: "Ulitin natin.|Angat nang *kaunti,*|*malambot* ang tuhod." },
  { id: "wala", gap: 0.6, say: "Walang natapon.", cap: "Walang *natapon.*" },
  { id: "scooter", gap: 0.6, say: "Sa scooter, | kaunting angat lang. | At bagalan muna.", cap: "Sa scooter,|*kaunting* angat lang.|At *bagalan* muna." },
  { id: "follow", gap: 1.4, say: "Follow, | habang mainit pa. | Ilang humps ang nasa inyo?", cap: "*Follow,*|habang mainit pa.|*Ilang* humps ang nasa inyo?" },
];
