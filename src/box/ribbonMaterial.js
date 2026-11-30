import * as THREE from 'three';
import { paperNormal } from '../scene/pbr.js';

// Estampados del papel de regalo (se dibujan en el shader, del mismo tamaño en cajas grandes y pequeñas).
export const PATTERNS = { plain: 0, stripes: 1, dots: 2, plaid: 3, stars: 4 };

// Material de caja con una cinta en cruz pintada en el shader.
// Sirve para cajas de cualquier tamaño (y cilindros) sin texturas ni mallas extra:
// la cinta aparece donde |x| o |z| (en coordenadas locales) es menor que la mitad del ancho.
// pattern: estampado del papel (PATTERNS) · patternColor: color del estampado.
export function createRibbonMaterial({ color, ribbonColor, ribbonWidth = 0.09, roughness = 0.62, pattern = 'plain', patternColor = '#ffffff' }) {
  // Papel con brillo y un grano finito; la cinta (pintada en el shader) queda más satinada.
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.25, normalMap: paperNormal(), normalScale: new THREE.Vector2(0.18, 0.18) });
  mat.userData.ribbonUniforms = {
    uRibbonColor: { value: new THREE.Color(ribbonColor) },
    uRibbonHalf: { value: ribbonWidth / 2 },
    uPattern: { value: PATTERNS[pattern] ?? 0 },
    uPatternColor: { value: new THREE.Color(patternColor) },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, mat.userData.ribbonUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRibbonPos;\nvarying vec3 vRibbonNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRibbonPos = position;\nvRibbonNormal = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uRibbonColor;
        uniform float uRibbonHalf;
        uniform float uPattern;
        uniform vec3 uPatternColor;
        varying vec3 vRibbonPos;
        varying vec3 vRibbonNormal;
        float ribbonMask;
        float paperPattern(vec2 p) {
          if (uPattern < 0.5) return 0.0;
          if (uPattern < 1.5) { // rayas en diagonal
            float s = abs(fract((p.x + p.y) * 5.0) - 0.5);
            return 1.0 - smoothstep(0.1, 0.14, s);
          }
          if (uPattern < 2.5) { // lunares intercalados
            vec2 g = p * 6.5;
            g.x += step(1.0, mod(g.y, 2.0)) * 0.5;
            return 1.0 - smoothstep(0.17, 0.22, length(fract(g) - 0.5));
          }
          if (uPattern < 3.5) { // cuadros escoceses
            vec2 g = abs(fract(p * 4.0) - 0.5);
            float lines = (1.0 - smoothstep(0.08, 0.11, g.x)) + (1.0 - smoothstep(0.08, 0.11, g.y));
            return min(1.0, lines * 0.6);
          }
          // estrellitas (rombos de cuatro puntas)
          vec2 g = p * 5.5;
          g.x += step(1.0, mod(g.y, 2.0)) * 0.5;
          vec2 q = abs(fract(g) - 0.5);
          return 1.0 - smoothstep(0.045, 0.06, q.x * q.y * 8.0 + max(q.x, q.y) * 0.25);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 an = abs(vRibbonNormal);
        vec2 pp = an.y > 0.6 ? vRibbonPos.xz : (an.x > an.z ? vRibbonPos.zy : vRibbonPos.xy);
        diffuseColor.rgb = mix(diffuseColor.rgb, uPatternColor, paperPattern(pp) * 0.6);
        float rx = 1.0 - smoothstep(uRibbonHalf - 0.004, uRibbonHalf, abs(vRibbonPos.x));
        float rz = 1.0 - smoothstep(uRibbonHalf - 0.004, uRibbonHalf, abs(vRibbonPos.z));
        ribbonMask = max(rx, rz);
        diffuseColor.rgb = mix(diffuseColor.rgb, uRibbonColor, ribbonMask);`
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.28, ribbonMask);');
  };
  mat.customProgramCacheKey = () => 'ribbon-paper';
  return mat;
}
