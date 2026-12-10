import * as THREE from 'three';
import { softDotTexture } from './textures.js';
import { fxTime } from '../fx/atlas.js';

// Utilidades para modelar con formas simples.

const matCache = new Map();

// Material reutilizable (mismos parámetros = mismo material = menos trabajo para la GPU).
export function mat(color, { rough = 0.6, metal = 0, emissive = null, ei = 1, flat = false, double = false } = {}) {
  const key = [color, rough, metal, emissive, ei, flat, double].join('|');
  if (!matCache.has(key)) {
    matCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color,
        roughness: rough,
        metalness: metal,
        emissive: emissive ?? '#000000',
        emissiveIntensity: emissive ? ei : 0,
        flatShading: flat,
        side: double ? THREE.DoubleSide : THREE.FrontSide,
      })
    );
  }
  return matCache.get(key);
}

export const GOLD = () => mat('#e7c06a', { rough: 0.3, metal: 0.85 });

// Vidrio de frasco (y de la botella del día 12): casi invisible de frente, más claro en las orillas, y con sus
// reflejos bien marcados. tint: el color del vidrio.
export function jarGlass(tint = '#cfe0ea') {
  const m = new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.7, transparent: true, depthWrite: false });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
      vec3 shine = totalSpecular + (outgoingLight - totalDiffuse - totalSpecular);
      outgoingLight = max(shine, 0.0) + totalDiffuse * (0.05 + 0.55 * rim);
      diffuseColor.a = clamp(0.04 + 0.42 * rim + dot(max(shine, 0.0), vec3(0.3)), 0.0, 0.95);
      #include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'jar-glass';
  return m;
}

// Crea una malla con posición/rotación/escala y sombras en una sola línea.
export function mesh(geo, material, { pos, rot, scale, cast = true, receive = false } = {}) {
  const m = new THREE.Mesh(geo, material);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) typeof scale === 'number' ? m.scale.setScalar(scale) : m.scale.set(...scale);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}

export function heartShape(s = 1) {
  const h = new THREE.Shape();
  h.moveTo(0, -0.5 * s);
  h.bezierCurveTo(-0.15 * s, -0.32 * s, -0.55 * s, -0.1 * s, -0.5 * s, 0.18 * s);
  h.bezierCurveTo(-0.45 * s, 0.45 * s, -0.1 * s, 0.5 * s, 0, 0.25 * s);
  h.bezierCurveTo(0.1 * s, 0.5 * s, 0.45 * s, 0.45 * s, 0.5 * s, 0.18 * s);
  h.bezierCurveTo(0.55 * s, -0.1 * s, 0.15 * s, -0.32 * s, 0, -0.5 * s);
  return h;
}

export function starShape(outer = 0.5, inner = 0.22, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    i === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}

export function extrude(shape, depth, bevel = 0.02) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16 });
  geo.center();
  return geo;
}

let dotTex;
// Forma de gota (perfil girado) para la llama: ancha abajo y en punta arriba.
const dropGeo = new THREE.LatheGeometry(
  Array.from({ length: 22 }, (_, i) => {
    const y = i / 21;
    return new THREE.Vector2(0.5 * Math.pow(Math.sin(Math.PI * Math.pow(y, 0.62)), 0.85) * (1 - 0.12 * y), y);
  }),
  24
);

// La llama es gas, no un objeto: se ve más caliente (blanca) por el centro y se deshace hacia los bordes,
// azulada donde arde la mecha, y ondula hacia arriba. Todo el movimiento está en el shader.
function flameMaterial(phase) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: fxTime, uPhase: { value: phase } },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      varying float vH;
      varying float vFacing;
      void main() {
        vec3 p = position;
        float h = p.y;
        float t = uTime + uPhase;
        // titila: se estira y se encoge (y se adelgaza cuando se estira)
        float flick = 0.92 + 0.1 * sin(t * 13.0) * sin(t * 7.3) + 0.04 * sin(t * 23.0);
        p.y *= flick;
        p.xz *= 1.0 + (1.0 - flick) * 0.9;
        // ondas que suben por la llama; la punta es la que más se mueve
        float tip = h * h;
        p.x += (sin(h * 6.0 - t * 9.0) * 0.07 + sin(t * 3.1) * 0.13 + sin(t * 5.7 + 1.3) * 0.05) * tip;
        p.z += (cos(h * 5.0 - t * 7.5 + 2.0) * 0.07 + sin(t * 2.3 + 0.7) * 0.11) * tip;
        vH = h;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vH;
      varying float vFacing;
      void main() {
        vec3 hot = vec3(1.0, 0.93, 0.74) * 3.4;
        vec3 mid = vec3(1.0, 0.6, 0.17) * 2.1;
        vec3 edge = vec3(1.0, 0.3, 0.06) * 1.1;
        vec3 col = mix(edge, mid, smoothstep(0.0, 0.5, vFacing));
        col = mix(col, hot, pow(vFacing, 2.2) * (1.0 - vH * 0.5));
        float wick = 1.0 - smoothstep(0.0, 0.2, vH);
        col = mix(col, vec3(0.22, 0.42, 1.7), wick * 0.8);
        float alpha = smoothstep(0.03, 0.5, vFacing) * (1.0 - smoothstep(0.72, 1.0, vH)) * mix(1.0, 0.5, wick);
        gl_FragColor = vec4(col * alpha, 1.0);
      }`,
  });
}

// Llama de vela que titila, con un halo suave alrededor.
// halo: tamaño del halo · bright: qué tan fuerte es · near: cuánto se acerca el halo a la cámara (para que no lo corte la vela que tiene debajo).
export function createFlame(size = 1, { halo = 0.9, bright = 1, near = 0 } = {}) {
  dotTex ??= softDotTexture();
  const group = new THREE.Group();
  const phase = Math.random() * 10;
  const flame = new THREE.Mesh(dropGeo, flameMaterial(phase));
  flame.scale.set(0.09 * size, 0.25 * size, 0.09 * size);
  flame.position.y = -0.012 * size;
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: dotTex, color: new THREE.Color(1.5, 0.95, 0.45), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  glow.scale.setScalar(halo * size);
  glow.position.y = 0.12 * size;
  if (near) {
    // Solo cambia la profundidad con la que se compara: el halo se ve del mismo tamaño y en el mismo sitio.
    glow.material.onBeforeCompile = (shader) => {
      shader.uniforms.uNear = { value: near };
      shader.vertexShader = shader.vertexShader.replace('uniform vec2 center;', 'uniform vec2 center;\nuniform float uNear;').replace(
        'gl_Position = projectionMatrix * mvPosition;',
        /* glsl */ `gl_Position = projectionMatrix * mvPosition;
        vec4 cerca = projectionMatrix * vec4(mvPosition.xyz * (1.0 - min(0.5, uNear / length(mvPosition.xyz))), 1.0);
        gl_Position.z = cerca.z / cerca.w * gl_Position.w;`
      );
    };
    glow.material.customProgramCacheKey = () => 'halo-cerca';
  }
  group.add(flame, glow);
  let boost = 1;
  return {
    group,
    setBoost(b) {
      boost = b;
    },
    update(t) {
      const f = 0.88 + 0.12 * Math.sin(t * 13 + phase) * Math.sin(t * 7.3 + phase * 2);
      flame.scale.set(0.09 * size * boost, 0.25 * size * boost, 0.09 * size * boost);
      glow.material.opacity = (0.7 + 0.3 * f) * bright;
      glow.scale.setScalar(halo * size * f * (near ? Math.sqrt(boost) : boost));
    },
  };
}
