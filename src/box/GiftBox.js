import * as THREE from 'three';
import gsap from 'gsap';
import { buildLayout, CELL, GRID_SIZE } from './layout.js';
import { Compartment } from './Compartment.js';
import { makeBow } from './bow.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lidLabelTexture } from '../scene/textures.js';
import { polkaPaper, heartPaper, wrappingPaper, satinMaterial } from '../scene/pbr.js';
import { CONFIG } from '../config.js';

// Medidas de la caja grande (1 unidad ≈ 10 cm).
const T = 0.08; // grosor de las paredes
const OUT = CELL * GRID_SIZE + 0.1 + 2 * T; // ancho exterior: la cuadrícula de cajoncitos + margen
const HALF = OUT / 2;
const H = 1.35; // alto de las paredes
const BASE_H = 0.1;
const LID_SIZE = OUT + 0.1;
const LID_H = 0.34;
const LID_Y = H - 0.04; // centro de la tapa cuando está cerrada
const RIBBON_W = 0.42;
const DOTS = OUT / 0.68; // repeticiones del papel de puntos (el mismo tamaño de punto en toda la caja)

// Dónde termina la tapa: recostada detrás de la pared trasera abierta, como un letrero.
const LID_REST = (() => {
  const tilt = THREE.MathUtils.degToRad(78);
  const bottomZ = -(HALF + H + 0.18); // justo detrás de la pared trasera ya abierta
  const y = 0.03 + (LID_H / 2) * Math.cos(tilt) + (LID_SIZE / 2) * Math.sin(tilt);
  const zOff = -(LID_H / 2) * Math.sin(tilt) + (LID_SIZE / 2) * Math.cos(tilt);
  return { x: 0, y, z: bottomZ - zOff, rotX: tilt };
})();

export class GiftBox {
  // onBurst: sale el confeti · onCue('pop' | 'land'): la tapa salta / se recuesta (para los efectos de luz)
  constructor({ onBurst, onCue } = {}) {
    this.onBurst = onBurst;
    this.onCue = onCue;
    this.group = new THREE.Group();
    this.isOpen = false;
    this.shellPickables = [];

    const outerMat = (rx, ry) => wrappingPaper(polkaPaper('#f2a7c3', '#fff6f9'), { repeat: [rx, ry] });
    const innerMat = (rx, ry) => wrappingPaper(heartPaper('#fff1f5', '#f6b6cc'), { glossy: false, repeat: [rx, ry] });
    const edgeMat = new THREE.MeshPhysicalMaterial({ color: '#f2a7c3', roughness: 0.5, clearcoat: 0.4 });
    this.satin = satinMaterial('#d63a7a', '#ffc1d9');

    this.#buildBase(outerMat, innerMat);
    this.#buildWalls(outerMat, innerMat, edgeMat);
    this.#buildLid(outerMat, innerMat);

    this.compartments = buildLayout().map((cell) => {
      const comp = new Compartment(cell);
      comp.group.scale.set(0.6, 0.001, 0.6); // escondidas mientras la caja está cerrada
      this.group.add(comp.group);
      return comp;
    });
    this.compartmentPickables = this.compartments.flatMap((c) => c.pickables);

    this.timeline = this.#buildTimeline();
  }

  #register(mesh) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.shell = true;
    this.shellPickables.push(mesh);
    return mesh;
  }

  #buildBase(outerMat, innerMat) {
    const side = outerMat(DOTS, 0.2);
    const base = new THREE.Mesh(new RoundedBoxGeometry(OUT, BASE_H, OUT, 2, 0.03), [side, side, innerMat(DOTS, DOTS), side, side, side]);
    base.position.y = BASE_H / 2;
    this.group.add(this.#register(base));
  }

  #buildWalls(outerMat, innerMat, edgeMat) {
    const ribbonGeo = (w, d) => new THREE.BoxGeometry(w, H, d).translate(0, H / 2, 0);
    // Orden de caras de BoxGeometry: +x, -x, +y, -y, +z, -z
    const defs = [
      { name: 'front', pivot: [0, 0, HALF], size: [OUT, H, T], mesh: [0, H / 2, -T / 2], inner: 5, ribbon: [RIBBON_W, 0.012, 0, 0.006], fold: { x: Math.PI / 2 } },
      { name: 'right', pivot: [HALF, 0, 0], size: [T, H, OUT - 2 * T], mesh: [-T / 2, H / 2, 0], inner: 1, ribbon: [0.012, RIBBON_W, 0.006, 0], fold: { z: -Math.PI / 2 } },
      { name: 'back', pivot: [0, 0, -HALF], size: [OUT, H, T], mesh: [0, H / 2, T / 2], inner: 4, ribbon: [RIBBON_W, 0.012, 0, -0.006], fold: { x: -Math.PI / 2 } },
      { name: 'left', pivot: [-HALF, 0, 0], size: [T, H, OUT - 2 * T], mesh: [T / 2, H / 2, 0], inner: 0, ribbon: [0.012, RIBBON_W, -0.006, 0], fold: { z: Math.PI / 2 } },
    ];
    this.walls = defs.map((def) => {
      const mats = Array.from({ length: 6 }, (_, i) => (i === 2 || i === 3 ? edgeMat : null));
      const outer = outerMat(DOTS, 2);
      for (let i = 0; i < 6; i++) if (!mats[i]) mats[i] = i === def.inner ? innerMat(DOTS, 2) : outer;
      const pivot = new THREE.Group();
      pivot.position.set(...def.pivot);
      const wall = this.#register(new THREE.Mesh(new RoundedBoxGeometry(...def.size, 2, 0.028), mats));
      wall.position.set(...def.mesh);
      pivot.add(wall);
      const [rw, rd, rx, rz] = def.ribbon;
      const ribbon = new THREE.Mesh(ribbonGeo(rw, rd), this.satin);
      ribbon.position.set(rx, 0, rz);
      ribbon.castShadow = true;
      pivot.add(ribbon);
      this.group.add(pivot);
      return { pivot, ribbon, fold: def.fold };
    });
  }

  #buildLid(outerMat, innerMat) {
    this.lid = new THREE.Group();
    this.lid.position.y = LID_Y;
    const side = outerMat(DOTS, 0.5);
    const lidMesh = this.#register(new THREE.Mesh(new RoundedBoxGeometry(LID_SIZE, LID_H, LID_SIZE, 3, 0.05), [side, side, outerMat(DOTS, DOTS), innerMat(DOTS, DOTS), side, side]));
    this.lid.add(lidMesh);

    this.lidRibbons = [
      new THREE.Mesh(new RoundedBoxGeometry(LID_SIZE + 0.014, LID_H + 0.012, RIBBON_W, 2, 0.006), this.satin),
      new THREE.Mesh(new RoundedBoxGeometry(RIBBON_W, LID_H + 0.014, LID_SIZE + 0.014, 2, 0.006), this.satin),
    ];
    this.lidRibbons.forEach((r) => {
      r.castShadow = true;
      this.lid.add(r);
    });

    this.labelMat = new THREE.MeshStandardMaterial({ map: lidLabelTexture(CONFIG.lidTitle, CONFIG.lidSubtitle), transparent: true, opacity: 0, roughness: 0.7 });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.55), this.labelMat);
    label.rotation.x = -Math.PI / 2;
    label.position.y = LID_H / 2 + 0.003;
    this.lid.add(label);

    this.bow = makeBow(this.satin, 1.55);
    this.bow.group.position.y = LID_H / 2;
    this.lid.add(this.bow.group);

    this.group.add(this.lid);
  }

  #buildTimeline() {
    const tl = gsap.timeline({ paused: true });
    const { bow } = this;
    const tiny = { x: 0.001, y: 0.001, z: 0.001 };

    const cue = (name, at) => tl.call(() => !tl.reversed() && this.onCue?.(name), null, at);

    // 0. La caja se estremece de la emoción antes de abrirse.
    tl.to(this.group.rotation, { keyframes: [{ z: 0.035, duration: 0.07 }, { z: -0.035, duration: 0.09 }, { z: 0.02, duration: 0.08 }, { z: 0, duration: 0.08 }] }, 0);

    // 1. El moño se tensa y se desata.
    tl.to(bow.group.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.25, ease: 'power2.out' }, 0);
    tl.to(bow.group.rotation, { y: 0.9, duration: 0.7, ease: 'power2.in' }, 0.25);
    bow.loops.forEach((loop, i) => {
      tl.to(loop.rotation, { z: i === 0 ? 1.3 : -1.3, duration: 0.6, ease: 'power2.in' }, 0.25);
      tl.to(loop.scale, { ...tiny, duration: 0.6, ease: 'power2.in' }, 0.25);
    });
    bow.tails.forEach((tail) => tl.to(tail.scale, { ...tiny, duration: 0.5, ease: 'power2.in' }, 0.3));
    tl.to(bow.knot.scale, { ...tiny, duration: 0.35, ease: 'back.in(2)' }, 0.55);

    // 2. Las cintas se deslizan y desaparecen.
    tl.to(this.lidRibbons[0].scale, { x: 0.001, duration: 0.5, ease: 'power2.in' }, 0.7);
    tl.to(this.lidRibbons[1].scale, { z: 0.001, duration: 0.5, ease: 'power2.in' }, 0.75);
    this.walls.forEach((w, i) => tl.to(w.ribbon.scale, { y: 0.001, duration: 0.5, ease: 'power2.in' }, 0.75 + i * 0.05));
    tl.to(this.labelMat, { opacity: 1, duration: 0.4 }, 1.2);

    // 3. La tapa salta, gira en el aire y se recuesta detrás de la caja.
    // (Antes de saltar se aplasta un poquito, como tomando impulso, y sale estirada.)
    tl.to(this.lid.scale, { x: 1.03, y: 0.7, z: 1.03, duration: 0.13, ease: 'power2.out' }, 1.12);
    tl.to(this.lid.scale, { x: 0.97, y: 1.25, z: 0.97, duration: 0.14, ease: 'power2.out' }, 1.25);
    tl.to(this.lid.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' }, 1.39);
    cue('pop', 1.25);
    cue('land', 2.55);
    tl.to(this.lid.position, { y: LID_Y + 2.6, duration: 0.6, ease: 'power2.out' }, 1.25);
    tl.to(this.lid.rotation, { y: Math.PI * 2, duration: 1.35, ease: 'power1.inOut' }, 1.25);
    tl.to(this.lid.position, { x: LID_REST.x, y: LID_REST.y, z: LID_REST.z, duration: 0.75, ease: 'power2.inOut' }, 1.85);
    tl.to(this.lid.rotation, { x: LID_REST.rotX, duration: 0.75, ease: 'power2.inOut' }, 1.85);

    // 4. Las paredes se abren como pétalos.
    this.walls.forEach((w, i) => tl.to(w.pivot.rotation, { ...w.fold, duration: 1.0, ease: 'bounce.out' }, 1.6 + i * 0.1));

    // 5. Los cajoncitos suben uno por uno, desde el centro hacia afuera.
    const ordered = [...this.compartments].sort((a, b) => Math.hypot(a.cell.x, a.cell.z) - Math.hypot(b.cell.x, b.cell.z));
    ordered.forEach((c, i) => {
      tl.to(c.group.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'back.out(2.4)' }, 2.3 + i * 0.035);
      // cada uno llega dando un giro pequeño
      tl.fromTo(c.group.rotation, { y: (i % 2 ? 1 : -1) * 0.5 }, { y: 0, duration: 0.7, ease: 'back.out(1.6)' }, 2.3 + i * 0.035);
    });

    // 6. ¡Confeti!
    tl.call(() => {
      if (!tl.reversed()) this.onBurst?.();
    }, null, 2.4);

    return tl;
  }

  get isAnimating() {
    return this.timeline.isActive();
  }

  open() {
    this.isOpen = true;
    return new Promise((resolve) => {
      this.timeline.eventCallback('onComplete', resolve).timeScale(1).play();
    });
  }

  close() {
    this.isOpen = false;
    return new Promise((resolve) => {
      this.timeline.eventCallback('onReverseComplete', resolve).timeScale(1.7).reverse();
    });
  }

  update(t) {
    if (!this.isOpen && !this.isAnimating) {
      this.bow.group.rotation.y = Math.sin(t * 0.9) * 0.06;
    }
    for (const c of this.compartments) {
      // Con la caja cerrada las cajitas están encogidas adentro: ni se dibujan ni se animan.
      c.group.visible = c.group.scale.y > 0.01;
      if (c.group.visible) c.update(t);
    }
  }
}
