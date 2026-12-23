// The film's people as MakeHuman bodies (2026-12-05: the user said yes to swapping them in for the jointed clay figures).
// people/build.py makes nine characters (out/people/<id>.glb); this keeps a pool of posable copies of each, and the
// scene asks for one per person per frame: a clubgoer for the crowd, the rescuer for a firefighter, the guard, the DJ.
// Copies are made as a frame first needs them and reused after; whatever a frame leaves unused is hidden.
//
// Two ways to draw a person. Near the camera (and anyone a shot places by hand): a skinned copy, joints bending
// smoothly. Further off, the crowd: each body cut into its 11 limbs, every limb of every person one instanced mesh, as the
// jointed figures were drawn, triangles across a joint in both limbs so cloth overlaps there instead of tearing.
// Measured 2026-12-05 on the densest shot (390 dancing): old jointed figures 1.8 s a frame, all skinned 7.8 s, limbs past
// NEAR 6 s. Cutting the bodies down further for the far crowd (a ~1.2k-vertex copy) shattered the clothes: not used.
import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, InstancedMesh, type Material, Matrix3, Matrix4, MeshStandardMaterial,
  type Object3D, type SkinnedMesh, type Texture, Vector3,
} from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Joints, Root } from "./figure";
import { MAP, type Person, loadPerson, makePerson, posePerson } from "./people";

/** Closer than this to the camera (m, across the floor), a crowd member is drawn skinned. */
export const NEAR = 4;
/** The most people of one kind drawn as limbs in a frame. */
const LIMBS_MAX = 440;

/** Who a person is drawn as. The crowd and anyone a shot places without a role are clubgoers. */
export const CROWD = ["clubber-woman", "clubber-man", "student-woman", "clubber-man", "clubber-woman"] as const;
// A firefighter is the soldier body: its helmet is what said "firefighter" on the old figures (a helmet kit).
const ROLE = { firefighter: "soldier", guard: "guard", dj: "dj" } as const;
/** People drawn outside the crowd: the families on the pavement in the years after (years.ts). */
export const MOURNERS = ["older-man", "clubber-woman", "clubber-man", "student-woman", "older-man", "clubber-woman", "clubber-man"] as const;
const IDS = [...new Set([...CROWD, ...Object.values(ROLE), ...MOURNERS])];

/** Clay shades: neighbours in a crowd differ a little, as in the mock; firefighters and guards darker, as their kit was. */
const SHADES = [0x8d8983, 0x96918a, 0x84807a, 0x9a948c];
const DARK = 0x5d5953;

let gltfs: Map<string, GLTF> | null = null;
let loading: Promise<void> | null = null;
/** Loads every character once (`url` turns an id into the .glb's address). */
export function loadPeople(url: (id: string) => string) {
  loading ??= Promise.all(IDS.map(async (id) => [id, await loadPerson(url(id))] as const)).then((got) => { gltfs = new Map(got); });
  return loading;
}
export const peopleLoaded = () => gltfs !== null;
/** A loaded character by id (after loadPeople), for scenes that pose their own few people. */
export const personModel = (id: string) => { const g = gltfs?.get(id); if (!g) throw new Error(`person ${id} isn't loaded (loadPeople first)`); return g; };

/** Which character a person is: by role, else picked from the crowd by their seed. */
export function who(seed: number, role?: keyof typeof ROLE) {
  return role ? ROLE[role] : CROWD[Math.abs(Math.round(seed * 7919)) % CROWD.length];
}

const hand = new Vector3(), elbow = new Vector3();

/** One kind of person cut into limbs: a posable template (its bones give each limb's matrix) and one instanced mesh
 *  per limb and material. */
type Limbs = { template: Person; parts: { mesh: InstancedMesh; bone: string }[]; n: number };

const LIMB_BONES = new Set(MAP.map(([, name]) => name));

/** Cuts a character's skinned meshes into limbs: each triangle goes with the limb (of our 11) that moves most of each of
 *  its vertices, each limb's triangles put in that bone's own frame at bind, so the bone's world matrix places them. */
function cut(gltf: GLTF, parent: Object3D): Limbs {
  const template = makePerson(gltf);
  const parts: Limbs["parts"] = [];
  const skinned: SkinnedMesh[] = [];
  gltf.scene.traverse((o) => { if ((o as SkinnedMesh).isSkinnedMesh) skinned.push(o as SkinnedMesh); });
  for (const sm of skinned) {
    const bones = sm.skeleton.bones;
    // Each bone of the skeleton -> the limb bone it rides with (itself, or its nearest limb ancestor; above the pelvis, the pelvis).
    const limbOf = bones.map((b) => { let o: Object3D | null = b; while (o && !LIMB_BONES.has(o.name)) o = o.parent; return o?.name ?? "pelvis"; });
    const g = sm.geometry.index ? sm.geometry.toNonIndexed() : sm.geometry;
    const pos = g.getAttribute("position"), nor = g.getAttribute("normal"), uv = g.getAttribute("uv");
    const si = g.getAttribute("skinIndex"), sw = g.getAttribute("skinWeight");
    const limbAt = (v: number) => {
      const sum = new Map<string, number>();
      for (let k = 0; k < 4; k++) { const l = limbOf[si.getComponent(v, k)]; sum.set(l, (sum.get(l) ?? 0) + sw.getComponent(v, k)); }
      return [...sum].sort((a, b) => b[1] - a[1])[0][0];
    };
    const tris = new Map<string, number[]>();
    // A triangle across two limbs goes in both: they overlap at the joint, where one or the other alone tore the cloth.
    for (let t = 0; t < pos.count; t += 3) {
      for (const l of new Set([limbAt(t), limbAt(t + 1), limbAt(t + 2)])) { if (!tris.has(l)) tris.set(l, []); tris.get(l)!.push(t); }
    }
    const src = sm.material as MeshStandardMaterial, hair = !!src.map;
    const mat = limbMaterial(hair ? src.map : null);
    for (const [limb, list] of tris) {
      const idx = bones.findIndex((b) => b.name === limb);
      // Bind space -> this bone's frame: what three's skinning does before the bone's world matrix.
      const m = new Matrix4().copy(sm.skeleton.boneInverses[idx]).multiply(sm.bindMatrix), nm = new Matrix3().getNormalMatrix(m);
      const P = new Float32Array(list.length * 9), N = new Float32Array(list.length * 9), U = uv && hair ? new Float32Array(list.length * 6) : null;
      const v = new Vector3();
      list.forEach((t, i) => {
        for (let c = 0; c < 3; c++) {
          v.fromBufferAttribute(pos, t + c).applyMatrix4(m).toArray(P, (i * 3 + c) * 3);
          v.fromBufferAttribute(nor, t + c).applyMatrix3(nm).normalize().toArray(N, (i * 3 + c) * 3);
          if (U) { U[(i * 3 + c) * 2] = uv.getX(t + c); U[(i * 3 + c) * 2 + 1] = uv.getY(t + c); }
        }
      });
      const geo = new BufferGeometry();
      geo.setAttribute("position", new BufferAttribute(P, 3));
      geo.setAttribute("normal", new BufferAttribute(N, 3));
      if (U) geo.setAttribute("uv", new BufferAttribute(U, 2));
      const mesh = new InstancedMesh(geo, mat, LIMBS_MAX);
      mesh.castShadow = mesh.receiveShadow = true;
      // Instanced bounds go stale as the crowd moves: never cull it.
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.setColorAt(0, new Color(1, 1, 1));
      parent.add(mesh);
      parts.push({ mesh, bone: limb });
    }
  }
  return { template, parts, n: 0 };
}

/** White clay tinted per person (instance colour); hair keeps its strands' alpha. */
function limbMaterial(map: Texture | null): Material {
  return map
    ? new MeshStandardMaterial({ color: 0xffffff, map, alphaTest: 0.5, side: DoubleSide, roughness: 0.9 })
    : new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
}

const shade = new Color();

export class People {
  private pools = new Map<string, Person[]>();
  private used = new Map<string, number>();
  private limbs = new Map<string, Limbs>();
  constructor(private parent: Object3D) {}

  /** Before a frame: every copy free again. */
  begin() {
    for (const k of this.pools.keys()) this.used.set(k, 0);
    for (const l of this.limbs.values()) l.n = 0;
  }

  /** Puts a person of kind `id` in the frame (our joints and root, placed by `place` at uniform `scale`): skinned when
   *  `near`, else as limbs (`n` picks their shade). Returns where a cigarette would be in their right hand (past the
   *  wrist, along the forearm from the elbow). */
  put(id: string, joints: Joints, root: Root, place: Matrix4, scale: number, dark = false, near = true, n = 0): Vector3 {
    if (!near) return this.putLimbs(id, joints, root, place, scale, dark, n);
    const pool = this.pools.get(id) ?? [], i = this.used.get(id) ?? 0;
    if (!this.pools.has(id)) this.pools.set(id, pool);
    if (i >= pool.length) {
      const p = makePerson(gltfs!.get(id)!, SHADES[pool.length % SHADES.length]);
      this.parent.add(p.root);
      pool.push(p);
    }
    this.used.set(id, i + 1);
    const p = pool[i];
    p.root.visible = true;
    p.root.scale.setScalar(scale);
    p.root.updateMatrixWorld(true);
    tint(p, dark);
    posePerson(p, joints, root, place);
    p.bones.hand_r.getWorldPosition(hand);
    p.bones.lowerarm_r.getWorldPosition(elbow);
    return hand.clone().add(hand.clone().sub(elbow).normalize().multiplyScalar(0.09 * scale));
  }

  private putLimbs(id: string, joints: Joints, root: Root, place: Matrix4, scale: number, dark: boolean, n: number): Vector3 {
    let l = this.limbs.get(id);
    if (!l) this.limbs.set(id, (l = cut(gltfs!.get(id)!, this.parent)));
    if (l.n >= LIMBS_MAX) return new Vector3();
    const p = l.template;
    p.root.scale.setScalar(scale);
    p.root.updateMatrixWorld(true);
    posePerson(p, joints, root, place);
    shade.set(dark ? DARK : SHADES[n % SHADES.length]);
    for (const { mesh, bone } of l.parts) {
      mesh.setMatrixAt(l.n, p.bones[bone].matrixWorld);
      mesh.setColorAt(l.n, shade);
    }
    l.n++;
    p.bones.hand_r.getWorldPosition(hand);
    p.bones.lowerarm_r.getWorldPosition(elbow);
    return hand.clone().add(hand.clone().sub(elbow).normalize().multiplyScalar(0.09 * scale));
  }

  /** After a frame: hide the copies it didn't use, and draw as many limbs as were put. */
  end() {
    for (const [id, pool] of this.pools) for (let i = this.used.get(id) ?? 0; i < pool.length; i++) pool[i].root.visible = false;
    for (const l of this.limbs.values()) {
      for (const { mesh } of l.parts) {
        mesh.count = l.n;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }
}

/** The darker clay for a firefighter or a guard, kept on the copy so it changes only when its role does. */
function tint(p: Person, dark: boolean) {
  if (p.root.userData.dark === dark) return;
  p.root.userData.dark = dark;
  p.root.traverse((o) => {
    const m = (o as { material?: { color?: Color; userData: Record<string, unknown> } }).material;
    if (!m?.color) return;
    m.userData.base ??= m.color.getHex();
    m.color.set(dark ? DARK : (m.userData.base as number));
  });
}
