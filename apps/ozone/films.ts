// Every part's script, layout and shots, for the compositions (src/Root.tsx registers ozone-part-<id> for each).
import type { Layout, PartId, PartScript } from "./parts";
import type { Shot } from "./PartFilm";
import { LAYOUT as OPEN_LAYOUT } from "./parts/00-open/layout.gen";
import { SCRIPT as OPEN } from "./parts/00-open/script";
import { shots as openShots } from "./parts/00-open/shots";
import { LAYOUT as CLUB_LAYOUT } from "./parts/04-why/layout.gen";
import { SCRIPT as CLUB } from "./parts/04-why/script";
import { shots as clubShots } from "./parts/04-why/shots";
import { LAYOUT as GRADUATION_LAYOUT } from "./parts/01-graduation/layout.gen";
import { SCRIPT as GRADUATION } from "./parts/01-graduation/script";
import { shots as graduationShots } from "./parts/01-graduation/shots";
import { LAYOUT as FIFTEEN_LAYOUT } from "./parts/02-fifteen/layout.gen";
import { SCRIPT as FIFTEEN } from "./parts/02-fifteen/script";
import { shots as fifteenShots } from "./parts/02-fifteen/shots";
import { LAYOUT as MORNING_LAYOUT } from "./parts/03-morning/layout.gen";
import { SCRIPT as MORNING } from "./parts/03-morning/script";
import { shots as morningShots } from "./parts/03-morning/shots";
import { LAYOUT as ANSWERS_LAYOUT } from "./parts/05-answers/layout.gen";
import { SCRIPT as ANSWERS } from "./parts/05-answers/script";
import { shots as answersShots } from "./parts/05-answers/shots";
import { LAYOUT as SAME_LAYOUT } from "./parts/06-same-room/layout.gen";
import { SCRIPT as SAME } from "./parts/06-same-room/script";
import { shots as sameShots } from "./parts/06-same-room/shots";

export const FILMS: Record<PartId, { script: PartScript; layout: Layout; shots: (l: Layout) => Shot[] }> = {
  "00-open": { script: OPEN, layout: OPEN_LAYOUT, shots: openShots },
  "04-why": { script: CLUB, layout: CLUB_LAYOUT, shots: clubShots },
  "01-graduation": { script: GRADUATION, layout: GRADUATION_LAYOUT, shots: graduationShots },
  "02-fifteen": { script: FIFTEEN, layout: FIFTEEN_LAYOUT, shots: fifteenShots },
  "03-morning": { script: MORNING, layout: MORNING_LAYOUT, shots: morningShots },
  "05-answers": { script: ANSWERS, layout: ANSWERS_LAYOUT, shots: answersShots },
  "06-same-room": { script: SAME, layout: SAME_LAYOUT, shots: sameShots },
};
