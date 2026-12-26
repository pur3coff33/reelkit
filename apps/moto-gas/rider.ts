// The rider: a MakeHuman body (CC0) from the kit's people, dressed in colour, with a helmet, posed by reaching: hands and
// feet go to points in the world and the limbs bend to follow. World here: metres, the scooter's front at -x, left at +z.
import { Box3, type Bone, Color, DoubleSide, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D, Quaternion, RepeatWrapping, type SkinnedMesh, type Texture, Vector3 } from "three";

type V3 = [number, number, number];
const q = new Quaternion(), pq = new Quaternion(), wq = new Quaternion(), a = new Vector3(), b = new Vector3(), c = new Vector3();

export type Pose = {
  hip: V3; /** forward lean of the trunk, radians */ lean: number; /** head nod relative to upright: + looks down */ nod: number; /** head turn: + to the scooter's left */ turn: number;
  handL: V3; handR: V3; footL: V3; footR: V3; /** toe pitch: + toes down */ toeL: number; toeR: number; /** pushes the left knee outwards */ kneeL?: number; /** throttle hand's twist */ twist: number; grip: number;
};

export class Rider {
  root = new Group();
  private bones: Record<string, Bone> = {};
  private rest = new Map<Bone, Quaternion>();
  private hipRest = new Vector3();

  constructor(body: Object3D, helmet: Object3D, denim: Texture, look2: { shirt?: number; helmet?: number; shoes?: number } = {}) {
    denim.wrapS = denim.wrapT = RepeatWrapping; denim.repeat.set(14, 14);
    const skin = new MeshStandardMaterial({ color: 0x9a6547, roughness: 0.55 });
    const look: [RegExp, MeshStandardMaterial | null][] = [
      [/tshirt/, new MeshStandardMaterial({ color: look2.shirt ?? 0xe9e6df, roughness: 0.85, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -300 })],
      [/jeans/, new MeshStandardMaterial({ color: 0x27406b, roughness: 0.88, normalMap: denim })],
      [/shoes/, new MeshStandardMaterial({ color: look2.shoes ?? 0xc8362b, roughness: 0.6 })],
      [/male1591/, skin], [/low-poly|headset|short0/, null],
    ];
    body.traverse((o) => {
      const b2 = o as Bone; if (b2.isBone) { this.bones[o.name] = b2; this.rest.set(b2, b2.quaternion.clone()); }
      const m = o as SkinnedMesh; if (!m.isMesh) return;
      const hit = look.find(([r]) => r.test(o.name)); m.visible = !!hit?.[1]; if (hit?.[1]) m.material = hit[1];
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    });
    this.root.add(body); body.updateWorldMatrix(true, true);
    this.bones.pelvis.getWorldPosition(this.hipRest);
    // The helmet, fitted at rest and then carried by the head.
    const h = new Group(); h.add(helmet);
    const size = new Box3().setFromObject(helmet).getSize(new Vector3()); helmet.scale.multiplyScalar(0.262 / size.x); h.position.set(0, 1.49, 0.045);
    helmet.traverse((o) => {
      const m = o as Mesh; if (!m.isMesh) return; m.castShadow = true;
      const old = m.material as MeshStandardMaterial;
      if (/helmet/.test(old.name)) m.material = new MeshPhysicalMaterial({ ...(look2.helmet !== undefined ? { color: look2.helmet } : { map: old.map }), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, side: DoubleSide });
      else if (/002/.test(old.name)) m.material = new MeshPhysicalMaterial({ color: new Color(0x0b0d12), roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.93, envMapIntensity: 1.6 });
      else m.material = new MeshStandardMaterial({ color: 0x16171a, roughness: 0.95, side: DoubleSide });
    });
    this.root.add(h); h.updateWorldMatrix(true, true);
    this.bones.head.attach(h);
    // The body faces +z as made; the scooter's front is -x.
    this.root.rotation.y = -Math.PI / 2;
  }

  /** Turns `bone` (world) by quaternion `t`. */
  private turn(bone: Bone, t: Quaternion) {
    bone.getWorldQuaternion(wq); bone.parent!.getWorldQuaternion(pq);
    bone.quaternion.copy(pq.invert().multiply(t.clone().multiply(wq))); bone.updateWorldMatrix(false, true);
  }
  private aim(bone: string, child: string, dir: Vector3) {
    const B = this.bones[bone]; B.getWorldPosition(a); this.bones[child].getWorldPosition(b);
    this.turn(B, q.setFromUnitVectors(b.sub(a).normalize(), dir.clone().normalize()));
  }
  /** Bends upper → lower so that `end` reaches `target`, the joint pushed towards `pole`. */
  private reach(upper: string, lower: string, end: string, target: Vector3, pole: Vector3) {
    const P = new Vector3(), K = new Vector3(), E = new Vector3();
    this.bones[upper].getWorldPosition(P); this.bones[lower].getWorldPosition(K); this.bones[end].getWorldPosition(E);
    const l1 = P.distanceTo(K), l2 = K.distanceTo(E), to = target.clone().sub(P), d = Math.min(to.length(), (l1 + l2) * 0.995); to.normalize();
    const side = pole.clone().addScaledVector(to, -pole.dot(to)).normalize();
    const cosA = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
    const knee = P.clone().addScaledVector(to, l1 * cosA).addScaledVector(side, l1 * Math.sqrt(1 - cosA * cosA));
    this.aim(upper, lower, knee.clone().sub(P));
    this.bones[lower].getWorldPosition(K);
    this.aim(lower, end, P.clone().addScaledVector(to, d).sub(K));
  }

  pose(p: Pose) {
    for (const [bone, r] of this.rest) bone.quaternion.copy(r);
    // Root: put the pelvis at the hip point.
    this.root.position.set(0, 0, 0); this.root.updateWorldMatrix(true, true);
    this.bones.pelvis.getWorldPosition(c); this.root.position.set(p.hip[0] - c.x, p.hip[1] - c.y, p.hip[2] - c.z); this.root.updateWorldMatrix(true, true);
    const Z = new Vector3(0, 0, 1), Y = new Vector3(0, 1, 0), t = new Quaternion();
    // Leaning forward (towards -x) turns +z-wise.
    this.turn(this.bones.pelvis, t.setFromAxisAngle(Z, p.lean * 0.4));
    for (const s of ["spine_01", "spine_02", "spine_03"]) this.turn(this.bones[s], t.setFromAxisAngle(Z, p.lean * 0.2));
    this.turn(this.bones.neck_01, t.setFromAxisAngle(Z, (p.nod - p.lean) * 0.5));
    this.turn(this.bones.head, t.setFromAxisAngle(Z, (p.nod - p.lean) * 0.5));
    this.turn(this.bones.head, t.setFromAxisAngle(Y, p.turn));
    for (const [s, sz, hand, foot, toe] of [["l", 1, p.handL, p.footL, p.toeL], ["r", -1, p.handR, p.footR, p.toeR]] as const) {
      // The wrist sits a palm's length behind and above the grip, and drops round it as the throttle opens.
      const tw = s === "r" ? p.twist : 0, C = Math.cos(tw), S = Math.sin(tw);
      this.reach(`upperarm_${s}`, `lowerarm_${s}`, `hand_${s}`, new Vector3(hand[0] + 0.07 * C + 0.03 * S, hand[1] - 0.07 * S + 0.03 * C, hand[2]), new Vector3(0.25, -0.75, sz * 0.8));
      this.aim(`hand_${s}`, `middle_01_${s}`, new Vector3(-1, -0.35, 0));
      // Palm down: roll the hand about its own length until the knuckles lie along the bar.
      const H = this.bones[`hand_${s}`]; H.getWorldPosition(a);
      this.bones[`index_01_${s}`].getWorldPosition(b); this.bones[`pinky_01_${s}`].getWorldPosition(c);
      const axis = new Vector3(-1, -0.35, 0).normalize(), k = b.clone().sub(c); k.addScaledVector(axis, -k.dot(axis)).normalize();
      const want = new Vector3(0, 0, -sz); const ang = Math.atan2(axis.dot(k.clone().cross(want)), k.dot(want));
      this.turn(H, t.setFromAxisAngle(axis, ang));
      if (s === "r") this.turn(H, t.setFromAxisAngle(Z, -p.twist));
      // Fingers close round the bar.
      for (const f of ["index", "middle", "ring", "pinky"]) for (const [j, amt] of [["01", 0.75], ["02", 1.15], ["03", 0.7]] as const) this.turn(this.bones[`${f}_${j}_${s}`], t.setFromAxisAngle(Z, amt * p.grip));
      this.reach(`thigh_${s}`, `calf_${s}`, `foot_${s}`, new Vector3(foot[0], foot[1] + 0.085, foot[2]), new Vector3(-1, 0.45, sz * 0.22 + (s === "l" ? p.kneeL ?? 0 : 0)));
      this.aim(`foot_${s}`, `ball_${s}`, new Vector3(-Math.cos(toe + 0.45), -Math.sin(toe + 0.45), sz * 0.12));
    }
  }
}
