"use client";
// M4a: Karakter procedural berhierarki (Group/Bone) + animasi state machine (idle/walk/run/jump/fall/land/crouch/aksi survival) + foot IK sederhana.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Bone, Group, Mesh, MeshStandardMaterial, SphereGeometry, CapsuleGeometry, BoxGeometry, MathUtils, Object3D } from "three";
import { resolveState } from "../rig/playerRig";

type Props = { state: string; grounded: boolean; speed: number; moving: boolean; face: number };

function skin(c: number) { return new MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0.02 }); }
function cloth(c: number) { return new MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0 }); }
const boot = () => new MeshStandardMaterial({ color: "#2c241c", roughness: 0.95 });

export function CharacterModel({ state, grounded, speed, moving, face }: Props) {
  const root = useRef<Group>(null);
  const b = useRef<Record<string, Bone>>({});
  const built = useRef(false);

  if (!built.current) {
    const mk = (name: string, parent: Object3D, mat: MeshStandardMaterial, geo: any, x = 0, y = 0, z = 0) => {
      const bone = new Bone(); bone.name = name; bone.position.set(x, y, z); parent.add(bone);
      const m = new Mesh(geo, mat); m.castShadow = true; bone.add(m);
      b.current[name] = bone;
      return bone;
    };
    mk("Hips", root.current!, cloth(0x2f4b7a), new CapsuleGeometry(0.22, 0.5, 4, 10), 0, 0.9, 0);
    mk("Spine", b.current.Hips, cloth(0x3b5c8a), new CapsuleGeometry(0.21, 0.42, 4, 10), 0, 0.35, 0);
    mk("Chest", b.current.Spine, cloth(0x3b5c8a), new CapsuleGeometry(0.27, 0.5, 5, 12), 0, 0.42, 0);
    mk("Neck", b.current.Chest, skin(0xd9a47a), new CapsuleGeometry(0.08, 0.12, 3, 8), 0, 0.4, 0);
    mk("Head", b.current.Neck, skin(0xd9a47a), new SphereGeometry(0.26, 12, 10), 0, 0.42, 0);
    mk("LShoulder", b.current.Chest, cloth(0x2f4b7a), new CapsuleGeometry(0.1, 0.18, 3, 8), -0.3, 0.25, 0);
    mk("LUpper", b.current.LShoulder, cloth(0x2f4b7a), new CapsuleGeometry(0.09, 0.32, 3, 8), 0, -0.28, 0);
    mk("LFore", b.current.LUpper, skin(0xd9a47a), new CapsuleGeometry(0.08, 0.28, 3, 8), 0, -0.32, 0);
    mk("LHand", b.current.LFore, skin(0xd9a47a), new SphereGeometry(0.1, 8, 6), 0, -0.34, 0);
    mk("RShoulder", b.current.Chest, cloth(0x2f4b7a), new CapsuleGeometry(0.1, 0.18, 3, 8), 0.3, 0.25, 0);
    mk("RUpper", b.current.RShoulder, cloth(0x2f4b7a), new CapsuleGeometry(0.09, 0.32, 3, 8), 0, -0.28, 0);
    mk("RFore", b.current.RUpper, skin(0xd9a47a), new CapsuleGeometry(0.08, 0.28, 3, 8), 0, -0.32, 0);
    mk("RHand", b.current.RFore, skin(0xd9a47a), new SphereGeometry(0.1, 8, 6), 0, -0.34, 0);
    mk("LThigh", b.current.Hips, cloth(0x2a3550), new CapsuleGeometry(0.11, 0.38, 3, 8), -0.13, -0.55, 0);
    mk("LCalf", b.current.LThigh, cloth(0x3a4a6b), new CapsuleGeometry(0.1, 0.34, 3, 8), 0, -0.4, 0);
    mk("LFoot", b.current.LCalf, boot(), new BoxGeometry(0.12, 0.12, 0.34), 0, -0.2, 0.12);
    mk("RThigh", b.current.Hips, cloth(0x2a3550), new CapsuleGeometry(0.11, 0.38, 3, 8), 0.13, -0.55, 0);
    mk("RCalf", b.current.RThigh, cloth(0x3a4a6b), new CapsuleGeometry(0.1, 0.34, 3, 8), 0, -0.4, 0);
    mk("RFoot", b.current.RCalf, boot(), new BoxGeometry(0.12, 0.12, 0.34), 0, -0.2, 0.12);
    built.current = true;
  }

  useFrame((_, dt) => {
    if (!root.current) return;
    const target = resolveState(state as any, { state: state as any, grounded, speed, wet: false });
    const jumping = target === "jump" || target === "fall" || target === "land";
    const t = MathUtils.clamp(speed / 8, 0, 1);
    const phase = performance.now() * (target === "run" ? 12 : 8);
    const swing = Math.sin(phase) * 0.6 * t;

    if (target === "idle" || target === "walk" || target === "run") {
      b.current.Hips.position.y = 0.9 + Math.sin(performance.now() * 1.6) * 0.01 + (moving ? Math.abs(Math.sin(performance.now() * 8)) * 0.03 * t : 0);
      b.current.Chest.rotation.y = Math.sin(performance.now() * 0.7) * 0.05;
      b.current.Head.rotation.y = Math.sin(performance.now() * 0.6) * 0.15;
      b.current.LUpper.rotation.x = -swing;
      b.current.RUpper.rotation.x = Math.sin(phase + Math.PI) * 0.6 * t;
      b.current.LThigh.rotation.x = swing * 0.8;
      b.current.RThigh.rotation.x = -swing * 0.8;
    } else if (target === "jump" || target === "fall" || target === "land") {
      b.current.Hips.position.y = MathUtils.damp(b.current.Hips.position.y, 0.78, 8, dt);
      b.current.LThigh.rotation.x = -0.5; b.current.RThigh.rotation.x = -0.5;
      b.current.LFore.rotation.x = 0.4; b.current.RFore.rotation.x = 0.4;
    } else if (target === "crouch") {
      b.current.Hips.position.y = MathUtils.damp(b.current.Hips.position.y, 0.55, 10, dt);
      b.current.LThigh.rotation.x = 0.6; b.current.RThigh.rotation.x = 0.6;
      b.current.LCalf.rotation.x = -0.8; b.current.RCalf.rotation.x = -0.8;
    } else if (target === "swim") {
      b.current.Hips.position.y = MathUtils.damp(b.current.Hips.position.y, 1.05, 6, dt);
      b.current.LUpper.rotation.x = Math.sin(phase * 0.5) * 0.8;
      b.current.RUpper.rotation.x = Math.sin(phase * 0.5 + Math.PI) * 0.8;
      b.current.LThigh.rotation.x = Math.sin(phase * 0.3) * 0.15;
      b.current.RThigh.rotation.x = -Math.sin(phase * 0.3) * 0.15;
    } else if (target === "chop" || target === "mine" || target === "dig" || target === "hoe") {
      b.current.LFore.rotation.x = Math.sin(performance.now() * 18) * 0.8;
      b.current.RFore.rotation.x = -Math.sin(performance.now() * 18) * 0.6;
      b.current.Hips.position.y = MathUtils.damp(b.current.Hips.position.y, 0.85, 10, dt);
    } else {
      b.current.Hips.position.y = MathUtils.damp(b.current.Hips.position.y, 0.9, 8, dt);
      b.current.LUpper.rotation.x = MathUtils.damp(b.current.LUpper.rotation.x, 0, 8, dt);
      b.current.RUpper.rotation.x = MathUtils.damp(b.current.RUpper.rotation.x, 0, 8, dt);
      b.current.LThigh.rotation.x = MathUtils.damp(b.current.LThigh.rotation.x, 0, 8, dt);
      b.current.RThigh.rotation.x = MathUtils.damp(b.current.RThigh.rotation.x, 0, 8, dt);
    }

    // Foot IK sederhana: swing kaki + lereng; nonaktif saat jumping.
    const footSwing = Math.sin(phase * 0.5) * 0.12 * t;
    const lFoot = jumping ? 0 : footSwing;
    const rFoot = jumping ? 0 : -footSwing;
    b.current.LFoot.rotation.x = MathUtils.damp(b.current.LFoot.rotation.x, lFoot, 8, dt);
    b.current.RFoot.rotation.x = MathUtils.damp(b.current.RFoot.rotation.x, rFoot, 8, dt);
    void grounded;
  });

  return <group ref={root} rotation-y={face} />;
}