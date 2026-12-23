// Who made each picture the film shows. Credits are not drawn on screen (the user, 2026-12-03: as little text as
// possible): they go in the description, through post.md's {{CREDITS}} (join.ts). text.test.ts checks every picture a
// shot shows has one here, and that nothing here goes unshown. Node only (reads the shots files).
// Retired with chapters 1 and 7 (2026-12-04) and not back: the Scout memorial's other photos (Richmond Chi 2009,
// Anonymous742621, Judgefloro 2016), Birdland's singers; and with the rework, the AFP doorway and three Crans-Montana
// photos (the sign, the fireworks ban, the ceremony): see retired/*/shots.tsx and git history.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ORDER, type PartId } from "./parts";

const COMMONS = "Wikimedia Commons";
const AP = "AP, March 1996, via BBC News (fair use)";
const DODO = `Dodo von den Bergen, 2026, CC BY-SA 4.0 (${COMMONS})`;

/** Asset path as the shots write it → its credit line. */
export const CREDITS: Record<string, string> = {
  "assets/people/jhunie-mallari-2026.jpg": "Jhunie Mallari, 2026: GMA News, 'i-Listen' (fair use)",
  "assets/ozone-2008.jpg": `The building, May 2008: Anyo Niminus, public domain (${COMMONS})`,
  "assets/people/sherilyn-bruan-2015.jpg": "Sherilyn Bruan, 2015: GirlandBoyThing, 'SCARvivors' (fair use)",
  "assets/people/jhunie-mallari-2015.jpg": "Jhunie Mallari at the site, 2015: Rappler (fair use)",
  "assets/ap-1996-rooftop.jpg": `The club, gutted: ${AP}`,
  "assets/ap-1996-ramos.jpg": `President Fidel V. Ramos at the scene: ${AP}`,
  "assets/ap-1996-vigil.jpg": `A vigil: ${AP}`,
  "assets/sandiganbayan-2023.jpg": `The Sandiganbayan, 2023: SJasminum, CC BY-SA 4.0 (${COMMONS})`,
  "assets/qc-hall-2021.jpg": `Quezon City Hall, 2021: patrickroque01, CC BY-SA 4.0 (${COMMONS})`,
  "assets/people/boy-abunda-2018.jpg": `Boy Abunda, 2018: Commission on Higher Education Region 1, public domain (${COMMONS})`,
  "assets/crans/constellation-2026-01-02.jpg": `Le Constellation, 2 January 2026: Christian David, CC BY-SA 4.0 (${COMMONS})`,
  "assets/crans/memorial-2026-01-08.jpg": `The memorial outside the bar, 8 January 2026: ${DODO}`,
  "assets/scout-plaque-belmonte-2014.jpg": `The plaque on the Scout memorial, 2014: KisekiLacroix, CC BY-SA 3.0 (${COMMONS})`,
};

/** The people in the reconstruction: MakeHuman bodies (people/build.py, cast.json). Body, hair, shoes and the
 *  helmet are CC0; these clothes are CC BY (each asset's .mhclo, checked 2026-12-05). Kept apart from CREDITS, which
 *  text.test.ts matches against the pictures the shots show. */
export const MODELS: string[] = [
  "People: MakeHuman (CC0), with clothes by Elvaerwyn, punkduck, DredNicolson and Mindfront (CC BY 3.0 / 4.0), MakeHuman community assets",
];

/** The credit lines for post.md, de-duplicated, in the order the film first shows them (CREDITS' order), then the people. */
export function creditList(): string[] {
  return [...new Set([...Object.values(CREDITS), ...MODELS])];
}

/** Every `<Portrait … card />` in film order: where a real person's name card is drawn. */
export function nameCards(): { part: PartId; src: string }[] {
  return ORDER.flatMap((part) => {
    const src = readFileSync(join(import.meta.dirname, "parts", part, "shots.tsx"), "utf8");
    return [...src.matchAll(/<Portrait\b([\s\S]*?)\/>/g)]
      .filter((m) => /\scard(=\{true\})?[\s/]/.test(m[1] + " "))
      .map((m) => ({ part, src: /src="([^"]+)"/.exec(m[1])?.[1] ?? "?" }));
  });
}
