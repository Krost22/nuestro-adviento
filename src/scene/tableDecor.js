import * as THREE from 'three';
import gsap from 'gsap';
import { hop, wobble, squish, spin, smoke } from './interactions.js';
import { mat, mesh, GOLD, createFlame, starShape, extrude } from './kit.js';
import { createBulbs, pointsAlong } from './bulbs.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mugTexture, candyStripeTexture, notebookTexture, steamTexture, seeded, mochiGrainTexture, mochiDustTexture } from './textures.js';
import { glassMaterial, goldMaterial, waxGlowTexture } from './pbr.js';

// Decoración de la mesa principal (velas, piñas, ramas, tazas, galletas…), como el concept art.
// Todo queda fuera de la zona que ocupa la caja abierta (|x| y |z| < 3.1, y la tapa detrás).

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const curveOnTable = (pts, y = 0.05) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => v(x, y, z)));
const dummy = new THREE.Object3D();

// Agujas de pino a lo largo de curvas (ramas y guirnaldas), todas en una sola malla.
export function createGreenery(curves, { density = 26, needleLen = 0.24, twig = true, seed = 31 } = {}) {
  const group = new THREE.Group();
  const rnd = seeded(seed);
  const greens = ['#1f5a3a', '#2c6e46', '#245f3f', '#3a7d4f'].map((c) => new THREE.Color(c));
  const matrices = [];
  const colors = [];
  const r = new THREE.Vector3();
  for (const curve of curves) {
    const n = Math.floor(curve.getLength() * density);
    if (twig) group.add(mesh(new THREE.TubeGeometry(curve, 24, 0.022, 6), mat('#5a3a24')));
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const p = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      for (let k = 0; k < 6; k++) {
        r.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
        const dir = tan.clone().multiplyScalar(0.7).add(r).normalize();
        dummy.position.copy(p);
        dummy.lookAt(p.clone().add(dir));
        dummy.scale.set(1, 1, needleLen * (0.7 + rnd() * 0.5) * (1 - u * 0.35));
        dummy.updateMatrix();
        matrices.push(dummy.matrix.clone());
        colors.push(greens[Math.floor(rnd() * greens.length)]);
      }
    }
  }
  const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 1).translate(0, 0, 0.5), new THREE.MeshStandardMaterial({ roughness: 0.8 }), matrices.length);
  matrices.forEach((m, i) => {
    inst.setMatrixAt(i, m);
    inst.setColorAt(i, colors[i]);
  });
  inst.castShadow = true;
  group.add(inst);
  return group;
}

// Una rama de pino suelta, con su centro como pivote (para sacudirla).
function branch(curve) {
  const g = createGreenery([curve], { seed: Math.round(curve.points[0].x * 13) });
  const center = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3());
  g.children.forEach((c) => c.position.sub(center));
  g.position.copy(center);
  return g;
}

function pinecone(x, z, rotY = 0, s = 1) {
  const items = [];
  const layers = 9;
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1);
    const radius = Math.sin(Math.PI * (0.12 + t * 0.8)) * 0.16 + 0.03;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + l * 0.4;
      const p = v(Math.cos(a) * radius, t * 0.55, Math.sin(a) * radius);
      dummy.position.copy(p);
      dummy.lookAt(p.clone().add(v(Math.cos(a), -0.7, Math.sin(a))));
      dummy.scale.set(0.075, 0.03, 0.095);
      dummy.updateMatrix();
      items.push(dummy.matrix.clone());
    }
  }
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), mat('#7a4a2b', { rough: 0.85, flat: true }), items.length);
  items.forEach((m, i) => inst.setMatrixAt(i, m));
  inst.castShadow = true;
  const g = new THREE.Group();
  inst.position.y = -0.27;
  g.add(inst);
  g.rotation.set(0, rotY, Math.PI / 2);
  g.position.set(x, 0.2 * s, z);
  g.scale.setScalar(s);
  return { group: g, inner: inst };
}

function holly(x, z, rotY = 0) {
  const g = new THREE.Group();
  const leaf = new THREE.Shape();
  const pts = 14;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const spike = i % 2 === 0 ? 1 : 0.78;
    const px = Math.cos(a) * 0.32 * spike;
    const py = Math.sin(a) * 0.13 * spike;
    i === 0 ? leaf.moveTo(px, py) : leaf.lineTo(px, py);
  }
  const leafGeo = extrude(leaf, 0.01, 0.006);
  for (const a of [0.3, 2.3, 4.3]) {
    const m = mesh(leafGeo, mat('#1f6b3e', { rough: 0.35 }), { rot: [-Math.PI / 2 + 0.15, 0, a] });
    m.position.set(Math.cos(a) * 0.26, 0.04, -Math.sin(a) * 0.26);
    g.add(m);
  }
  const berryGeo = new THREE.SphereGeometry(0.07, 14, 10);
  const berries = [[0, 0], [0.09, 0.06], [-0.06, 0.08]].map(([bx, bz]) => {
    const b = mesh(berryGeo, new THREE.MeshPhysicalMaterial({ color: '#d11f2e', roughness: 0.15, clearcoat: 1 }), { pos: [bx, 0.08, bz] });
    g.add(b);
    return b;
  });
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return { group: g, berries };
}

const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// Vela de cera dentro de un vaso de vidrio: brilla más cerca de la llama, borde derretido y gotas.
function candle(x, z, h) {
  const g = new THREE.Group();
  const holder = lathe([[0, 0], [0.34, 0], [0.37, 0.03], [0.385, 0.34], [0.36, 0.35], [0.335, 0.06], [0, 0.055]], 48);
  g.add(mesh(holder, glassMaterial({ thickness: 0.08 }), { cast: false }));
  const wax = new THREE.MeshPhysicalMaterial({
    color: '#fff0de',
    roughness: 0.4,
    sheen: 0.5,
    sheenColor: new THREE.Color('#ffffff'),
    emissive: '#ffa25c',
    emissiveMap: waxGlowTexture(),
    emissiveIntensity: 1.6,
  });
  const body = lathe([[0, 0], [0.19, 0], [0.192, h * 0.5], [0.19, h - 0.05], [0.184, h - 0.012], [0.165, h], [0.125, h - 0.022], [0.06, h - 0.036], [0, h - 0.04]]);
  g.add(mesh(body, wax, { pos: [0, 0.055, 0] }));
  const rnd = seeded(Math.round(x * 100 + z * 10));
  for (let k = 0; k < 3; k++) {
    const a = rnd() * Math.PI * 2;
    const len = 0.08 + rnd() * 0.16;
    g.add(mesh(new THREE.CapsuleGeometry(0.024, len, 4, 8), wax, { pos: [Math.cos(a) * 0.188, 0.055 + h - len / 2 - 0.03, Math.sin(a) * 0.188] }));
  }
  const wick = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.006, 0.04, 0), new THREE.Vector3(0.018, 0.075, 0.004)]);
  g.add(mesh(new THREE.TubeGeometry(wick, 8, 0.009, 5), mat('#1c120c'), { pos: [0, 0.055 + h - 0.04, 0], cast: false }));
  const flame = createFlame(1);
  flame.group.position.y = 0.055 + h + 0.02;
  g.add(flame.group);
  g.position.set(x, 0, z);
  return { group: g, flame, top: 0.055 + h + 0.12 };
}

// Taza de cerámica esmaltada con chocolate caliente, malvaviscos y vapor.
function mug(x, z, kind, rotY = 0) {
  const g = new THREE.Group();
  const H = 0.95;
  const glaze = kind === 'red' ? '#c8323f' : '#fbf3ea';
  const outer = new THREE.MeshPhysicalMaterial({ map: mugTexture(kind), roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
  const inner = new THREE.MeshPhysicalMaterial({ color: glaze, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide });
  g.add(mesh(new THREE.CylinderGeometry(0.425, 0.41, H - 0.1, 48, 1, true), outer, { pos: [0, 0.05 + (H - 0.1) / 2, 0] }));
  // Base, borde redondeado y paredes de adentro (perfil girado)
  g.add(mesh(lathe([[0, 0.0], [0.36, 0], [0.4, 0.015], [0.412, 0.05]], 48), inner));
  g.add(mesh(lathe([[0.424, H - 0.06], [0.428, H - 0.02], [0.418, H], [0.4, H + 0.004], [0.387, H - 0.015], [0.384, H - 0.08], [0.38, 0.12], [0.3, 0.075], [0, 0.07]], 48), inner));
  // Chocolate brillante con espuma y malvaviscos
  g.add(mesh(new THREE.CircleGeometry(0.382, 40), new THREE.MeshPhysicalMaterial({ color: '#4a2316', roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }), { pos: [0, H - 0.13, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(mesh(new THREE.TorusGeometry(0.36, 0.022, 8, 40), mat('#c9a184', { rough: 0.9 }), { pos: [0, H - 0.128, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  const marsh = new RoundedBoxGeometry(0.14, 0.11, 0.14, 2, 0.04);
  const rnd = seeded(Math.round(x * 31 + z * 7));
  const marshmallows = [];
  for (let k = 0; k < 4; k++) {
    const a = k * 1.7 + rnd();
    const r = 0.08 + rnd() * 0.18;
    const m = mesh(marsh, mat(k % 2 ? '#fff8f2' : '#ffe2ec', { rough: 0.85 }), { pos: [Math.cos(a) * r, H - 0.11, Math.sin(a) * r], rot: [rnd() * 0.6, rnd() * 3, rnd() * 0.6] });
    g.add(m);
    marshmallows.push(m);
  }
  const steam = { boost: 1 };
  g.add(mesh(new THREE.TorusGeometry(0.2, 0.055, 14, 28, Math.PI), new THREE.MeshPhysicalMaterial({ color: glaze, roughness: 0.25, clearcoat: 1 }), { pos: [0.41, H * 0.5, 0], rot: [0, 0, -Math.PI / 2] }));

  // Vapor: bocanadas suaves que suben, giran y se desvanecen
  const tex = steamTexture();
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, color: '#fff6f2' }));
    g.add(sp);
    return { sp, offset: i / 6 };
  });
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  return {
    group: g,
    update(t) {
      for (const { sp, offset } of puffs) {
        const life = (t * 0.16 + offset) % 1;
        sp.position.set(Math.sin(t * 0.7 + offset * 9) * 0.16 * life, H + 0.05 + life * 1.5, Math.cos(t * 0.5 + offset * 5) * 0.08 * life);
        sp.material.opacity = Math.min(1, Math.sin(life * Math.PI) * 0.42 * steam.boost);
        sp.material.rotation = t * 0.3 + offset * 6;
        sp.scale.setScalar((0.4 + life * 0.9) * (0.7 + steam.boost * 0.3));
      }
    },
    // Al tocarla: los malvaviscos saltan y sale una bocanada de vapor
    burst() {
      gsap.fromTo(steam, { boost: 2.6 }, { boost: 1, duration: 2.6, ease: 'power2.out' });
      marshmallows.forEach((m, i) => {
        const y = m.userData.y ?? (m.userData.y = m.position.y);
        gsap.killTweensOf(m.position);
        gsap.killTweensOf(m.rotation);
        gsap
          .timeline({ delay: i * 0.07 })
          .to(m.position, { y: y + 0.35 + Math.random() * 0.25, duration: 0.28, ease: 'power2.out' })
          .to(m.position, { y, duration: 0.55, ease: 'bounce.out' });
        gsap.to(m.rotation, { x: m.rotation.x + Math.PI * 2, duration: 0.8, ease: 'power2.out' });
      });
    },
  };
}

// Plato de cerámica con el borde levantado y filete dorado.
function plate(x, z, color) {
  const g = new THREE.Group();
  const ceramic = new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide });
  g.add(mesh(lathe([[0, 0.012], [0.55, 0.012], [0.62, 0.0], [0.66, 0.01], [0.82, 0.075], [0.87, 0.085], [0.875, 0.075], [0.8, 0.06], [0.64, 0.035], [0.55, 0.035], [0, 0.035]], 64), ceramic, { receive: true }));
  g.add(mesh(new THREE.TorusGeometry(0.85, 0.012, 6, 72), goldMaterial(), { pos: [0, 0.083, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.position.set(x, 0.02, z);
  return g;
}

function gingerbread(x, z, rotY) {
  const g = new THREE.Group();
  const dough = mat('#b8743d', { rough: 0.85 });
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 24), dough, { pos: [0, 0, -0.3] }));
  g.add(mesh(new THREE.CapsuleGeometry(0.13, 0.18, 4, 12), dough, { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.35] }));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 8), dough, { pos: [s * 0.2, 0, -0.08], rot: [Math.PI / 2, 0, s * 1.2], scale: [1, 1, 0.5] }));
    g.add(mesh(new THREE.CapsuleGeometry(0.065, 0.2, 4, 8), dough, { pos: [s * 0.1, 0, 0.25], rot: [Math.PI / 2, 0, s * 0.35], scale: [1, 1, 0.5] }));
  }
  const dot = new THREE.SphereGeometry(0.022, 8, 6);
  for (const s of [-1, 1]) g.add(mesh(dot, mat('#3a1f12'), { pos: [s * 0.05, 0.035, -0.33], cast: false }));
  for (const [bz, c] of [[-0.06, '#ffffff'], [0.04, '#e8323f'], [0.14, '#ffffff']]) g.add(mesh(dot, mat(c, { rough: 0.3 }), { pos: [0, 0.035, bz], cast: false }));
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.008, 4, 12, Math.PI), mat('#ffffff'), { pos: [0, 0.035, -0.27], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.position.set(x, 0.1, z);
  g.rotation.y = rotY;
  return g;
}

function starCookie(x, z, rotY) {
  const g = new THREE.Group();
  g.add(mesh(extrude(starShape(0.24, 0.12), 0.05, 0.015), mat('#c98a4b', { rough: 0.85 }), { rot: [-Math.PI / 2, 0, 0] }));
  g.add(mesh(extrude(starShape(0.17, 0.085), 0.01, 0.006), mat('#fff6f0', { rough: 0.5 }), { pos: [0, 0.04, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.position.set(x, 0.1, z);
  g.rotation.y = rotY;
  return g;
}

// Mochis: almohaditas suaves (más planas abajo que arriba), con granulado y polvito de almidón.
const MOCHI_TOP = 0.78; // alto de la mitad de arriba (relativo al radio)
const MOCHI_BOTTOM = 0.42; // alto de la mitad de abajo
let mochiGeo;
let dustGeo;
function makeMochiGeometry(grow = 1) {
  const geo = new THREE.SphereGeometry(1, 40, 28);
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const b = y < 0 ? MOCHI_BOTTOM : MOCHI_TOP;
    p.setXYZ(i, x * grow, y * b * grow, z * grow);
    // Normal del elipsoide calculada a mano: así no aparece la costura de la esfera.
    const nn = new THREE.Vector3(x, y / b, z).normalize();
    n.setXYZ(i, nn.x, nn.y, nn.z);
  }
  return geo;
}

function mochis(x, z) {
  mochiGeo ??= makeMochiGeometry();
  dustGeo ??= makeMochiGeometry(1.012);
  const dust = new THREE.MeshStandardMaterial({ map: mochiDustTexture(), transparent: true, depthWrite: false, roughness: 1 });
  const g = new THREE.Group();
  const colors = ['#f7b3cb', '#fbf1e6', '#cfe5b0', '#f8c592', '#e5c3ee', '#f59fbb', '#fbf1e6'];
  const PLATE_TOP = 0.065;
  const R = 0.2;
  const restY = PLATE_TOP + MOCHI_BOTTOM * R; // centro de un mochi apoyado en el plato
  // Uno al centro, cinco alrededor y uno encima del central.
  const spots = [[0, restY, 0, 0, 0]];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    // Los de afuera se recuestan un poquito hacia afuera.
    spots.push([Math.cos(a) * 0.4, restY, Math.sin(a) * 0.4, Math.sin(a) * 0.12, -Math.cos(a) * 0.12]);
  }
  spots.push([0.04, restY + MOCHI_TOP * R + MOCHI_BOTTOM * R - 0.02, 0.02, 0.12, 0.08]);
  const items = [];
  spots.forEach(([mx, my, mz, rx, rz], i) => {
    const s = R * (0.95 + (i % 3) * 0.04);
    const body = new THREE.MeshPhysicalMaterial({
      color: colors[i],
      roughness: 0.85,
      bumpMap: mochiGrainTexture(),
      bumpScale: 0.6,
      sheen: 0.8,
      sheenColor: new THREE.Color('#ffffff'),
      sheenRoughness: 0.7,
    });
    const m = new THREE.Group();
    m.position.set(mx, my, mz);
    m.rotation.set(rx, i * 1.3, rz);
    m.scale.set(s, s, s * 0.94);
    m.add(mesh(mochiGeo, body));
    m.add(mesh(dustGeo, dust, { cast: false }));
    g.add(m);
    items.push(m);
  });
  g.position.set(x, 0, z);
  return { group: g, items };
}

function candyCane(x, z, rotY, tex) {
  const pts = [v(0, 0, 0), v(0, 0, 0.5)];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    pts.push(v(0.17 - 0.17 * Math.cos(a), 0, 0.9 + 0.17 * Math.sin(a)));
  }
  pts.splice(2, 0, v(0, 0, 0.88));
  const g = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.045, 10), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }));
  g.position.set(x, 0.05, z);
  g.rotation.y = rotY;
  return g;
}

// Nota escrita a mano en la primera hoja del cuaderno.
function loveNoteTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 480;
  const g = c.getContext('2d');
  g.fillStyle = '#fffaf2';
  g.fillRect(0, 0, 640, 480);
  g.strokeStyle = 'rgba(160, 190, 220, 0.5)';
  g.lineWidth = 2;
  for (let y = 96; y < 470; y += 52) {
    g.beginPath();
    g.moveTo(30, y);
    g.lineTo(610, y);
    g.stroke();
  }
  g.strokeStyle = 'rgba(232, 120, 160, 0.55)';
  g.beginPath();
  g.moveTo(70, 0);
  g.lineTo(70, 480);
  g.stroke();
  g.fillStyle = '#6a2a44';
  g.font = 'italic 400 46px "Instrument Serif", serif';
  ['Querido diario:', 'hoy volví a elegirte,', 'y mañana también.', '— tu gamer favorito'].forEach((line, i) => g.fillText(line, 90, 84 + i * 52 + (i === 3 ? 30 : 0)));
  g.fillStyle = '#f07aa6';
  g.beginPath();
  const hx = 520;
  const hy = 380;
  g.moveTo(hx, hy + 10);
  g.bezierCurveTo(hx, hy, hx - 18, hy, hx - 18, hy + 10);
  g.bezierCurveTo(hx - 18, hy + 22, hx, hy + 28, hx, hy + 36);
  g.bezierCurveTo(hx, hy + 28, hx + 18, hy + 22, hx + 18, hy + 10);
  g.bezierCurveTo(hx + 18, hy, hx, hy, hx, hy + 10);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function notebook(x, z, rotY) {
  const g = new THREE.Group();
  const W = 1.05;
  const D = 1.35;
  const pages = mat('#fffaf2', { rough: 0.9 });
  const coverMat = mat('#f4a9c2', { rough: 0.55 });
  g.add(mesh(new RoundedBoxGeometry(W - 0.05, 0.08, D - 0.05, 2, 0.02), pages, { pos: [0.015, 0.045, 0], receive: true }));
  const note = new THREE.PlaneGeometry(D - 0.2, W - 0.18).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
  g.add(mesh(note, new THREE.MeshStandardMaterial({ map: loveNoteTexture(), roughness: 0.9 }), { pos: [0.03, 0.0865, 0], cast: false }));
  // Tapa con bisagra en el lomo
  const hinge = new THREE.Group();
  hinge.position.set(-W / 2, 0.097, 0);
  g.add(hinge);
  const coverFront = new THREE.MeshStandardMaterial({ map: notebookTexture(), roughness: 0.55 });
  hinge.add(mesh(new RoundedBoxGeometry(W, 0.02, D, 2, 0.008), [coverMat, coverMat, coverFront, coverMat, coverMat, coverMat], { pos: [W / 2, 0, 0] }));
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.05, 0.009, 6, 14), GOLD(), 9);
  for (let i = 0; i < 9; i++) {
    dummy.position.set(-0.52, 0.06, -0.56 + i * 0.14);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    rings.setMatrixAt(i, dummy.matrix);
  }
  g.add(rings);
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  let timer;
  return {
    group: g,
    // Se abre, deja leer la nota y se vuelve a cerrar sola
    open() {
      clearTimeout(timer);
      gsap.to(hinge.rotation, { z: 2.85, duration: 0.95, ease: 'power3.inOut' });
      timer = setTimeout(() => gsap.to(hinge.rotation, { z: 0, duration: 0.85, ease: 'power3.inOut' }), 4200);
    },
  };
}

function pen(x, z, rotY) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 12), mat('#f2a7c3', { rough: 0.3, metal: 0.4 }), { rot: [0, 0, Math.PI / 2] }));
  g.add(mesh(new THREE.ConeGeometry(0.035, 0.12, 12), GOLD(), { pos: [0.48, 0, 0], rot: [0, 0, -Math.PI / 2] }));
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.015, 0.025), GOLD(), { pos: [-0.25, 0.04, 0] }));
  g.position.set(x, 0.04, z);
  g.rotation.y = rotY;
  return g;
}

// Cinta plana que sigue una curva sobre la mesa.
function ribbonStrip(curve, width, material) {
  const n = 60;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n);
    const t = curve.getTangentAt(i / n);
    const side = v(-t.z, 0, t.x).normalize().multiplyScalar(width / 2);
    const twist = Math.sin(i * 0.25) * 0.02;
    pos.push(p.x + side.x, p.y + twist, p.z + side.z, p.x - side.x, p.y - twist, p.z - side.z);
    if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(geo, material, { cast: false });
}

function ribbonSpool(x, z) {
  const g = new THREE.Group();
  const ribbon = new THREE.MeshPhysicalMaterial({ color: '#d63a7a', roughness: 0.32, sheen: 1, sheenColor: new THREE.Color('#ffc1d9'), side: THREE.DoubleSide });
  const wheel = new THREE.Group(); // gira sobre el eje del carrete
  wheel.position.y = 0.32;
  g.add(wheel);
  wheel.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.24, 40), ribbon, { rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) wheel.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 40), mat('#e8c9a6', { rough: 0.7 }), { pos: [s * 0.135, 0, 0], rot: [0, 0, Math.PI / 2] }));
  wheel.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 16), mat('#c9a27e', { rough: 0.6 }), { rot: [0, 0, Math.PI / 2] }));
  g.position.set(x, 0, z);
  return { group: g, ribbon, wheel };
}

function giftTag(x, z, rotY) {
  const s = new THREE.Shape();
  s.moveTo(-0.22, -0.13);
  s.lineTo(0.16, -0.13);
  s.lineTo(0.26, 0);
  s.lineTo(0.16, 0.13);
  s.lineTo(-0.22, 0.13);
  s.lineTo(-0.22, -0.13);
  const hole = new THREE.Path();
  hole.absarc(0.16, 0, 0.03, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = mesh(extrude(s, 0.01, 0.004), mat('#f6e7c8', { rough: 0.8 }), { rot: [-Math.PI / 2, 0, rotY] });
  g.position.set(x, 0.02, z);
  return g;
}

export function createTableDecor(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const updaters = [];
  const props = []; // { target, label, onTap, priority, pad }
  const prop = (target, label, onTap, opts = {}) => props.push({ target, label, onTap, ...opts });
  const stripe = candyStripeTexture();
  const at = (obj, dy = 0.3) => obj.getWorldPosition(new THREE.Vector3()).add(v(0, dy, 0));

  // Velas: se soplan (humo) y se vuelven a encender solas
  const candles = [[-4.6, -2.9, 1.25, 1.8], [4.1, 1.5, 0.95, 1.5], [3.3, -3.7, 1.1, 0]].map(([x, z, h, lightY]) => {
    const c = candle(x, z, h);
    c.power = 1;
    root.add(c.group);
    if (lightY) {
      c.light = new THREE.PointLight('#ffb070', 5, 0, 2);
      c.light.position.set(x, lightY, z);
      root.add(c.light);
    }
    prop(c.group, () => (c.power < 0.5 ? 'Encender' : 'Soplar'), (ctx) => {
      const flamePos = v(x, c.top, z);
      gsap.killTweensOf(c);
      gsap
        .timeline()
        .to(c, { power: 0, duration: 0.22, ease: 'power2.in' })
        .call(() => smoke(scene, flamePos))
        .to(c, { power: 1.4, duration: 0.45, ease: 'back.out(3)', delay: 1.4 })
        .call(() => {
          ctx.sparkle(flamePos, '#ffd27a', 16, 0.9);
          ctx.sound?.('relight', { at: flamePos });
        }, null, '<')
        .to(c, { power: 1, duration: 0.5 });
    }, { sound: 'blow' });
    return c;
  });

  // Ramas de pino que se sacuden, piñas que ruedan y acebo que se mueve
  for (const curve of [
    curveOnTable([[-6.3, -3.1], [-5.3, -3.7], [-4.0, -4.2]]),
    curveOnTable([[-6.4, -0.6], [-5.6, -0.1], [-4.6, -0.5]]),
    curveOnTable([[6.4, -3.3], [5.3, -3.9], [4.1, -4.2]]),
    curveOnTable([[6.5, 4.2], [5.95, 3.95], [5.35, 4.3]]),
  ]) {
    const b = branch(curve);
    root.add(b);
    prop(b, 'Sacudir', (ctx) => {
      wobble(b, { axis: 'z', amp: 0.07, duration: 1.1, cycles: 7 });
      ctx.sparkle(at(b, 0.2), '#ffffff', 10, 0.6);
    }, { priority: 0.5, sound: 'rustle' });
  }
  for (const [x, z, r, sc] of [[-3.8, -3.75, 0.4, 1], [-5.4, -4.05, 2.1, 0.9], [-6.1, 0.5, 1.2, 0.85], [4.6, -3.95, 2.6, 1], [6.0, 3.55, 0.9, 0.9]]) {
    const p = pinecone(x, z, r, sc);
    root.add(p.group);
    prop(p.group, 'Rodar', () => {
      hop(p.group, 0.45, 0.8);
      spin(p.inner, { axis: 'y', turns: 1, duration: 0.8 });
    }, { priority: 2, sound: 'roll' });
  }
  for (const [x, z, r] of [[-6.0, -2.1, 0.4], [6.0, -1.5, 2], [5.55, 4.15, 1]]) {
    const h = holly(x, z, r);
    root.add(h.group);
    prop(h.group, 'Sacudir', () => {
      wobble(h.group, { axis: 'y', amp: 0.35, duration: 1.1 });
      h.berries.forEach((b, i) =>
        gsap.fromTo(b.scale, { x: 1, y: 1, z: 1 }, { keyframes: [{ x: 1.6, y: 1.6, z: 1.6, duration: 0.14 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.35)' }], delay: i * 0.07 })
      );
    }, { priority: 2, sound: 'jingle' });
  }

  // Tazas: los malvaviscos saltan y sale más vapor
  for (const [x, z, kind, r] of [[-5.78, 1.98, 'reindeer', 0.6], [5.3, -2.4, 'reindeer', 2.4], [5.4, 2.7, 'red', 2.9]]) {
    const m = mug(x, z, kind, r);
    root.add(m.group);
    updaters.push(m.update);
    prop(m.group, 'Probar', () => {
      m.burst();
      wobble(m.group, { axis: 'z', amp: 0.06, duration: 0.7, cycles: 4 });
    }, { sound: 'clink' });
  }

  // Platos: las galletas bailan, giran como moneda; los mochis se aplastan como gelatina
  root.add(plate(-4.4, 3.4, '#fffaf4'));
  for (const gb of [gingerbread(-4.65, 3.35, 0.3), gingerbread(-4.05, 3.15, -0.5)]) {
    root.add(gb);
    prop(gb, 'Bailar', () => {
      hop(gb, 0.35, 0.9);
      spin(gb, { axis: 'y', turns: 1, duration: 0.9 });
    }, { pad: 0.08, priority: 2, sound: 'dance' });
  }
  root.add(plate(5.3, 0.45, '#c8323f'));
  for (const sc of [starCookie(-4.2, 3.85, 0.4), starCookie(5.05, 0.3, 0.2), starCookie(5.55, 0.65, 1), starCookie(5.4, 0.05, 2)]) {
    root.add(sc);
    prop(sc, 'Girar', () => {
      hop(sc, 0.4, 0.85);
      spin(sc, { axis: 'x', turns: 1, duration: 0.85 });
    }, { pad: 0.08, priority: 2, sound: 'coin' });
  }
  root.add(plate(4.4, 3.78, '#c8323f'));
  const mochiPlate = mochis(4.4, 3.78);
  root.add(mochiPlate.group);
  for (const m of mochiPlate.items) prop(m, 'Apretar', () => squish(m, 0.34), { pad: 0.04, priority: 2, sound: 'squish' });
  for (const cc of [candyCane(3.7, 3.23, 2.4, stripe), candyCane(-6.15, 3.3, 0.2, stripe), candyCane(2.98, 4.28, 1.2, stripe)]) {
    root.add(cc);
    prop(cc, 'Girar', () => {
      hop(cc, 0.25, 0.7);
      spin(cc, { axis: 'y', turns: 2, duration: 1.1 });
    }, { pad: 0.1, priority: 1.5, sound: 'swirl' });
  }

  // Cuaderno, lapicero, cinta y etiqueta (al frente)
  const nb = notebook(-2.3, 4.12, Math.PI / 2 + 0.12);
  root.add(nb.group);
  prop(nb.group, 'Abrir', (ctx) => {
    nb.open();
    ctx.toast('Querido diario', 'Hoy volví a elegirte, y mañana también.');
  }, { sound: 'paper' });
  const pn = pen(-0.95, 4.2, 0.5);
  root.add(pn);
  prop(pn, 'Escribir', () => {
    const p = pn.position.clone();
    gsap.killTweensOf(pn.position);
    gsap.killTweensOf(pn.rotation);
    gsap
      .timeline()
      .to(pn.position, { y: p.y + 0.3, duration: 0.25, ease: 'power2.out' })
      .to(pn.rotation, { z: 0.7, duration: 0.25 }, 0)
      .to(pn.position, {
        keyframes: [
          { x: p.x + 0.08, z: p.z + 0.05, duration: 0.12 },
          { x: p.x - 0.05, z: p.z + 0.09, duration: 0.12 },
          { x: p.x + 0.07, z: p.z - 0.03, duration: 0.12 },
          { x: p.x - 0.03, z: p.z + 0.02, duration: 0.12 },
          { x: p.x, z: p.z, duration: 0.12 },
        ],
      })
      .to(pn.position, { y: p.y, duration: 0.4, ease: 'bounce.out' })
      .to(pn.rotation, { z: 0, duration: 0.3 }, '<');
  }, { pad: 0.12, priority: 2, sound: 'scribble' });
  const spool = ribbonSpool(0.6, 4.1);
  root.add(spool.group);
  prop(spool.group, 'Girar', () => spin(spool.wheel, { axis: 'x', turns: 3, duration: 1.4 }), { priority: 2, sound: 'spool' });
  root.add(ribbonStrip(curveOnTable([[0.6, 3.85], [1.0, 3.8], [1.3, 4.1], [1.1, 4.45], [1.6, 4.6]], 0.03), 0.11, spool.ribbon));
  const tag = giftTag(1.9, 4.1, 0.4);
  root.add(tag);
  prop(tag, 'Leer', (ctx) => {
    hop(tag, 0.35, 0.9);
    spin(tag, { axis: 'z', turns: 1, duration: 0.9 });
    ctx.toast('Para: mi amor', 'De: tu gamer favorito');
  }, { pad: 0.12, priority: 2, sound: 'tag' });

  // Lucecitas sobre la mesa: una ola de luz las recorre
  const lightCurves = [
    curveOnTable([[-6.2, -1.4], [-5.2, -0.9], [-4.1, -1.6], [-3.85, -2.6], [-3.7, -3.9], [-2.75, -4.4]], 0.06),
    curveOnTable([[6.2, 1.6], [5.0, 1.1], [3.95, 0.5], [3.95, -1.2], [3.75, -2.6], [2.9, -4.4]], 0.06),
  ];
  const strands = lightCurves.map((c) => {
    const bulbs = createBulbs(pointsAlong(c, 26, v(0, 0.03, 0)), 0.045, { colors: ['#ffe2a8', '#fff3dc', '#ffd27a'], min: 1.8, range: 1.2, speed: 1.6 });
    root.add(bulbs.mesh);
    const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(80)), new THREE.LineBasicMaterial({ color: '#2a4a2e' }));
    root.add(wire);
    prop(wire, 'Encender', () => bulbs.chase(2.4), { priority: 0, pad: 0.12, sound: 'chase' });
    return bulbs;
  });

  return {
    props,
    update(t) {
      for (const c of candles) {
        c.flame.setBoost(c.power);
        c.flame.update(t);
        if (c.light) c.light.intensity = 5 * c.power * (0.85 + 0.15 * Math.sin(t * 11 + c.top * 3) * Math.sin(t * 6.1 + c.top));
      }
      updaters.forEach((u) => u(t));
      strands.forEach((b) => b.update(t));
    },
  };
}
