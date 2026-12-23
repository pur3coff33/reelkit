// MakeHuman people in the reconstruction (2026-12-04: the user picked MakeHuman's grey bodies, "perfect", after the
// code-drawn mannequins looked "too ai"). people/build.py makes each character a .glb with the game-engine rig; this
// loads it, paints it clay and drives its skeleton with our motions (motion.ts → figure.ts's 11 bones): each of our
// bones aims the matching MakeHuman bone the way ours points, measured against both rigs' rest poses, so every motion
// works unchanged on a real human body.
import { type Bone as TBone, DoubleSide, Matrix4, type Mesh, MeshStandardMaterial, type Object3D, Quaternion, type SkinnedMesh, Vector3 } from "three";
import { type GLTF, GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { type Bone, type Joints, LEG, type Root, boneMatrices } from "./figure";

/** Our bone → the MakeHuman bone it drives, and which way ours points at rest (arms and legs hang, the trunk rises). */
export const MAP: [Bone, string, string, [number, number, number]][] = [
  ["pelvis", "pelvis", "spine_01", [0, 1, 0]],
  ["torso", "spine_01", "neck_01", [0, 1, 0]],
  ["head", "neck_01", "head", [0, 1, 0]],
  ["upperArmL", "upperarm_l", "lowerarm_l", [0, -1, 0]], ["lowerArmL", "lowerarm_l", "hand_l", [0, -1, 0]],
  ["upperArmR", "upperarm_r", "lowerarm_r", [0, -1, 0]], ["lowerArmR", "lowerarm_r", "hand_r", [0, -1, 0]],
  ["thighL", "thigh_l", "calf_l", [0, -1, 0]], ["shinL", "calf_l", "foot_l", [0, -1, 0]],
  ["thighR", "thigh_r", "calf_r", [0, -1, 0]], ["shinR", "calf_r", "foot_r", [0, -1, 0]],
];

export type Person = { root: Object3D; bones: Record<string, TBone>; align: Map<string, Quaternion>; pelvisY: number; footY: number };

const loader = new GLTFLoader();
const cache = new Map<string, Promise<GLTF>>();
export const loadPerson = (url: string) => { if (!cache.has(url)) cache.set(url, loader.loadAsync(url).then(oneMesh)); return cache.get(url)!; };

/** Body, eyes, clothes and shoes merged into one skinned mesh (they share one skin and one clay material); the hair
 *  stays apart for its alpha. A crowd of 390 drew six meshes a person, three times a frame (light, shadow, AO): merged
 *  it draws two (2026-12-05). */
function oneMesh(gltf: GLTF): GLTF {
  const parts: SkinnedMesh[] = [];
  gltf.scene.traverse((o) => { const m = o as SkinnedMesh; if (m.isSkinnedMesh && !(m.material as MeshStandardMaterial).map) parts.push(m); });
  if (parts.length < 2) return gltf;
  const [first] = parts;
  const merged = new (first.constructor as typeof SkinnedMesh)(mergeGeometries(parts.map((m) => m.geometry))!, first.material);
  merged.name = "person";
  first.parent!.add(merged);
  merged.bind(first.skeleton, first.bindMatrix);
  for (const m of parts) m.parent!.remove(m);
  return gltf;
}

/** A posable copy of a loaded character in clay (`colour`); hair keeps its strands' alpha, a shade darker. */
export function makePerson(gltf: GLTF, colour = 0xb5ada3, roughness = 0.85): Person {
  const root = clone(gltf.scene);
  const clay = new MeshStandardMaterial({ color: colour, roughness });
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    // Only hair still has a texture (build.py): its alpha cuts the strands; its colour darkens the clay a little.
    const tex = (m.material as MeshStandardMaterial).map;
    m.material = tex ? new MeshStandardMaterial({ color: colour, map: tex, alphaTest: 0.5, side: DoubleSide, roughness: 0.9 }) : clay;
    m.castShadow = m.receiveShadow = true;
    (m as SkinnedMesh).frustumCulled = false;
  });
  const bones: Record<string, TBone> = {};
  root.traverse((o) => { if ((o as TBone).isBone) bones[o.name] = o as TBone; });
  root.updateWorldMatrix(true, true);
  // How far each driven bone's rest direction is from ours: the turn that makes it hang (or rise) like our rest pose.
  const align = new Map<string, Quaternion>();
  const p = new Vector3(), c = new Vector3();
  for (const [, name, child, aim] of MAP) {
    bones[name].getWorldPosition(p);
    bones[child].getWorldPosition(c);
    align.set(name, new Quaternion().setFromUnitVectors(c.sub(p).normalize(), new Vector3(...aim)));
  }
  const pelvisY = bones.pelvis.getWorldPosition(p).y;
  const footY = Math.min(bones.foot_l.getWorldPosition(p).y, bones.foot_r.getWorldPosition(c).y);
  // Rest world rotations, kept on the bones for posing.
  for (const [, name] of MAP) bones[name].userData.rest = bones[name].getWorldQuaternion(new Quaternion());
  return { root, bones, align, pelvisY, footY };
}

const q = new Quaternion(), pq = new Quaternion(), wq = new Quaternion(), v = new Vector3(), s = new Vector3();

/** Poses a person with our joints and root, standing where `place` puts them (as figure.ts's boneMatrices). */
export function posePerson(person: Person, j: Joints, root: Root, place: Matrix4) {
  const ours = boneMatrices(j, root, place), { bones } = person;
  // The hips where ours are, the height scaled from our leg to theirs.
  const hip = new Vector3().setFromMatrixPosition(ours.pelvis), floor = new Vector3().setFromMatrixPosition(place);
  const k = (person.pelvisY - person.footY) / LEG;
  hip.y = floor.y + (hip.y - floor.y) * k + person.footY;
  for (const [b, name] of MAP) {
    const bone = bones[name];
    ours[b].decompose(v, wq, s);
    // Their bone's world rotation: their rest, turned to our rest pose, then turned as our bone is.
    q.copy(wq).multiply(person.align.get(name)!).multiply(bone.userData.rest as Quaternion);
    bone.parent!.updateWorldMatrix(true, false);
    bone.parent!.getWorldQuaternion(pq);
    bone.quaternion.copy(pq.invert().multiply(q));
    if (name === "pelvis") {
      const inv = new Matrix4().copy(bone.parent!.matrixWorld).invert();
      bone.position.copy(hip.clone().applyMatrix4(inv));
    }
    bone.updateWorldMatrix(false, true);
  }
}
