"use client";
import { useFrame } from "@react-three/fiber";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useRef, type RefObject } from "react";
import type { Group } from "three";
import { BUILDINGS, type Building, type BuildingId } from "@glodysia/shared/building";
import type { Activity } from "../player/Player";
import { height, riverX, rocks, trees } from "../world/map";

export function spot(a: Activity) {
  const x = a.x + Math.sin(a.face) * 2.8, z = a.z + Math.cos(a.face) * 2.8;
  const ok = Math.abs(x) < 36 && Math.abs(z) < 36 && Math.abs(x - riverX(z)) > 5 && ![...trees, ...rocks].some(([tx, , tz]) => Math.hypot(tx - x, tz - z) < 1.8);
  return { x, z, ok };
}

function Model({ type, ghost }: { type: BuildingId; ghost?: string }) {
  const { size: [w, h, d], color } = BUILDINGS[type];
  const material = <meshStandardMaterial color={ghost ?? color} transparent={!!ghost} opacity={ghost ? 0.5 : 1} />;
  return (
    <>
      <mesh position-y={h / 2} castShadow={!ghost}><boxGeometry args={[w, h, d]} />{material}</mesh>
      {type === "shelter" && <mesh position-y={h + 0.5} rotation-y={Math.PI / 4}><coneGeometry args={[2, 1, 4]} />{material}</mesh>}
      {type === "campfire" && <mesh position-y={0.8}><coneGeometry args={[0.3, 0.8, 6]} />{material}</mesh>}
    </>
  );
}

export function Buildings({ list }: { list: Building[] }) {
  return list.map((b) => {
    const [w, h, d] = BUILDINGS[b.type].size;
    return (
      <RigidBody key={b.id} type="fixed" colliders={false} position={[b.x, height(b.x, b.z), b.z]} rotation={[0, b.rot, 0]}>
        <CuboidCollider args={[w / 2, h / 2, d / 2]} position={[0, h / 2, 0]} />
        <Model type={b.type} />
      </RigidBody>
    );
  });
}

export function Ghost({ type, rot, activity }: { type: BuildingId; rot: number; activity: RefObject<Activity> }) {
  const ref = useRef<Group>(null), bad = useRef<Group>(null);
  useFrame(() => {
    const s = spot(activity.current);
    ref.current?.position.set(s.x, height(s.x, s.z), s.z);
    if (ref.current && bad.current) bad.current.visible = !s.ok;
  });
  return (
    <group ref={ref} rotation-y={rot}>
      <Model type={type} ghost="#9be8ff" />
      <group ref={bad} scale={1.05}><Model type={type} ghost="#e0453a" /></group>
    </group>
  );
}
