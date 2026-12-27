"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferAttribute, BufferGeometry, Points } from "three";

// Background cinematic ringan untuk halaman auth.
// Tumpukan siluet pohon + kabut + partikel cahaya, tanpa beban hebat.
function Silhouettes() {
  const trunks = useMemo(() => {
    const arr: [number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const x = -9 + (i / 46) * 18;
      const h = 2.2 + ((i * 37) % 10) * 0.55;
      arr.push([x, h]);
    }
    return arr;
  }, []);

  return (
    <group>
      {trunks.map(([x, h], i) => (
        <mesh key={`t${i}`} position={[x, h / 2 - 1, 0]} rotation-y={(i % 5) * 0.4}>
          <cylinderGeometry args={[0.35, 0.8, h, 5]} />
          <meshStandardMaterial color="#0a1712" flatShading />
        </mesh>
      ))}
      {trunks.map(([x, h], i) => (
        <mesh key={`c${i}`} position={[x + (i % 3) * 0.6, h + 1.1, (i % 4) * 0.3]} scale={[1.8, 1.6, 1]}>
          <coneGeometry args={[1.6, 3, 6]} />
          <meshStandardMaterial color="#0b1c16" flatShading />
        </mesh>
      ))}
      <mesh position={[0, -0.4, 0]} rotation-x={Math.PI / 2} scale={[22, 14, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#122b21" transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

function Particles() {
  const ref = useRef<Points | null>(null);
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    const n = 400;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = Math.random() * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    g.setAttribute("position", new BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += 0.02;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#d9b36a" size={0.05} transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

function CameraRig() {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.y = 2.2 + Math.sin(performance.now() * 0.0006) * 0.12;
    camera.lookAt(0, 2.4, 0);
  });
  return null;
}

export default function AuthBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <Canvas camera={{ position: [0, 2.4, 11], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: false }}>
        <color attach="background" args={["#071C17"]} />
        <fog attach="fog" args={["#071C17", 8, 30]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#e8d6a8" />
        <directionalLight position={[-6, 3, -4]} intensity={0.6} color="#2f6b52" />
        <Silhouettes />
        <Particles />
        <CameraRig />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-r from-[#071C17] via-[#071C17]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071C17] via-transparent to-[#071C17]/60" />
    </div>
  );
}