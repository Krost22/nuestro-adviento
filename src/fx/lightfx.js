import * as THREE from 'three';
import gsap from 'gsap';
import { fxTime } from './atlas.js';

// Efectos de luz: destellos que iluminan el cuarto, ondas que se abren sobre la mesa
// y el rayo de luz que sale de un regalo al abrirlo.
// Todo se crea una sola vez al cargar (escondido) y se reutiliza: así no hay tirones al usarlo.

const RING_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

function ringMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uProgress: { value: 0 }, uColor: { value: new THREE.Color(1, 0.8, 0.6) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uProgress;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float p = 1.0 - pow(1.0 - uProgress, 3.0); // sale rápido y frena
        float radius = mix(0.08, 0.92, p);
        float width = mix(0.1, 0.035, p);
        float band = smoothstep(width, 0.0, abs(r - radius));
        float inner = smoothstep(radius, 0.0, r) * 0.18; // un velo suave por dentro
        float fade = pow(1.0 - uProgress, 1.6);
        gl_FragColor = vec4(uColor * (band + inner) * fade, 1.0);
      }`,
  });
}

function beamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: fxTime, uStrength: { value: 0 }, uColor: { value: new THREE.Color(1, 0.82, 0.55) } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uStrength;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying float vFacing;
      void main() {
        // Rayitos que se mueven despacio, más fuertes cerca del regalo y que se pierden hacia arriba.
        float a = vUv.x * 6.2832;
        float rays = 0.55 + 0.25 * sin(a * 7.0 + uTime * 0.9) + 0.2 * sin(a * 13.0 - uTime * 1.4 + sin(uTime * 0.6) * 2.0);
        float fall = pow(1.0 - vUv.y, 1.8);
        float soft = pow(vFacing, 1.3);
        gl_FragColor = vec4(uColor * rays * fall * soft * uStrength, 1.0);
      }`,
  });
}

export class LightFx {
  // lights: cuántas luces de destello (0 en equipos lentos: los destellos no iluminan, pero todo lo demás sigue)
  constructor(scene, { lights = 2 } = {}) {
    this.scene = scene;
    this.lights = Array.from({ length: lights }, () => {
      const l = new THREE.PointLight('#ffffff', 0, 16, 2);
      l.position.set(0, 3, 0);
      scene.add(l);
      return l;
    });
    this.nextLight = 0;

    this.rings = Array.from({ length: 4 }, () => {
      const m = new THREE.Mesh(RING_GEO, ringMaterial());
      m.visible = false;
      m.renderOrder = 3;
      scene.add(m);
      return m;
    });
    this.nextRing = 0;

    // Rayo de luz: un cono abierto que se ensancha hacia arriba
    this.beams = Array.from({ length: 2 }, () => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1, 1, 40, 1, true).translate(0, 0.5, 0), beamMaterial());
      m.visible = false;
      m.renderOrder = 3;
      scene.add(m);
      return m;
    });
    this.nextBeam = 0;
  }

  // Un destello de luz de verdad: ilumina lo que tenga cerca y se apaga.
  flash(position, color = '#ffd9a8', intensity = 60, duration = 0.9) {
    if (!this.lights.length) return;
    const l = this.lights[this.nextLight];
    this.nextLight = (this.nextLight + 1) % this.lights.length;
    gsap.killTweensOf(l);
    l.color.set(color);
    l.position.copy(position);
    gsap.fromTo(l, { intensity }, { intensity: 0, duration, ease: 'power2.out' });
  }

  // Onda de luz que se abre sobre una superficie (y = altura de la mesa o la base).
  ring(position, { color = '#ffd9a8', radius = 3, duration = 1.1, bright = 1.6, delay = 0 } = {}) {
    const m = this.rings[this.nextRing];
    this.nextRing = (this.nextRing + 1) % this.rings.length;
    const u = m.material.uniforms;
    gsap.killTweensOf(u.uProgress);
    u.uColor.value.set(color).multiplyScalar(bright);
    m.position.copy(position);
    m.scale.set(radius * 2, 1, radius * 2);
    gsap.fromTo(u.uProgress, { value: 0 }, { value: 1, duration, delay, ease: 'none', onStart: () => (m.visible = true), onComplete: () => (m.visible = false) });
  }

  // Rayo de luz que sale hacia arriba desde `position`. Devuelve una función para apagarlo.
  beam(position, { color = '#ffd9a0', radius = 0.4, height = 2.4, strength = 0.5, attack = 0.35, hold = null } = {}) {
    const m = this.beams[this.nextBeam];
    this.nextBeam = (this.nextBeam + 1) % this.beams.length;
    const u = m.material.uniforms;
    gsap.killTweensOf(u.uStrength);
    u.uColor.value.set(color);
    m.position.copy(position);
    m.scale.set(radius, height, radius);
    m.visible = true;
    // (Si el rayo se vuelve a usar para otro regalo, el apagado viejo ya no cuenta.)
    const turn = (m.userData.turn = (m.userData.turn ?? 0) + 1);
    const stop = (release = 0.8) => {
      if (m.userData.turn !== turn) return;
      gsap.to(u.uStrength, { value: 0, duration: release, ease: 'power2.inOut', overwrite: true, onComplete: () => (m.visible = false) });
    };
    gsap.fromTo(u.uStrength, { value: 0 }, { value: strength, duration: attack, ease: 'power2.out' });
    if (hold !== null) gsap.delayedCall(attack + hold, () => stop());
    return stop;
  }
}
