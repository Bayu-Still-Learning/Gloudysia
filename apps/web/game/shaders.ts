import { ShaderMaterial } from 'three';
import { useMemo } from 'react';

export function useWaterMaterial() {
  return useMemo(() => new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFresnel: { value: 2.2 },
      uDeepColor: { value: [0.1, 0.4, 0.55] },
      uShallowColor: { value: [0.65, 0.95, 1] },
      uLightDir: { value: [0.3,1,1] },
      uSpecularStrength: { value: 0.42 },
    },
    vertexShader: `
      varying vec3 vPos;
      varying float vViewEdge;
      uniform float uTime;
      void main() {
        vPos = position;
        vec3 p = position;
        float wave = sin(position.x*2.7 + uTime*0.7) * 0.11 + cos(position.z*3.1 + uTime*0.9) * 0.07;
        p.y += wave + sin(uTime + position.x * 2.0) * 0.03;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
        vec4 mvPos = modelViewMatrix * vec4(p,1.0);
        vViewEdge = abs(dot(normalize(mvPos.xyz), vec3(0,1,0)));
      }
    `,
    fragmentShader: `
      varying vec3 vPos;
      varying float vViewEdge;
      uniform float uFresnel;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform float uSpecularStrength;
      void main() {
        float fresnel = pow(1.0-vViewEdge, uFresnel);
        vec3 color = mix(uShallowColor, uDeepColor, vPos.y * 0.5 + 0.5);
        color = mix(color, vec3(1), fresnel*0.28);
        float spec = pow(fresnel, 8.0) * uSpecularStrength;
        gl_FragColor = vec4(color + spec, 0.79+0.12*fresnel);
      }
    `,
    transparent: true
  }),[]);
}

// Add more procedural/animated materials and scanner effects as needed.
