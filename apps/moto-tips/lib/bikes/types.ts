// A motorcycle for these films. Metres; front at -x, its left side at +z, tyres touching y = 0, x = 0 halfway between the axles.
import type { Group, Object3D } from "three";
import type { V3 } from "../../../moto-gas/util";
/** Where a 1.7 m rider touches it. Hands and feet are the left ones; the right ones mirror them in z. */
export type Fit = { hip: V3; hand: V3; foot: V3; /** trunk lean, radians */ lean: number; /** foot flat on the road when stopped */ down: V3; /** hip of a passenger behind */ back: V3; backFoot: V3 };
export type Model = {
  root: Group; /** wheels: groups whose origin is the axle; the film turns them about z */ front: Group; rear: Group; /** tyre radii, front and rear */ r: [number, number];
  fit: Fit; /** paints the body panels another colour */ paint?: (color: number) => void; /** other parts a film may move, by name */ parts?: Record<string, Object3D>;
};
/** A bike module: `file` is a model in assets/bikes (none: built in code), `make` turns it into a Model. */
export type BikeModule = { file?: string; make: (glb?: Object3D) => Model };
