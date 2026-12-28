"use client";
import { Instances, Instance } from "@react-three/drei";
import { BallCollider, CylinderCollider, RigidBody } from "@react-three/rapier";
import { useMemo } from "react";
import { BufferAttribute, Color, PlaneGeometry } from "three";
import { bushes, grass, height, pines, rocks, trees, WORLD_RADIUS, WORLD_SIZE } from "./map";
import { useWaterMaterial } from "../shaders";
import { makeGroundMaterial, makeWorldMaterial } from "../materials";

// Material per preset (PBR dari M2). Warna base sedikit disesuaikan per preset.
function barkMaterial() { return makeWorldMaterial("wood", 512); }
function rockMaterial() { return makeWorldMaterial("stone", 512); }
function bushMaterial() { return makeWorldMaterial("bush", 512); }
function grassMaterial() { return makeWorldMaterial("grass", 512); }

function Pines({ barkMat }: { barkMat: import("three").MeshStandardMaterial }) {
  return (
    <>
      <Instances limit={pines.length} castShadow>
        <cylinderGeometry args={[0.18, 0.3, 3.2, 6]} />
        <primitive object={barkMat} attach="material" />
        {pines.map(([x, y, z], i) => (
          <Instance key={`pt${i}`} position={[x, y + 1.6, z]} scale={0.8 + (i % 5) * 0.15} />
        ))}
      </Instances>
      <Instances limit={pines.length} castShadow>
        <coneGeometry args={[1.7, 2.6, 6]} />
        <meshStandardMaterial flatShading roughness={1} metalness={0} color="#1f5b3a" />
        {pines.map(([x, y, z], i) => (
          <Instance key={`pl${i}`} position={[x, y + 3.4, z]} scale={0.8 + (i % 5) * 0.15} />
        ))}
      </Instances>
    </>
  );
}

// Warna vertex terrain: transisi halus lumpur/tepi sungai, rumput, bebatuan, puncak, plus wetness.
function terrainColor(h: number, d: number, slope: number, wetness: number): [number, number, number] {
  const river = Math.exp(-Math.pow(d / 6, 2));
  const wet = 0.3 * river * wetness;
  if (h > 16) return [0.55 + wet * 0.2, 0.58 + wet * 0.1, 0.62 + wet * 0.1];
  if (h > 7 || slope > 2.4) return [0.42 + wet * 0.2, 0.42 + wet * 0.1, 0.42 + wet * 0.1];
  if (h < -2) return [0.32 + wet * 0.3, 0.45 + wet * 0.3, 0.38 + wet * 0.2];
  const t = Math.min(1, Math.max(0, (h + 3) / 12));
  return [0.3 + t * 0.22 + wet * 0.15, 0.42 + t * 0.32 + wet * 0.25, 0.24 + t * 0.18 + wet * 0.1];
}

export default function World({ wetness = 0 }: { wetness?: number }) {
  const waterMat = useWaterMaterial();
  const ground = useMemo(() => {
    const g = new PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 220, 220).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = height(x, z);
      p.setY(i, y);
      const d = Math.abs(x - (12 + Math.sin(z / 10) * 4));
      const slope = Math.abs(height(x + 1, z) - height(x - 1, z)) + Math.abs(height(x, z + 1) - height(x, z - 1));
      const c = terrainColor(y, d, slope, wetness);
      colors[i * 3] = c[0]; colors[i * 3 + 1] = c[1]; colors[i * 3 + 2] = c[2];
    }
    g.setAttribute("color", new BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [wetness]);
  const bark = barkMaterial();
  const rock = rockMaterial();
  const bush = bushMaterial();
  const grassM = grassMaterial();

  return (
    <>
      <RigidBody type="fixed" colliders="trimesh">
        <mesh geometry={ground} receiveShadow>
          <meshStandardMaterial vertexColors map={grassM.map} normalMap={grassM.normalMap} roughness={1} metalness={0} />
        </mesh>
      </RigidBody>

      <mesh rotation-x={-Math.PI / 2} position-y={-0.9}>
        <planeGeometry args={[WORLD_SIZE, WORLD_SIZE, 1, 1]} />
        <primitive object={waterMat} attach="material" />
      </mesh>

      <RigidBody type="fixed" colliders={false}>
        {trees.map(([x, y, z], i) => <CylinderCollider key={`t${i}`} args={[1.8, 0.4]} position={[x, y + 1.8, z]} />)}
        {pines.map(([x, y, z], i) => <CylinderCollider key={`p${i}`} args={[1.6, 0.5]} position={[x, y + 2.2, z]} />)}
        {rocks.map(([x, y, z], i) => <BallCollider key={`r${i}`} args={[0.8]} position={[x, y + 0.3, z]} />)}
        {[-WORLD_RADIUS, WORLD_RADIUS].map((e, i) => (
          <CylinderCollider key={`wX${i}`} args={[WORLD_RADIUS, 1.5]} position={[e, 3, 0]} />
        ))}
        {[-WORLD_RADIUS, WORLD_RADIUS].map((z, i) => (
          <CylinderCollider key={`wZ${i}`} args={[WORLD_RADIUS, 1.5]} position={[0, 3, z]} />
        ))}
      </RigidBody>

      <Instances limit={trees.length} castShadow>
        <cylinderGeometry args={[0.22, 0.35, 2, 7]} />
        <primitive object={bark} attach="material" />
        {trees.map(([x, y, z], i) => <Instance key={`tr${i}`} position={[x, y + 1, z]} />)}
      </Instances>
      <Instances limit={trees.length} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial flatShading />
        {trees.map(([x, y, z], i) => (
          <Instance key={`tc${i}`} position={[x, y + 3, z]} color={["#3e7a3a", "#567f2c", "#b8742f", "#4f7d3a"][i % 4]} />
        ))}
      </Instances>
      <Pines barkMat={bark} />

      <Instances limit={rocks.length} castShadow>
        <dodecahedronGeometry args={[0.85, 0]} />
        <primitive object={rock} attach="material" />
        {rocks.map(([x, y, z], i) => (
          <Instance key={`rk${i}`} position={[x, y + 0.25, z]} rotation={[i, i * 2, 0]} scale={0.8 + (i % 7) * 0.12} />
        ))}
      </Instances>

      <Instances limit={bushes.length} castShadow>
        <icosahedronGeometry args={[0.6, 1]} />
        <primitive object={bush} attach="material" />
        {bushes.map(([x, y, z], i) => <Instance key={`bh${i}`} position={[x, y + 0.4, z]} />)}
      </Instances>

      <Instances limit={grass.length}>
        <coneGeometry args={[0.1, 0.55, 3]} />
        <primitive object={grassM} attach="material" />
        {grass.map(([x, y, z], i) => <Instance key={`gr${i}`} position={[x, y + 0.25, z]} scale={0.8 + (i % 5) * 0.15} />)}
      </Instances>
    </>
  );
}
