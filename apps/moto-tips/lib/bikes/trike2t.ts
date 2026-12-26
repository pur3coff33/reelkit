// The tricycle of trike.ts pulled by the two-stroke of twostroke.ts.
import type { Object3D } from "three";
import { make as trike } from "./trike";
import { file, make as dalawa } from "./twostroke";
export { file };
export const make = (glb?: Object3D) => trike(glb, dalawa);
