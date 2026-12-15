import * as THREE from 'three';
import gsap from 'gsap';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, mesh, GOLD, createFlame, heartShape, starShape, extrude, jarGlass } from '../scene/kit.js';
import { clockFaceTexture, arcadeScreenTexture, stripeTexture, crochetTexture, softDotTexture, heartGlowTexture, watchScreenTexture } from '../scene/textures.js';
import { createRibbonMaterial } from '../box/ribbonMaterial.js';
import { makeBow } from '../box/bow.js';
import { riggedDoll } from './dolls.js';
import { pieceModel, surfacePoints, hasPieceModel } from './pieceModels.js';
import { createConsoleScreen, PLAY_TIME, JUMPS } from './consoleScreen.js';
import { createBulbs } from '../scene/bulbs.js';
import { createGlints } from '../fx/glints.js';
import { fabric, goldMaterial, satinMaterial } from '../scene/pbr.js';

// Modelos de las piezas de la colección. Unas son modelos 3D hechos en Blender (pieceModels.js y tools/blender)
// y otras están hechas con formas simples.
// Cada constructor devuelve { group, height, lights, label, update(t, speed), tap(ctx) }:
// - el frente mira hacia +z y la base está en y = 0 (cabe en un pedestal de ~1 de ancho);
// - `lights` son materiales que brillan más durante la animación final;
// - `speed` sube durante el final (para que la rueda, el carrusel, etc. giren más rápido);
// - `tap(ctx)` es su gesto al tocarla; ctx trae los efectos: ctx.sparkle(), ctx.hearts() y ctx.at(altura).

// Gestos compartidos: saltito de la pieza completa y destello de sus luces.
const bounce = (g, h = 0.18) =>
  gsap.timeline().to(g.position, { y: h, duration: 0.2, ease: 'power2.out' }).to(g.position, { y: 0, duration: 0.5, ease: 'bounce.out' });
const flash = (m, to = 3.5, duration = 1.8) => gsap.fromTo(m.userData, { base: to }, { base: m.userData.base0, duration, ease: 'power2.out' });
const boost = (fx, key, to, duration = 2.6) => gsap.fromTo(fx, { [key]: to }, { [key]: 1, duration, ease: 'power2.out' });
const squash = (g) => gsap.fromTo(g.scale, { x: 1.14, y: 0.84, z: 1.14 }, { x: 1, y: 1, z: 1, duration: 1, ease: 'elastic.out(1, 0.35)' });
const twirl = (obj, turns = 1, duration = 1) =>
  gsap.fromTo(obj.rotation, { y: 0 }, { y: Math.PI * 2 * turns, duration, ease: 'power3.inOut', onComplete: () => (obj.rotation.y = 0) });

const glow = (color, ei = 0.6) => new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: ei, roughness: 0.35, clearcoat: 0.5 });
// Cajas con bordes redondeados: se ven como juguetes de verdad (la luz se queda en las aristas).
const box = (w, h, d) => {
  const r = Math.min(w, h, d) * 0.18;
  return r < 0.006 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(r, 0.045));
};
const cyl = (rt, rb, h, seg = 32) => new THREE.CylinderGeometry(rt, rb, h, seg);
const sphere = (r, w = 24, h = 16) => new THREE.SphereGeometry(r, w, h);

// Muñecos de crochet (los que se regalaron). Se usa el modelo con huesos (dolls.js);
// si no se pudo cargar, el muñeco tejido con formas simples de abajo.
function yarnDoll(options) {
  return (options.model && riggedDoll(options)) || knittedDoll(options);
}

// Cabeza ancha con orejas en punta, ojos blancos rasgados con borde gris,
// y cuerpo, brazos y piernas largos y delgados.
// options: { color, sheen, crown (true = tres puntas arriba), eyeTilt, eyeRound }
function knittedDoll({ color = '#e5322b', sheen = '#ff9a8a', crown = false, eyeTilt = 0.35, eyeRound = 0.55 }) {
  const g = new THREE.Group();
  const yarn = (u, v) =>
    new THREE.MeshPhysicalMaterial({
      color,
      map: crochetTexture(u, v),
      bumpMap: crochetTexture(u, v),
      bumpScale: 2.5,
      roughness: 0.95,
      sheen: 1,
      sheenColor: new THREE.Color(sheen),
      sheenRoughness: 0.55,
    });
  const bodyYarn = yarn(7, 5);
  const limbYarn = yarn(4, 7);
  const headYarn = yarn(12, 6);
  const earYarn = yarn(4, 3);

  const body = new THREE.Group();
  g.add(body);

  // Piernas con piecitos redondos
  for (const s of [-1, 1]) {
    body.add(mesh(new THREE.CapsuleGeometry(0.046, 0.34, 6, 14), limbYarn, { pos: [s * 0.052, 0.27, 0] }));
    body.add(mesh(sphere(0.053, 14, 10), limbYarn, { pos: [s * 0.054, 0.05, 0.02], scale: [1, 0.75, 1.3] }));
  }
  // Torso largo, un poco más angosto en la cintura
  body.add(mesh(new THREE.CapsuleGeometry(0.096, 0.24, 8, 18), bodyYarn, { pos: [0, 0.72, 0], scale: [1, 1, 0.8] }));
  body.add(mesh(cyl(0.055, 0.065, 0.1, 14), bodyYarn, { pos: [0, 0.96, 0] }));

  // Brazos largos que cuelgan hasta los muslos
  const arms = [-1, 1].map((s) => {
    const arm = new THREE.Group();
    arm.position.set(s * 0.094, 0.89, 0);
    arm.add(mesh(new THREE.CapsuleGeometry(0.034, 0.36, 6, 12), limbYarn, { pos: [0, -0.19, 0] }));
    arm.rotation.z = s * 0.09;
    body.add(arm);
    return arm;
  });

  // Cabeza: esfera ensanchada arriba y en punta hacia la barbilla
  const head = new THREE.Group();
  head.position.y = 1.12;
  body.add(head);
  const headGeo = new THREE.SphereGeometry(1, 36, 24);
  const p = headGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const taper = y < 0 ? 1 + y * 0.32 : 1 + y * 0.08;
    p.setX(i, p.getX(i) * taper);
    p.setZ(i, p.getZ(i) * (y < 0 ? 1 + y * 0.2 : 1));
  }
  headGeo.computeVertexNormals();
  head.add(mesh(headGeo, headYarn, { scale: [0.215, 0.16, 0.135] }));

  // Orejas (y la punta central si es "corona")
  const ear = new THREE.ConeGeometry(0.075, 0.2, 14);
  for (const s of [-1, 1]) {
    head.add(mesh(ear, earYarn, { pos: [s * 0.16, 0.15, 0], rot: [0, 0, -s * (crown ? 0.55 : 0.4)], scale: [1, 1, 0.6] }));
  }
  if (crown) head.add(mesh(ear, earYarn, { pos: [0, 0.2, 0], scale: [1.1, 1.1, 0.6] }));

  // Ojos blancos con borde gris, rasgados hacia el centro
  const eyeWhite = mat('#f5f3ea', { rough: 0.9 });
  const eyeRim = mat('#9a9a9a', { rough: 0.9 });
  const eyeGeo = sphere(1, 20, 12);
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * 0.078, 0.02, 0.122);
    eye.rotation.set(-0.15, s * 0.35, s * eyeTilt);
    eye.add(mesh(eyeGeo, eyeRim, { scale: [0.064, 0.064 * eyeRound + 0.008, 0.02], cast: false }));
    eye.add(mesh(eyeGeo, eyeWhite, { pos: [0, 0, 0.006], scale: [0.054, 0.054 * eyeRound, 0.02], cast: false }));
    head.add(eye);
  }

  // Mismos gestos que el muñeco con huesos (lados: +1 = su mano izquierda, -1 = la derecha)
  const phase = crown ? 1.7 : 0;
  const armOf = (s) => arms[s > 0 ? 1 : 0];
  const hands = {};
  for (const s of [-1, 1]) {
    hands[s] = new THREE.Object3D();
    hands[s].position.set(0, -0.4, 0);
    armOf(s).add(hands[s]);
  }
  const fx = { pull: 0 };
  let threadSide = 1;
  let waveSide = -1;
  return {
    group: g,
    height: 1.45,
    label: 'Saludar',
    isDoll: true,
    facing: g,
    set threadSide(s) {
      threadSide = s;
      waveSide = -s;
    },
    get threadSide() {
      return threadSide;
    },
    hand: (side = threadSide) => hands[side],
    update(t) {
      body.rotation.z = Math.sin(t * 1.4 + phase) * 0.035;
      head.rotation.z = Math.sin(t * 0.9 + phase) * 0.06;
      head.rotation.y = Math.sin(t * 0.6 + phase) * 0.18;
      arms.forEach((a, i) => (a.rotation.x = Math.sin(t * 1.4 + phase + i * Math.PI) * 0.12 - (a === armOf(threadSide) ? fx.pull * 0.8 : 0)));
    },
    wave(side = waveSide) {
      const arm = armOf(side);
      gsap.killTweensOf(arm.rotation, 'z');
      return gsap
        .timeline()
        .to(arm.rotation, { z: side * 2.65, duration: 0.35, ease: 'back.out(2)' })
        .to(arm.rotation, { z: side * 2.2, duration: 0.17, yoyo: true, repeat: 5, ease: 'sine.inOut' })
        .to(arm.rotation, { z: side * 0.09, duration: 0.5, ease: 'power2.inOut' });
    },
    pull() {
      gsap.killTweensOf(fx);
      return gsap.timeline().to(fx, { pull: 1, duration: 0.16, ease: 'power3.out' }).to(fx, { pull: 0, duration: 0.55, ease: 'power2.inOut' }, '+=0.2');
    },
    turn(angle, duration = 0.5) {
      return gsap.to(g.rotation, { y: angle, duration, ease: 'power2.inOut', overwrite: true });
    },
    walk() {},
    hop(h = 0.12) {
      return bounce(g, h);
    },
    tap() {
      this.wave();
      bounce(g, 0.12);
    },
  };
}

function simpleHouse({ color, roof, balcony = false }) {
  const g = new THREE.Group();
  const w = 0.78;
  const d = 0.68;
  const h = balcony ? 1.05 : 0.85;
  const lights = glow('#ffd38a', 0.5);
  g.add(mesh(box(w, h, d), mat(color, { rough: 0.8 }), { pos: [0, h / 2, 0] }));
  g.add(mesh(new THREE.ConeGeometry(0.6, 0.36, 4), mat(roof, { rough: 0.8, flat: true }), { pos: [0, h + 0.17, 0], rot: [0, Math.PI / 4, 0], scale: [1, 1, d / w] }));
  g.add(mesh(box(0.2, 0.34, 0.03), mat('#6b3f2c'), { pos: [0, 0.17, d / 2 + 0.01] }));
  for (const [x, y] of [[-0.22, h - 0.28], [0.22, h - 0.28], [0.24, 0.32]]) {
    g.add(mesh(box(0.15, 0.2, 0.02), lights, { pos: [x, y, d / 2 + 0.01], cast: false }));
    g.add(mesh(box(0.2, 0.025, 0.04), mat('#ffffff'), { pos: [x, y - 0.11, d / 2 + 0.02], cast: false }));
  }
  if (balcony) {
    const by = h - 0.45;
    g.add(mesh(box(w * 0.85, 0.035, 0.16), mat('#6b3f2c'), { pos: [0, by, d / 2 + 0.08] }));
    g.add(mesh(box(w * 0.85, 0.02, 0.02), mat('#6b3f2c'), { pos: [0, by + 0.12, d / 2 + 0.15] }));
    for (let i = 0; i < 9; i++) {
      g.add(mesh(sphere(0.045, 8, 6), mat(i % 3 ? '#e8459a' : '#f27cb8'), { pos: [-0.3 + i * 0.075, by + 0.1 + Math.sin(i * 2) * 0.03, d / 2 + 0.16], cast: false }));
    }
  }
  return {
    group: g,
    height: h + 0.4,
    lights: [lights],
    label: 'Encender',
    tap() {
      flash(lights, 3.6, 2.2);
      squash(g);
    },
  };
}

function cat({ color, spots, model: name }) {
  const piece = name ? mishy(name) : null;
  if (piece) return piece;
  const g = new THREE.Group();
  const fur = mat(color, { rough: 0.9 });
  const patch = mat(spots, { rough: 0.9 });
  g.add(mesh(sphere(0.22), fur, { pos: [0, 0.25, 0], scale: [1, 1.15, 1.05] }));
  g.add(mesh(sphere(0.12), patch, { pos: [0, 0.3, 0.16], scale: [1, 1.25, 0.5] }));
  const head = new THREE.Group();
  head.position.y = 0.6;
  g.add(head);
  head.add(mesh(sphere(0.18, 20, 14), fur));
  for (const s of [-1, 1]) {
    head.add(mesh(new THREE.ConeGeometry(0.065, 0.13, 4), fur, { pos: [s * 0.1, 0.15, 0], rot: [0, 0, -s * 0.3] }));
    head.add(mesh(new THREE.ConeGeometry(0.035, 0.07, 4), mat('#f6a5c0'), { pos: [s * 0.1, 0.15, 0.02], rot: [0, 0, -s * 0.3], cast: false }));
    head.add(mesh(sphere(0.03), mat('#2f4a2a', { rough: 0.2 }), { pos: [s * 0.065, 0.02, 0.155], cast: false }));
    g.add(mesh(sphere(0.06), patch, { pos: [s * 0.08, 0.05, 0.17], scale: [1, 0.7, 1.3] }));
  }
  head.add(mesh(sphere(0.022), mat('#f48fb1'), { pos: [0, -0.03, 0.175], cast: false }));
  const tail = new THREE.Group();
  tail.position.set(0, 0.08, -0.18);
  g.add(tail);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.18, 0, -0.08), new THREE.Vector3(0.3, 0.05, 0.08), new THREE.Vector3(0.3, 0.2, 0.2)]);
  tail.add(mesh(new THREE.TubeGeometry(curve, 16, 0.04, 8), fur));
  const phase = color.length;
  const fx = { tail: 1 };
  let last = 0;
  let wag = 0;
  return {
    group: g,
    height: 0.95,
    label: 'Acariciar',
    update(t) {
      wag += Math.min(0.05, t - last) * 2.2 * fx.tail;
      last = t;
      tail.rotation.y = Math.sin(wag + phase) * 0.35;
      head.rotation.z = Math.sin(t * 0.9 + phase) * 0.12;
    },
    tap() {
      bounce(g, 0.42);
      twirl(g, 1, 0.8);
      boost(fx, 'tail', 4.5, 2.5);
    },
  };
}

function lamp() {
  const g = new THREE.Group();
  const iron = mat('#2b2530', { rough: 0.4, metal: 0.6 });
  const lights = glow('#ffcf7a', 1.2);
  g.add(mesh(cyl(0.12, 0.14, 0.08), iron, { pos: [0, 0.04, 0] }));
  g.add(mesh(cyl(0.03, 0.03, 1.15, 10), iron, { pos: [0, 0.6, 0] }));
  g.add(mesh(box(0.2, 0.26, 0.2), lights, { pos: [0, 1.3, 0] }));
  g.add(mesh(new THREE.ConeGeometry(0.18, 0.14, 4), iron, { pos: [0, 1.5, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 20), mat('#2c6e46'), { pos: [0, 0.85, 0.05] }));
  g.add(mesh(sphere(0.04), mat('#d11f2e'), { pos: [0, 0.73, 0.1] }));
  return {
    group: g,
    height: 1.6,
    lights: [lights],
    label: 'Prender',
    update(t) {
      lights.emissiveIntensity = (lights.userData.base ?? 1.2) * (0.92 + 0.08 * Math.sin(t * 9));
    },
    tap() {
      const b = lights.userData.base0;
      gsap.to(lights.userData, {
        keyframes: [
          { base: 0.05, duration: 0.08 },
          { base: 3, duration: 0.08 },
          { base: 0.1, duration: 0.1 },
          { base: 3.5, duration: 0.1 },
          { base: b, duration: 1.2 },
        ],
      });
    },
  };
}

function simplePalm() {
  const g = new THREE.Group();
  const trunk = mat('#a2794f', { rough: 0.9, flat: true });
  for (let i = 0; i < 7; i++) g.add(mesh(cyl(0.06 - i * 0.004, 0.075 - i * 0.004, 0.2, 8), trunk, { pos: [i * i * 0.006, 0.1 + i * 0.18, 0] }));
  const crown = new THREE.Group();
  crown.position.set(0.3, 1.32, 0);
  g.add(crown);
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Group();
    leaf.rotation.y = (i / 7) * Math.PI * 2;
    leaf.add(mesh(new THREE.ConeGeometry(0.1, 0.75, 4), mat('#3f9a5a', { flat: true }), { pos: [0.33, -0.08, 0], rot: [0, 0, -1.9], scale: [1, 1, 0.25] }));
    crown.add(leaf);
  }
  for (const a of [0, 2.1, 4.2]) crown.add(mesh(sphere(0.06), mat('#6b4a2a'), { pos: [Math.cos(a) * 0.07, -0.08, Math.sin(a) * 0.07] }));
  const fx = { sway: 1 };
  return {
    group: g,
    height: 1.5,
    label: 'Mecer',
    update(t) {
      crown.rotation.z = Math.sin(t * 1.1 * Math.min(2, fx.sway)) * 0.06 * fx.sway;
      crown.rotation.x = Math.sin(t * 0.8) * 0.05 * fx.sway;
    },
    tap() {
      boost(fx, 'sway', 5, 2.6);
    },
  };
}

function simpleCandles() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.45, 0.45, 0.05, 32), GOLD(), { pos: [0, 0.025, 0] }));
  const flames = [];
  const colors = ['#fff3df', '#f7b6cf', '#e8323f', '#fff3df', '#f48fb1'];
  [[0, 0, 0.42], [0.22, 0.12, 0.3], [-0.22, 0.1, 0.34], [0.12, -0.22, 0.26], [-0.14, -0.2, 0.3]].forEach(([x, z, h], i) => {
    g.add(mesh(cyl(0.065, 0.065, h, 14), mat(colors[i], { rough: 0.5 }), { pos: [x, 0.05 + h / 2, z] }));
    const f = createFlame(0.55);
    f.group.position.set(x, 0.05 + h, z);
    g.add(f.group);
    flames.push(f);
  });
  const fx = { flare: 1 };
  return {
    group: g,
    height: 0.8,
    label: 'Avivar',
    update(t, speed) {
      flames.forEach((f) => {
        f.setBoost(Math.max(speed > 1 ? 1.6 : 1, fx.flare));
        f.update(t);
      });
    },
    tap() {
      boost(fx, 'flare', 2.4, 1.6);
    },
  };
}

function simpleClockTower() {
  const g = new THREE.Group();
  const stone = mat('#ead6a6', { rough: 0.85 });
  const trim = mat('#d4b57d', { rough: 0.85 });
  g.add(mesh(box(0.8, 0.95, 0.6), stone, { pos: [0, 0.475, 0] }));
  g.add(mesh(box(0.3, 0.5, 0.03), mat('#3a2a2a'), { pos: [0, 0.25, 0.31] }));
  g.add(mesh(box(0.86, 0.06, 0.66), trim, { pos: [0, 0.98, 0] }));
  g.add(mesh(box(0.6, 0.55, 0.5), stone, { pos: [0, 1.28, 0] }));
  const face = new THREE.MeshStandardMaterial({ map: clockFaceTexture(), emissive: '#fff1c9', emissiveMap: clockFaceTexture(), emissiveIntensity: 0.4 });
  g.add(mesh(new THREE.CircleGeometry(0.19, 32), face, { pos: [0, 1.3, 0.256], cast: false }));
  const hands = new THREE.Group();
  hands.position.set(0, 1.3, 0.262);
  const hour = mesh(box(0.02, 0.1, 0.01), mat('#3a2a1a'), { pos: [0, 0.05, 0], cast: false });
  const minute = mesh(box(0.014, 0.15, 0.01), mat('#3a2a1a'), { pos: [0, 0.075, 0], cast: false });
  const hourPivot = new THREE.Group();
  const minutePivot = new THREE.Group();
  hourPivot.add(hour);
  minutePivot.add(minute);
  hands.add(hourPivot, minutePivot);
  g.add(hands);
  g.add(mesh(box(0.42, 0.25, 0.36), stone, { pos: [0, 1.68, 0] }));
  g.add(mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e8a23c', { rough: 0.5 }), { pos: [0, 1.8, 0] }));
  g.add(mesh(new THREE.ConeGeometry(0.04, 0.2, 8), GOLD(), { pos: [0, 2.08, 0] }));
  return {
    group: g,
    height: 2.2,
    lights: [face],
    label: 'Dar la hora',
    ...(() => {
      const fx = { speed: 1 };
      let last = 0;
      let minute = 0;
      return {
        update(t, speed) {
          minute += Math.min(0.05, t - last) * 0.3 * speed * fx.speed;
          last = t;
          minutePivot.rotation.z = -minute;
          hourPivot.rotation.z = -minute / 12;
        },
        tap() {
          boost(fx, 'speed', 45, 1.8);
          flash(face, 2.5, 1.8);
          gsap.fromTo(g.scale, { y: 0.92 }, { y: 1, duration: 0.8, ease: 'elastic.out(1, 0.3)' });
        },
      };
    })(),
  };
}

function arcade() {
  const g = new THREE.Group();
  const body = mat('#f06fa5', { rough: 0.5 });
  const marquee = glow('#ff9fd0', 0.8);
  const tex = arcadeScreenTexture();
  const screen = new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9 });
  g.add(mesh(box(0.52, 1.0, 0.45), body, { pos: [0, 0.5, 0] }));
  g.add(mesh(box(0.54, 0.14, 0.47), marquee, { pos: [0, 1.07, 0] }));
  g.add(mesh(new THREE.PlaneGeometry(0.36, 0.3), screen, { pos: [0, 0.75, 0.227], cast: false }));
  g.add(mesh(box(0.52, 0.06, 0.2), mat('#3a2a4a'), { pos: [0, 0.52, 0.29], rot: [0.35, 0, 0] }));
  g.add(mesh(cyl(0.01, 0.01, 0.09, 6), mat('#222222'), { pos: [-0.12, 0.6, 0.3] }));
  g.add(mesh(sphere(0.035), mat('#e8323f', { rough: 0.3 }), { pos: [-0.12, 0.65, 0.3] }));
  for (const [x, c] of [[0.06, '#7fe0ff'], [0.15, '#ffe066']]) g.add(mesh(cyl(0.025, 0.025, 0.02, 10), glow(c, 0.6), { pos: [x, 0.57, 0.31], rot: [0.35, 0, 0] }));
  return {
    group: g,
    height: 1.2,
    lights: [marquee, screen],
    label: 'Jugar',
    update(t) {
      screen.emissiveIntensity = (screen.userData.base ?? 0.9) * (0.85 + 0.15 * Math.sin(t * 20) * Math.sin(t * 3));
    },
    tap() {
      flash(screen, 3.2, 1.6);
      flash(marquee, 3.2, 1.6);
      bounce(g, 0.15);
    },
  };
}

function boat() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.5, 0.5, 0.04, 32), mat('#4aa3c7', { rough: 0.2 }), { pos: [0, 0.02, 0], receive: true }));
  const vessel = new THREE.Group();
  vessel.position.y = 0.08;
  g.add(vessel);
  vessel.add(mesh(new THREE.SphereGeometry(0.34, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#ffffff', { rough: 0.5 }), { pos: [0, 0.12, 0], scale: [1.2, 0.5, 0.55] }));
  vessel.add(mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 24), mat('#e8323f'), { pos: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0], scale: [1.2, 0.55, 1] }));
  vessel.add(mesh(cyl(0.015, 0.015, 0.75, 6), mat('#6b3f2c'), { pos: [0, 0.47, 0] }));
  const sail = new THREE.Shape();
  sail.moveTo(0, 0);
  sail.lineTo(0, 0.6);
  sail.quadraticCurveTo(0.2, 0.3, 0.38, 0);
  sail.lineTo(0, 0);
  vessel.add(mesh(new THREE.ShapeGeometry(sail), mat('#fff6f0', { double: true }), { pos: [0.02, 0.18, 0] }));
  vessel.add(mesh(new THREE.PlaneGeometry(0.12, 0.07), mat('#f06fa5', { double: true }), { pos: [0.07, 0.82, 0] }));
  const fx = { rock: 1 };
  return {
    group: g,
    height: 1.0,
    label: 'Mecer',
    update(t) {
      vessel.position.y = 0.08 + Math.sin(t * 1.6) * 0.025 * fx.rock;
      vessel.rotation.z = Math.sin(t * 1.2 * Math.min(2, fx.rock)) * 0.06 * fx.rock;
      vessel.rotation.x = Math.sin(t * 0.9) * 0.04 * fx.rock;
    },
    tap() {
      boost(fx, 'rock', 5, 3);
    },
  };
}

function bench() {
  const g = new THREE.Group();
  const wood = mat('#8a5a3a', { rough: 0.8 });
  const iron = mat('#2b2530', { rough: 0.4, metal: 0.6 });
  g.add(mesh(box(0.75, 0.05, 0.24), wood, { pos: [0, 0.26, 0.08] }));
  g.add(mesh(box(0.75, 0.18, 0.03), wood, { pos: [0, 0.42, -0.05], rot: [-0.15, 0, 0] }));
  for (const [x, z] of [[-0.32, 0.17], [0.32, 0.17], [-0.32, -0.02], [0.32, -0.02]]) g.add(mesh(box(0.04, 0.26, 0.04), iron, { pos: [x, 0.13, z] }));
  const heartMat = new THREE.MeshStandardMaterial({ color: '#f06fa5', emissive: '#ff4f93', emissiveIntensity: 0.3, roughness: 0.25, metalness: 0.3 });
  const heart = mesh(extrude(heartShape(0.55), 0.08, 0.03), heartMat, { pos: [0, 0.92, -0.18] });
  g.add(heart);
  g.add(mesh(cyl(0.02, 0.02, 0.5, 6), iron, { pos: [0, 0.55, -0.18] }));
  return {
    group: g,
    height: 1.3,
    lights: [heartMat],
    label: 'Sentarse',
    ...(() => {
      const fx = { pulse: 1 };
      return {
        update(t) {
          heart.scale.setScalar((1 + Math.sin(t * 3) * 0.04) * fx.pulse);
        },
        tap() {
          gsap.fromTo(fx, { pulse: 1.6 }, { pulse: 1, duration: 1.4, ease: 'elastic.out(1, 0.3)' });
          flash(heartMat, 2.6, 1.6);
        },
      };
    })(),
  };
}

function lighthouse() {
  const g = new THREE.Group();
  const stripes = stripeTexture('#ffffff', '#f06fa5', 6);
  g.add(mesh(cyl(0.17, 0.26, 1.2, 24), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.6 }), { pos: [0, 0.6, 0] }));
  g.add(mesh(cyl(0.25, 0.25, 0.04, 24), mat('#3a2a3a'), { pos: [0, 1.22, 0] }));
  g.add(mesh(new THREE.TorusGeometry(0.24, 0.012, 6, 24), mat('#3a2a3a'), { pos: [0, 1.3, 0], rot: [Math.PI / 2, 0, 0] }));
  const lights = glow('#fff1b8', 1.4);
  g.add(mesh(cyl(0.13, 0.13, 0.2, 16), lights, { pos: [0, 1.34, 0] }));
  g.add(mesh(new THREE.ConeGeometry(0.18, 0.2, 16), mat('#d6283b'), { pos: [0, 1.54, 0] }));
  const beamGeo = new THREE.ConeGeometry(0.22, 1.6, 16, 1, true).translate(0, -0.8, 0).rotateZ(Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.0, 0.6), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Group();
  beam.position.y = 1.34;
  beam.add(new THREE.Mesh(beamGeo, beamMat));
  g.add(beam);
  return {
    group: g,
    height: 1.7,
    lights: [lights],
    label: 'Alumbrar',
    ...(() => {
      const fx = { speed: 1 };
      let last = 0;
      let angle = 0;
      return {
        update(t, speed) {
          angle += Math.min(0.05, t - last) * 0.9 * speed * fx.speed;
          last = t;
          beam.rotation.y = angle;
          beamMat.opacity = speed > 1 || fx.speed > 1.5 ? 0.35 : 0.18;
        },
        tap() {
          boost(fx, 'speed', 7, 3);
          flash(lights, 3.5, 2);
        },
      };
    })(),
  };
}

function ferrisWheel() {
  const g = new THREE.Group();
  const frame = mat('#ffffff', { rough: 0.4 });
  for (const z of [-0.12, 0.12]) {
    for (const s of [-1, 1]) g.add(mesh(box(0.035, 0.85, 0.035), frame, { pos: [s * 0.2, 0.4, z], rot: [0, 0, s * 0.45] }));
  }
  const wheel = new THREE.Group();
  wheel.position.y = 0.8;
  g.add(wheel);
  const rimMat = mat('#f48fb1', { rough: 0.4 });
  for (const z of [-0.06, 0.06]) wheel.add(mesh(new THREE.TorusGeometry(0.5, 0.018, 6, 40), rimMat, { pos: [0, 0, z] }));
  for (let i = 0; i < 4; i++) wheel.add(mesh(box(1.0, 0.015, 0.015), frame, { rot: [0, 0, (i / 4) * Math.PI] }));
  wheel.add(mesh(cyl(0.05, 0.05, 0.2, 12), GOLD(), { rot: [Math.PI / 2, 0, 0] }));
  const bulbs = glow('#ffe2a8', 1.2);
  const cabins = [];
  const colors = ['#f06fa5', '#7fb6d9', '#f4cf6a', '#9fd1a4'];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0);
    pivot.add(mesh(box(0.11, 0.12, 0.11), mat(colors[i % 4], { rough: 0.5 }), { pos: [0, -0.09, 0] }));
    wheel.add(pivot);
    wheel.add(mesh(sphere(0.025, 8, 6), bulbs, { pos: [Math.cos(a + 0.4) * 0.5, Math.sin(a + 0.4) * 0.5, 0.07], cast: false }));
    cabins.push(pivot);
  }
  let angle = 0;
  let last = 0;
  const fx = { speed: 1 };
  return {
    group: g,
    height: 1.4,
    lights: [bulbs],
    label: 'Girar',
    tap() {
      boost(fx, 'speed', 7, 3.2);
      flash(bulbs, 3.5, 2.5);
    },
    update(t, speed) {
      angle += Math.min(0.05, t - last) * 0.4 * speed * fx.speed;
      last = t;
      wheel.rotation.z = angle;
      cabins.forEach((c) => (c.rotation.z = -angle));
    },
  };
}

function simpleNativity() {
  const g = new THREE.Group();
  const wood = mat('#7a4f30', { rough: 0.9 });
  const thatch = mat('#c9a05a', { rough: 1, flat: true });
  g.add(mesh(box(0.9, 0.05, 0.6), wood, { pos: [0, 0.025, 0] }));
  for (const [x, z] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.2], [0.4, 0.2]]) g.add(mesh(cyl(0.025, 0.025, 0.6, 6), wood, { pos: [x, 0.33, z] }));
  for (const s of [-1, 1]) g.add(mesh(box(0.55, 0.04, 0.72), thatch, { pos: [s * 0.24, 0.73, -0.02], rot: [0, 0, -s * 0.55] }));
  const starMat = glow('#ffd34d', 1.2);
  const star = mesh(extrude(starShape(0.13, 0.06), 0.03, 0.01), starMat, { pos: [0, 1.08, 0.1] });
  g.add(star);
  const figure = (x, z, robe, scale = 1) => {
    g.add(mesh(new THREE.ConeGeometry(0.1 * scale, 0.32 * scale, 14), mat(robe), { pos: [x, 0.05 + 0.16 * scale, z] }));
    g.add(mesh(sphere(0.06 * scale), mat('#f1c9a5'), { pos: [x, 0.05 + 0.36 * scale, z] }));
  };
  figure(-0.22, 0.05, '#5a7fc4');
  figure(0.22, 0.05, '#8a5a3a', 1.1);
  g.add(mesh(box(0.2, 0.08, 0.12), wood, { pos: [0, 0.1, 0.08] }));
  g.add(mesh(box(0.18, 0.02, 0.1), mat('#e8c46a'), { pos: [0, 0.145, 0.08] }));
  g.add(mesh(sphere(0.045), mat('#f1c9a5'), { pos: [0, 0.17, 0.08] }));
  return {
    group: g,
    height: 1.2,
    lights: [starMat],
    label: 'Iluminar',
    tap() {
      flash(starMat, 5, 2.4);
      twirl(star, 2, 1.4);
    },
  };
}

function gingerHouse() {
  const g = new THREE.Group();
  const dough = mat('#b8743d', { rough: 0.85 });
  const icing = mat('#fffaf4', { rough: 0.5 });
  g.add(mesh(box(0.7, 0.55, 0.6), dough, { pos: [0, 0.275, 0] }));
  for (const s of [-1, 1]) {
    g.add(mesh(box(0.46, 0.05, 0.72), dough, { pos: [s * 0.18, 0.7, 0], rot: [0, 0, -s * 0.7] }));
    g.add(mesh(box(0.48, 0.03, 0.06), icing, { pos: [s * 0.18, 0.72, 0.36], rot: [0, 0, -s * 0.7] }));
  }
  g.add(mesh(box(0.18, 0.28, 0.02), mat('#6b3f2c'), { pos: [0, 0.14, 0.31] }));
  g.add(mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16, Math.PI), icing, { pos: [0, 0.28, 0.315] }));
  const lights = glow('#ffd38a', 0.5);
  for (const x of [-0.22, 0.22]) {
    g.add(mesh(box(0.12, 0.12, 0.02), lights, { pos: [x, 0.36, 0.31], cast: false }));
    g.add(mesh(box(0.14, 0.02, 0.03), icing, { pos: [x, 0.29, 0.32], cast: false }));
  }
  const candy = ['#e8323f', '#7fd18b', '#f4cf6a', '#7fb6d9', '#f06fa5'];
  const candies = [];
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    const c = mesh(sphere(0.035, 8, 6), mat(candy[i % 5], { rough: 0.3 }), { pos: [s * (0.1 + (i % 3) * 0.08), 0.82 - (i % 3) * 0.08, -0.25 + (i / 10) * 0.5], cast: false });
    g.add(c);
    candies.push(c);
  }
  return {
    group: g,
    height: 1.0,
    lights: [lights],
    label: 'Probar',
    tap() {
      candies.forEach((c, i) => gsap.fromTo(c.scale, { x: 2.2, y: 2.2, z: 2.2 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.3)', delay: i * 0.04 }));
      flash(lights, 3, 1.6);
      squash(g);
    },
  };
}

function miniTree() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.06, 0.08, 0.15, 8), mat('#6b3f2c'), { pos: [0, 0.075, 0] }));
  [[0.42, 0.45, 0.35], [0.33, 0.4, 0.65], [0.22, 0.35, 0.92]].forEach(([r, h, y]) => g.add(mesh(new THREE.ConeGeometry(r, h, 9), mat('#2f7a55', { rough: 0.8, flat: true }), { pos: [0, y, 0] })));
  const starMat = glow('#ffd34d', 1.0);
  const star = mesh(extrude(starShape(0.1, 0.045), 0.03, 0.01), starMat, { pos: [0, 1.18, 0] });
  g.add(star);
  const bulbs = glow('#ff8fbf', 1.4);
  for (let i = 0; i < 12; i++) {
    const y = 0.25 + (i / 12) * 0.8;
    const a = i * 2.3;
    const r = 0.38 - (i / 12) * 0.3;
    g.add(mesh(sphere(0.03, 8, 6), bulbs, { pos: [Math.cos(a) * r, y, Math.sin(a) * r], cast: false }));
  }
  return {
    group: g,
    height: 1.3,
    lights: [starMat, bulbs],
    label: 'Encender',
    tap() {
      flash(bulbs, 5, 2.4);
      flash(starMat, 4, 2.4);
      twirl(star, 2, 1.2);
      squash(g);
    },
  };
}

function carousel() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.45, 0.48, 0.1, 32), mat('#f7c6d9', { rough: 0.5 }), { pos: [0, 0.05, 0] }));
  const spin = new THREE.Group();
  g.add(spin);
  spin.add(mesh(cyl(0.04, 0.04, 0.8, 10), GOLD(), { pos: [0, 0.5, 0] }));
  const roofTex = stripeTexture('#ffffff', '#f06fa5', 12, true);
  spin.add(mesh(new THREE.ConeGeometry(0.52, 0.32, 24), new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.5 }), { pos: [0, 1.06, 0] }));
  const lights = glow('#ffe2a8', 1.2);
  spin.add(mesh(sphere(0.05), lights, { pos: [0, 1.26, 0] }));
  const horses = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 0.33;
    const z = Math.sin(a) * 0.33;
    spin.add(mesh(cyl(0.01, 0.01, 0.8, 6), GOLD(), { pos: [x, 0.5, z] }));
    const horse = new THREE.Group();
    horse.position.set(x, 0.4, z);
    horse.rotation.y = -a;
    horse.add(mesh(new THREE.CapsuleGeometry(0.05, 0.12, 4, 8), mat(i % 2 ? '#ffffff' : '#f9d3e1'), { rot: [0, 0, Math.PI / 2] }));
    horse.add(mesh(sphere(0.045), mat(i % 2 ? '#ffffff' : '#f9d3e1'), { pos: [0.1, 0.07, 0] }));
    spin.add(horse);
    horses.push(horse);
  }
  let angle = 0;
  let last = 0;
  let bob = 0;
  const fx = { speed: 1 };
  return {
    group: g,
    height: 1.35,
    lights: [lights],
    label: 'Girar',
    update(t, speed) {
      const dt = Math.min(0.05, t - last);
      last = t;
      angle += dt * 0.6 * speed * fx.speed;
      bob += dt * 2.5 * speed * Math.min(3, fx.speed);
      spin.rotation.y = angle;
      horses.forEach((h, i) => (h.position.y = 0.4 + Math.sin(bob + i) * 0.06));
    },
    tap() {
      boost(fx, 'speed', 6, 3.2);
      flash(lights, 4, 2);
    },
  };
}

function heart() {
  const g = new THREE.Group();
  g.add(mesh(cyl(0.18, 0.22, 0.12, 24), GOLD(), { pos: [0, 0.06, 0] }));
  g.add(mesh(cyl(0.02, 0.02, 0.35, 8), GOLD(), { pos: [0, 0.28, 0] }));
  const heartMat = new THREE.MeshStandardMaterial({ color: '#f06fa5', emissive: '#ff4f93', emissiveIntensity: 0.25, roughness: 0.2, metalness: 0.5 });
  const h = mesh(extrude(heartShape(0.65), 0.16, 0.05), heartMat, { pos: [0, 0.78, 0] });
  g.add(h);
  return {
    group: g,
    height: 1.2,
    lights: [heartMat],
    label: 'Girar',
    ...(() => {
      const fx = { speed: 1 };
      let last = 0;
      let angle = 0;
      return {
        update(t, speed) {
          angle += Math.min(0.05, t - last) * 0.8 * speed * fx.speed;
          last = t;
          h.rotation.y = angle;
        },
        tap() {
          boost(fx, 'speed', 10, 2.4);
          flash(heartMat, 3, 2);
          squash(g);
        },
      };
    })(),
  };
}

function gifts() {
  const g = new THREE.Group();
  [
    [0.5, 0.36, 0.45, 0, 0.18, 0, '#f7c6d9', '#c2185b'],
    [0.36, 0.3, 0.34, 0.05, 0.51, 0.02, '#fff4e6', '#e8799f'],
    [0.24, 0.22, 0.24, -0.02, 0.77, 0, '#d9578a', '#f6d27a'],
  ].map(([w, h, d, x, y, z, c, r]) => {
    const m = mesh(box(w, h, d), createRibbonMaterial({ color: c, ribbonColor: r, ribbonWidth: 0.06 }), { pos: [x, y, z], rot: [0, x * 4, 0] });
    g.add(m);
    return m;
  });
  const boxes = g.children.slice();
  const bow = makeBow(mat('#c2185b', { rough: 0.35 }), 0.22);
  bow.group.position.set(-0.02, 0.88, 0);
  g.add(bow.group);
  return {
    group: g,
    height: 1.1,
    label: 'Sacudir',
    tap() {
      boxes.forEach((b, i) => {
        const y = (b.userData.y ??= b.position.y);
        gsap.timeline({ delay: i * 0.09 }).to(b.position, { y: y + 0.18, duration: 0.16, ease: 'power2.out' }).to(b.position, { y, duration: 0.4, ease: 'bounce.out' });
      });
      gsap.timeline({ delay: 0.27 }).to(bow.group.position, { y: 1.06, duration: 0.18, ease: 'power2.out' }).to(bow.group.position, { y: 0.88, duration: 0.45, ease: 'bounce.out' });
      twirl(bow.group, 1, 0.8);
    },
  };
}

// ---------- Piezas con modelo 3D (hechas en Blender) ----------
// Si el modelo no cargó (o es de un día que todavía no llega), se usa una pieza de formas simples.

// Lucecitas pegadas a un modelo. `control` se comporta como un material con brillo:
// así la pieza las puede encender más al tocarla y en el gran final, igual que las demás.
function fairyLights(points, radius, colors = ['#ffe2a8', '#ff8fbf', '#fff3dc', '#ffd27a']) {
  const bulbs = createBulbs(points, radius, { colors, min: 1.4, range: 1.6, speed: 2.8 });
  const control = { emissiveIntensity: 1, userData: {} };
  return {
    bulbs,
    control,
    update(t) {
      bulbs.setBoost(control.emissiveIntensity);
      bulbs.update(t);
    },
  };
}

// ---------- Cartagena: modelos hechos en Blender (tools/blender) ----------
// Vienen a su tamaño, con el frente hacia +z y la base en y = 0. Lo que se mueve cuelga de un nodo con nombre.
// La luz de faroles, velas y ventanas viene horneada en el mapa emisivo: prenderla es subir emissiveIntensity.

// Cada pieza usa copias propias de los materiales: así prender esta no prende también la del regalo abierto.
function blenderModel(name) {
  const model = pieceModel(name, { fit: false });
  if (!model) return null;
  const own = new Map();
  model.raw.traverse((o) => {
    if (!o.isMesh) return;
    if (!own.has(o.material)) own.set(o.material, o.material.clone());
    o.material = own.get(o.material);
  });
  model.find = (node) => model.raw.getObjectByName(node);
  // Luz de estudio (dentro de los regalos): es mucho más fuerte que la del cuarto, así que se baja lo que la pieza
  // refleja y lo que brilla sola (`k`) para que no se laven los colores.
  model.studio = (lights, k) => {
    for (const m of own.values()) m.color.multiplyScalar(0.42);
    for (const m of lights) m.userData.base = m.userData.base0 = m.emissiveIntensity *= k;
  };
  return model;
}

// Intensidad de una luz horneada: la de base (que sube al tocar la pieza y en el final) por lo que titile.
const litUp = (m, flicker = 1, max = Infinity) => (m.emissiveIntensity = Math.min(max, (m.userData.base ?? 1) * flicker));

// Las plantas no llevan textura (su color va en los vértices): un poco de luz propia del color de la hoja hace de
// translucidez, para que a contraluz no se vean negras. `glow.value` se puede subir para prenderlas con la pieza.
function leafGlow(material, glow) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before?.call(material, shader, renderer);
    shader.uniforms.uLeaf = glow;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uLeaf;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uLeaf;');
  };
  const key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '|hoja';
  return material;
}

// Brisa: dobla las hojas según su atributo `_viento` (0 en el tallo, 1 en la punta).
function breeze(meshes) {
  const uniforms = { uWindT: { value: 0 }, uWind: { value: 1 } };
  const install = (material, scale, key) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { uInv: { value: 1 / scale } });
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float _viento;\nuniform float uWindT, uWind, uInv;').replace(
        '#include <begin_vertex>',
        /* glsl */ `#include <begin_vertex>
        {
          float az = atan(position.z, position.x);
          float w = _viento * uWind * uInv;
          float sube = sin(uWindT * 1.5 + az * 3.0) * 0.03 + sin(uWindT * 2.7 + az * 7.0) * 0.012;
          float lado = sin(uWindT * 1.15 + az * 2.0 + 1.0) * 0.03 + sin(uWindT * 3.3 + az * 11.0) * 0.008;
          float aleteo = sin(uWindT * 6.5 + position.x * 38.0 + position.z * 31.0) * 0.0045;
          transformed += vec3(-sin(az) * lado, sube + aleteo, cos(az) * lado) * w;
        }`
      );
    };
    material.customProgramCacheKey = () => key;
    return material;
  };
  for (const o of meshes) {
    o.material = install(o.material.clone(), o.scale.x, 'brisa');
    o.customDepthMaterial = install(new THREE.MeshDepthMaterial(), o.scale.x, 'brisa-sombra');
  }
  return uniforms;
}

function palm() {
  const model = blenderModel('palmera');
  if (!model) return simplePalm();
  const g = new THREE.Group();
  // La copa se mece aparte. El regalo del día 6 cuenta con que la copa sea el primer grupo de la pieza
  // y con que las mallas que cuelgan directo de ella sean los tres cocos (los tumba uno por uno).
  const pivot = model.find('copa');
  const crown = new THREE.Group();
  crown.position.copy(pivot.position);
  const leaves = new THREE.Group();
  for (const o of [...pivot.children]) (o.name.startsWith('coco') ? crown : leaves).add(o);
  crown.add(leaves);
  pivot.removeFromParent();
  g.add(crown, model.group);
  const plants = [leaves.getObjectByName('hojas'), model.find('pasto')];
  const wind = breeze(plants);
  const translucid = { value: 0.1 };
  for (const o of plants) leafGlow(o.material, translucid);
  const fx = { sway: 1 };
  let last = 0;
  let phase = 0;
  return {
    group: g,
    height: 1.95,
    label: 'Mecer',
    studio() {
      model.studio([], 1);
      for (const o of plants) o.material.color.multiplyScalar(0.42);
      translucid.value = 0.02;
    },
    update(t) {
      phase += Math.min(0.05, Math.max(0, t - last)) * (0.75 + 0.35 * fx.sway);
      last = t;
      wind.uWindT.value = phase;
      wind.uWind.value = 0.8 + 0.35 * fx.sway;
      crown.rotation.z = Math.sin(phase * 1.1) * 0.026 * fx.sway;
      crown.rotation.x = Math.sin(phase * 0.8) * 0.022 * fx.sway;
    },
    tap() {
      boost(fx, 'sway', 5, 2.6);
    },
  };
}

function candles() {
  const model = blenderModel('velitas');
  if (!model) return simpleCandles();
  const g = new THREE.Group();
  g.add(model.group);
  const wax = model.find('velitas').material;
  wax.emissiveIntensity = 3;
  const pine = { value: 0.2 };
  leafGlow(model.find('pino').material, pine);
  const flames = [];
  for (let i = 0; i < 5; i++) {
    const f = createFlame(0.44, { halo: 0.72, bright: 0.5, near: 0.12 });
    f.group.position.copy(model.find(`mecha-${i}`).position);
    g.add(f.group);
    flames.push(f);
  }
  const fx = { flare: 1 };
  return {
    group: g,
    height: 0.75,
    lights: [wax],
    label: 'Avivar',
    studio: () => model.studio([wax], 0.1),
    update(t, speed) {
      const b = Math.max(speed > 1 ? 1.6 : 1, fx.flare);
      flames.forEach((f) => {
        f.setBoost(b);
        f.update(t);
      });
      // la cera se enciende por dentro y titila con las llamas
      litUp(wax, (0.93 + 0.05 * Math.sin(t * 11.3) * Math.sin(t * 6.1) + 0.03 * Math.sin(t * 2.3)) * (0.55 + 0.45 * b), 5.5);
      pine.value = 0.07 * wax.emissiveIntensity;
    },
    tap(ctx) {
      boost(fx, 'flare', 2.4, 1.6);
      ctx?.sparkle(ctx.at(0.6), '#ffc46b', 12, 0.4);
    },
  };
}

function clockTower() {
  const model = blenderModel('torre-reloj');
  if (!model) return simpleClockTower();
  const g = new THREE.Group();
  g.add(model.group);
  const walls = model.find('torre').material;
  const face = model.find('esferas').material;
  walls.emissiveIntensity = 1.1;
  const hours = [0, 1, 2, 3].map((i) => model.find(`hora-${i}`));
  const minutes = [0, 1, 2, 3].map((i) => model.find(`minuto-${i}`));
  const vane = model.find('veleta');
  const TURN = Math.PI * 24; // 12 horas, en vueltas del minutero
  const fx = { extra: 0, vane: 0 };
  let last = 0;
  let drift = 0;
  return {
    group: g,
    height: 2.35,
    lights: [walls, face],
    label: 'Dar la hora',
    studio: () => model.studio([walls, face], 0.4),
    update(t, speed) {
      const dt = Math.min(0.05, Math.max(0, t - last));
      last = t;
      // Marca la hora de verdad; en el gran final corre y después vuelve a su hora
      if (speed > 1.05) drift += dt * 0.9 * (speed - 1);
      else drift += (Math.round(drift / TURN) * TURN - drift) * (1 - Math.exp(-dt * 1.5));
      const now = new Date();
      const hour = (now.getHours() % 12) + now.getMinutes() / 60 + now.getSeconds() / 3600;
      const a = hour * Math.PI * 2 + drift + fx.extra;
      for (const o of minutes) o.rotation.z = -a;
      for (const o of hours) o.rotation.z = -a / 12;
      vane.rotation.y = 0.5 + Math.sin(t * 0.35) * 0.5 + Math.sin(t * 0.83) * 0.2 + fx.vane;
      litUp(walls, 0.97 + 0.03 * Math.sin(t * 1.7));
      litUp(face);
    },
    tap(ctx) {
      gsap.fromTo(fx, { extra: -TURN }, { extra: 0, duration: 2.6, ease: 'power3.inOut' });
      gsap.fromTo(fx, { vane: 0 }, { vane: Math.PI * 4, duration: 3, ease: 'power2.out', onComplete: () => (fx.vane = 0) });
      flash(face, 2.6, 2.4);
      flash(walls, 2.4, 2.4);
      gsap.fromTo(g.scale, { y: 0.96 }, { y: 1, duration: 0.8, ease: 'elastic.out(1, 0.3)' });
      ctx?.sparkle(ctx.at(2.2), '#ffd27a', 16, 0.6);
    },
  };
}

function house(options) {
  const model = options.balcony ? blenderModel('casa-balcon') : null;
  if (!model) return simpleHouse(options);
  const g = new THREE.Group();
  g.add(model.group);
  const walls = model.find('casa').material;
  walls.emissiveIntensity = 1.15;
  const plants = { value: 0.3 };
  leafGlow(model.find('plantas').material, plants);
  // Bombillitos de Navidad colgados del cable del balcón (las mismas medidas de tools/blender/casa_balcon.py)
  const posts = [-0.335, -0.112, 0.112, 0.335];
  const points = [];
  for (let i = 0; i < 3; i++)
    for (const t of [0.08, 0.25, 0.42, 0.58, 0.75, 0.92]) points.push(new THREE.Vector3(posts[i] + (posts[i + 1] - posts[i]) * t, 0.786 - 0.052 * 4 * t * (1 - t), 0.296));
  const bulbs = fairyLights(points, 0.0088);
  g.add(bulbs.bulbs.mesh);
  return {
    group: g,
    height: 1.35,
    lights: [walls, bulbs.control],
    label: 'Encender',
    studio: () => model.studio([walls], 0.45),
    update(t) {
      litUp(walls, 0.97 + 0.03 * Math.sin(t * 2.1) * Math.sin(t * 0.9));
      plants.value = 0.26 * Math.min(2, walls.emissiveIntensity);
      bulbs.update(t);
    },
    tap(ctx) {
      bulbs.bulbs.chase(1.4);
      flash(walls, 3, 2.4);
      flash(bulbs.control, 3, 2.2);
      squash(g);
      ctx?.sparkle(ctx.at(0.65, 0.35), '#ff8fc8', 14, 0.6); // pétalos de la buganvilla
    },
  };
}

// ---------- Pesebre (tools/blender/pesebre.py) ----------
// Establo de paja con las figuras de fieltro del juego del día 16; la luz del farol viene horneada. Al tocarlo se enciende
// la estrella, su luz baja hasta la cuna, las figuras se inclinan una por una y las ovejitas saltan.
// La cuna está vacía hasta Nochebuena: el Niño llega cuando ya se abrió el día 24 (`sync`).
function nativity() {
  const model = blenderModel('pesebre');
  if (!model) return simpleNativity();
  const g = new THREE.Group();
  g.add(model.group);
  const barn = model.find('pesebre').material;
  const felt = model.find('maria-malla').material;
  barn.emissiveIntensity = 2.6;
  felt.emissiveIntensity = 1.7;

  // La estrella tiene su propio material: brilla sola
  const star = model.find('estrella');
  const gold = model.find('estrella-malla').material.clone();
  Object.assign(gold, { emissiveMap: null, emissiveIntensity: 0.75 });
  gold.emissive.set('#ffb733');
  model.find('estrella-malla').material = gold;
  const glint = createGlints([star.position.clone().add(new THREE.Vector3(0, 0, 0.05))], { size: 0.55, rate: 0.5, always: 0.4, bright: 1.6, color: '#ffe6a8' });
  g.add(glint);

  // Lucecitas en el alero (los puntos los imprime el script)
  const eaves = [-0.45, -0.35, -0.25, -0.15, -0.05, 0.05, 0.15, 0.25, 0.35, 0.45];
  const bulbs = fairyLights(eaves.map((x, i) => new THREE.Vector3(x, 0.647 - 0.489 * Math.abs(x) - (Math.round(Math.abs(x) * 10 - 0.5) % 2) * 0.012, 0.122)), 0.009);
  g.add(bulbs.bulbs.mesh);

  // El resplandor del farol
  const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDotTexture(), color: new THREE.Color('#ff9d3c').multiplyScalar(0.9), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  lamp.position.set(0, 0.37, 0.06);
  lamp.scale.setScalar(0.26);
  g.add(lamp);

  // El rayo que baja de la estrella a la cuna: un cono de luz suave, sin bordes, que se pierde abajo
  const crib = new THREE.Vector3(0, 0.07, 0.185);
  const drop = star.position.clone().sub(crib);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(0.27, 1, 48, 12, true).translate(0, -0.5, 0), // la punta en el origen
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uRay: { value: 0 } },
      vertexShader: /* glsl */ `
        varying float vDown;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vDown = -position.y;
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          vN = normalMatrix * normal;
          vV = -p.xyz;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uRay;
        varying float vDown;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float soft = pow(abs(dot(normalize(vN), normalize(vV))), 2.4);
          float a = uRay * soft * pow(1.0 - vDown, 0.8) * smoothstep(0.0, 0.06, vDown);
          gl_FragColor = vec4(vec3(1.0, 0.74, 0.34) * a, a);
        }`,
    })
  );
  beam.position.copy(star.position);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), drop.clone().normalize());
  beam.userData.noShadow = true;
  beam.visible = false;
  g.add(beam);

  // Cada figura se inclina hacia la cuna (todas están de pie, así que basta ladearlas en esa dirección)
  const up = new THREE.Vector3(0, 1, 0);
  const figure = (name) => {
    const node = model.find(name);
    const to = crib.clone().sub(node.position).setY(0).normalize();
    return { node, axis: new THREE.Vector3().crossVectors(up, to), y: node.position.y };
  };
  const people = ['maria', 'jose', 'pastor', 'mula', 'buey'].map(figure);
  const sheep = [0, 1, 2].map((i) => figure(`oveja-${i}`));
  const child = model.find('nino');
  child.visible = false;
  const fx = { glow: 0, ray: 0, drop: 0, spin: 0, bow: people.map(() => 0), hop: sheep.map(() => 0) };
  const TILT = [0.2, 0.2, 0.22, 0.13, 0.13];
  return {
    group: g,
    height: 1.0,
    lights: [barn, felt, gold, bulbs.control],
    label: 'Iluminar',
    studio() {
      model.studio([barn, felt], 0.22);
      lamp.material.color.multiplyScalar(0.4);
      gold.color.multiplyScalar(0.5);
      gold.userData.base = gold.userData.base0 = gold.emissiveIntensity = 0.5;
    },
    // Con los días abiertos: en Nochebuena ya está el Niño
    sync: (opened) => (child.visible = opened.has(24)),
    update(t) {
      // el farol titila apenas, como una llama
      const flame = 0.95 + 0.05 * Math.sin(t * 9.1) * Math.sin(t * 5.3) + 0.03 * Math.sin(t * 2.1);
      litUp(barn, flame * (1 + 0.7 * fx.glow), 5.5);
      litUp(felt, flame * (1 + 0.9 * fx.glow), 4);
      litUp(gold, 1 + 0.12 * Math.sin(t * 1.9) + 2.6 * fx.glow, 5);
      bulbs.update(t);
      star.rotation.y = Math.sin(t * 0.6) * 0.22 + fx.spin;
      beam.visible = fx.ray > 0.004;
      beam.material.uniforms.uRay.value = fx.ray * (1.05 + 0.08 * Math.sin(t * 7));
      lamp.material.opacity = 0.55 * flame * (1 + 0.5 * fx.glow);
      beam.scale.set(0.35 + 0.65 * fx.drop, drop.length() * Math.max(0.01, fx.drop), 0.35 + 0.65 * fx.drop);
      people.forEach((p, i) => p.node.quaternion.setFromAxisAngle(p.axis, TILT[i] * fx.bow[i] + Math.sin(t * 0.9 + i * 1.9) * 0.012));
      sheep.forEach((s, i) => {
        s.node.position.y = s.y + Math.abs(fx.hop[i]) * 0.07;
        s.node.quaternion.setFromAxisAngle(up, Math.sin(t * 0.5 + i * 2.2) * 0.08);
      });
    },
    tap(ctx) {
      gsap.killTweensOf([fx, fx.bow, fx.hop]);
      Object.assign(fx, { ray: 0, drop: 0, spin: 0 });
      fx.hop.fill(0);
      const tl = gsap.timeline();
      tl.to(fx, { glow: 1, duration: 0.5, ease: 'power2.out' }, 0)
        .fromTo(fx, { spin: 0 }, { spin: Math.PI * 4, duration: 2.2, ease: 'power2.out', immediateRender: false }, 0)
        .set(fx, { spin: 0 }, 2.25)
        .to(fx, { ray: 1, duration: 0.3 }, 0.35)
        .to(fx, { drop: 1, duration: 0.9, ease: 'power2.inOut' }, 0.35)
        .to(fx, { ray: 0, duration: 1.4, ease: 'sine.inOut' }, 3.4)
        .to(fx, { glow: 0, duration: 1.8, ease: 'sine.inOut' }, 3.4);
      people.forEach((_, i) => {
        tl.to(fx.bow, { [i]: 1, duration: 0.7, ease: 'sine.inOut' }, 1.1 + i * 0.16).to(fx.bow, { [i]: 0, duration: 0.9, ease: 'sine.inOut' }, 2.9 + i * 0.12);
      });
      sheep.forEach((_, i) => {
        for (const k of [0, 1]) tl.to(fx.hop, { [i]: 1, duration: 0.16, ease: 'power2.out' }, 1.5 + i * 0.18 + k * 0.36).to(fx.hop, { [i]: 0, duration: 0.2, ease: 'power2.in' }, 1.66 + i * 0.18 + k * 0.36);
      });
      bulbs.bulbs.chase(1.6);
      ctx?.sparkle?.(ctx.at(0.8, 0.1), '#ffd76a', 18, 0.6);
      gsap.delayedCall(1.2, () => ctx?.sparkle?.(ctx.at(0.17, 0.2), '#ffe9b0', 12, 0.3));
    },
  };
}

// ---------- Mishy (tools/blender/mishy.py) ----------
// Atigrada, con su collar y su ratoncito. Viene articulada: `cabeza` (con `oreja-izq`, `oreja-der` y los ojos en dos
// versiones, `ojos-abiertos` y `ojos-cerrados`), `cola`, `pata-izq` y `raton`.
function mishy(name) {
  const model = blenderModel(name);
  if (!model) return null;
  const g = new THREE.Group();
  const body = new THREE.Group();
  body.add(model.group);
  g.add(body);
  const [head, earL, earR, open, closed, tail, paw, toy] = ['cabeza', 'oreja-izq', 'oreja-der', 'ojos-abiertos', 'ojos-cerrados', 'cola', 'pata-izq', 'raton'].map(model.find);
  closed.visible = false;
  // Un poquito de luz propia en el pelo, para que la carita se lea en la penumbra del cuarto
  const soft = { value: 0.1 };
  const fur = model.find('cuerpo').material;
  leafGlow(fur, soft);
  fur.color.setRGB(1.17, 1.28, 0.98); // la luz lila del cuarto le enfría el pelo: así se ve del color de las fotos
  const fx = { tail: 1, happy: 0, nuzzle: 0, paw: 0, purr: 0 };
  let last = 0;
  let wag = 0;
  // Un tironcito de oreja cada tanto
  const twitch = (t, every, shift) => {
    const e = (t + shift) % every;
    return e < 0.3 ? Math.sin((e / 0.3) * Math.PI * 3) * 0.14 : 0;
  };
  return {
    group: g,
    height: 0.9,
    label: 'Acariciar',
    studio() {
      model.studio([], 1);
      fur.color.setRGB(0.29, 0.28, 0.265); // con luz de estudio no hace falta el tinte, y su pelo se lava más que las otras piezas
      soft.value = 0;
    },
    update(t) {
      wag += Math.min(0.05, Math.max(0, t - last)) * 1.7 * fx.tail;
      last = t;
      tail.rotation.z = Math.sin(wag) * 0.12;
      tail.rotation.y = Math.sin(wag * 0.7 + 1) * 0.16;
      head.rotation.y = Math.sin(t * 0.43) * 0.14 * (1 - fx.happy);
      head.rotation.z = Math.sin(t * 0.8) * 0.035 + fx.nuzzle;
      head.rotation.x = Math.sin(t * 0.6 + 1) * 0.025 - fx.happy * 0.1;
      earL.rotation.z = twitch(t, 5.3, 0) + fx.happy * 0.12;
      earR.rotation.z = -twitch(t, 7.1, 2) - fx.happy * 0.12;
      paw.rotation.x = -1.55 * fx.paw;
      paw.rotation.z = fx.paw * (0.12 + Math.sin(t * 11) * 0.16);
      // respira, ronronea y parpadea
      body.scale.y = 1 + Math.sin(t * 1.9) * 0.006;
      body.position.x = Math.sin(t * 75) * 0.0016 * fx.purr;
      const shut = fx.happy > 0.4 || t % 4.7 < 0.13;
      closed.visible = shut;
      open.visible = !shut;
    },
    // Cierra los ojos (así dicen «te quiero» los gatos), se restriega, saluda con la patita y ronronea
    tap(ctx) {
      gsap.killTweensOf(fx);
      gsap.killTweensOf([toy.position, toy.rotation]);
      const y = (toy.userData.y ??= toy.position.y);
      gsap
        .timeline()
        .to(fx, { happy: 1, purr: 1, duration: 0.2 }, 0)
        .to(fx, { nuzzle: 0.2, duration: 0.35, ease: 'power2.out' }, 0)
        .to(fx, { nuzzle: -0.16, duration: 0.5, ease: 'sine.inOut' }, 0.4)
        .to(fx, { nuzzle: 0, duration: 0.5, ease: 'power2.out' }, 1.0)
        .to(fx, { paw: 1, duration: 0.3, ease: 'back.out(2)' }, 0.5)
        .to(fx, { paw: 0, duration: 0.4, ease: 'power2.inOut' }, 1.7)
        .to(fx, { happy: 0, purr: 0, duration: 0.35 }, 2.1);
      boost(fx, 'tail', 4, 2.6);
      gsap.timeline().to(toy.position, { y: y + 0.16, duration: 0.2, ease: 'power2.out' }, 0.1).to(toy.position, { y, duration: 0.5, ease: 'bounce.out' });
      gsap.fromTo(toy.rotation, { y: 0 }, { y: Math.PI * 2, duration: 0.7, delay: 0.1, ease: 'power2.out', onComplete: () => (toy.rotation.y = 0) });
      ctx?.hearts?.(ctx.at(0.85), '#ff8fb0', 6);
    },
  };
}

// ---------- Yoshi (tools/blender/yoshi.py) ----------
// El perrito: pinscher canela con orejas dobladas, collar rojo de huesitos y su hueso de juguete. Viene articulado
// como Mishy: `cabeza` (con `oreja-izq`, `oreja-der`, `ojos-abiertos`, `ojos-cerrados` y `lengua`), `cola`,
// `pata-izq` y `juguete`.
function dog() {
  const model = blenderModel('yoshi');
  if (!model) return cat({ color: '#b3713a', spots: '#e3bb8a' });
  const g = new THREE.Group();
  const body = new THREE.Group();
  body.add(model.group);
  g.add(body);
  const [head, earL, earR, open, closed, tongue, tail, paw, toy] = ['cabeza', 'oreja-izq', 'oreja-der', 'ojos-abiertos', 'ojos-cerrados', 'lengua', 'cola', 'pata-izq', 'juguete'].map(model.find);
  closed.visible = false;
  tongue.visible = false;
  const soft = { value: 0.1 };
  const fur = model.find('cuerpo').material;
  leafGlow(fur, soft);
  fur.color.setRGB(1.12, 1.12, 0.96); // compensa la luz lila del cuarto: canela como en las fotos
  const fx = { wag: 1, happy: 0, tilt: 0, paw: 0, hop: 0, perk: 0 };
  let last = 0;
  let wag = 0;
  // Las orejas se mueven solas cada tanto (escuchando)
  const flick = (t, every, shift) => {
    const e = (t + shift) % every;
    return e < 0.35 ? Math.sin((e / 0.35) * Math.PI * 2) * 0.12 : 0;
  };
  return {
    group: g,
    height: 0.95,
    label: 'Consentir',
    studio() {
      model.studio([], 1);
      fur.color.setRGB(0.34, 0.33, 0.31);
      soft.value = 0;
    },
    update(t) {
      wag += Math.min(0.05, Math.max(0, t - last)) * 3.2 * fx.wag;
      last = t;
      tail.rotation.y = Math.sin(wag) * (0.18 + 0.22 * Math.min(1, fx.wag / 4));
      tail.rotation.x = -0.05 * fx.happy;
      // ladea la cabeza (la cara de «¿qué dijiste?») y respira rapidito
      head.rotation.z = Math.sin(t * 0.37) * 0.09 + fx.tilt;
      head.rotation.y = Math.sin(t * 0.51 + 1) * 0.12 * (1 - fx.happy);
      head.rotation.x = Math.sin(t * 0.7) * 0.025 - fx.happy * 0.08 - fx.perk * 0.06;
      earL.rotation.z = flick(t, 4.1, 0) - fx.perk * 0.18 + fx.happy * 0.1;
      earR.rotation.z = -flick(t, 5.7, 1.3) + fx.perk * 0.18 - fx.happy * 0.1;
      paw.rotation.x = -1.5 * fx.paw;
      paw.rotation.z = fx.paw * Math.sin(t * 12) * 0.12;
      body.scale.y = 1 + Math.sin(t * 2.6) * 0.007 + fx.hop * 0.04;
      body.position.y = fx.hop * 0.06;
      const shut = fx.happy > 0.4 || t % 3.9 < 0.12;
      closed.visible = shut;
      open.visible = !shut;
      tongue.visible = fx.happy > 0.4;
    },
    // Feliz: cierra los ojitos, saca la lengua, mueve la cola a mil, da la patita y le salta el hueso
    tap(ctx) {
      gsap.killTweensOf(fx);
      gsap.killTweensOf([toy.position, toy.rotation]);
      const y = (toy.userData.y ??= toy.position.y);
      gsap
        .timeline()
        .to(fx, { perk: 1, duration: 0.12 }, 0)
        .to(fx, { hop: 1, duration: 0.14, ease: 'power2.out', yoyo: true, repeat: 1 }, 0.05)
        .to(fx, { perk: 0, happy: 1, duration: 0.2 }, 0.25)
        .to(fx, { tilt: 0.22, duration: 0.35, ease: 'power2.out' }, 0.35)
        .to(fx, { tilt: -0.14, duration: 0.5, ease: 'sine.inOut' }, 0.75)
        .to(fx, { tilt: 0, duration: 0.5, ease: 'power2.out' }, 1.3)
        .to(fx, { paw: 1, duration: 0.3, ease: 'back.out(2)' }, 0.6)
        .to(fx, { paw: 0, duration: 0.4, ease: 'power2.inOut' }, 1.8)
        .to(fx, { happy: 0, duration: 0.35 }, 2.3);
      boost(fx, 'wag', 6, 2.8);
      gsap.timeline().to(toy.position, { y: y + 0.16, duration: 0.2, ease: 'power2.out' }, 0.15).to(toy.position, { y, duration: 0.5, ease: 'bounce.out' });
      gsap.fromTo(toy.rotation, { z: 0 }, { z: Math.PI * 2, duration: 0.7, delay: 0.15, ease: 'power2.out', onComplete: () => (toy.rotation.z = 0) });
      ctx?.hearts?.(ctx.at(0.85), '#ffb066', 6);
    },
  };
}

// ---------- Los novios (tools/blender/novio.py y novia.py) ----------
// Comparten un pedestal de la colección (NOVIOS en src/data/collection.js): él a la derecha y ella a la izquierda,
// así la mano libre de cada uno queda hacia el otro. Vienen articulados (nodos `cabeza`, `brazo-der`, `brazo-izq`
// y, en él, `pierna-izq`, que es la que levanta) y aquí se mueven por capas sobre la pose del archivo:
//   pose.look  0..1  voltearse hacia su pareja          pose.hold   0..1  tomarse de la mano
//   pose.lean  0..1  ladear la cabeza hacia su pareja   pose.nod          cabecear (positivo = hacia adelante)
//   pose.wobble 0..1 cabeza mareada                     pose.kick   0..1  patadita (él) / ramo arriba (ella)
//   pose.swing 0..1  brazos al ritmo                    pose.bounce       saltito (en unidades del modelo)
// El regalo del día 22 (la caja de música) los baila moviendo `pose` cuadro a cuadro.
const COUPLE_SCALE = 0.7;
function weddingFigure(name, side, { kickJoint, kickSign }) {
  const model = blenderModel(name);
  if (!model) return null;
  const g = new THREE.Group();
  const body = new THREE.Group(); // gira hacia su pareja
  body.add(model.group);
  body.scale.setScalar(COUPLE_SCALE);
  g.add(body);
  const head = model.find('cabeza');
  const right = model.find('brazo-der');
  const left = model.find('brazo-izq');
  // `side`: hacia dónde queda su pareja (+1 = a su izquierda, en +x; -1 = a su derecha, en -x)
  const inner = side > 0 ? left : right;
  const outer = side > 0 ? right : left;
  const kick = model.find(kickJoint);
  const rest = new Map([head, inner, outer, kick].map((o) => [o, o.rotation.clone()]));
  const pose = { look: 0, hold: 0, lean: 0, nod: 0, wobble: 0, kick: 0, swing: 0, bounce: 0, spin: 0 };
  const seed = name.length * 1.7;
  return {
    g,
    body,
    model,
    pose,
    head,
    inner,
    update(t) {
      const p = pose;
      const breathe = Math.sin(t * 2.1 + seed);
      body.rotation.y = side * 0.7 * p.look + p.spin;
      body.position.y = p.bounce * COUPLE_SCALE;
      body.scale.y = COUPLE_SCALE * (1 + breathe * 0.008);
      const r = (o) => rest.get(o);
      head.rotation.x = r(head).x + p.nod + breathe * 0.02;
      head.rotation.z = r(head).z - side * 0.2 * p.lean + Math.sin(t * 13) * 0.16 * p.wobble + Math.sin(t * 1.3 + seed) * 0.03;
      head.rotation.y = r(head).y + side * 0.28 * p.look + Math.cos(t * 9) * 0.18 * p.wobble;
      // La mano de adentro baja un poco y va al frente para encontrarse con la de su pareja
      inner.rotation.z = r(inner).z - side * 0.22 * p.hold + side * Math.sin(t * 5.2 + seed) * 0.12 * p.swing;
      inner.rotation.x = r(inner).x - 0.32 * p.hold - Math.sin(t * 5.2 + seed) * 0.2 * p.swing;
      outer.rotation.z = r(outer).z - side * Math.sin(t * 5.2 + seed + 1) * 0.2 * p.swing;
      outer.rotation.x = r(outer).x + Math.sin(t * 5.2 + seed) * 0.25 * p.swing;
      // (en ella la "patadita" es alzar el ramo, que va en el brazo de afuera: se suma a su vaivén)
      kick.rotation.x = (kick === outer ? outer.rotation.x : r(kick).x) + kickSign * p.kick;
    },
  };
}

// Las chispas del gesto salen a la altura del pecho
const chestAt = (ctx) => ctx?.at(0.55);

function groom() {
  const f = weddingFigure('novio', -1, { kickJoint: 'pierna-izq', kickSign: -0.85 });
  if (!f) return heart();
  const arm = f.model.find('brazo-izq'); // el del anillo
  const ringAt = () => arm.localToWorld(new THREE.Vector3(0.2, -0.21, 0.04));
  return {
    group: f.g,
    height: 1.17 * COUPLE_SCALE,
    label: 'Hacerlo reír',
    pose: f.pose,
    figure: f,
    studio: () => f.model.studio([], 1),
    update: (t) => f.update(t),
    // Se ríe con todo el cuerpo: cabecita de lado a lado, patadita y saltito
    tap(ctx) {
      gsap.killTweensOf(f.pose, 'kick,wobble,bounce,nod');
      gsap
        .timeline()
        .to(f.pose, { wobble: 0.55, nod: -0.12, duration: 0.15 }, 0)
        .to(f.pose, { kick: 1, duration: 0.18, ease: 'power2.out' }, 0)
        .to(f.pose, { bounce: 0.09, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
        .to(f.pose, { kick: 0, duration: 0.5, ease: 'back.out(2)' }, 0.4)
        .to(f.pose, { wobble: 0, nod: 0, duration: 0.9, ease: 'power2.out' }, 0.7);
      ctx?.sparkle(ringAt(), '#ffd27a', 12, 0.5); // el anillo brilla
      ctx?.hearts?.(chestAt(ctx), '#ff7aa8', 4);
    },
  };
}

function bride() {
  const f = weddingFigure('novia', 1, { kickJoint: 'brazo-der', kickSign: -1.15 });
  if (!f) return heart();
  const bouquet = f.model.find('ramo');
  return {
    group: f.g,
    height: 1.2 * COUPLE_SCALE,
    label: 'Alzar el ramo',
    pose: f.pose,
    figure: f,
    studio: () => f.model.studio([], 1),
    update: (t) => f.update(t),
    // Alza el ramo, ladea la cabeza y suelta pétalos
    tap(ctx) {
      gsap.killTweensOf(f.pose, 'kick,lean,bounce');
      gsap
        .timeline()
        .to(f.pose, { kick: 1, duration: 0.35, ease: 'back.out(2)' }, 0)
        .to(f.pose, { bounce: 0.06, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 1 }, 0)
        .to(f.pose, { lean: 1, duration: 0.4 }, 0.05)
        .to(f.pose, { kick: 0, duration: 0.8, ease: 'power2.inOut' }, 1.1)
        .to(f.pose, { lean: 0, duration: 0.8 }, 1.2);
      gsap.delayedCall(0.3, () => {
        const at = bouquet.getWorldPosition(new THREE.Vector3());
        ctx?.sparkle(at, '#fff3c4', 14, 0.6);
        ctx?.hearts?.(at, '#ffffff', 5);
      });
    },
  };
}

function candyCottage() {
  const model = pieceModel('casita-dulce', { height: 1.0, width: 0.94 });
  if (!model) return gingerHouse();
  const g = new THREE.Group();
  g.add(model.group);
  // Lucecitas alrededor, a la altura del alero
  const eave = model.size.y * 0.43;
  const spots = Array.from({ length: 30 }, (_, i) => [(i / 30) * Math.PI * 2 + 0.1, eave + Math.sin(i * 2.1) * 0.012]);
  const lights = fairyLights(surfacePoints(g, spots, { lift: 0.018 }), 0.02);
  g.add(lights.bulbs.mesh);
  return {
    group: g,
    height: model.size.y + 0.1,
    lights: [lights.control],
    label: 'Probar',
    update: (t) => lights.update(t),
    tap(ctx) {
      lights.bulbs.chase(1.5);
      flash(lights.control, 3, 2);
      squash(g);
      ctx?.sparkle(ctx.at(model.size.y), '#ffffff', 16, 0.7); // azúcar que salta
    },
  };
}

function mintTree() {
  const model = pieceModel('arbolito-menta', { height: 1.34, width: 0.94 });
  if (!model) return miniTree();
  const g = new THREE.Group();
  const sway = new THREE.Group(); // el arbolito se mece desde la base
  sway.add(model.group);
  g.add(sway);
  // Guirnalda de lucecitas en espiral, apoyada sobre las ramas
  const H = model.size.y;
  const spots = Array.from({ length: 36 }, (_, i) => [i * 0.83, H * (0.1 + (i / 35) * 0.78)]);
  const points = surfacePoints(g, spots, { lift: 0.022 });
  const lights = fairyLights(points, 0.02);
  sway.add(lights.bulbs.mesh);
  sway.add(createGlints(points.filter((_, i) => i % 2 === 0), { size: 0.17, rate: 0.55, bright: 1.8 }));
  // La menta grande de la punta brilla como una estrella (el punto, delante de su centro, sale de tools/blender/arbolito_menta.py)
  const star = createGlints([model.point(0, 1.212, 0.0335)], { size: 0.5, rate: 0.5, always: 0.55, bright: 1.6, color: '#ffe9c4' });
  sway.add(star);
  return {
    group: g,
    height: H + 0.12,
    lights: [lights.control],
    label: 'Encender',
    update(t) {
      lights.update(t);
      star.uniforms.uStrength.value = 0.6 + 0.4 * lights.control.emissiveIntensity;
      sway.rotation.z = Math.sin(t * 1.1) * 0.012;
    },
    tap(ctx) {
      lights.bulbs.chase(1.7);
      flash(lights.control, 3.4, 2.6);
      squash(g);
      ctx?.sparkle(ctx.at(H), '#ffe2a8', 18, 0.7);
    },
  };
}

function giftPile() {
  // [modelo, tamaño, posición x/z, giro]
  const boxes = [
    ['regalo-dorado', { height: 0.6 }, [-0.18, -0.15], 0.3],
    ['regalo-carmesi', { width: 0.52 }, [0.2, 0.15], -0.35],
    ['regalo-plateado', { width: 0.37 }, [-0.25, 0.27], 0.55],
  ].map(([name, fit, [x, z], turn]) => {
    const m = pieceModel(name, fit);
    if (!m) return null;
    noShadow(m.raw.getObjectByName('letrero')); // la etiqueta del dorado es una calcomanía
    m.group.position.set(x, 0, z);
    m.group.rotation.y = turn;
    return m.group;
  });
  if (boxes.includes(null)) return gifts();
  const g = new THREE.Group();
  g.add(...boxes);
  return {
    group: g,
    height: 0.75,
    label: 'Sacudir',
    tap(ctx) {
      boxes.forEach((b, i) => {
        gsap.timeline({ delay: i * 0.1 }).to(b.position, { y: 0.2, duration: 0.16, ease: 'power2.out' }).to(b.position, { y: 0, duration: 0.42, ease: 'bounce.out' });
        gsap.fromTo(b.rotation, { z: 0.14 }, { z: 0, duration: 0.9, ease: 'elastic.out(1, 0.3)', delay: i * 0.1 });
      });
      ctx?.sparkle(ctx.at(0.7), '#ffd27a', 14, 0.7);
    },
  };
}

function loveBottle() {
  const model = pieceModel('amor-en-botella', { height: 0.98, width: 0.7 });
  if (!model) return boat();
  const g = new THREE.Group();
  // Un pedacito de mar: la botella acaba de llegar flotando
  const sea = new THREE.MeshPhysicalMaterial({ color: '#3f9fc4', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
  g.add(mesh(cyl(0.5, 0.5, 0.04, 48), sea, { pos: [0, 0.02, 0], receive: true }));
  g.add(mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 48), mat('#eafcff', { rough: 0.4 }), { pos: [0, 0.041, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // El vidrio es transparente (como el del frasco de notas): adentro se ven la arena, las conchitas y la carta.
  const glass = model.raw.getObjectByName('vidrio');
  if (glass) {
    glass.material = jarGlass('#d3ece6');
    noShadow(glass); // el vidrio casi no hace sombra: la que se ve es la de la arena y lo de adentro
    glass.receiveShadow = false;
    glass.renderOrder = 2;
  }
  const float = new THREE.Group();
  float.add(model.group);
  g.add(float);
  const fx = { rock: 1 };
  return {
    group: g,
    height: 1.1,
    label: 'Mirar',
    update(t) {
      float.position.y = 0.05 + Math.sin(t * 1.6) * 0.018 * fx.rock;
      float.rotation.z = Math.sin(t * 1.2 * Math.min(2, fx.rock)) * 0.05 * fx.rock;
      float.rotation.x = Math.sin(t * 0.9) * 0.035 * fx.rock;
    },
    tap(ctx) {
      boost(fx, 'rock', 4, 3);
      twirl(float, 1, 1.5); // da una vuelta para mostrar la foto
      ctx?.hearts(ctx.at(1.05), '#ff7fae', 7, 0.2);
    },
  };
}

function flowerBear() {
  const model = pieceModel('oso-flor', { height: 1.04 });
  if (!model) return heart();
  const g = new THREE.Group();
  // Matera de cerámica rosada con filete dorado
  const pot = new THREE.LatheGeometry(
    [[0, 0], [0.13, 0], [0.155, 0.02], [0.19, 0.2], [0.2, 0.225], [0.185, 0.23], [0.168, 0.205], [0, 0.195]].map(([r, y]) => new THREE.Vector2(r, y)),
    40
  );
  g.add(mesh(pot, new THREE.MeshPhysicalMaterial({ color: '#f4a9c2', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }), { receive: true }));
  g.add(mesh(new THREE.TorusGeometry(0.193, 0.009, 6, 40), goldMaterial(), { pos: [0, 0.226, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(mesh(new THREE.CircleGeometry(0.17, 24), mat('#4a3024', { rough: 1 }), { pos: [0, 0.2, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  const stem = new THREE.Group(); // se mece desde la tierra
  stem.position.y = 0.18;
  model.group.position.y = -0.03;
  stem.add(model.group);
  g.add(stem);
  const fx = { sway: 1 };
  return {
    group: g,
    height: 1.3,
    label: 'Regar',
    update(t) {
      stem.rotation.z = Math.sin(t * 1.3 * Math.min(2, fx.sway)) * 0.05 * fx.sway;
      stem.rotation.x = Math.sin(t * 0.9 + 1) * 0.03 * fx.sway;
    },
    tap(ctx) {
      // Crece un poquito de golpe y vuelve a su tamaño
      boost(fx, 'sway', 3.5, 2.4);
      gsap.fromTo(stem.scale, { x: 0.93, y: 1.16, z: 0.93 }, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'elastic.out(1, 0.3)' });
      ctx?.sparkle(ctx.at(1.15), '#ffe27a', 16, 0.7);
    },
  };
}

// Dos manillas sobre un exhibidor inclinado de terciopelo, como en una joyería.
// options: { model, cushion (color del terciopelo), gesture: 'spin' (giran) | 'beat' (laten) }
function bracelets({ model: name = 'manillas-corazon', cushion = '#f6e7dc', gesture = 'beat' } = {}) {
  const model = pieceModel(name, { width: 0.8 });
  if (!model) return heart();
  const g = new THREE.Group();
  const DEPTH = 0.62;
  const RISE = 0.34;
  const slope = Math.atan2(RISE, DEPTH);
  const profile = new THREE.Shape();
  profile.moveTo(DEPTH / 2, 0);
  profile.lineTo(-DEPTH / 2, 0);
  profile.lineTo(-DEPTH / 2, RISE);
  profile.closePath();
  const wedge = new THREE.ExtrudeGeometry(profile, { depth: 0.86, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
  wedge.rotateY(-Math.PI / 2); // el perfil queda de lado: bajito al frente y alto atrás
  wedge.computeBoundingBox();
  wedge.translate(-(wedge.boundingBox.min.x + wedge.boundingBox.max.x) / 2, -wedge.boundingBox.min.y, 0);
  const velvet = fabric(cushion, { sheen: '#ffffff', roughness: 0.9, normalScale: 0.25, repeat: 4 });
  g.add(mesh(wedge, velvet, { receive: true }));

  const tilt = new THREE.Group(); // apoyado sobre la cara inclinada
  tilt.position.set(0, RISE / 2 + 0.03 + Math.cos(slope) * 0.03, Math.sin(slope) * 0.03);
  tilt.rotation.x = slope;
  const spinner = new THREE.Group();
  spinner.add(model.group);
  tilt.add(spinner);
  g.add(tilt);
  // Brillitos en los dijes (puntos del archivo; los imprime el script de cada modelo en tools/blender)
  const CHARMS = {
    'manillas-corazon': [[0, 0.058, 0.33], [-0.176, 0.102, 0.378], [0.176, 0.102, 0.378], [-0.248, 0.05, 0.413], [0.248, 0.05, 0.413], [-0.109, 0.05, 0.334], [0.109, 0.05, 0.334]],
    'manillas-yin-yang': [[-0.468, 0.15, 0.46], [0.468, 0.15, 0.466]],
  };
  const glints = createGlints((CHARMS[name] ?? [[0, 0.07, 0.06]]).map(([x, y, z]) => model.point(x, y, z)), { size: 0.2, rate: 0.5, bright: 1.8 });
  spinner.add(glints);
  return {
    group: g,
    height: 0.8,
    label: gesture === 'spin' ? 'Girar' : 'Unir',
    update(t) {
      spinner.position.y = 0.012 + Math.sin(t * 1.4) * 0.006;
    },
    tap(ctx) {
      gsap.killTweensOf(spinner.scale);
      gsap.killTweensOf(spinner.rotation);
      gsap.killTweensOf(tilt.position);
      const y = (tilt.userData.y ??= tilt.position.y);
      // Se levantan del terciopelo…
      gsap.timeline().to(tilt.position, { y: y + 0.22, duration: 0.3, ease: 'power2.out' }).to(tilt.position, { y, duration: 0.6, ease: 'bounce.out' }, gesture === 'spin' ? 1.0 : 0.75);
      if (gesture === 'spin') {
        // …y giran como el yin y el yang
        gsap.fromTo(spinner.rotation, { y: 0 }, { y: Math.PI * 4, duration: 1.5, ease: 'power2.inOut', onComplete: () => (spinner.rotation.y = 0) });
        ctx?.sparkle(ctx.at(0.6), '#ffffff', 14, 0.6);
      } else {
        // …y laten dos veces, como un corazón
        gsap.timeline().to(spinner.scale, { x: 1.16, y: 1.16, z: 1.16, duration: 0.12, ease: 'power2.out' }).to(spinner.scale, { x: 1, y: 1, z: 1, duration: 0.2 }).to(spinner.scale, { x: 1.22, y: 1.22, z: 1.22, duration: 0.12, ease: 'power2.out' }).to(spinner.scale, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.35)' });
        ctx?.hearts(ctx.at(0.6), '#ff5f8f', 8, 0.25);
      }
    },
  };
}

function nameBaubles() {
  const model = pieceModel('bolas-plateadas', { height: 0.92, width: 0.94 });
  if (!model) return miniTree();
  model.materials.forEach((m) => (m.envMapIntensity = 3.4)); // la plata vive de sus reflejos
  noShadow(model.raw.getObjectByName('nombres')); // los nombres son una calcomanía pegada a las bolas
  const g = new THREE.Group();
  const spin = new THREE.Group();
  spin.add(model.group);
  g.add(spin);
  const H = model.size.y;
  const spots = [[-0.55, H * 0.3], [0.55, H * 0.3], [0, H * 0.72], [0.3, H * 0.55], [-0.35, H * 0.62], [2.4, H * 0.3], [3.6, H * 0.35], [3.1, H * 0.7]];
  const glints = createGlints(surfacePoints(g, spots, { lift: 0.03 }), { size: 0.26, rate: 0.6, bright: 2.2, color: '#ffffff' });
  spin.add(glints);
  return {
    group: g,
    height: H + 0.1,
    label: 'Leer',
    update(t) {
      spin.rotation.z = Math.sin(t * 1.2) * 0.012;
    },
    tap(ctx) {
      twirl(spin, 1, 1.6);
      bounce(g, 0.14);
      gsap.fromTo(glints.uniforms.uRate, { value: 3 }, { value: 0.6, duration: 2.4, ease: 'power2.out' });
      ctx?.sparkle(ctx.at(H * 0.8), '#eef4ff', 18, 0.8);
    },
  };
}

// ---------- Peluches, relojes y cactus ----------

// Algo que brilla sin ser un material (rubor, pantallas, el corazón de la matera). Se porta como uno
// para que la pieza se encienda al tocarla y en el gran final; `lit()` dice cuánto (de 0 a 1).
const glowControl = () => ({ emissiveIntensity: 1, userData: {} });
const lit = (c) => THREE.MathUtils.clamp((c.emissiveIntensity - 1) / 1.5, 0, 1);
// Dos golpecitos por latido, como un corazón (de 0 a 1).
const heartbeat = (t) => {
  const p = (t * 0.9) % 1;
  return Math.exp(-(((p - 0.08) / 0.05) ** 2)) + 0.8 * Math.exp(-(((p - 0.3) / 0.05) ** 2));
};

// Plano con brillo pegado a un modelo. `add` suma luz (corazones, pantallas); si no, tiñe (rubor).
// No proyecta sombra: sería un cuadrado.
function glowPlane(map, color, size, { strength = 1, add = true } = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map, color: new THREE.Color(color).multiplyScalar(strength), transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })
  );
  m.visible = false;
  m.userData.noShadow = true;
  return m;
}
const setGlow = (m, v) => {
  m.material.opacity = v;
  m.visible = v > 0.004;
};

// Pone algo sobre la superficie de un modelo, en las coordenadas del archivo (se agrega a `model.raw`):
// en `at`, separado `lift` hacia afuera y mirando hacia `normal`.
function stick(obj, at, normal, lift = 0.02) {
  const n = new THREE.Vector3(...normal).normalize();
  obj.position.set(...at).addScaledVector(n, lift);
  obj.lookAt(obj.position.clone().add(n));
  return obj;
}

// Las calcomanías (con su propia textura, para que se vean nítidas) van pegaditas a la pieza: si hicieran
// sombra, la pieza quedaría manchada debajo de ellas.
function noShadow(decal) {
  if (!decal) return;
  decal.castShadow = false;
  decal.userData.noShadow = true; // (la mesa de la colección le prende la sombra a todo lo demás)
}

let heartGlowTex;
let blushTex;
let screenTex;
const heartGlow = () => (heartGlowTex ??= heartGlowTexture());

// Cojín redondo de tela, un poco hundido en el centro (para sentar a los peluches).
function cushion(color, radius, height) {
  const profile = [[0, 0], [0.8, 0], [0.95, 0.15], [1, 0.45], [0.96, 0.78], [0.85, 0.97], [0.6, 1], [0, 0.86]];
  const geo = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x * radius, y * height)), 48);
  return mesh(geo, fabric(color, { roughness: 0.92, normalScale: 0.45, repeat: 3 }), { receive: true });
}

// Matera con carita feliz: le hacen cosquillas, se ríe y se sonroja.
function smileCactus() {
  const model = pieceModel('cactus-matera-carita', { height: 1.0 });
  if (!model) return palm();
  const g = new THREE.Group();
  const wiggle = new THREE.Group(); // se sacude desde la base, de la risa
  wiggle.add(model.group);
  noShadow(model.raw.getObjectByName('carita')); // la carita es una calcomanía pegada a la matera
  g.add(wiggle);
  // Rubor sobre los cachetes pintados
  blushTex ??= softDotTexture();
  const cheeks = [
    [[-0.112, 0.196, 0.258], [-0.396, -0.091, 0.914]],
    [[0.112, 0.196, 0.258], [0.396, -0.091, 0.914]],
  ].map(([at, n]) => stick(glowPlane(blushTex, '#ff4f8a', 0.135, { add: false }), at, n, 0.012));
  model.raw.add(...cheeks);
  const blush = glowControl();
  const fx = { giggle: 0 };
  const H = model.size.y;
  return {
    group: g,
    height: H + 0.1,
    lights: [blush],
    label: 'Hacer cosquillas',
    update(t) {
      const b = lit(blush) * 0.7;
      cheeks.forEach((c) => setGlow(c, b));
      wiggle.rotation.z = Math.sin(t * 37) * 0.04 * fx.giggle;
      wiggle.rotation.y = Math.sin(t * 23) * 0.1 * fx.giggle;
    },
    tap(ctx) {
      gsap.killTweensOf(fx);
      gsap.killTweensOf(wiggle.position);
      gsap.fromTo(fx, { giggle: 1 }, { giggle: 0, duration: 1.5, ease: 'power1.in' });
      gsap.fromTo(wiggle.position, { y: 0 }, { y: 0.045, duration: 0.11, yoyo: true, repeat: 5, ease: 'power1.out' });
      flash(blush, 2.6, 2.8);
      ctx?.hearts(ctx.at(H * 0.8), '#ff8fbf', 6, 0.22);
      ctx?.sparkle(ctx.at(H * 0.45, 0.3), '#ffe0ec', 10, 0.6);
    },
  };
}

// Flor de cactus: pétalos que se abren desde el centro. open(0) = escondida · open(1) = abierta.
function cactusFlower() {
  const group = new THREE.Group();
  const petalGeo = new THREE.SphereGeometry(1, 12, 8);
  const petal = (color, sheen) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, sheen: 1, sheenColor: new THREE.Color(sheen), sheenRoughness: 0.4 });
  const petals = [];
  // [cuántos, largo, material, qué tanto se abren]
  [[11, 0.11, petal('#ff5f9e', '#ffc2dc'), 1.1], [8, 0.085, petal('#ff9cc6', '#ffe0ee'), 0.62]].forEach(([count, len, material, open], ring) => {
    for (let i = 0; i < count; i++) {
      const turn = new THREE.Group();
      turn.rotation.y = (i / count) * Math.PI * 2 + ring * 0.35;
      const hinge = new THREE.Group();
      hinge.add(mesh(petalGeo, material, { pos: [0, len, 0], scale: [len * 0.42, len, len * 0.14] }));
      turn.add(hinge);
      group.add(turn);
      petals.push({ hinge, open });
    }
  });
  group.add(mesh(sphere(0.045, 12, 8), mat('#ffd54a', { rough: 0.7 }), { pos: [0, 0.03, 0], scale: [1, 0.7, 1] }));
  const open = (v) => {
    const s = THREE.MathUtils.smoothstep(v, 0, 0.35);
    group.visible = s > 0.002;
    group.scale.setScalar(Math.max(0.002, s));
    const k = THREE.MathUtils.clamp((v - 0.15) / 0.85, 0, 1.25);
    for (const p of petals) p.hinge.rotation.x = 0.12 + (p.open - 0.12) * k;
  };
  open(0);
  return { group, open };
}

// La matera con nuestras iniciales: el corazón late y al cactus le sale una flor.
function initialsCactus() {
  const model = pieceModel('cactus-matera-iniciales', { height: 1.0 });
  if (!model) return palm();
  const g = new THREE.Group();
  g.add(model.group);
  noShadow(model.raw.getObjectByName('iniciales')); // la E ♥ V es una calcomanía pegada a la matera
  const HEART = [0, 0.212, 0.252]; // el corazón pintado entre la E y la V
  const glowHeart = stick(glowPlane(heartGlow(), '#ff5a7a', 0.23, { strength: 1.4 }), HEART, [0, -0.08, 0.997], 0.02);
  model.raw.add(glowHeart);
  const flower = cactusFlower();
  const bud = new THREE.Group(); // en la punta del cactus grande, entre las espinas
  bud.position.set(0.02, 0.737, 0);
  bud.rotation.x = 0.22; // un poquito hacia el frente, para que se vea abierta
  bud.scale.setScalar(0.42); // la flor está hecha a la medida del juego; el archivo de la matera es más chiquito
  bud.add(flower.group);
  model.raw.add(bud);
  const love = glowControl();
  const fx = { beat: 0, bloom: 0 };
  const H = model.size.y;
  const front = model.point(HEART[0], HEART[1], HEART[2] + 0.025);
  return {
    group: g,
    height: H + 0.12,
    lights: [love],
    label: 'Hacer florecer',
    update(t) {
      const fin = lit(love);
      const pulse = fin * heartbeat(t);
      setGlow(glowHeart, Math.max(fin * (0.5 + 0.5 * pulse), fx.beat));
      glowHeart.scale.setScalar(1 + 0.12 * Math.max(fx.beat, pulse));
      flower.open(Math.max(fx.bloom, fin));
    },
    tap(ctx) {
      gsap.killTweensOf(fx);
      gsap
        .timeline()
        .fromTo(fx, { beat: 1 }, { beat: 0, duration: 0.22, immediateRender: false }, 0)
        .fromTo(fx, { beat: 1 }, { beat: 0, duration: 0.45, immediateRender: false }, 0.25)
        .to(fx, { bloom: 1, duration: 1.1, ease: 'back.out(1.6)' }, 0.4)
        .call(() => ctx?.hearts(ctx.at(H + 0.05), '#ff8fbf', 7, 0.18), null, 0.9)
        .to(fx, { bloom: 0, duration: 1.2, ease: 'power2.in' }, 5.5);
      ctx?.sparkle(ctx.at(front.y, front.z), '#ffd0dc', 10, 0.5);
    },
  };
}

// Relojes de pareja en su estuche: uno le manda un latido al otro.
function coupleWatches() {
  const model = pieceModel('relojes-pareja', { width: 0.84 });
  if (!model) return heart();
  const g = new THREE.Group();
  // Estuche de terciopelo azul noche forrado en satín, con la tapa abierta atrás
  const W = 0.96;
  const D = 0.6;
  const H = 0.13;
  const velvet = fabric('#26315c', { sheen: '#9fb3ff', roughness: 0.9, normalScale: 0.3, repeat: 4 });
  const lining = satinMaterial('#fbf1e6', '#ffd9e6');
  const padding = new RoundedBoxGeometry(W - 0.07, 0.045, D - 0.07, 3, 0.02); // forro acolchado
  g.add(mesh(box(W, H, D), velvet, { pos: [0, H / 2, 0], receive: true }));
  g.add(mesh(padding, lining, { pos: [0, H - 0.005, 0], receive: true }));
  const lid = new THREE.Group();
  lid.position.set(0, H, -D / 2);
  lid.rotation.x = -1.95; // abierta un poco más allá de vertical
  lid.add(mesh(box(W, 0.08, D), velvet, { pos: [0, 0.04, D / 2] }));
  lid.add(mesh(padding, lining, { pos: [0, -0.012, D / 2], receive: true }));
  lid.add(mesh(extrude(heartShape(0.13), 0.014, 0.004), goldMaterial(), { pos: [0, -0.04, D / 2 + 0.03], rot: [Math.PI / 2, 0, 0] }));
  g.add(lid);
  model.group.position.set(0, H + 0.01, 0.03);
  g.add(model.group);

  // Pantallas que se encienden: aro y pulso + un corazón que late
  screenTex ??= watchScreenTexture();
  // (centro del vidrio de cada reloj y hacia dónde mira; los dos están girados un poquito hacia adentro)
  const screens = [
    [[-0.411, 0.212, 0.019], [0.408, 0, 0.913]],
    [[0.411, 0.212, 0.019], [-0.408, 0, 0.913]],
  ].map(([at, n]) => {
    const s = new THREE.Group();
    const ui = glowPlane(screenTex, '#ffffff', 0.4, { strength: 1.3 });
    const beat = glowPlane(heartGlow(), '#ff6f9a', 0.2, { strength: 1.8 });
    beat.position.set(0, 0.022, 0.003);
    s.add(ui, beat);
    model.raw.add(stick(s, at, n, 0.014));
    return { ui, beat };
  });
  // Brillitos en los biseles
  model.raw.add(createGlints([new THREE.Vector3(-0.515, 0.339, 0.098), new THREE.Vector3(0.515, 0.339, 0.098), new THREE.Vector3(0.283, 0.085, -0.006)], { size: 0.16, rate: 0.5, bright: 2 }));

  // El corazón que viaja de un reloj al otro
  const courier = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartGlow(), color: new THREE.Color('#ff7aa6').multiplyScalar(1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  courier.scale.setScalar(0.26);
  courier.visible = false;
  model.raw.add(courier);
  const path = [new THREE.Vector3(-0.391, 0.252, 0.065), new THREE.Vector3(0, 0.9, 0.3), new THREE.Vector3(0.391, 0.252, 0.065)];
  const fly = { p: 0 };
  const along = () => {
    const q = 1 - fly.p;
    courier.position.set(0, 0, 0).addScaledVector(path[0], q * q).addScaledVector(path[1], 2 * q * fly.p).addScaledVector(path[2], fly.p * fly.p);
  };

  const power = glowControl();
  const fx = { a: 0, b: 0, beatA: 0, beatB: 0 };
  const beat = (tl, key, at, duration) => tl.fromTo(fx, { [key]: 1 }, { [key]: 0, duration, ease: 'power2.out', immediateRender: false }, at);
  return {
    group: g,
    height: 0.85,
    lights: [power],
    label: 'Enviar un latido',
    update(t) {
      const fin = lit(power);
      const pulse = fin * heartbeat(t);
      [[fx.a, fx.beatA], [fx.b, fx.beatB]].forEach(([on, b], i) => {
        const v = Math.max(on, fin);
        setGlow(screens[i].ui, v * 0.85);
        setGlow(screens[i].beat, v);
        screens[i].beat.scale.setScalar(1 + 0.3 * Math.max(b, pulse));
      });
    },
    tap(ctx) {
      gsap.killTweensOf(fx);
      gsap.killTweensOf(fly);
      const tl = gsap.timeline();
      // El reloj blanco se enciende y late dos veces…
      tl.to(fx, { a: 1, duration: 0.12 }, 0);
      beat(tl, 'beatA', 0.1, 0.2);
      beat(tl, 'beatA', 0.32, 0.3);
      // …el latido vuela hasta el otro reloj…
      tl.fromTo(fly, { p: 0 }, { p: 1, duration: 0.42, ease: 'sine.inOut', immediateRender: false, onStart: () => (courier.visible = true), onUpdate: along, onComplete: () => (courier.visible = false) }, 0.4);
      // …que se enciende y late igual.
      tl.to(fx, { b: 1, duration: 0.12 }, 0.8);
      beat(tl, 'beatB', 0.85, 0.2);
      beat(tl, 'beatB', 1.07, 0.3);
      tl.call(() => ctx?.hearts(ctx.at(0.5), '#ff7fae', 7, 0.2), null, 1.15);
      tl.to(fx, { a: 0, b: 0, duration: 1.2 }, 3.2);
    },
  };
}

// Nintendo Switch Lite rosada (tools/blender/switch_lite.py), recostada en su atril dorado. En la pantalla estamos los dos
// en pixeles (consoleScreen.js). Al tocarla salta a las manos: la palanca corre, la A salta, y al final gira y vuelve.
function switchLite() {
  const model = blenderModel('switch-lite');
  if (!model) return arcade();
  const g = new THREE.Group();
  g.add(model.group);
  const [con, glass, stickL, stickR, btnA] = ['consola', 'pantalla', 'stick-izq', 'stick-der', 'boton-a'].map(model.find);

  // La pantalla: vidrio oscuro con la imagen prendida por dentro
  const game = createConsoleScreen();
  const tex = new THREE.CanvasTexture(game.canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; // pixeles bien marcados
  tex.anisotropy = 8;
  tex.flipY = false; // (las coordenadas del archivo vienen al derecho)
  const screen = new THREE.MeshPhysicalMaterial({ color: '#08070c', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.85 });
  glass.material = screen;
  noShadow(glass);

  con.rotation.reorder('YXZ'); // primero se inclina y después gira sobre la vertical
  const rest = { x: con.rotation.x, y: con.position.y, z: con.position.z, a: btnA.position.z };
  const fx = { lift: 0, spin: 0, rock: 0, run: 0, press: 0, play: -1 };
  let from = 0; // cuándo empezó la partida
  return {
    group: g,
    height: 0.9,
    lights: [screen],
    label: 'Jugar',
    studio() {
      model.studio([screen], 0.95);
      screen.clearcoat = screen.specularIntensity = 0.06; // con las luces de estudio el vidrio se volvía un espejo blanco
    },
    update(t, speed) {
      if (fx.play === 0) {
        from = t;
        fx.play = 1;
      }
      const p = fx.play > 0 ? t - from : null;
      if (p !== null && p > PLAY_TIME) fx.play = -1;
      if (game.draw(t, p !== null && p <= PLAY_TIME ? p : null)) tex.needsUpdate = true;
      screen.emissiveIntensity = screen.userData.base ?? 0.85;
      const air = Math.max(fx.lift, speed > 1.3 ? 0.18 : 0); // en el gran final flota un poquito
      con.position.y = rest.y + air * 0.2 + Math.sin(t * 2.2) * 0.008 * air;
      con.position.z = rest.z + fx.lift * 0.1;
      con.rotation.x = rest.x * (1 - fx.lift * 0.45);
      con.rotation.y = fx.spin;
      con.rotation.z = fx.rock + Math.sin(t * 9) * 0.012 * fx.run;
      stickL.rotation.y = 0.32 * fx.run;
      stickR.rotation.x = Math.sin(t * 5) * 0.1 * fx.run;
      btnA.position.z = rest.a - 0.0058 * fx.press;
    },
    tap(ctx) {
      gsap.killTweensOf(fx);
      Object.assign(fx, { spin: 0, rock: 0, press: 0, play: 0 });
      const tl = gsap.timeline();
      const press = (at) => tl.to(fx, { press: 1, duration: 0.06 }, at).to(fx, { press: 0, duration: 0.14, ease: 'power2.out' }, at + 0.1);
      press(0);
      tl.to(fx, { lift: 1, duration: 0.5, ease: 'back.out(1.8)' }, 0.05).to(fx, { run: 1, duration: 0.2 }, 0.2);
      // En cada salto se hunde la A y la consola se ladea, como cuando uno juega con todo el cuerpo
      JUMPS.forEach((at, i) => {
        press(at - 0.05);
        tl.to(fx, { rock: i % 2 ? -0.13 : 0.13, duration: 0.25, ease: 'sine.out' }, at).to(fx, { rock: 0, duration: 0.35, ease: 'sine.inOut' }, at + 0.3);
        tl.call(() => ctx?.hearts?.(ctx.at(0.85), '#ff7fae', 3, 0.2), null, at + 0.36);
      });
      // Se acabó la partida: una vuelta (atrás dice E ♥ V) y de regreso al atril
      tl.to(fx, { run: 0, duration: 0.2 }, PLAY_TIME - 0.5)
        .fromTo(fx, { spin: 0 }, { spin: Math.PI * 2, duration: 1.5, ease: 'power2.inOut', immediateRender: false }, PLAY_TIME - 0.35)
        .set(fx, { spin: 0 }, PLAY_TIME + 1.2)
        .to(fx, { lift: 0, duration: 0.6, ease: 'bounce.out' }, PLAY_TIME + 1.1);
    },
  };
}

// Kirby tejido en su cojín: toma aire, se infla, flota un ratico y lo suelta.
function knitKirby() {
  const model = pieceModel('kirby-tejido', { height: 0.98 });
  if (!model) return arcade();
  const SEAT = 0.075;
  const g = new THREE.Group();
  g.add(cushion('#cbe9da', 0.32, 0.08));
  const hover = new THREE.Group(); // sube cuando está inflado
  hover.position.y = SEAT;
  const waddle = new THREE.Group(); // se balancea en su puesto
  const puff = new THREE.Group(); // se infla desde el centro de la barriga
  noShadow(model.raw.getObjectByName('cara')); // los ojos, la boquita y los cachetes son una calcomanía
  const belly = model.point(0, 0.3, 0).y;
  puff.position.y = belly;
  model.group.position.y = -belly;
  puff.add(model.group);
  waddle.add(puff);
  hover.add(waddle);
  g.add(hover);
  const mouth = model.point(0, 0.272, 0.248);
  const fx = { waddle: 1 };
  let last = 0;
  let phase = 0;
  return {
    group: g,
    height: model.size.y + SEAT + 0.1,
    label: 'Inflar',
    update(t, speed) {
      // (en el gran final se balancea más rápido)
      phase += THREE.MathUtils.clamp(t - last, 0, 0.05) * 2.6 * speed;
      last = t;
      waddle.rotation.z = Math.sin(phase) * 0.045 * fx.waddle;
      waddle.position.y = Math.abs(Math.sin(phase)) * 0.012 * fx.waddle;
    },
    tap(ctx) {
      gsap.killTweensOf([puff.scale, hover.position, fx]);
      gsap
        .timeline()
        .to(fx, { waddle: 0, duration: 0.25 }, 0)
        .to(puff.scale, { x: 1.3, y: 1.16, z: 1.3, duration: 0.5, ease: 'back.out(2)' }, 0)
        .to(hover.position, { y: SEAT + 0.3, duration: 0.75, ease: 'sine.out' }, 0.3)
        .to(hover.position, { y: SEAT + 0.24, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 1.05)
        // Suelta el aire por la boca
        .call(() => ctx?.sparkle(ctx.at(hover.position.y + belly + (mouth.y - belly) * 1.16, mouth.z * 1.3), '#ffffff', 16, 0.8), null, 1.95)
        .to(puff.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)' }, 1.95)
        .to(hover.position, { y: SEAT, duration: 0.6, ease: 'bounce.out' }, 2.0)
        .to(fx, { waddle: 1, duration: 0.8 }, 2.7);
    },
  };
}

// Grogu de peluche en su cojín: levita, da una vuelta en el aire y aterriza suave.
function groguPlush() {
  const model = pieceModel('grogu-peluche', { width: 1.04 });
  if (!model) return heart();
  const SEAT = 0.075;
  const g = new THREE.Group();
  g.add(cushion('#f3e3d3', 0.37, 0.08));
  const drift = new THREE.Group(); // en el gran final flota solito
  drift.position.y = SEAT;
  const hover = new THREE.Group(); // levita al tocarlo
  const soft = new THREE.Group(); // se aplasta un poquito al aterrizar
  const breathe = new THREE.Group(); // respira y ladea la cabeza
  breathe.add(model.group);
  soft.add(breathe);
  hover.add(soft);
  drift.add(hover);
  g.add(drift);
  let float = 0;
  return {
    group: g,
    height: model.size.y + SEAT + 0.1,
    label: 'Levitar',
    update(t, speed) {
      const b = Math.sin(t * 1.8);
      breathe.scale.set(1 + b * 0.007, 1 + b * 0.013, 1 + b * 0.007);
      breathe.rotation.z = Math.sin(t * 0.7) * 0.03;
      float += ((speed > 1.3 ? 0.12 : 0) - float) * 0.04;
      drift.position.y = SEAT + float * (1 + Math.sin(t * 1.6) * 0.25);
    },
    tap(ctx) {
      gsap.killTweensOf([hover.position, hover.rotation, soft.scale]);
      gsap
        .timeline()
        .to(hover.position, { y: 0.3, duration: 1.0, ease: 'sine.inOut' }, 0)
        .fromTo(hover.rotation, { y: 0 }, { y: Math.PI * 2, duration: 1.9, ease: 'sine.inOut', immediateRender: false }, 0.25)
        .to(hover.position, { y: 0, duration: 0.75, ease: 'power2.in' }, 2.2)
        .fromTo(soft.scale, { x: 1.1, y: 0.88, z: 1.1 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.35)', immediateRender: false }, 2.95);
      ctx?.ring(ctx.at(SEAT + 0.01), { radius: 0.75, duration: 1.4, color: '#b8f5d0' });
      [0.3, 1.0, 1.7].forEach((d) => gsap.delayedCall(d, () => ctx?.sparkle(ctx.at(SEAT + hover.position.y + 0.45), '#c9ffe0', 8, 0.5)));
    },
  };
}

const BUILDERS = { yarnDoll, house, cat, dog, lamp, palm, candles, clockTower, arcade, boat, bench, lighthouse, ferrisWheel, nativity, gingerHouse, miniTree, carousel, heart, gifts, candyCottage, mintTree, giftPile, loveBottle, flowerBear, bracelets, nameBaubles, smileCactus, initialsCactus, coupleWatches, knitKirby, groguPlush, switchLite, groom, bride };

// Modelos 3D que necesita una pieza (para descargarlos antes de construirla).
const PIECE_MODELS = {
  groom: ['novio'],
  bride: ['novia'],
  palm: ['palmera'],
  candles: ['velitas'],
  clockTower: ['torre-reloj'],
  candyCottage: ['casita-dulce'],
  mintTree: ['arbolito-menta'],
  giftPile: ['regalo-dorado', 'regalo-carmesi', 'regalo-plateado'],
  loveBottle: ['amor-en-botella'],
  flowerBear: ['oso-flor'],
  nameBaubles: ['bolas-plateadas'],
  smileCactus: ['cactus-matera-carita'],
  initialsCactus: ['cactus-matera-iniciales'],
  coupleWatches: ['relojes-pareja'],
  knitKirby: ['kirby-tejido'],
  groguPlush: ['grogu-peluche'],
  switchLite: ['switch-lite'],
  nativity: ['pesebre'],
  dog: ['yoshi'],
};
export const modelsOf = (def) => {
  if (def.type === 'bracelets') return [def.options?.model ?? 'manillas-corazon'];
  if (def.type === 'house') return def.options?.balcony ? ['casa-balcon'] : [];
  if (def.type === 'cat') return def.options?.model ? [def.options.model] : [];
  return PIECE_MODELS[def.type] ?? [];
};

export function buildPiece(def) {
  const builder = BUILDERS[def.type];
  if (!builder) throw new Error(`No existe el modelo "${def.type}" (día ${def.day})`);
  const piece = builder(def.options ?? {});
  // Si su modelo 3D todavía no había bajado, salió la de repuesto (un corazón o una de formas simples):
  // la mesa de la colección la cambia por la de verdad cuando el modelo llegue (ver CollectionTable.refreshPieces).
  piece.fallback = modelsOf(def).some((name) => !hasPieceModel(name));
  piece.lights ??= [];
  piece.lights.forEach((m) => (m.userData.base = m.userData.base0 = m.emissiveIntensity));
  return piece;
}
