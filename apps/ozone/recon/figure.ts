// A person for the reconstruction: plain grey clay, never a face, now with joints (the rework, 2026-12-04: figures that
// walk, push, fall and crawl, posed in code by motion.ts). Eleven bones, each its own shape; the scene draws every bone
// of every person as one instanced mesh per bone.
//
// Feet stand at y 0 and the figure faces +z. A joint turns its bone about the bone's pivot, in the parent's frame
// (Euler x, y, z): a limb hangs along −y, so −x swings it forward and +x back; +z swings the left arm (on +x) out and up.
// The root lean tips the whole body about the hips: +pitch forward, +roll toward −x.
import { BoxGeometry, type BufferGeometry, CapsuleGeometry, CylinderGeometry, Euler, Matrix4, SphereGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type Bone = "pelvis" | "torso" | "head" | "upperArmL" | "lowerArmL" | "upperArmR" | "lowerArmR" | "thighL" | "shinL" | "thighR" | "shinR";
/** Euler x, y, z (radians) per bone, relative to its parent; a bone left out stays at rest. */
export type Joints = Partial<Record<Bone, [number, number, number]>>;
/** Pelvis height above the floor (m) and the whole body's lean. */
export type Root = { y: number; pitch: number; roll: number };

/** Hip to sole, standing straight: the pelvis height at rest. */
export const LEG = 0.86;
const UPPER = 0.3, LOWER = 0.3, THIGH = 0.43, SHIN = 0.43, NECK = 0.61, HEAD = 0.09;

const merge = (...g: BufferGeometry[]) => mergeGeometries(g.map((x) => (x.index ? x.toNonIndexed() : x)))!;
const limb = (r: number, len: number) => new CapsuleGeometry(r, len - 2 * r, 3, 8).translate(0, -len / 2, 0);

/** Each bone: its parent, where its pivot sits in the parent's frame, and its shape in its own frame. In the order a
 *  parent always comes before its children. */
export const BONES: { bone: Bone; parent: Bone | null; offset: [number, number, number]; geometry: () => BufferGeometry }[] = [
  { bone: "pelvis", parent: null, offset: [0, 0, 0], geometry: () => new CylinderGeometry(0.165, 0.15, 0.2, 12).scale(1, 1, 0.62).translate(0, 0.04, 0) },
  {
    bone: "torso", parent: "pelvis", offset: [0, 0.06, 0],
    // Shoulders broad, a short neck: a crowd seen from above still reads as people, not pins.
    geometry: () => merge(
      new CylinderGeometry(0.215, 0.16, 0.5, 12).scale(1, 1, 0.6).translate(0, 0.27, 0),
      new SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.08, 0.38, 0.62).translate(0, 0.49, 0),
      new CylinderGeometry(0.06, 0.065, 0.08, 8).translate(0, 0.53, 0),
    ),
  },
  { bone: "head", parent: "torso", offset: [0, NECK - 0.06, 0], geometry: () => new SphereGeometry(0.098, 14, 12).scale(1, 1.15, 1.05).translate(0, HEAD, 0) },
  { bone: "upperArmL", parent: "torso", offset: [0.215, 0.44, 0], geometry: () => limb(0.055, UPPER) },
  { bone: "lowerArmL", parent: "upperArmL", offset: [0, -UPPER, 0], geometry: () => limb(0.05, LOWER) },
  { bone: "upperArmR", parent: "torso", offset: [-0.215, 0.44, 0], geometry: () => limb(0.055, UPPER) },
  { bone: "lowerArmR", parent: "upperArmR", offset: [0, -UPPER, 0], geometry: () => limb(0.05, LOWER) },
  { bone: "thighL", parent: "pelvis", offset: [0.09, 0, 0], geometry: () => limb(0.075, THIGH) },
  { bone: "shinL", parent: "thighL", offset: [0, -THIGH, 0], geometry: () => merge(limb(0.065, SHIN - 0.03), new BoxGeometry(0.09, 0.05, 0.2).translate(0, -SHIN + 0.025, 0.05)) },
  { bone: "thighR", parent: "pelvis", offset: [-0.09, 0, 0], geometry: () => limb(0.075, THIGH) },
  { bone: "shinR", parent: "thighR", offset: [0, -THIGH, 0], geometry: () => merge(limb(0.065, SHIN - 0.03), new BoxGeometry(0.09, 0.05, 0.2).translate(0, -SHIN + 0.025, 0.05)) },
];

/** What a firefighter or a guard wears over the clay: a helmet on the head, a heavier coat over the torso. */
export const KITS: Record<"helmet" | "coat", { bone: Bone; geometry: () => BufferGeometry }> = {
  helmet: {
    bone: "head",
    geometry: () => merge(
      new SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1.1).translate(0, HEAD + 0.02, 0),
      new CylinderGeometry(0.17, 0.17, 0.015, 16).scale(1, 1, 1.15).translate(0, HEAD + 0.02, -0.015),
    ),
  },
  coat: { bone: "torso", geometry: () => new CylinderGeometry(0.235, 0.2, 0.62, 12).scale(1, 1, 0.66).translate(0, 0.22, 0) },
};

const euler = new Euler(), tmp = new Matrix4();
const rot = (a?: [number, number, number]) => (a ? tmp.clone().makeRotationFromEuler(euler.set(a[0], a[1], a[2])) : new Matrix4());

/** Every bone's world matrix: `place` puts the figure in the world (where it stands, which way it faces). */
export function boneMatrices(j: Joints, root: Root, place: Matrix4): Record<Bone, Matrix4> {
  const out = {} as Record<Bone, Matrix4>;
  for (const b of BONES) {
    const parent = b.parent ? out[b.parent] : place.clone().multiply(new Matrix4().makeTranslation(0, root.y, 0)).multiply(rot([root.pitch, 0, root.roll]));
    out[b.bone] = parent.clone().multiply(new Matrix4().makeTranslation(...b.offset)).multiply(rot(j[b.bone]));
  }
  return out;
}

const at = (m: Matrix4, x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(m);
/** Where the head (its centre), the hands and the soles are, standing at the origin facing +z. */
export function ends(j: Joints, root: Root, place = new Matrix4()) {
  const m = boneMatrices(j, root, place);
  return {
    head: at(m.head, 0, HEAD, 0),
    handL: at(m.lowerArmL, 0, -LOWER, 0),
    handR: at(m.lowerArmR, 0, -LOWER, 0),
    footL: at(m.shinL, 0, -SHIN, 0),
    footR: at(m.shinR, 0, -SHIN, 0),
    kneeL: at(m.shinL, 0, 0, 0),
    kneeR: at(m.shinR, 0, 0, 0),
    pelvis: at(m.pelvis, 0, 0, 0),
  };
}
