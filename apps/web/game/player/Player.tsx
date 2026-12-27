"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, RapierRigidBody, RigidBody, useRapier } from "@react-three/rapier";
import { useEffect, useRef, type RefObject } from "react";
import { Group, Vector3 } from "three";
import type { ItemId } from "@glodysia/shared/survival";
import { bushes, getTerrainHeight, height, riverX, rocks, trees } from "../world/map";

export type Activity = { running: boolean; wet: boolean; canRun: boolean; x: number; y: number; z: number; face: number };
export type Drop = { id: number; item: ItemId; x: number; z: number };
type Props = { onNear: (s: string) => void; onUse: (s: string) => void; activity: RefObject<Activity>; drops: Drop[]; buildings: { id: number; x: number; z: number }[] };

export default function Player({ onNear, onUse, activity, drops, buildings }: Props) {
  const body = useRef<RapierRigidBody>(null), model = useRef<Group>(null);
  const limbs = useRef<(Group | null)[]>([]);
  const keys = useRef(new Set<string>()), cam = useRef({ yaw: 0, pitch: 0.4, dist: 9, targetDist: 9 }), near = useRef("");
  const { world, rapier } = useRapier();
  const el = useThree((s) => s.gl.domElement);
  const spawnY = getTerrainHeight(0, 0) + 2;
  const groundRef = useRef(0); // coyote time

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).matches("input:not([type=range]):not([type=checkbox]), select")) return;
      if (e.code === "Space") e.preventDefault();
      keys.current.add(e.code);
      if (e.code === "KeyE" && !e.repeat && near.current) onUse(near.current);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const clear = () => keys.current.clear();
    const move = (e: PointerEvent) => {
      if (!e.buttons) return;
      cam.current.yaw -= e.movementX * 0.005;
      cam.current.pitch = Math.min(1.2, Math.max(0.1, cam.current.pitch + e.movementY * 0.004));
    };
    const zoom = (e: WheelEvent) => {
      e.preventDefault();
      cam.current.targetDist = Math.min(22, Math.max(2.5, cam.current.targetDist + e.deltaY * 0.01));
    };
    const pinch = (e: TouchEvent) => { /* pinch sederhana: pakai deltaY bila satu jari */ };
    el.addEventListener("wheel", zoom, { passive: false });
    el.addEventListener("touchmove", pinch, { passive: true });
    addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", clear);
    return () => {
      removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", clear);
      el.removeEventListener("pointermove", move); el.removeEventListener("wheel", zoom); el.removeEventListener("touchmove", pinch);
    };
  }, [el, onUse]);

  useFrame(({ camera, clock }, dt) => {
    const b = body.current;
    if (!b) return;
    const k = (c: string) => Number(keys.current.has(c));
    const { yaw, pitch } = cam.current;
    const dir = new Vector3(k("KeyD") - k("KeyA"), 0, k("KeyS") - k("KeyW")).normalize().applyAxisAngle(new Vector3(0, 1, 0), yaw);
    const speed = keys.current.has("ShiftLeft") && activity.current.canRun ? 8 : 4.5;
    const p = b.translation(), v = b.linvel();
    const grounded = !!world.castRay(new rapier.Ray(p, { x: 0, y: -1, z: 0 }), 1.05, true, undefined, undefined, undefined, b);
    // coyote time: tetap boleh lompat beberapa frame setelah keluar dari tanah
    if (grounded) groundRef.current = 0; else groundRef.current += dt;
    const canJump = grounded || groundRef.current < 0.12;
    b.setLinvel({ x: dir.x * speed, y: k("Space") && canJump ? 6 : v.y, z: dir.z * speed }, true);
    const moving = dir.lengthSq() > 0;
    if (moving && model.current) model.current.rotation.y = Math.atan2(dir.x, dir.z);
    const swing = moving ? Math.sin(clock.elapsedTime * speed * 2) * 0.7 : 0;
    limbs.current.forEach((l, i) => l && (l.rotation.x = i % 2 ? swing : -swing));
    const target = new Vector3(p.x, p.y + 1, p.z);
    // kamera third-person dengan zoom scroll (damping), anti-clip tanah
    cam.current.dist += (cam.current.targetDist - cam.current.dist) * (1 - Math.exp(-6 * dt));
    const offset = new Vector3(0, Math.sin(pitch), Math.cos(pitch)).multiplyScalar(cam.current.dist).applyAxisAngle(new Vector3(0, 1, 0), yaw);
    const desired = offset.add(target);
    // jaga kamera tidak di bawah permukaan tanah
    const minY = height(desired.x, desired.z) + 1.2;
    desired.y = Math.max(desired.y, minY);
    camera.position.lerp(desired, 1 - Math.exp(-10 * dt));
    camera.lookAt(target);
    const wet = Math.abs(p.x - riverX(p.z)) < 3;
    Object.assign(activity.current, { running: moving && speed > 5, wet, x: p.x, y: p.y, z: p.z, face: model.current?.rotation.y ?? 0 });
    const close = (x: number, z: number) => Math.hypot(x - p.x, z - p.z) < 1.8;
    const at = (kind: string, l: [number, number, number][]) => {
      const i = l.findIndex(([x, , z]) => close(x, z));
      return i < 0 ? "" : `${kind}:${i}`;
    };
    const d = drops.find((d) => close(d.x, d.z));
    const h = buildings.find((h) => Math.hypot(h.x - p.x, h.z - p.z) < 2.6);
    const found = d ? `jatuh:${d.id}` : h ? `bangunan:${h.id}` : at("semak", bushes) || at("pohon", trees) || at("batu", rocks) || (Math.abs(p.x - riverX(p.z)) < 4 ? "sungai" : "");
    if (found !== near.current) { near.current = found; onNear(found); }
  });

  return (
    <>
    {drops.map((d) => (
      <mesh key={d.id} position={[d.x, height(d.x, d.z) + 0.25, d.z]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color={{ wood: "#8a5a33", stone: "#9a968c", berry: "#b23a5a", charcoal: "#222222", axe: "#5c6b73", pick: "#3d464c" }[d.item]} />
      </mesh>
    ))}
    <RigidBody ref={body} position={[0, spawnY, 0]} lockRotations colliders={false} canSleep={false}>
      <CapsuleCollider args={[0.5, 0.4]} friction={0} />
      <group ref={model}>
        <mesh position-y={0.1} castShadow><capsuleGeometry args={[0.28, 0.45]} /><meshStandardMaterial color="#2f7f86" /></mesh>
        <mesh position-y={0.75} castShadow><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#d9a47a" /></mesh>
        {[[-0.4, 0.35], [0.4, 0.35], [-0.15, -0.25], [0.15, -0.25]].map(([x, y], i) => (
          // urutan ayunan: lengan dan kaki bersilangan
          <group key={i} position={[x, y, 0]} ref={(g) => { limbs.current[i === 3 ? 2 : i === 2 ? 3 : i] = g; }}>
            <mesh position-y={-0.3} castShadow><capsuleGeometry args={[0.1, 0.4]} /><meshStandardMaterial color="#4a3a2c" /></mesh>
          </group>
        ))}
      </group>
    </RigidBody>
    </>
  );
}
