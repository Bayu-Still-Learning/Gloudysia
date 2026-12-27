import { ShaderMaterial, Vector3 } from 'three';
import { useMemo } from 'react';

// Water shader: Gerstner-style gerakan gelombang + Fresnel + spec + depth absorption.
// Dipakai via <primitive object={mat} attach="material" /> di World.tsx.
export function createWaterMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uDeepColor: { value: new Vector3(0.02, 0.18, 0.3) },
    uShallowColor: { value: new Vector3(0.45, 0.85, 0.95) },
    uLightDir: { value: new Vector3(0.3, 1, 1).normalize() },
    uSpecularStrength: { value: 0.9 },
    uFresnelPower: { value: 3.0 },
    uOpacity: { value: 0.82 },
  };

  const vertexShader = `
    uniform float uTime;
    varying vec3 vWorld;
    varying vec3 vNormalW;
    void main() {
      vec3 p = position;
      // Gerstner-ish: kombinasikan beberapa gelombang sinus pada sumbu Y
      float w1 = sin(p.x * 0.45 + uTime * 0.9) * 0.18;
      float w2 = cos(p.z * 0.6 - uTime * 0.7) * 0.12;
      float w3 = sin((p.x + p.z) * 1.1 + uTime * 1.4) * 0.05;
      p.y += w1 + w2 + w3;
      vec4 worldPos = modelMatrix * vec4(p, 1.0);
      vWorld = worldPos.xyz;
      // normal perkiraan (bedah diferensial dulu, sederhana)
      vec3 n = normalize(vec3(-w1 * 0.45, 1.0, -w2 * 0.6));
      vNormalW = normalize(mat3(modelMatrix) * n);
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `;

  const fragmentShader = `
    uniform float uTime;
    uniform vec3 uDeepColor;
    uniform vec3 uShallowColor;
    uniform vec3 uLightDir;
    uniform float uSpecularStrength;
    uniform float uFresnelPower;
    uniform float uOpacity;
    varying vec3 vWorld;
    varying vec3 vNormalW;
    void main() {
      vec3 viewDir = normalize(cameraPosition - vWorld);
      vec3 n = normalize(vNormalW);
      // Fresnel: pandang menyamping -> lebih reflektif
      float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), uFresnelPower);
      // Kedalamannya tidak real, tapi kita pakai posisi visual: warnai oleh height mesh
      vec3 waterColor = mix(uShallowColor, uDeepColor, 0.45);
      waterColor = mix(waterColor, vec3(1.0), fresnel * 0.35);
      // Specular (Blinn-Phong sederhana) untuk glint matahari
      vec3 h = normalize(viewDir + uLightDir);
      float spec = pow(max(dot(n, h), 0.0), 120.0) * uSpecularStrength;
      // Pantulan langit samar (halogen)
      float sky = 0.05 + 0.08 * fresnel;
      vec3 color = waterColor + vec3(spec) + vec3(sky);
      float alpha = uOpacity + fresnel * 0.12;
      gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
    }
  `;

  return new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
  });
}

// Hook kompatibel (dipakai World.tsx)
export function useWaterMaterial() {
  return useMemo(() => createWaterMaterial(), []);
}

// Efek scan/pulse sederhana untuk Scanner Sains (milestone 5) siap dipakai.
export function createScanMaterial() {
  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new Vector3(0.4, 1, 1) },
  };
  return new ShaderMaterial({
    uniforms,
    vertexShader: `varying vec3 vPos; void main(){ vPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uColor; varying vec3 vPos;
      void main(){
        float r = length(vPos.xy);
        float ring = 0.5 + 0.5*sin(r*8.0 - uTime*4.0);
        float a = smoothstep(0.5, 0.0, abs(fract(r*0.2)-0.5)) * ring;
        gl_FragColor = vec4(uColor, a*0.35);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}
