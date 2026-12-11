// Día 13 · Dentro del reloj — tocar; pieza: relojes de pareja
// Un reloj de bolsillo en 3D, con la tapa de atrás cerrada. Adentro estamos los dos.
//   1) La tapa: ella la abre, los engranajes arrancan y la cámara se mete en el reloj.
//   2) Adentro: la caja del reloj es una rueda de hámster. Los novios (los de la colección) corren solitos,
//      de la mano; la cámara se queda con ellos, así que siempre están abajo y lo que gira es el reloj.
//   3) La carrera: con un toque saltan los tornillos y engranajes del camino y alcanzan las estrellitas.
//      Si chocan, se les cae una estrella. La primera vez el tiempo se frena para enseñar el salto.
//   4) ¿Quién ganó?: él tiene todas las estrellas menos una. Si ella juntó todas, le gana: ¡felicidades!
//      Si no: "jeje, vuélvelo a intentar: esta vez gané yo", con revancha. Al final, los relojes de verdad.
// Secreto: tocar 3 veces la corona del reloj cerrado hace correr las manecillas al revés.
// Si el celular no puede con el 3D, sale un mensaje y la tarjeta final.
import { buildDayPiece } from './model3d.js';
import { NOVIOS } from '../data/collection.js';

const TAU = Math.PI * 2;
const NOVIO = NOVIOS.find((d) => d.type === 'groom');
const NOVIA = NOVIOS.find((d) => d.type === 'bride');

// ---------- La carrera (en unidades de la rueda: los novios miden ~0,95) ----------
const R = 2.6; // radio de la caja del reloj por dentro (la pista)
const ANCHO = 1.3; // ancho de la pista (a lo largo del eje)
const V_MIN = 3.0; // velocidad al empezar y al final de la pista
const V_MAX = 3.7;
const V0 = 4.6; // impulso del salto
const G = 13; // gravedad
const H_SALTO = (V0 * V0) / (2 * G); // altura del salto (~0,81)
const T_CIMA = V0 / G; // cuánto tarda en llegar arriba
const ALTOS = { tornillo: 0.32, rueda: 0.45, grande: 0.55 };
const CUERPO = 0.5; // la mitad del cuerpo: ahí se atrapan las estrellas

// La pista, en orden. `s`: distancia desde la salida; las estrellas llevan su altura `h`.
// Las de arco siguen la curva de un salto bien hecho; las altas solo se alcanzan saltando.
const PISTA = (() => {
  const it = [];
  const saltos = []; // dónde va la cima de cada salto necesario (para el piloto de las pruebas)
  const vel = (s) => V_MIN + (V_MAX - V_MIN) * Math.min(1, s / 110);
  const E = (s, h = 0.45) => it.push({ tipo: 'estrella', s, h });
  const O = (s, tipo, tuto = false) => {
    it.push({ tipo, s, h: ALTOS[tipo], tuto });
    saltos.push(s);
  };
  const arco = (s) => {
    for (const k of [-1, 0, 1]) {
      const x = k * 0.62;
      const tau = x / vel(s);
      E(s + x, CUERPO + H_SALTO - (G * tau * tau) / 2);
    }
  };
  let s = 9;
  const P = {
    fila: () => (E(s), E(s + 0.9), E(s + 1.8), (s += 1.8)),
    tuto: () => O(s, 'rueda', true),
    obst: (t) => O(s, t),
    alta: () => (E(s, 1.45), saltos.push(s)),
    altas: () => (arco(s), saltos.push(s)),
    arco: (t) => (O(s, t), arco(s)),
    doble: (t) => (O(s, t), (s += 3.3), O(s, t)),
    previa: (t) => (E(s), (s += 1.9), O(s, t)),
  };
  const orden = [
    ['fila', 4], ['tuto', 4], ['fila', 3.6], ['alta', 3.6], ['arco', 3.6, 'tornillo'], ['obst', 3.4, 'rueda'],
    ['altas', 3.6], ['previa', 3.6, 'tornillo'], ['arco', 3.6, 'rueda'], ['doble', 3.8, 'tornillo'], ['fila', 3.4],
    ['alta', 3.2], ['arco', 3.8, 'grande'], ['previa', 3.6, 'rueda'], ['doble', 3.6, 'rueda'], ['altas', 3.6],
    ['arco', 3.4, 'grande'],
  ];
  for (const [p, gap, t] of orden) {
    P[p](t);
    s += gap;
  }
  it.sort((a, b) => a.s - b.s);
  return { items: it, saltos: saltos.sort((a, b) => a - b), largo: s + 2, vel };
})();
const TOTAL = PISTA.items.filter((i) => i.tipo === 'estrella').length;
const MIAS = TOTAL - 1; // las estrellas de él: todas menos una

// ---------- El mecanismo del reloj cerrado (en el plano de la platina: radio 1) ----------
const BARRIL = { x: -0.367, z: -0.451, r: 0.32 };
const PINES = [
  { x: 0.241, z: -0.575, r: 0.3, d: 'corazones' },
  { x: 0.532, z: -0.219, r: 0.16, d: 'tres' },
  { x: 0.518, z: 0.181, r: 0.24, d: 'rayos' },
  { x: 0.427, z: 0.539, r: 0.13, d: 'cuatro' },
  { x: 0.095, z: 0.612, r: 0.21, d: 'curvos' },
  { x: -0.285, z: 0.604, r: 0.17, d: 'anillo' },
];
const ESCAPE = { x: -0.493, z: 0.432, r: 0.1 };
const VOLANTE = { x: -0.677, z: 0.122, r: 0.2 };
const DIENTES = 100; // dientes por unidad de radio: así todas las ruedas engranan entre sí
const ALTO = 0.034; // la cara de arriba de la platina
const ang = (dx, dz) => Math.atan2(-dz, dx); // el ángulo de rotation.y que apunta en esa dirección
const frac = (x) => x - Math.floor(x);

// Ángulo de reposo de cada rueda (barrilete en 0) para que los dientes de una caigan en los huecos de la otra.
function cadena() {
  const ruedas = [{ ...BARRIL, base: 0, s: 1 }];
  for (const p of [...PINES, ESCAPE]) {
    const j = ruedas[ruedas.length - 1];
    const th = ang(p.x - j.x, p.z - j.z);
    const pj = TAU / Math.round(j.r * DIENTES);
    const fj = frac((th - j.base) / pj);
    const pi = TAU / Math.round(p.r * DIENTES);
    ruedas.push({ ...p, base: th + Math.PI - (0.5 - fj) * pi, s: -j.s });
  }
  return ruedas;
}

// ---------- Siluetas ----------
function corazon(THREE, cx, cy, size, rot, path = new THREE.Path()) {
  const P = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * TAU;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const s = size / 34;
    const px = x * s;
    const py = (y + 2) * s;
    P.push([cx + px * Math.cos(rot) - py * Math.sin(rot), cy + px * Math.sin(rot) + py * Math.cos(rot)]);
  }
  path.moveTo(...P[0]);
  for (const p of P.slice(1)) path.lineTo(...p);
  path.closePath();
  return path;
}

function ruedaForma(THREE, r, diseno, { escape = false } = {}) {
  const n = Math.round(r * DIENTES);
  const p = TAU / n;
  const rr = r - (escape ? 0.026 : 0.013);
  const rt = r + (escape ? 0.02 : 0.015);
  const s = new THREE.Shape();
  const at = (rad, a) => [Math.cos(a) * rad, Math.sin(a) * rad];
  for (let i = 0; i < n; i++) {
    const c = i * p;
    const pts = escape
      ? [at(rr, c - 0.5 * p), at(rr, c - 0.1 * p), at(rt, c + 0.08 * p), at(rt * 0.97, c + 0.16 * p), at(rr, c + 0.3 * p)]
      : [at(rr, c - 0.32 * p), at(rt, c - 0.15 * p), at(rt, c + 0.15 * p), at(rr, c + 0.32 * p)];
    pts.forEach((q, k) => (i === 0 && k === 0 ? s.moveTo(...q) : s.lineTo(...q)));
  }
  s.closePath();
  const hueco = (fn) => s.holes.push(fn(new THREE.Path()));
  const circulo = (x, y, rad) => hueco((h) => (h.absarc(x, y, rad, 0, TAU, true), h));
  const sectores = (m, ri, ro, gap) => {
    for (let i = 0; i < m; i++) {
      const a0 = (i / m) * TAU + gap;
      const a1 = ((i + 1) / m) * TAU - gap;
      hueco((h) => {
        h.absarc(0, 0, ro, a0, a1, false);
        h.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
        h.absarc(0, 0, ri, a1, a0, true);
        h.closePath();
        return h;
      });
    }
  };
  const hub = r * 0.3;
  if (diseno === 'corazones') for (let i = 0; i < 5; i++) hueco((h) => corazon(THREE, Math.cos((i / 5) * TAU) * r * 0.55, Math.sin((i / 5) * TAU) * r * 0.55, r * 0.34, (i / 5) * TAU + Math.PI / 2, h));
  else if (diseno === 'tres') for (let i = 0; i < 3; i++) circulo(Math.cos((i / 3) * TAU) * r * 0.5, Math.sin((i / 3) * TAU) * r * 0.5, r * 0.24);
  else if (diseno === 'rayos') sectores(6, hub, r * 0.74, 0.17);
  else if (diseno === 'cuatro') for (let i = 0; i < 4; i++) circulo(Math.cos((i / 4) * TAU + 0.78) * r * 0.5, Math.sin((i / 4) * TAU + 0.78) * r * 0.5, r * 0.2);
  else if (diseno === 'curvos') sectores(3, hub, r * 0.74, 0.32);
  else if (diseno === 'anillo') for (let i = 0; i < 8; i++) circulo(Math.cos((i / 8) * TAU) * r * 0.56, Math.sin((i / 8) * TAU) * r * 0.56, r * 0.12);
  else if (diseno === 'escape') sectores(4, r * 0.25, r * 0.68, 0.36);
  return s;
}

function estrellaForma(THREE, r = 0.17) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * TAU;
    const rad = i % 2 ? r * 0.46 : r;
    if (i) s.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else s.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  s.closePath();
  return s;
}

// ---------- Texturas pintadas ----------
function lienzo(ancho = 1024, alto = ancho) {
  const cv = document.createElement('canvas');
  cv.width = ancho;
  cv.height = alto;
  return [cv, cv.getContext('2d')];
}
const textura = (THREE, cv, { aniso = 8 } = {}) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
};

// Platina de oro rosa con "côtes de Genève" (franjas pulidas) y perlado en el borde
function texPlatina(THREE) {
  const [cv, c] = lienzo();
  c.fillStyle = '#e9c3ae';
  c.fillRect(0, 0, 1024, 1024);
  c.save();
  c.translate(512, 512);
  c.rotate(-0.5);
  for (let x = -760; x < 760; x += 64) {
    const g = c.createLinearGradient(x, 0, x + 64, 0);
    g.addColorStop(0, '#c99a85');
    g.addColorStop(0.45, '#fbe3d6');
    g.addColorStop(0.55, '#f6d6c4');
    g.addColorStop(1, '#c39380');
    c.fillStyle = g;
    c.fillRect(x, -760, 64, 1520);
  }
  c.restore();
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * TAU * 3;
    const rad = 470 + (i % 3) * 14;
    const x = 512 + Math.cos(a) * rad;
    const y = 512 + Math.sin(a) * rad;
    const g = c.createRadialGradient(x - 3, y - 3, 1, x, y, 16);
    g.addColorStop(0, 'rgba(255,240,230,.9)');
    g.addColorStop(1, 'rgba(160,110,95,.5)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, 16, 0, TAU);
    c.fill();
  }
  return textura(THREE, cv);
}

// Tapa de atrás grabada: E ♥ V
function texTapa(THREE) {
  const [cv, c] = lienzo();
  const g = c.createRadialGradient(420, 380, 40, 512, 512, 560);
  g.addColorStop(0, '#fff1c4');
  g.addColorStop(0.5, '#e3b866');
  g.addColorStop(1, '#a8772a');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = 'rgba(110,70,20,.55)';
  c.lineWidth = 3;
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    c.beginPath();
    c.moveTo(512 + Math.cos(a) * 300, 512 + Math.sin(a) * 300);
    c.lineTo(512 + Math.cos(a) * 470, 512 + Math.sin(a) * 470);
    c.stroke();
  }
  c.lineWidth = 5;
  for (const rad of [300, 470]) {
    c.beginPath();
    c.arc(512, 512, rad, 0, TAU);
    c.stroke();
  }
  c.fillStyle = 'rgba(100,60,15,.75)';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '400 170px Fraunces, Georgia, serif';
  c.fillText('E ♥ V', 512, 480);
  c.font = '600 46px Manrope, system-ui, sans-serif';
  c.fillText('NUESTRO TIEMPO', 512, 615);
  const t = textura(THREE, cv);
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2; // la tapa del cilindro trae la textura girada
  return t;
}

// La esfera por dentro (la pared del fondo de la rueda): números romanos, minutero y E ♥ V
function texEsfera(THREE) {
  const [cv, c] = lienzo();
  const g = c.createRadialGradient(470, 420, 60, 512, 512, 520);
  g.addColorStop(0, '#6e2b5a');
  g.addColorStop(1, '#2a0f2c');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  c.translate(512, 512);
  c.strokeStyle = '#e9bd6a';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    c.lineWidth = i % 5 ? 3 : 8;
    const r0 = i % 5 ? 452 : 430;
    c.beginPath();
    c.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0);
    c.lineTo(Math.sin(a) * 478, -Math.cos(a) * 478);
    c.stroke();
  }
  c.fillStyle = '#f3cf86';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '400 92px Fraunces, Georgia, serif';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    const a = (i / 12) * TAU;
    c.save();
    c.translate(Math.sin(a) * 360, -Math.cos(a) * 360);
    c.rotate(a);
    c.fillText(t, 0, 0);
    c.restore();
  });
  c.fillStyle = '#ffd9e6';
  c.font = '400 64px Fraunces, Georgia, serif';
  c.fillText('E ♥ V', 0, -170);
  c.fillStyle = '#ff9cc0';
  c.font = '600 34px Manrope, system-ui, sans-serif';
  c.fillText('NUESTRO TIEMPO', 0, 190);
  return textura(THREE, cv);
}

// La pista: oro cepillado con una ranura grabada en cada tramo (así se nota que gira)
function texPista(THREE) {
  const [cv, c] = lienzo(256, 256);
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9c6a2c');
  g.addColorStop(0.12, '#e5b45c');
  g.addColorStop(0.5, '#f6d58e');
  g.addColorStop(0.88, '#e5b45c');
  g.addColorStop(1, '#9c6a2c');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  // cepillado
  for (let i = 0; i < 160; i++) {
    c.strokeStyle = `rgba(${i % 2 ? '255,245,220' : '120,80,30'},${0.05 + (i % 5) * 0.01})`;
    c.beginPath();
    const y = (i * 37) % 256;
    c.moveTo(0, y);
    c.lineTo(256, y + ((i % 3) - 1));
    c.stroke();
  }
  // la ranura y sus remaches
  c.fillStyle = 'rgba(90,55,20,.55)';
  c.fillRect(124, 18, 8, 220);
  c.fillStyle = 'rgba(255,240,200,.6)';
  c.fillRect(132, 18, 3, 220);
  for (const y of [34, 222]) {
    const r = c.createRadialGradient(62, y - 2, 1, 64, y, 9);
    r.addColorStop(0, '#fff3cf');
    r.addColorStop(1, '#8a5a22');
    c.fillStyle = r;
    c.beginPath();
    c.arc(64, y, 8, 0, TAU);
    c.fill();
  }
  const t = textura(THREE, cv);
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(36, 1);
  return t;
}

// Brillo suave alrededor de las estrellas
function texBrillo(THREE) {
  const [cv, c] = lienzo(128, 128);
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,236,170,1)');
  g.addColorStop(0.35, 'rgba(255,214,120,.45)');
  g.addColorStop(1, 'rgba(255,200,100,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return textura(THREE, cv, { aniso: 1 });
}

// Si no cargan los modelos, unas figuritas sencillas de su color
function figurita(THREE, color) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.4, 6, 16), new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
  cuerpo.position.y = 0.36;
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: '#f3c9b0', roughness: 0.8 }));
  cabeza.position.y = 0.78;
  g.add(cuerpo, cabeza);
  return { group: g, pose: null, figure: { head: cabeza }, update() {} };
}

// ---------- El reloj en 3D ----------
async function reloj3D(k) {
  const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
    import('three'),
    import('three/addons/environments/RoomEnvironment.js'),
    import('three/addons/geometries/RoundedBoxGeometry.js'),
  ]);
  // Los novios de la colección (si no cargan, figuritas)
  const [novio, novia] = await Promise.all(
    [NOVIO, NOVIA].map((def, i) =>
      buildDayPiece(13, def)
        .then((r) => r.piece)
        .catch((err) => {
          console.warn('Sin modelo de los novios', err);
          return figurita(THREE, i ? '#f7c3d2' : '#2b3a67');
        })
    )
  );
  if (!k.alive) return null;
  const canvas = k.el('canvas', 'd13-gl', k.root);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return null;
  }
  let { w, h } = k.size();
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(w, h, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const key = new THREE.DirectionalLight('#fff1e0', 2.2);
  key.position.set(-1.8, 5, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: 1, far: 12 });
  key.shadow.bias = -0.0003;
  key.shadow.radius = 3;
  const fill = new THREE.DirectionalLight('#ffd9e6', 0.6);
  fill.position.set(2.5, 2, 2.5);
  scene.add(key, key.target, fill, new THREE.HemisphereLight('#fff6ee', '#3a2230', 0.35));

  const M = {
    gold: new THREE.MeshStandardMaterial({ color: '#d9a443', metalness: 1, roughness: 0.24 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c98f3c', metalness: 1, roughness: 0.3 }),
    steel: new THREE.MeshStandardMaterial({ color: '#d9dde4', metalness: 1, roughness: 0.2 }),
    blue: new THREE.MeshStandardMaterial({ color: '#2f55d4', metalness: 0.9, roughness: 0.25 }),
    ruby: new THREE.MeshPhysicalMaterial({ color: '#d0103a', roughness: 0.08, clearcoat: 1, metalness: 0.1, emissive: '#5a0010', emissiveIntensity: 0.25 }),
    plate: new THREE.MeshStandardMaterial({ map: texPlatina(THREE), metalness: 0.85, roughness: 0.36 }),
    lid: new THREE.MeshStandardMaterial({ map: texTapa(THREE), metalness: 0.95, roughness: 0.28 }),
    hands: new THREE.MeshStandardMaterial({ color: '#2a1630', metalness: 0.7, roughness: 0.3 }),
    red: new THREE.MeshStandardMaterial({ color: '#d62a5b', metalness: 0.5, roughness: 0.3 }),
    pista: new THREE.MeshStandardMaterial({ map: texPista(THREE), metalness: 0.75, roughness: 0.38, side: THREE.BackSide }),
    esfera: new THREE.MeshStandardMaterial({ map: texEsfera(THREE), roughness: 0.32, metalness: 0.2 }),
    estrella: new THREE.MeshStandardMaterial({ color: '#ffd45a', metalness: 0.55, roughness: 0.25, emissive: '#ffb21e', emissiveIntensity: 0.55 }),
  };
  const add = (geo, mat, parent, { pos = [0, 0, 0], rot = [0, 0, 0], cast = true, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  };
  const extruir = (shape, depth, { acostar = true } = {}) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 });
    if (acostar) g.rotateX(-Math.PI / 2);
    return g;
  };
  const rueda = (r, diseno, mat, { escape = false } = {}) => {
    const g = new THREE.Group();
    add(extruir(ruedaForma(THREE, r, diseno, { escape }), 0.026), mat, g);
    add(new THREE.CylinderGeometry(r * 0.16 + 0.012, r * 0.16 + 0.012, 0.05, 24), mat, g, { pos: [0, 0.022, 0] });
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 12), M.steel, g, { pos: [0, 0.03, 0] });
    return g;
  };

  // ========== Afuera: el reloj cerrado, acostado, con su máquina ==========
  const fuera = new THREE.Group();
  scene.add(fuera);
  add(new THREE.CylinderGeometry(1.08, 1.08, 0.18, 96, 1, true), M.gold, fuera, { pos: [0, -0.02, 0] });
  for (const y of [0.07, -0.11]) add(new THREE.TorusGeometry(1.075, 0.04, 16, 96), M.gold, fuera, { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 20), M.gold, fuera, { pos: [0, -0.02, -1.15], rot: [Math.PI / 2, 0, 0] });
  const corona = add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 28), M.gold, fuera, { pos: [0, -0.02, -1.25], rot: [Math.PI / 2, 0, 0] });
  add(new THREE.TorusGeometry(0.17, 0.028, 12, 40), M.gold, fuera, { pos: [0, -0.02, -1.45] });
  add(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 96), [M.gold, M.plate, M.gold], fuera, { pos: [0, ALTO - 0.03, 0] });
  const ruedas = cadena();
  const angulo = (i, phi) => ruedas[i].base + ruedas[i].s * phi * (BARRIL.r / ruedas[i].r);
  for (const p of [BARRIL, ...PINES, ESCAPE, VOLANTE]) {
    add(new THREE.TorusGeometry(0.03, 0.012, 8, 24), M.gold, fuera, { pos: [p.x, ALTO + 0.004, p.z], rot: [Math.PI / 2, 0, 0], cast: false });
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16), M.ruby, fuera, { pos: [p.x, ALTO + 0.004, p.z], cast: false });
  }
  for (const [x, z] of [[-0.82, -0.32], [0.82, -0.36], [0.78, 0.44], [-0.1, 0.9], [-0.6, -0.68], [0.0, -0.1]]) {
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), M.blue, fuera, { pos: [x, ALTO + 0.01, z], cast: false });
    add(new RoundedBoxGeometry(0.05, 0.006, 0.008, 1, 0.002), M.hands, fuera, { pos: [x, ALTO + 0.021, z], rot: [0, (x + z) * 3, 0], cast: false });
  }
  const barril = new THREE.Group();
  barril.position.set(BARRIL.x, ALTO, BARRIL.z);
  fuera.add(barril);
  add(extruir(ruedaForma(THREE, BARRIL.r, ''), 0.026), M.brass, barril);
  add(new THREE.CylinderGeometry(BARRIL.r - 0.03, BARRIL.r - 0.03, 0.07, 64), M.gold, barril, { pos: [0, 0.05, 0] });
  const tapaCorazon = new THREE.ExtrudeGeometry(corazon(THREE, 0, 0, 0.2, 0, new THREE.Shape()), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
  tapaCorazon.rotateX(-Math.PI / 2);
  add(tapaCorazon, M.red, barril, { pos: [0, 0.085, 0.015] });
  const piezas = PINES.map((p, i) => {
    const g = rueda(p.r, p.d, i % 2 ? M.gold : M.brass);
    g.position.set(p.x, ALTO, p.z);
    fuera.add(g);
    return g;
  });
  const escape = rueda(ESCAPE.r, 'escape', M.steel, { escape: true });
  escape.position.set(ESCAPE.x, ALTO, ESCAPE.z);
  fuera.add(escape);
  const volante = new THREE.Group();
  volante.position.set(VOLANTE.x, ALTO + 0.04, VOLANTE.z);
  fuera.add(volante);
  add(new THREE.TorusGeometry(VOLANTE.r, 0.022, 12, 64), M.gold, volante, { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(VOLANTE.r * 2, 0.012, 0.024), M.gold, volante, { rot: [0, (i / 3) * Math.PI, 0] });
  const espiral = [];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * TAU * 5;
    const rad = 0.025 + (i / 160) * (VOLANTE.r - 0.06);
    espiral.push(new THREE.Vector3(Math.cos(a) * rad, 0.02, Math.sin(a) * rad));
  }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(espiral), 320, 0.004, 5), M.blue, volante, { cast: false });
  const ancla = new THREE.Group();
  ancla.position.set((ESCAPE.x + VOLANTE.x) / 2, ALTO + 0.03, (ESCAPE.z + VOLANTE.z) / 2);
  fuera.add(ancla);
  add(new RoundedBoxGeometry(0.2, 0.014, 0.035, 2, 0.006), M.steel, ancla);
  add(new RoundedBoxGeometry(0.03, 0.014, 0.12, 2, 0.006), M.steel, ancla, { pos: [-0.08, 0, 0] });
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.016, 0.02, 0.016), M.ruby, ancla, { pos: [-0.08, 0, s * 0.06] });
  // la tapa de atrás, con bisagra arriba
  const tapa = new THREE.Group();
  tapa.position.set(0, 0.11, -1.05);
  fuera.add(tapa);
  add(new THREE.CylinderGeometry(1.06, 1.06, 0.05, 96), [M.gold, M.lid, M.gold], tapa, { pos: [0, 0, 1.05] });
  add(new THREE.TorusGeometry(1.06, 0.03, 12, 96), M.gold, tapa, { pos: [0, 0.01, 1.05], rot: [Math.PI / 2, 0, 0] });

  // ========== Adentro: la rueda ==========
  const dentro = new THREE.Group();
  dentro.visible = false;
  scene.add(dentro);
  const gira = new THREE.Group(); // lo que gira con la carrera
  dentro.add(gira);
  const pista = new THREE.CylinderGeometry(R, R, ANCHO, 160, 1, true);
  pista.rotateX(Math.PI / 2);
  add(pista, M.pista, gira, { cast: false });
  for (const z of [-ANCHO / 2, ANCHO / 2]) add(new THREE.TorusGeometry(R - 0.02, 0.05, 12, 160), M.gold, gira, { pos: [0, 0, z], cast: false });
  // remaches en el borde de atrás (se ven pasar)
  const remache = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), M.steel, 48);
  const mx = new THREE.Matrix4();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU;
    mx.makeTranslation(Math.cos(a) * (R - 0.09), Math.sin(a) * (R - 0.09), -ANCHO / 2 + 0.06);
    remache.setMatrixAt(i, mx);
  }
  gira.add(remache);
  // la esfera, de pared del fondo
  add(new THREE.CircleGeometry(R - 0.02, 128), M.esfera, gira, { pos: [0, 0, -ANCHO / 2], cast: false });
  // manecillas en el centro (marcan la hora de verdad; no giran con la rueda)
  const mano = (largo, ancho, mat, z) => {
    const s = new THREE.Shape();
    s.moveTo(-ancho / 2, -0.25);
    s.lineTo(ancho / 2, -0.25);
    s.lineTo(ancho * 0.35, largo * 0.8);
    s.lineTo(0, largo);
    s.lineTo(-ancho * 0.35, largo * 0.8);
    s.closePath();
    const p = new THREE.Group();
    p.position.z = z;
    add(new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }), mat, p, { cast: false });
    dentro.add(p);
    return p;
  };
  const manoH = mano(1.05, 0.16, M.gold, -ANCHO / 2 + 0.02);
  const manoM = mano(1.65, 0.11, M.gold, -ANCHO / 2 + 0.05);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 20), M.red, dentro, { pos: [0, 0, -ANCHO / 2 + 0.06], rot: [Math.PI / 2, 0, 0], cast: false });
  // el bisel de adelante (el borde de la caja, del lado de la cámara)
  add(new THREE.RingGeometry(R, R + 0.32, 128), M.gold, dentro, { pos: [0, 0, ANCHO / 2], cast: false });
  add(new THREE.TorusGeometry(R + 0.32, 0.06, 12, 128), M.gold, dentro, { pos: [0, 0, ANCHO / 2], cast: false });
  const luz = new THREE.PointLight('#ffd7a8', 6, 9, 1.6);
  luz.position.set(0.6, -0.6, 1.4);
  dentro.add(luz);

  // Los novios, de la mano, mirando hacia donde corren (+x), un poquito girados hacia la cámara
  const pareja = new THREE.Group(); // salto, inclinación y tropiezo
  pareja.position.set(0, -R, 0);
  dentro.add(pareja);
  const orienta = new THREE.Group(); // hacia dónde miran
  orienta.rotation.y = Math.PI / 2 - 0.5;
  orienta.scale.setScalar(1.15);
  pareja.add(orienta);
  const lugarDe = (p, x) => {
    const g = new THREE.Group();
    g.position.x = x;
    g.add(p.group);
    orienta.add(g);
    p.group.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true;
    });
    return g;
  };
  const gSpot = lugarDe(novio, 0.21);
  const bSpot = lugarDe(novia, -0.21);
  for (const p of [novio.pose, novia.pose]) if (p) Object.assign(p, { hold: 1, swing: 0 });
  // sombrita de contacto
  const sombra = add(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: '#2a1020', transparent: true, opacity: 0.32, depthWrite: false }), dentro, { pos: [0.02, -R + 0.035, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  sombra.scale.set(1.1, 0.8, 1);

  // Lo que hay en la pista: estrellas y obstáculos
  const brillo = texBrillo(THREE);
  const geoEstrella = extruir(estrellaForma(THREE), 0.07, { acostar: false });
  geoEstrella.translate(0, 0, -0.035);
  const crearEstrella = () => {
    const g = new THREE.Group();
    const m = add(geoEstrella, M.estrella, g, { cast: false });
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
    halo.scale.setScalar(0.62);
    g.add(halo);
    g.userData.m = m;
    return g;
  };
  const crearObstaculo = (tipo) => {
    const g = new THREE.Group();
    if (tipo === 'tornillo') {
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 12), M.steel, g, { pos: [0, 0.12, 0] });
      add(new THREE.CylinderGeometry(0.15, 0.13, 0.09, 24), M.blue, g, { pos: [0, 0.27, 0] });
      add(new THREE.BoxGeometry(0.2, 0.02, 0.035), M.hands, g, { pos: [0, 0.32, 0], cast: false });
    } else {
      const r = tipo === 'grande' ? 0.36 : 0.29;
      const rg = new THREE.Group();
      rg.position.y = ALTOS[tipo] - r;
      const geo = extruir(ruedaForma(THREE, r, tipo === 'grande' ? 'corazones' : 'rayos'), 0.08, { acostar: false });
      geo.translate(0, 0, -0.04);
      add(geo, tipo === 'grande' ? M.red : M.brass, rg);
      add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 16), M.steel, rg, { rot: [Math.PI / 2, 0, 0] });
      g.add(rg);
      g.userData.gira = rg;
    }
    return g;
  };
  const cosas = PISTA.items.map((it) => {
    const mesh = it.tipo === 'estrella' ? crearEstrella() : crearObstaculo(it.tipo);
    mesh.visible = false;
    dentro.add(mesh);
    return { ...it, mesh, hecho: false, vista: false, salida: 0 };
  });

  // ---------- Cámara ----------
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 60);
  const vista = { tx: 0, tz: 0.3, alto: 3.75, ancho: 2.55 }; // afuera
  const adentro = { zoom: 1.9, sube: 1 }; // adentro: 1 = lejos (toda la rueda) · 0 = con ellos
  let modo = 'fuera';
  const encuadre = () => {
    const vfov = (camera.fov * Math.PI) / 180;
    const tanV = Math.tan(vfov / 2);
    const tanH = tanV * camera.aspect;
    if (modo === 'fuera') {
      const dir = new THREE.Vector3(0, 1, 0.36).normalize();
      const d = Math.max(vista.ancho / 2 / tanH, vista.alto / 2 / tanV) * 1.1;
      const tz = vista.tz - vista.alto * 0.07;
      camera.position.set(vista.tx, 0, tz).addScaledVector(dir, d);
      camera.lookAt(vista.tx, 0, tz);
    } else {
      // con ellos: se ven 2,5 de ancho o 5,4 de alto (lo que pida la pantalla); ellos quedan abajo, un poco a la
      // izquierda, y la cámara mira un poquito desde arriba para que se vea el piso de la rueda
      const d = Math.max(2.5 / 2 / tanH, 5.4 / 2 / tanV) * adentro.zoom;
      const cerca = 1 - adentro.sube;
      const ty = -R + 1.6 + adentro.sube * (R - 1.6);
      const tx = 0.5 * cerca;
      camera.position.set(tx, ty + 0.25 + 1.5 * cerca, d);
      camera.lookAt(tx, ty, 0);
    }
    camera.updateMatrixWorld();
  };
  const resize = () => {
    ({ w, h } = k.size());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  k.on(window, 'resize', resize);
  const tmp = new THREE.Vector3();
  const toScreen = (v) => {
    tmp.copy(v).project(camera);
    return { x: ((tmp.x + 1) / 2) * w, y: ((1 - tmp.y) / 2) * h };
  };
  const ray = new THREE.Raycaster();
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const enPlano = (pt, y) => {
    ray.setFromCamera(new THREE.Vector2((pt.x / w) * 2 - 1, -(pt.y / h) * 2 + 1), camera);
    plano.constant = -y;
    return ray.ray.intersectPlane(plano, new THREE.Vector3());
  };

  let vivo = true;
  k.cleanup(() => {
    vivo = false;
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  });

  // Estado de afuera: el mecanismo
  const giro = { phi: 0, vel: 0, reves: 0 };
  let volanteA = 0;

  return {
    THREE,
    canvas,
    fuera,
    dentro,
    tapa,
    corona,
    vista,
    adentro,
    giro,
    pareja,
    orienta,
    gSpot,
    bSpot,
    novio,
    novia,
    cosas,
    sombra,
    toScreen,
    enPlano,
    cabeza: (p) => (p.figure?.head ? p.figure.head.localToWorld(new THREE.Vector3(0, 0.42, 0)) : p.group.localToWorld(new THREE.Vector3(0, 1, 0))),
    mundo: (x, y, z) => fuera.localToWorld(new THREE.Vector3(x, y, z)),
    set modo(m) {
      modo = m;
      fuera.visible = m === 'fuera';
      dentro.visible = m === 'dentro';
      // la luz principal sigue a lo que se ve (y su sombra)
      if (m === 'dentro') {
        key.position.set(1.2, 2.5, 4.5);
        key.target.position.set(0, -R + 0.6, 0);
        Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 14 });
        key.shadow.camera.updateProjectionMatrix();
        key.intensity = 1.8;
      }
    },
    get modo() {
      return modo;
    },
    // Cada cuadro. `c`: el estado de la carrera (distancia recorrida S, salto y, ánimo)
    frame(dt, t, c) {
      if (!vivo) return;
      encuadre();
      if (modo === 'fuera') {
        giro.phi += giro.vel * dt;
        volanteA = giro.vel ? Math.sin(t * TAU * 2.5) * 1.5 : volanteA * 0.9;
        volante.rotation.y = volanteA;
        ancla.rotation.y = ang(VOLANTE.x - ESCAPE.x, VOLANTE.z - ESCAPE.z) + Math.sign(volanteA) * 0.08 * Math.min(1, Math.abs(volanteA) * 2);
        const phi = giro.phi + giro.reves;
        barril.rotation.y = angulo(0, phi);
        piezas.forEach((g, i) => (g.rotation.y = angulo(i + 1, phi)));
        escape.rotation.y = angulo(7, phi);
      } else {
        const th = -c.S / R;
        gira.rotation.z = th;
        // la hora de verdad en el centro
        const ahora = new Date();
        manoM.rotation.z = -((ahora.getMinutes() + ahora.getSeconds() / 60) / 60) * TAU;
        manoH.rotation.z = -(((ahora.getHours() % 12) + ahora.getMinutes() / 60) / 12) * TAU;
        // los novios: corren, saltan y se tropiezan
        pareja.position.y = -R + c.y + Math.abs(Math.sin(c.paso * Math.PI)) * 0.05 * c.corre;
        pareja.rotation.z = -0.14 * c.corre + c.tropiezo;
        sombra.scale.set(1.1 / (1 + c.y * 0.8), 0.8 / (1 + c.y * 0.8), 1);
        sombra.material.opacity = 0.32 / (1 + c.y * 1.5);
        for (const p of [novio, novia]) {
          if (!p.pose) continue;
          p.pose.swing = c.corre;
          p.pose.wobble = c.mareo;
        }
        if (novio.pose && !c.festejo) novio.pose.kick = c.y > 0.05 ? 0.9 : Math.max(0, Math.sin(c.paso * Math.PI)) * 0.55 * c.corre;
        if (novia.pose && !c.festejo) novia.pose.kick = c.y > 0.05 ? 0.7 : 0;
        novio.update?.(t, 1);
        novia.update?.(t, 1);
        // estrellas y obstáculos: cada uno en su punto de la rueda, de pie hacia el centro
        for (const o of cosas) {
          const d = o.s - c.S;
          const ver = !o.hecho && d > -2.6 && d < Math.PI * R * 0.92;
          if (o.salida > 0) {
            // la que se va volando (atrapada)
            o.salida -= dt;
            o.mesh.visible = o.salida > 0;
            o.mesh.position.y += dt * 2.4;
            o.mesh.scale.multiplyScalar(1 - dt * 1.6);
            o.mesh.rotation.y += dt * 14;
            continue;
          }
          o.mesh.visible = ver;
          if (!ver) continue;
          if (!o.vista) {
            o.vista = true;
            o.aparece = 0;
          }
          o.aparece = Math.min(1, (o.aparece ?? 1) + dt * 3);
          const a = -Math.PI / 2 + d / R;
          const centro = o.tipo === 'estrella' ? o.h : 0;
          const rad = R - centro;
          o.mesh.position.set(Math.cos(a) * rad, Math.sin(a) * rad, 0);
          o.mesh.rotation.set(0, 0, a + Math.PI / 2);
          const sc = o.aparece < 1 ? 1 - (1 - o.aparece) ** 3 : 1;
          if (o.tipo === 'estrella') {
            o.mesh.scale.setScalar(sc * (1 + Math.sin(t * 6 + o.s) * 0.06));
            o.mesh.userData.m.rotation.y = t * 2.6 + o.s;
          } else {
            o.mesh.scale.setScalar(sc);
            if (o.mesh.userData.gira) o.mesh.userData.gira.rotation.z = t * 2.2;
          }
        }
      }
      renderer.render(scene, camera);
    },
    reiniciar() {
      for (const o of cosas) {
        o.hecho = false;
        o.listo = false;
        o.vista = false;
        o.salida = 0;
        o.mesh.scale.setScalar(1);
        o.mesh.rotation.set(0, 0, 0);
      }
    },
  };
}

export default async function (k) {
  k.css(`
    .d13 { background: radial-gradient(130% 70% at 50% 20%, #5a2747 0%, #2a1230 55%, #140818 100%); color:#fff4ef; }
    .d13-gl { position:absolute; inset:0; width:100%; height:100%; touch-action:none; }
    .d13 .g-say { top:58px; }
    .d13-hud { position:absolute; right:14px; top:106px; z-index:6; display:flex; flex-direction:column; align-items:flex-end; gap:6px; pointer-events:none; opacity:0; }
    .d13-hud b { padding:6px 13px 6px 10px; border-radius:999px; background:rgba(255,246,241,.95); color:#2a1520; font:800 18px var(--sans);
      box-shadow:0 6px 16px rgba(0,0,0,.35); font-variant-numeric:tabular-nums; }
    .d13-hud i { display:block; width:92px; height:6px; border-radius:6px; background:rgba(255,255,255,.22); overflow:hidden; }
    .d13-hud i::after { content:''; display:block; height:100%; width:var(--p,0%); background:linear-gradient(90deg,#ffd36e,#ff8fb1); border-radius:6px; }
    .d13-tag { position:absolute; left:0; top:0; z-index:7; min-width:64px; padding:7px 12px 8px; border-radius:16px; text-align:center; pointer-events:none;
      background:rgba(255,246,241,.96); color:#2a1520; box-shadow:0 8px 20px rgba(0,0,0,.4); opacity:0; }
    .d13-tag small { display:block; font:700 10px var(--mono); letter-spacing:.14em; color:#b0426c; text-transform:uppercase; }
    .d13-tag b { display:block; font:800 26px/1.05 var(--sans); font-variant-numeric:tabular-nums; }
    .d13-tag.gana { background:#fff3c4; box-shadow:0 0 0 3px #ffd36e, 0 10px 26px rgba(0,0,0,.45); }
    .d13-res { position:absolute; left:18px; right:18px; bottom:7%; z-index:8; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; opacity:0; }
    .d13-res p { margin:0 0 4px; font:500 14px/1.35 var(--sans); color:#ffe6ef; text-shadow:0 2px 10px rgba(0,0,0,.5); }
    .d13-res div { display:flex; gap:10px; }
    .d13-real { position:absolute; inset:0; z-index:5; opacity:0; }
  `);

  const acts = k.acts(['La tapa', 'Adentro', 'La carrera', '¿Quién ganó?']);
  let R3 = null;
  try {
    R3 = await reloj3D(k);
  } catch (err) {
    console.warn('Sin 3D', err);
  }
  if (!R3) return plano(k);

  const music = k.music({ key: 'F', mode: 'mayor', bpm: 116, style: 'juguete', level: 0 });
  // Estado de la carrera
  const c = { S: 0, v: 0, y: 0, vy: 0, corre: 0, paso: 0, tropiezo: 0, mareo: 0, festejo: false };
  let fase = 'tapa'; // tapa → abriendo → entrando → carrera → fin
  let mias = 0; // las estrellas de ella
  let golpes = 0;
  let invulnerable = 0;
  let pedido = 0; // un toque justo antes de caer cuenta (salta al aterrizar)
  let tutorial = true;
  let esperandoTuto = false;
  let piloto = null; // pruebas: 'perfecto' salta solo · null = ella
  let tic = 0;
  let alAcabar = null;
  let abrir = null;
  const tiempo = { escala: 1 }; // la carrera en cámara lenta (solo la carrera: los textos siguen normales)

  const hud = k.el('div', 'd13-hud', k.root, '<b>⭐ 0</b><i></i>');
  const pinta = () => {
    hud.querySelector('b').textContent = `⭐ ${mias}`;
    hud.querySelector('i').style.setProperty('--p', `${Math.min(100, (c.S / PISTA.largo) * 100).toFixed(1)}%`);
  };
  const pantallaPareja = () => R3.toScreen(new R3.THREE.Vector3(0.05, -R + c.y + 0.6, 0));

  const saltar = () => {
    if (c.y > 0.001 || c.vy !== 0) {
      pedido = 0.13;
      return;
    }
    c.vy = V0;
    pedido = 0;
    k.sfx('fwip', { gain: 0.7 });
    k.haptic('toque');
    music.level(Math.max(2, Math.min(4, 2 + Math.floor((c.S / PISTA.largo) * 3))));
  };
  const atrapar = (o) => {
    o.hecho = true;
    o.salida = 0.45;
    mias++;
    k.combo.hit({ gain: 0.09 });
    const p = R3.toScreen(o.mesh.position);
    k.fx.emit('estrella', p.x, p.y, { n: 6, size: 12, spread: 28, up: 30 });
    k.juice.pop(hud.querySelector('b'), { scale: 1.18, duration: 0.35 });
    pinta();
  };
  const chocar = (o) => {
    golpes++;
    invulnerable = 1.1;
    k.combo.reset();
    k.sfx('locked', { gain: 0.6 });
    k.material('metal').play(0.8);
    k.haptic('golpe');
    k.juice.shake(6);
    k.to(c, { tropiezo: 0.45, mareo: 0.7, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    k.to(c, { tropiezo: 0, mareo: 0, duration: 0.7, delay: 0.25, ease: 'elastic.out(1, 0.5)' });
    c.v *= 0.55;
    const p = pantallaPareja();
    if (mias > 0) {
      mias--;
      pinta();
      k.juice.float('−1 ⭐', p.x, p.y - 30, { color: '#ffd36e', size: 24 });
    } else k.juice.float('¡Auch!', p.x, p.y - 30, { color: '#ffd0e0', size: 22 });
    void o;
  };

  // Un toque en cualquier parte
  k.on(R3.canvas, 'pointerdown', (e) => {
    if (fase === 'tapa') {
      const p = R3.enPlano(k.pt(e), 0.1);
      if (!p) return;
      const corona = R3.mundo(0, 0, -1.3);
      if (Math.hypot(p.x - corona.x, p.z - corona.z) < 0.3) return secretoCorona();
      if (Math.hypot(p.x, p.z) < 1.25) abrir?.();
      return;
    }
    if (fase !== 'carrera' || piloto) return;
    e.preventDefault();
    if (esperandoTuto) soltarTuto();
    saltar();
  });

  k.loop((dtReal, t) => {
    const dt = dtReal * tiempo.escala;
    if (fase === 'carrera') {
      const meta = PISTA.vel(c.S);
      c.v += (meta - c.v) * Math.min(1, dt * 1.6);
      c.S += c.v * dt;
      c.corre = Math.min(1, c.corre + dt * 3);
      c.paso += c.v * dt * 1.5;
      // el tic-tac del reloj: uno por cada número que pasa
      const n = Math.floor(c.S / ((TAU * R) / 12));
      if (n !== tic) {
        tic = n;
        k.note(n % 2 ? 96 : 91, { type: 'square', dur: 0.012, gain: 0.025 });
      }
      // el salto
      if (c.vy !== 0 || c.y > 0) {
        c.vy -= G * dt;
        c.y += c.vy * dt;
        if (c.y <= 0) {
          c.y = 0;
          c.vy = 0;
          k.material('metal').play(0.18);
          if (pedido > 0) saltar();
        }
      }
      pedido = Math.max(0, pedido - dt);
      invulnerable = Math.max(0, invulnerable - dt);
      // el piloto de las pruebas: salta para que la cima quede justo encima
      if (piloto === 'perfecto' && c.y === 0) {
        const lead = c.v * T_CIMA;
        const sig = PISTA.saltos.find((s) => s - c.S > lead - 0.08);
        if (sig !== undefined && sig - c.S < lead + 0.05) saltar();
      }
      for (const o of R3.cosas) {
        if (o.hecho || o.listo) continue;
        const d = o.s - c.S;
        if (d > 0.5) break;
        if (d < -0.5) continue;
        if (o.tipo === 'estrella') {
          if (Math.abs(d) < 0.34 && o.h >= c.y - 0.12 && o.h <= c.y + 1.05) atrapar(o);
        } else {
          // la primera vez, el tiempo se frena para enseñar el salto
          if (o.tuto && tutorial && !esperandoTuto && d < c.v * T_CIMA + 0.02 && c.y === 0) frenarTuto();
          if (Math.abs(d) < 0.26 && c.y < o.h - 0.03 && invulnerable === 0) {
            o.listo = true; // (choca una vez)
            chocar(o);
          } else if (d < -0.27) o.listo = true;
        }
      }
      pinta();
      if (c.S > PISTA.largo) {
        fase = 'fin';
        alAcabar?.();
      }
    }
    R3.frame(dtReal, t, c);
  });

  // ---------- Acto 1: la tapa ----------
  k.root.__bot = {
    fase: () => fase,
    tapa: () => R3.toScreen(R3.mundo(0, 0.12, 0)),
    pareja: () => pantallaPareja(),
    estrellas: () => ({ mias, total: TOTAL, golpes }),
    piloto: (p) => (piloto = p),
    tuto: () => esperandoTuto,
  };
  await acts.go(0, { barrido: false, titulo: 'Dentro del reloj' });
  k.say('Este reloj guarda algo adentro… Toca la tapa para abrirlo');
  const pm = R3.toScreen(R3.mundo(0, 0.12, 0.2));
  const quitarMano = k.hand(pm.x, pm.y, { dy: -30 });
  await new Promise((r) => (abrir = r));
  abrir = null;
  quitarMano();
  fase = 'abriendo';
  k.sfx('creak');
  k.haptic('suave');
  await new Promise((r) => k.to(R3.tapa.rotation, { x: -1.75, duration: 1.0, ease: 'power2.inOut', onComplete: r }));
  k.to(R3.tapa.position, { z: -3.4, y: 0.9, duration: 0.7, ease: 'power2.in', onComplete: () => (R3.tapa.visible = false) });
  // los engranajes arrancan
  k.sfx('windup');
  k.to(R3.giro, { vel: 1.4, duration: 1.2, ease: 'power2.in' });
  k.say('¡Arrancó! Tic, tac…');
  music.level(1);
  await k.wait(1700);
  // y la cámara se mete en el reloj
  k.sfx('swish');
  k.to(R3.giro, { vel: 6, duration: 1.4, ease: 'power2.in' });
  await new Promise((r) => k.to(R3.vista, { alto: 0.22, ancho: 0.15, tz: 0.02, duration: 1.5, ease: 'power3.in', onComplete: r }));
  k.juice.flash('#fff3dc', { alpha: 0.95, duration: 0.7 });
  R3.modo = 'dentro';
  fase = 'entrando';

  // ---------- Acto 2: adentro ----------
  await acts.go(1, { barrido: false, titulo: 'Adentro' });
  k.say('¿Y quiénes estaban adentro? ¡Nosotros! 🤍');
  k.sfx('hello');
  for (const s of [R3.gSpot, R3.bSpot]) k.fromTo(s.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'back.out(2)', delay: s === R3.bSpot ? 0.25 : 0 });
  await k.wait(900);
  const pp = pantallaPareja();
  k.fx.emit('corazon', pp.x, pp.y - 40, { n: 8, size: 16, spread: 50, up: 50 });
  await k.wait(1300);
  // la rueda empieza a girar y la cámara baja con ellos
  k.say('El reloj gira y nosotros corremos solitos, de la mano');
  k.sfx('rise');
  k.to(R3.adentro, { zoom: 1, sube: 0, duration: 2.2, ease: 'power2.inOut' });
  fase = 'carrera';
  c.v = 0;
  await k.wait(2400);

  // ---------- Acto 3: la carrera ----------
  await acts.go(2, { titulo: '¡A correr!' });
  k.say('Toca la pantalla para saltar ⭐ ¡Junta todas las estrellitas!');
  k.to(hud, { opacity: 1, duration: 0.4 });
  music.level(2);
  let quitarManoTuto = null;
  function frenarTuto() {
    esperandoTuto = true;
    k.to(tiempo, { escala: 0.05, duration: 0.35, ease: 'power2.out' });
    k.say('¡Un engranaje! Toca para saltar 👆');
    const p = pantallaPareja();
    quitarManoTuto = k.hand(p.x + 40, p.y + 40, { dy: -20 });
  }
  function soltarTuto() {
    esperandoTuto = false;
    tutorial = false;
    quitarManoTuto?.();
    k.to(tiempo, { escala: 1, duration: 0.25, ease: 'power2.in' });
    k.say('¡Eso! Los tornillos y engranajes se saltan; las estrellas altas, también');
  }

  const correr = () =>
    new Promise((r) => {
      alAcabar = r;
    });
  let intento = 1;
  let gane = false;
  for (;;) {
    await correr();
    // se frenan
    k.hush();
    await new Promise((r) => k.to(c, { corre: 0, duration: 0.9, onComplete: r }));
    c.v = 0;
    // ---------- Acto 4: ¿quién ganó? ----------
    if (intento === 1) await acts.go(3, { titulo: '¿Quién ganó?' });
    k.to(hud, { opacity: 0, duration: 0.3 });
    // se voltean hacia la cámara
    k.to(R3.orienta.rotation, { y: 0, duration: 0.8, ease: 'power2.inOut' });
    await k.wait(900);
    gane = mias >= TOTAL;
    await resultado();
    if (gane) break;
    // perdió: revancha o seguir
    const sigue = await revancha();
    if (sigue) break;
    // otra carrera
    intento++;
    R3.reiniciar();
    Object.assign(c, { S: 0, v: 0, y: 0, vy: 0, corre: 0, tropiezo: 0, mareo: 0, festejo: false });
    mias = 0;
    golpes = 0;
    tic = 0;
    pinta();
    k.to(R3.orienta.rotation, { y: Math.PI / 2 - 0.5, duration: 0.6, ease: 'power2.inOut' });
    await k.wait(650);
    k.say('¡Revancha! Esta vez, todas las estrellas ⭐');
    k.to(hud, { opacity: 1, duration: 0.3 });
    fase = 'carrera';
  }

  // Los marcadores sobre la cabeza de cada uno: primero ella, después él
  async function resultado() {
    const tag = (quien, p, lado) => {
      const el = k.el('div', 'd13-tag', k.root, `<small>${quien}</small><b>0</b>`);
      const pon = () => {
        const s = R3.toScreen(R3.cabeza(p));
        const ancho = el.offsetWidth;
        const x = lado < 0 ? s.x - 8 - ancho : s.x + 8;
        k.set(el, { left: Math.max(8, Math.min(k.size().w - ancho - 8, x)), top: s.y, yPercent: -100 });
      };
      pon();
      return { el, pon };
    };
    const ella = tag('Tú', R3.novia, -1);
    const el = tag('Yo', R3.novio, 1);
    const sigue = k.loop(() => (ella.pon(), el.pon()));
    k.say('A ver… ¿quién juntó más estrellas?');
    const contar = async (t, n, dur) => {
      k.fromTo(t.el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
      const o = { v: 0 };
      let antes = 0;
      await new Promise((r) =>
        k.to(o, {
          v: n,
          duration: dur,
          ease: 'power1.inOut',
          onUpdate: () => {
            const v = Math.round(o.v);
            if (v !== antes) {
              antes = v;
              k.note(72 + Math.min(24, v), { type: 'triangle', dur: 0.06, gain: 0.04 });
            }
            t.el.querySelector('b').textContent = `${v} ⭐`;
          },
          onComplete: r,
        })
      );
    };
    await contar(ella, mias, Math.min(2.2, 0.4 + mias * 0.06));
    await k.wait(500);
    await contar(el, MIAS, 1.6);
    await k.wait(600);
    const ganador = gane ? ella : el;
    ganador.el.classList.add('gana');
    k.juice.pop(ganador.el, { scale: 1.2 });
    c.festejo = true;
    const quien = gane ? R3.novia : R3.novio;
    const spot = gane ? R3.bSpot : R3.gSpot;
    // el que ganó salta de felicidad
    k.tl().to(spot.position, { y: 0.35, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 3 });
    if (quien.pose) k.tl().to(quien.pose, { kick: 1, duration: 0.2, yoyo: true, repeat: 3 });
    const otro = gane ? R3.novio : R3.novia;
    if (otro.pose) k.to(otro.pose, { lean: 1, look: 1, duration: 0.5 });
    const cs = R3.toScreen(R3.cabeza(quien));
    if (gane) {
      music.sting('final');
      k.sfx('confetti');
      k.say(`¡Felicidades! 🎉 Juntaste las ${TOTAL} y me ganaste`);
      k.juice.firma({ x: cs.x, y: cs.y, color: '#ffd36e', kinds: ['estrella', 'confeti', 'corazon'] });
      k.haptic('exito');
    } else {
      music.sting('giro');
      k.sfx('giggle');
      k.say('Jeje, vuélvelo a intentar… esta vez gané yo 😜');
      k.fx.emit('estrella', cs.x, cs.y, { n: 10, size: 14, spread: 40, up: 50 });
    }
    await k.wait(gane ? 4200 : 1800);
    sigue();
    k.tl().to([ella.el, el.el], { opacity: 0, duration: 0.4 }).call(() => (ella.el.remove(), el.el.remove()));
    c.festejo = false;
    if (otro.pose) k.to(otro.pose, { lean: 0, look: 0, duration: 0.4 });
  }

  function revancha() {
    const res = k.el(
      'div',
      'd13-res',
      k.root,
      `<p>Yo junté ${MIAS}. Para ganarme necesitas las ${TOTAL} 😏</p><div><button class="g-btn ghost" data-a="no">Seguir</button><button class="g-btn primary" data-a="si">Revancha 🔁</button></div>`
    );
    k.to(res, { opacity: 1, duration: 0.4 });
    return new Promise((r) => {
      const fin = (sigue) => {
        k.to(res, { opacity: 0, duration: 0.25, onComplete: () => res.remove() });
        r(sigue);
      };
      res.querySelector('[data-a="si"]').addEventListener('click', () => fin(false));
      res.querySelector('[data-a="no"]').addEventListener('click', () => fin(true));
    });
  }

  // Los relojes de verdad, los de la colección
  const real = k.el('div', 'd13-real', k.root);
  let visor = null;
  try {
    visor = await k.piece.viewer(real, { auto: 0.35, pitch: 0.2, distance: 0.9 });
  } catch (err) {
    console.warn('Sin visor de la pieza', err);
  }
  if (visor) {
    Object.assign(visor.canvas.style, { position: 'absolute', inset: '0' });
    k.to(R3.canvas, { opacity: 0, duration: 0.8 });
    k.to(real, { opacity: 1, duration: 0.8 });
    k.say('Y estos son los de verdad: ya están en tu colección ⌚');
    k.sfx('reveal');
    await k.wait(4200);
  }
  // Recuerdo para el 24: la carrera, con su marcador
  await k.souvenirCard({
    linea: `Tú ${mias} ⭐ · Yo ${MIAS} ⭐`,
    fondo: ['#2b1d3f', '#7a5aa6'],
    label: gane ? 'Dentro del reloj: ¡me ganaste!' : 'Dentro del reloj',
    dibujo: (g, S) => {
      // la esfera del reloj; las estrellitas grandes son las que ella juntó
      const cx = S * 0.36;
      const cy = S * 0.4;
      g.strokeStyle = 'rgba(255,233,180,.9)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(cx, cy, S * 0.26, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,248,232,.12)';
      g.fill();
      g.stroke();
      g.fillStyle = '#ffd36e';
      const llenas = Math.round((mias / TOTAL) * 12);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        g.beginPath();
        g.arc(cx + Math.cos(a) * S * 0.21, cy + Math.sin(a) * S * 0.21, i < llenas ? 6 : 2.5, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = '#fff3dc';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx, cy - S * 0.15);
      g.moveTo(cx, cy);
      g.lineTo(cx + S * 0.1, cy + S * 0.04);
      g.stroke();
    },
  });
  k.finish(
    gane
      ? {
          emoji: '🏆',
          title: '¡Me ganaste!',
          message: `${TOTAL} estrellas contra mis ${MIAS}. ¡Felicidades!\nDar vueltas contigo es mi forma favorita de pasar el tiempo.`,
          note: 'Dentro del reloj: se abre la tapa, la cámara entra y los novios corren de la mano dentro de la caja del reloj, que gira como una rueda de hámster. Con un toque saltan; él tiene todas las estrellas menos una, así que para ganarle hay que juntarlas todas.',
        }
      : {
          emoji: '😜',
          title: 'Esta vez gané yo',
          message: `${MIAS} a ${mias}. La revancha te espera cuando quieras.\nDar vueltas contigo es mi forma favorita de pasar el tiempo.`,
          note: 'Dentro del reloj: se abre la tapa, la cámara entra y los novios corren de la mano dentro de la caja del reloj, que gira como una rueda de hámster. Con un toque saltan; él tiene todas las estrellas menos una, así que para ganarle hay que juntarlas todas.',
        }
  );

  // Secreto: tocar 3 veces la corona hace correr las manecillas al revés
  let coronas = 0;
  function secretoCorona() {
    coronas++;
    k.material('metal').play(0.4);
    k.tl().to(R3.corona.rotation, { y: `-=${Math.PI / 2}`, duration: 0.25 });
    if (coronas === 3) {
      k.tl().to(R3.giro, { reves: -6, duration: 1.4, ease: 'power2.inOut' });
      k.say('Al revés llegas al día antes de conocernos… y no, gracias 😅');
      k.sfx('swish');
    }
  }
}

// ---------- Sin 3D ----------
async function plano(k) {
  k.say('Este reloj guarda algo adentro: nosotros dos, dando vueltas ⌚');
  await k.wait(3500);
  k.finish({
    emoji: '⏳',
    title: 'Dentro del reloj',
    message: 'Dar vueltas contigo es mi forma favorita de pasar el tiempo.',
    note: 'Versión sin 3D: el celular no pudo con la carrera dentro del reloj.',
  });
}
