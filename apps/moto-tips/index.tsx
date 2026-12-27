// Remotion entry for the motorcycle shorts together. The scripts (look, contact, make) bundle one film at a time instead:
// films/<id>/scene.ts through lib/register.tsx, see bundle.sh.
import { registerRoot } from "remotion";
import { film as diesel } from "./films/diesel/scene";
import { film as kargado } from "./films/kargado/scene";
import { film as oil } from "./films/oil/scene";
import { film as painit } from "./films/painit/scene";
import { film as pako } from "./films/pako/scene";
import { film as rotonda } from "./films/rotonda/scene";
import { film as tambutso } from "./films/tambutso/scene";
import { views } from "./lib/register";

registerRoot(() => <>{Object.entries({ oil, diesel, kargado, tambutso, painit, rotonda, pako }).map(([id, film]) => views(id, film))}</>);
