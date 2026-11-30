import * as THREE from 'three';
import { sparkAtlas, fxTime, KIND, ATLAS_GLSL } from './atlas.js';
import { pointScale } from './fireworks.js';

// Destellos fijos que titilan solos (en las bolas del árbol, las estrellas del cielo, el oro…).
// Cada uno da un brillo corto de vez en cuando; todo se calcula en el shader (no gasta procesador).
// points: lista de Vector3 (en el espacio del objeto al que se agregue).
export function createGlints(points, { size = 0.3, color = '#fff2d8', bright = 2.4, rate = 0.35, kind = KIND.star, always = 0 } = {}) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(points.length).map(() => Math.random()), 1));
  const uniforms = {
    uAtlas: { value: sparkAtlas() },
    uTime: fxTime,
    uScale: { value: 600 },
    uSize: { value: size },
    uRate: { value: rate },
    uKind: { value: kind },
    uAlways: { value: always }, // brillo mínimo que nunca se apaga (0 = solo destellos)
    uStrength: { value: 1 },
    uColor: { value: new THREE.Color(color).multiplyScalar(bright) },
  };
  const glints = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        uniform float uSize;
        uniform float uRate;
        uniform float uAlways;
        uniform float uStrength;
        varying float vGlow;
        varying float vAngle;
        void main() {
          float cycle = uTime * uRate * (0.6 + aSeed * 0.8) + aSeed * 31.7;
          float ph = fract(cycle);
          float flash = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.09, 0.4, ph));
          // No todos los ciclos destellan, y no siempre con la misma fuerza.
          float luck = fract(sin(floor(cycle) * 12.9898 + aSeed * 78.233) * 43758.5453);
          vGlow = max(uAlways * (0.75 + 0.25 * sin(uTime * (1.5 + aSeed * 2.0) + aSeed * 40.0)), flash * step(0.3, luck) * (0.45 + 0.55 * luck)) * uStrength;
          vAngle = aSeed * 6.2832 + uTime * 0.3;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = vGlow > 0.002 ? uSize * (0.35 + 0.65 * vGlow) * uScale / max(0.2, -mv.z) : 0.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${ATLAS_GLSL}
        uniform float uKind;
        uniform vec3 uColor;
        varying float vGlow;
        varying float vAngle;
        void main() {
          float m = sparkShape(gl_PointCoord - 0.5, uKind, vAngle);
          if (m * vGlow < 0.004) discard;
          gl_FragColor = vec4(uColor * m * vGlow, 1.0);
        }`,
    })
  );
  glints.renderOrder = 4;
  glints.onBeforeRender = (renderer, _scene, camera) => (uniforms.uScale.value = pointScale(renderer, camera));
  glints.uniforms = uniforms;
  return glints;
}
