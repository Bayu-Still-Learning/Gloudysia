// Procedural rig (hierarchical bone Groups) + Animation State Machine +
// Two-bone IK kaki (raycast ke terrain) + look-at/head tracking + secondary motion.
// M4: dipakai oleh Player.tsx untuk menggerakkan hierarki bone; physics/collision tetap Rapier.
import { Group, Object3D, Quaternion, Vector3, MathUtils } from "three";
import { getTerrainHeight } from "../world/map";

export type AnimState =
  | "idle" | "walk" | "run" | "jump" | "fall" | "land"
  | "swim" | "crouch" | "chop" | "mine" | "dig" | "hoe"
  | "gather" | "pickup" | "eat" | "drink" | "craft" | "build"
  | "fish" | "bow" | "sit" | "wave";

export type Pose = {
  state: AnimState;
  grounded: boolean;
  speed: number;
  wet: boolean;
};

// ---- Secondary motion: spring-damper (rambut/tas) ----
export class Spring {
  v = 0;
  constructor(private x = 0, private stiffness = 80, private damping = 12) {}
  update(dt: number, target: number) {
    const acc = -this.stiffness * (this.x - target) - this.damping * this.v;
    this.v += acc * dt;
    this.x += this.v * dt;
    return this.x;
  }
}

// ---- State machine: transisi berdasarkan pose (action & locomotion) ----
export function resolveState(prev: AnimState, p: Pose): AnimState {
  const action: AnimState[] = ["chop", "mine", "dig", "hoe", "gather", "pickup", "eat", "drink", "craft", "build", "fish", "bow", "sit", "wave"];
  if (action.includes(p.state)) return p.state;
  if (p.state === "jump" || p.state === "fall" || p.state === "land") return p.state;
  if (!p.grounded) return p.wet ? "swim" : p.speed > 6 ? "jump" : "fall";
  if (p.state === "swim") return p.speed > 5 ? "jump" : "idle";
  if (p.state === "crouch") return "crouch";
  if (p.speed > 7) return "run";
  if (p.speed > 3.5) return "walk";
  return "idle";
}

// ---- Two-bone IK untuk kaki (dengan pole & batas panjang) ----
export function solveTwoBoneIK(
  root: Object3D, mid: Object3D, end: Object3D,
  footWorld: Vector3, poleWorld: Vector3
): boolean {
  const rootP = root.getWorldPosition(new Vector3());
  const midP = mid.getWorldPosition(new Vector3());
  const a = rootP.distanceTo(midP);
  const b = midP.distanceTo(end.getWorldPosition(new Vector3()));
  if (a < 1e-4 || b < 1e-4) return false;

  const L = Math.min(rootP.distanceTo(footWorld), a + b - 1e-3);
  const cosA = Math.max(-1, Math.min(1, (a * a + L * L - b * b) / (2 * a * L)));
  const alpha = Math.acos(cosA);

  const dir = footWorld.clone().sub(rootP).normalize();
  const poleDir = poleWorld.clone().sub(rootP).normalize();
  const axis = new Vector3().crossVectors(dir, poleDir);
  if (axis.lengthSq() < 1e-6) axis.set(0, 1, 0);
  axis.normalize();

  // Hitung posisi world mid/end, lalu terapkan ke bone lokal.
  const midWorld2 = rootP.clone().lerp(footWorld, Math.cos(alpha));
  const endWorld2 = footWorld.clone().lerp(midWorld2, Math.sin(alpha));
  // Terapkan rotasi bone mid/end mengikuti arah
  mid.position.copy(midWorld2.clone().sub(root.getWorldPosition(new Vector3())));
  end.position.copy(endWorld2.clone().sub(root.getWorldPosition(new Vector3())));
  end.lookAt(footWorld);
  return true;
}

// ---- Foot grounding + fase walk (2 kaki, fase berlawanan) ----
export function footTargets(x: number, z: number, walkCycle: number) {
  const y = getTerrainHeight(x, z);
  const phase = walkCycle * Math.PI * 2;
  return [
    { x: x + Math.cos(phase) * 0.35, z: z, y },
    { x: x - Math.cos(phase) * 0.35, z: z, y },
  ];
}

// ---- Secondary motion: amp untuk rambut/tas ----
export function secondary(phase: number, amp: number) {
  return Math.sin(phase * 1.7) * amp;
}

export function damp(a: number, b: number, lambda: number, dt: number) {
  return MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

// ---- Rig hierarki (bone Groups) dengan pivot di dasar bone ----
export function createRig() {
  const root = new Group();
  const hips = new Group(); const spine = new Group(); const chest = new Group();
  const neck = new Group(); const head = new Group();
  const lShoulder = new Group(); const lUpper = new Group(); const lFore = new Group(); const lHand = new Group();
  const rShoulder = new Group(); const rUpper = new Group(); const rFore = new Group(); const rHand = new Group();
  const lThigh = new Group(); const lCalf = new Group(); const lFoot = new Group(); const lToe = new Group();
  const rThigh = new Group(); const rCalf = new Group(); const rFoot = new Group(); const rToe = new Group();

  root.add(hips);
  hips.add(spine);
  spine.add(chest);
  chest.add(neck);
  neck.add(head);
  chest.add(lShoulder); lShoulder.add(lUpper); lUpper.add(lFore); lFore.add(lHand);
  chest.add(rShoulder); rShoulder.add(rUpper); rUpper.add(rFore); rFore.add(rHand);
  hips.add(lThigh); lThigh.add(lCalf); lCalf.add(lFoot); lFoot.add(lToe);
  hips.add(rThigh); rThigh.add(rCalf); rCalf.add(rFoot); rFoot.add(rToe);

  // Pivot berada di dasar bone (0,0,0 lokal) agar ayunan berpusat di sendi.
  return {
    root, hips, spine, chest, neck, head,
    lShoulder, lUpper, lFore, lHand, rShoulder, rUpper, rFore, rHand,
    lThigh, lCalf, lFoot, lToe, rThigh, rCalf, rFoot, rToe,
  } as const;
}

export type Rig = ReturnType<typeof createRig>;