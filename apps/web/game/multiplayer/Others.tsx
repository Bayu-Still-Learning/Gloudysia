"use client";
import { useFrame } from "@react-three/fiber";
import type { Room } from "colyseus.js";
import { useEffect, useRef, useState } from "react";
import { Vector3, type Group } from "three";
import type { Pose } from "@glodysia/shared/movement";

function Avatar({ id, poses }: { id: string; poses: Map<string, Pose> }) {
  const ref = useRef<Group>(null), legs = useRef<(Group | null)[]>([]), target = useRef(new Vector3());
  useFrame(({ clock }, dt) => {
    const p = poses.get(id), g = ref.current;
    if (!p || !g) return;
    target.current.set(p.x, p.y, p.z);
    const moving = g.position.distanceTo(target.current) > 0.1;
    g.position.lerp(target.current, 1 - Math.exp(-10 * dt));
    g.rotation.y = p.face;
    const movingAmt = g.position.distanceTo(target.current);
    const state = (p as any).state;
    const isAction = state && ["chop", "mine", "dig", "hoe", "gather", "pickup", "eat", "drink", "craft", "build", "fish", "bow", "sit", "wave"].includes(state);
    const swing = moving && !isAction ? Math.sin(clock.elapsedTime * 10) * (state === "run" ? 1.1 : 0.7) : 0;
    legs.current.forEach((l, i) => l && (l.rotation.x = isAction ? 0 : swing * (i ? 1 : -1)));
  });
  return (
    <group ref={ref}>
      <mesh position-y={0.1} castShadow><capsuleGeometry args={[0.28, 0.45]} /><meshStandardMaterial color="#b0523a" /></mesh>
      <mesh position-y={0.75} castShadow><sphereGeometry args={[0.3, 16, 16]} /><meshStandardMaterial color="#d9a47a" /></mesh>
      {[-0.15, 0.15].map((x, i) => (
        <group key={x} position={[x, -0.25, 0]} ref={(g) => { legs.current[i] = g; }}>
          <mesh position-y={-0.3}><capsuleGeometry args={[0.1, 0.4]} /><meshStandardMaterial color="#4a3a2c" /></mesh>
        </group>
      ))}
    </group>
  );
}

export default function Others({ room, onCount }: { room: Room; onCount: (n: number) => void }) {
  const poses = useRef(new Map<string, Pose>()), [ids, setIds] = useState<string[]>([]);
  useEffect(() => room.onMessage("players", (list: [string, Pose][]) => {
    poses.current = new Map(list);
    const next = list.map(([id]) => id).filter((id) => id !== room.sessionId);
    setIds((old) => (old.join() === next.join() ? old : next));
    onCount(list.length);
  }), [room, onCount]);
  return ids.map((id) => <Avatar key={id} id={id} poses={poses.current} />);
}
