import * as THREE from 'three';
import gsap from 'gsap';
import { createRibbonMaterial } from './ribbonMaterial.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cachedNumberTag, heartSpriteTexture, softDotTexture } from '../scene/textures.js';
import { goldMaterial } from '../scene/pbr.js';
import { makeBow } from './bow.js';

// Combinaciones de color caja/cinta.
// Cada una con su papel estampado (rayas, lunares, cuadros, estrellitas o liso).
const PALETTES = [
  { color: '#f7c6d9', ribbon: '#c2185b', pattern: 'dots', patternColor: '#ffffff' },
  { color: '#fff4e6', ribbon: '#e8799f', pattern: 'stripes', patternColor: '#f9cfdc' },
  { color: '#e8799f', ribbon: '#fff3e0', pattern: 'stars', patternColor: '#ffe9a8' },
  { color: '#fde2ec', ribbon: '#e2b955', pattern: 'plaid', patternColor: '#f29bb8' },
  { color: '#d9578a', ribbon: '#f6d27a', pattern: 'dots', patternColor: '#f6d27a' },
  { color: '#f4a3c0', ribbon: '#ffffff', pattern: 'stripes', patternColor: '#fbd3e1' },
];

const LID_H = 0.09;
const OPEN_ANGLE = -1.95;
const AJAR_ANGLE = -0.7;

// Recursos compartidos por todas las cajitas.
let shared;
function getShared() {
  if (shared) return shared;
  const gold = goldMaterial({ roughness: 0.25 });
  shared = {
    gold,
    lockBody: new RoundedBoxGeometry(0.1, 0.085, 0.035, 2, 0.012),
    lockShackle: new THREE.TorusGeometry(0.032, 0.009, 8, 16, Math.PI),
    glowMat: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 0.95, 0.65), transparent: true, opacity: 0.9 }),
    heartTex: heartSpriteTexture(),
    dotTex: softDotTexture(),
  };
  return shared;
}

export class Compartment {
  constructor(cell) {
    const s = getShared();
    this.day = cell.day;
    this.cell = cell;
    this.status = 'locked';
    const { width: w, depth: d, height: h } = cell;
    const pal = PALETTES[cell.day % PALETTES.length];
    const ribbonWidth = Math.min(w, d) * 0.16;

    this.group = new THREE.Group();
    this.group.position.set(cell.x, 0.1, cell.z);

    const paper = { color: pal.color, ribbonColor: pal.ribbon, ribbonWidth, pattern: pal.pattern, patternColor: pal.patternColor };
    this.bodyMat = createRibbonMaterial(paper);
    this.lidMat = createRibbonMaterial(paper);

    const round = cell.shape === 'round';
    const r = Math.min(w, d) / 2;
    const body = new THREE.Mesh(round ? new THREE.CylinderGeometry(r, r, h, 48) : new RoundedBoxGeometry(w, h, d, 3, Math.min(0.035, h * 0.1)), this.bodyMat);
    body.position.y = h / 2;

    // La tapa gira sobre su borde trasero.
    this.lidPivot = new THREE.Group();
    const back = round ? r : d / 2;
    this.lidPivot.position.set(0, h, -back);
    const lid = new THREE.Mesh(
      round ? new THREE.CylinderGeometry(r + 0.02, r + 0.02, LID_H, 48) : new RoundedBoxGeometry(w + 0.04, LID_H, d + 0.04, 3, 0.03),
      this.lidMat
    );
    lid.position.set(0, LID_H / 2 - 0.02, back);
    this.lidPivot.add(lid);

    // Etiqueta con el número del día.
    const tagR = Math.min(Math.min(w, d) * 0.3, 0.4);
    // Moneda dorada con el número (la cara de arriba lleva la textura)
    const tagFace = new THREE.MeshPhysicalMaterial({ map: cachedNumberTag(cell.day), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(tagR, tagR, 0.024, 48), [s.gold, tagFace, s.gold]);
    tag.rotation.y = Math.PI / 2;
    tag.position.y = LID_H / 2 + 0.012;
    tag.castShadow = true;
    lid.add(tag);

    if (cell.size === 'XL') {
      const bow = makeBow(new THREE.MeshPhysicalMaterial({ color: pal.ribbon, roughness: 0.32, sheen: 1, sheenColor: new THREE.Color('#ffffff'), clearcoat: 0.3 }), 0.46);
      bow.group.position.set(-w * 0.33, LID_H / 2, -d * 0.33);
      bow.group.rotation.y = Math.PI / 4;
      lid.add(bow.group);
    }

    // Brillo dorado que sale de adentro cuando está abierta.
    this.glow = new THREE.Mesh(round ? new THREE.CircleGeometry(r * 0.9, 32) : new THREE.PlaneGeometry(w * 0.9, d * 0.9), s.glowMat);
    this.glow.rotation.x = -Math.PI / 2;
    this.glow.position.y = h + 0.004;
    this.glow.visible = false;

    // Candadito para los días que no han llegado.
    this.lock = new THREE.Group();
    const lb = new THREE.Mesh(s.lockBody, s.gold);
    const ls = new THREE.Mesh(s.lockShackle, s.gold);
    ls.position.y = 0.04;
    this.lock.add(lb, ls);
    this.lock.position.set(0, h * 0.5, (round ? r : d / 2) + 0.02);

    // Corazón flotante sobre el regalo de hoy.
    this.marker = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: s.heartTex, color: new THREE.Color(1.8, 1.4, 1.5), transparent: true, depthWrite: false })
    );
    this.marker.scale.setScalar(0.32);
    this.marker.position.y = h + 0.55;
    this.marker.visible = false;

    // Destellos alrededor del regalo de hoy.
    this.sparkles = this.#makeSparkles(Math.max(w, d), h);

    for (const m of [body, lid]) {
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.compartment = this;
    }
    this.pickables = [body, lid];
    this.group.add(body, this.lidPivot, this.glow, this.lock, this.marker, this.sparkles.points);
  }

  #makeSparkles(size, h) {
    const n = 18;
    const pos = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: getShared().dotTex,
        size: 0.09,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: new THREE.Color(2.2, 1.6, 1.4),
      })
    );
    points.visible = false;
    points.frustumCulled = false;
    const seeds = Array.from({ length: n }, (_, i) => [i / n, 0.6 + (i % 3) * 0.2]);
    return {
      points,
      update(t) {
        seeds.forEach(([u, sp], i) => {
          const a = u * Math.PI * 2 + t * 0.6 * sp;
          const life = (t * 0.35 * sp + u) % 1;
          const rad = size * 0.55 + 0.08;
          pos[i * 3] = Math.cos(a) * rad;
          pos[i * 3 + 1] = life * (h + 0.6);
          pos[i * 3 + 2] = Math.sin(a) * rad;
        });
        geo.attributes.position.needsUpdate = true;
      },
    };
  }

  setStatus(status) {
    this.status = status;
    const opened = status === 'opened';
    this.lock.visible = status === 'locked';
    this.marker.visible = status === 'today';
    this.sparkles.points.visible = status === 'today';
    this.glow.visible = opened;
    this.lidPivot.rotation.x = opened ? AJAR_ANGLE : 0;
    if (!['today', 'available'].includes(status)) {
      this.bodyMat.emissiveIntensity = 0;
      this.lidMat.emissiveIntensity = 0;
    }
  }

  update(t) {
    if (this.status === 'today' || this.status === 'available') {
      const strength = this.status === 'today' ? 0.35 : 0.18;
      const k = strength * (0.5 + 0.5 * Math.sin(t * 3 + this.day));
      for (const m of [this.bodyMat, this.lidMat]) {
        m.emissive.set('#ff5c9a');
        m.emissiveIntensity = k;
      }
    }
    if (this.status === 'today') {
      // De vez en cuando da un saltito, como diciendo "¡ábreme!"
      if (!this.opening) this.group.position.y = 0.1 + Math.pow(Math.max(0, Math.sin(t * 1.3)), 14) * 0.07;
      this.marker.position.y = this.cell.height + 0.55 + Math.sin(t * 2.4) * 0.07;
      this.sparkles.update(t);
    }
  }

  // Tiembla cuando todavía no se puede abrir.
  shake() {
    gsap.killTweensOf(this.group.rotation);
    gsap.to(this.group.rotation, {
      keyframes: [
        { z: 0.1, duration: 0.06 },
        { z: -0.1, duration: 0.08 },
        { z: 0.06, duration: 0.08 },
        { z: -0.03, duration: 0.07 },
        { z: 0, duration: 0.06 },
      ],
    });
  }

  // Salta un poquito y se abre la tapa.
  openLid() {
    this.opening = true;
    this.glow.visible = true;
    this.marker.visible = false;
    this.sparkles.points.visible = false;
    this.lock.visible = false;
    // Se encoge para tomar impulso, salta estirándose, y al caer la tapa se abre de golpe.
    const tl = gsap.timeline();
    tl.to(this.group.scale, { x: 1.08, y: 0.86, z: 1.08, duration: 0.12, ease: 'power2.out' })
      .to(this.group.scale, { x: 0.94, y: 1.1, z: 0.94, duration: 0.14, ease: 'power2.out' })
      .to(this.group.position, { y: 0.34, duration: 0.2, ease: 'power2.out' }, '<')
      .to(this.group.position, { y: 0.1, duration: 0.38, ease: 'bounce.out' })
      .to(this.group.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, '<')
      .to(this.lidPivot.rotation, { x: OPEN_ANGLE, duration: 0.75, ease: 'back.out(2.2)' }, 0.24);
    return tl;
  }

  // Deja la tapa entreabierta (ya abierto).
  settleLid() {
    return gsap.to(this.lidPivot.rotation, { x: AJAR_ANGLE, duration: 0.6, ease: 'power2.inOut' });
  }

  // Cierra la tapa otra vez (salió del regalo sin terminarlo: queda esperándola).
  closeLid() {
    return gsap.to(this.lidPivot.rotation, { x: 0, duration: 0.5, ease: 'power2.in' });
  }

  worldTop(target = new THREE.Vector3()) {
    return this.group.localToWorld(target.set(0, this.cell.height, 0));
  }
}
