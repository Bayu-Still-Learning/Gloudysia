"use client";
import { Instance, Instances } from "@react-three/drei";
import { BallCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import { PlaneGeometry } from "three";
import { bushes, grass, height, rocks, trees } from "./map";

export default function World() {
  const ground = useMemo(() => {
    const g = new PlaneGeometry(80, 80, 80, 80).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      <RigidBody type="fixed" colliders="trimesh">
        <mesh geometry={ground} receiveShadow><meshStandardMaterial color="#6f9440" /></mesh>
      </RigidBody>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.7}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#3f9aa6" transparent opacity={0.75} />
      </mesh>
      <RigidBody type="fixed" colliders={false}>
        {trees.map(([x, y, z], i) => <CylinderCollider key={i} args={[1.5, 0.35]} position={[x, y + 1.5, z]} />)}
        {rocks.map(([x, y, z], i) => <BallCollider key={i} args={[0.7]} position={[x, y + 0.2, z]} />)}
        {/* batas dunia */}
        {[-40, 40].flatMap((e) => Array.from({ length: 41 }, (_, i) => [[e, i * 2 - 40], [i * 2 - 40, e]]).flat())
          .map(([x, z], i) => <CylinderCollider key={`w${i}`} args={[5, 1.2]} position={[x, 2, z]} />)}
      </RigidBody>
      <Instances limit={trees.length} castShadow>
        <cylinderGeometry args={[0.22, 0.35, 2, 7]} />
        <meshStandardMaterial color="#6b4a2f" />
        {trees.map(([x, y, z], i) => <Instance key={i} position={[x, y + 1, z]} />)}
      </Instances>
      <Instances limit={trees.length} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial flatShading />
        {trees.map(([x, y, z], i) => <Instance key={i} position={[x, y + 3, z]} color={["#3e7a3a", "#567f2c", "#b8742f"][i % 3]} />)}
      </Instances>
      <Instances limit={rocks.length} castShadow>
        <dodecahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color="#8a877c" flatShading />
        {rocks.map(([x, y, z], i) => <Instance key={i} position={[x, y + 0.2, z]} rotation={[i, i * 2, 0]} />)}
      </Instances>
      <Instances limit={bushes.length} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#a83f66" flatShading />
        {bushes.map(([x, y, z], i) => <Instance key={i} position={[x, y + 0.4, z]} />)}
      </Instances>
      <Instances limit={grass.length}>
        <coneGeometry args={[0.08, 0.45, 3]} />
        <meshStandardMaterial color="#8fb04c" />
        {grass.map(([x, y, z], i) => <Instance key={i} position={[x, y + 0.2, z]} />)}
      </Instances>
    </>
  );
}
