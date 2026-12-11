// Día 22 · Dale cuerda — girar
// Una caja de música de verdad, en 3D: lacada, con molduras doradas, la tapa abierta con su espejo y, en la
// vitrina del frente, el cilindro con púas que pellizca el peine (la nota que suena también se ve).
// En la base giratoria está el novio (llegó el día 5), esperando junto a una cúpula vacía.
//   1) Ella gira la manivela en círculos: cada cuarto de vuelta suena la siguiente nota de "Estrellita".
//   2) Con la primera vuelta la cúpula sube y llega la novia (hoy se abre en la colección, junto a él).
//   3) Bailan. Ni muy lento (cabecean dormidos) ni muy rápido (se marean); con el ritmo justo él da pataditas
//      y ella alza el ramo.
//   4) Si mantiene el ritmo justo un rato, se juntan al frente, se toman de la mano y sus corazones se unen.
// Versión AAA (PLAN-AAA.md, día 22): la manivela tiene trinquete (un clic por diente, también en la vibración);
// al girar se tensa la cuerda en el indicador; con la cuerda llena ella suelta y la caja toca sola mientras los
// bailarines se lucen, y sobre esa melodía sus corazones se unen. Al final, las manillas de corazón en 3D.
// Secreto: girar al revés hace sonar la melodía al revés.
// Si el celular no puede con un segundo lienzo 3D, bailan dos figuritas planas.
import { buildDayPiece } from './model3d.js';
import { NOVIOS } from '../data/collection.js';

// PROVISIONAL: el mensaje final.
const MENSAJE = 'Dos bailarines, una canción y un corazón para los dos 💖';

// "Estrellita, ¿dónde estás?" (dominio público), en notas MIDI
const MELODIA = [
  72, 72, 79, 79, 81, 81, 79,
  77, 77, 76, 76, 74, 74, 72,
  79, 79, 77, 77, 76, 76, 74,
  79, 79, 77, 77, 76, 76, 74,
  72, 72, 79, 79, 81, 81, 79,
  77, 77, 76, 76, 74, 74, 72,
];

const ZONA_MIN = 4; // rad/s: velocidad justa
const ZONA_MAX = 9;
const LENTO = 2.5; // por debajo se duermen
const RAPIDO = 12; // por encima se marean
const ESCALA = 14; // rad/s al final del medidor
const VUELTAS_CUERDA = 9; // vueltas para llenar la cuerda (en el ritmo justo rinde más)
const DIENTES = 12; // dientes del trinquete por vuelta: un clic cada uno
const AUTO_W = 6.2; // rad/s cuando la caja toca sola
const MAREO = '\u{1F635}‍\u{1F4AB}'; // 😵‍💫
const HALF_PI = Math.PI / 2;
const NOVIO = NOVIOS.find((d) => d.type === 'groom');
const NOVIA = NOVIOS.find((d) => d.type === 'bride');

const norm = (d) => {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

// Arco del medidor (centro 130,105; radio 95) entre dos fracciones 0..1
const arcPath = (f0, f1) => {
  const p = (f) => {
    const a = Math.PI * (1 - f);
    return `${(130 + 95 * Math.cos(a)).toFixed(1)} ${(105 - 95 * Math.sin(a)).toFixed(1)}`;
  };
  return `M${p(f0)} A95 95 0 0 1 ${p(f1)}`;
};

// ---------- La caja de música en 3D ----------
// Medidas en unidades de los novios (cada uno mide ~0,84 en la colección).
const BOX = { w: 2.0, h: 0.74, d: 1.32 };
const TURN_R = 0.6; // base giratoria
const DANCE_R = 0.33; // dónde bailan
const PAIR_X = 0.26; // juntos al frente, como en su pedestal de la colección
const WIN = { w: 1.1, h: 0.36, y: -0.37, depth: 0.18 }; // vitrina del mecanismo
const NOTES = [...new Set(MELODIA)].sort((a, b) => a - b); // un diente del peine por nota
const TEETH = NOTES.length * 2 + 1; // con dientes de adorno entre medio

async function musicBox3D(k, el, { top, height }) {
  const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }, groom, bride] = await Promise.all([
    import('three'),
    import('three/addons/environments/RoomEnvironment.js'),
    import('three/addons/geometries/RoundedBoxGeometry.js'),
    buildDayPiece(22, NOVIO),
    buildDayPiece(22, NOVIA),
  ]);
  if (!k.alive) return null;
  const canvas = k.el('canvas', 'd22-gl', el);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return null;
  }
  const { w } = k.size();
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(w, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  const key = new THREE.DirectionalLight('#fff1e0', 2.1);
  key.position.set(-2.2, 4.5, 3.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 1, far: 12 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 4;
  const fill = new THREE.DirectionalLight('#ffd9e6', 0.7);
  fill.position.set(3, 1.5, 2);
  scene.add(key, fill, new THREE.HemisphereLight('#fff6ee', '#3a2230', 0.35));

  // Materiales
  const lacquer = new THREE.MeshPhysicalMaterial({ color: '#d0607f', roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.55 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e7c069', metalness: 1, roughness: 0.24 });
  const satin = new THREE.MeshPhysicalMaterial({ color: '#f7c3d2', roughness: 0.55, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.4 });
  const velvet = new THREE.MeshPhysicalMaterial({ color: '#a93a62', roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#ff9cc0'), sheenRoughness: 0.5 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a050', metalness: 1, roughness: 0.35 });
  const steel = new THREE.MeshStandardMaterial({ color: '#d9dde4', metalness: 1, roughness: 0.22 });
  const dark = new THREE.MeshStandardMaterial({ color: '#3b1b2e', roughness: 0.9 });
  const mirror = new THREE.MeshStandardMaterial({ color: '#fbe6f0', metalness: 1, roughness: 0.05 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false });
  const add = (geo, mat, parent = scene, { pos = [0, 0, 0], rot = [0, 0, 0], cast = true, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  };

  // Cuerpo, molduras y patas (la tapa del cuerpo queda en y = 0)
  add(new RoundedBoxGeometry(BOX.w, BOX.h, BOX.d, 4, 0.07), lacquer, scene, { pos: [0, -BOX.h / 2, 0] });
  for (const y of [-0.05, -BOX.h + 0.03]) add(new RoundedBoxGeometry(BOX.w + 0.06, 0.05, BOX.d + 0.06, 2, 0.02), gold, scene, { pos: [0, y, 0] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.SphereGeometry(0.08, 20, 14), gold, scene, { pos: [sx * (BOX.w / 2 - 0.16), -BOX.h - 0.04, sz * (BOX.d / 2 - 0.16)] });

  // Tapa abierta (bisagra atrás) con raso y un espejo ovalado
  const lid = new THREE.Group();
  lid.position.set(0, 0, -BOX.d / 2);
  lid.rotation.x = -1.86;
  scene.add(lid);
  add(new RoundedBoxGeometry(BOX.w, 0.07, BOX.d, 3, 0.03), lacquer, lid, { pos: [0, 0.035, BOX.d / 2] });
  add(new THREE.PlaneGeometry(BOX.w - 0.2, BOX.d - 0.2), satin, lid, { pos: [0, -0.002, BOX.d / 2], rot: [Math.PI / 2, 0, 0] });
  const oval = add(new THREE.CircleGeometry(0.42, 48), mirror, lid, { pos: [0, -0.006, BOX.d / 2], rot: [Math.PI / 2, 0, 0], cast: false });
  oval.scale.set(1.5, 1, 1);
  const ovalRim = add(new THREE.TorusGeometry(0.42, 0.022, 8, 64), gold, lid, { pos: [0, -0.008, BOX.d / 2], rot: [Math.PI / 2, 0, 0], cast: false });
  ovalRim.scale.set(1.5, 1, 1);

  // Base giratoria: aquí van los novios
  const table = new THREE.Group();
  scene.add(table);
  add(new THREE.CylinderGeometry(TURN_R, TURN_R, 0.05, 64), velvet, table, { pos: [0, 0.025, 0] });
  add(new THREE.TorusGeometry(TURN_R, 0.022, 8, 80), gold, table, { pos: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  add(new THREE.TorusGeometry(TURN_R * 0.55, 0.01, 6, 64), gold, table, { pos: [0, 0.052, 0], rot: [Math.PI / 2, 0, 0], cast: false });
  const spot = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.05, 0);
    table.add(g);
    return g;
  };
  const gSpot = spot(DANCE_R);
  const bSpot = spot(-DANCE_R);
  gSpot.add(groom.piece.group);
  bSpot.add(bride.piece.group);
  for (const p of [groom.piece, bride.piece])
    p.group.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true;
    });
  bride.piece.group.scale.setScalar(0.001);
  bride.piece.group.visible = false;
  const gp = groom.piece.pose;
  const bp = bride.piece.pose;
  // Él espera mirando la cúpula vacía
  if (gp) Object.assign(gp, { look: 1, lean: 0.5 });

  // La cúpula de ella (como en la colección): brilla porque alguien va a llegar
  const dome = new THREE.Group();
  dome.position.set(-DANCE_R, 0.05, 0);
  table.add(dome);
  const domeMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transparent: true, opacity: 0.42, depthWrite: false, emissive: new THREE.Color('#ff6fae'), emissiveIntensity: 0.6 });
  const domeGlass = add(new THREE.SphereGeometry(0.2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeMat, dome, { cast: false });
  domeGlass.scale.y = 1.7;
  add(new THREE.TorusGeometry(0.2, 0.012, 8, 48), gold, dome, { rot: [Math.PI / 2, 0, 0], cast: false });
  add(new THREE.SphereGeometry(0.03, 12, 10), gold, dome, { pos: [0, 0.35, 0], cast: false });

  // Vitrina del frente: el cilindro con púas y el peine
  const vit = new THREE.Group();
  vit.position.set(0, WIN.y, BOX.d / 2);
  scene.add(vit);
  add(new THREE.PlaneGeometry(WIN.w, WIN.h), dark, vit, { pos: [0, 0, 0.004], cast: false });
  const bar = (wd, ht, x, y) => add(new THREE.BoxGeometry(wd, ht, WIN.depth), gold, vit, { pos: [x, y, WIN.depth / 2] });
  bar(WIN.w + 0.08, 0.04, 0, WIN.h / 2 + 0.02);
  bar(WIN.w + 0.08, 0.04, 0, -WIN.h / 2 - 0.02);
  bar(0.04, WIN.h, WIN.w / 2 + 0.02, 0);
  bar(0.04, WIN.h, -WIN.w / 2 - 0.02, 0);
  add(new THREE.PlaneGeometry(WIN.w, WIN.h), glass, vit, { pos: [0, 0, WIN.depth], cast: false, receive: false });
  const cylLen = WIN.w - 0.22;
  const cylR = 0.07;
  const cyl = new THREE.Group();
  cyl.position.set(0, -0.08, WIN.depth * 0.5);
  vit.add(cyl);
  add(new THREE.CylinderGeometry(cylR, cylR, cylLen, 40), brass, cyl, { rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(cylR * 1.3, cylR * 1.3, 0.02, 32), brass, cyl, { pos: [(s * cylLen) / 2, 0, 0], rot: [0, 0, Math.PI / 2] });
  const toothX = (i) => -cylLen / 2 + 0.06 + (i / (TEETH - 1)) * (cylLen - 0.12);
  const toothOf = (m) => NOTES.indexOf(m) * 2 + 1;
  // Una púa por nota de la melodía: al girar, la que toca queda arriba, contra su diente del peine
  const pins = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.026, 6), steel, MELODIA.length);
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  MELODIA.forEach((m, i) => {
    const a = -(i / MELODIA.length) * Math.PI * 2;
    const dir = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    mtx.compose(new THREE.Vector3(toothX(toothOf(m)), 0, 0).addScaledVector(dir, cylR + 0.011), q, new THREE.Vector3(1, 1, 1));
    pins.setMatrixAt(i, mtx);
  });
  cyl.add(pins);
  // El peine: una barra con dientes de acero, más cortos los agudos
  const combY = 0.1;
  add(new THREE.BoxGeometry(cylLen + 0.04, 0.05, 0.06), brass, vit, { pos: [0, combY, WIN.depth * 0.5] });
  const teeth = [];
  for (let i = 0; i < TEETH; i++) {
    const len = combY - 0.025 - (cyl.position.y + cylR + 0.012);
    const tooth = new THREE.Group();
    tooth.position.set(toothX(i), combY - 0.025, WIN.depth * 0.5);
    vit.add(tooth);
    add(new THREE.BoxGeometry(0.03, len, 0.012), steel, tooth, { pos: [0, -len / 2, 0], cast: false });
    teeth.push({ g: tooth, v: 0 });
  }

  // Manivela en el costado derecho
  const crankAt = new THREE.Vector3(BOX.w / 2 + 0.13, WIN.y, 0.1);
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24), gold, scene, { pos: [BOX.w / 2 + 0.025, WIN.y, 0.1], rot: [0, 0, Math.PI / 2] });
  add(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 12), gold, scene, { pos: [BOX.w / 2 + 0.07, WIN.y, 0.1], rot: [0, 0, Math.PI / 2] });
  const crank = new THREE.Group();
  crank.position.copy(crankAt);
  scene.add(crank);
  add(new RoundedBoxGeometry(0.05, 0.38, 0.06, 2, 0.02), gold, crank, { pos: [0, 0.17, 0] });
  add(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 12), gold, crank, { pos: [0.06, 0.34, 0], rot: [0, 0, Math.PI / 2] });
  add(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#ff6b9a', roughness: 0.25, clearcoat: 1 }), crank, { pos: [0.13, 0.34, 0] });

  // Cámara: de frente, un poco desde arriba y a la derecha (para ver la manivela)
  const camera = new THREE.PerspectiveCamera(30, w / height, 0.1, 60);
  const target = new THREE.Vector3(0.14, 0.2, 0);
  const dir = new THREE.Vector3(0.3, 0.36, 1).normalize();
  const vfov = (camera.fov * Math.PI) / 180;
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const baseDist = Math.max(1.3 / Math.tan(hfov / 2), 1.15 / Math.tan(vfov / 2));
  const view = { dist: baseDist, ty: target.y };
  const place = () => {
    target.y = view.ty;
    camera.position.copy(target).addScaledVector(dir, view.dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  place();

  const tmp = new THREE.Vector3();
  const toScreen = (v) => {
    tmp.copy(v).project(camera);
    return { x: ((tmp.x + 1) / 2) * w, y: top + ((1 - tmp.y) / 2) * height };
  };
  const headOf = (piece) => (piece.figure ? piece.figure.head.localToWorld(new THREE.Vector3(0, 0.45, 0)) : piece.group.localToWorld(new THREE.Vector3(0, 0.9, 0)));
  const handsAt = () => table.localToWorld(new THREE.Vector3(0, 0.36, 0.24));

  let alive = true;
  k.cleanup(() => {
    alive = false;
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  });

  let danceSpin = 0;
  let mood = { nod: 0, wobble: 0, swing: 0 };
  return {
    is3d: true,
    piv: toScreen(crankAt),
    heads: () => [headOf(groom.piece), headOf(bride.piece)].map(toScreen),
    hands: () => toScreen(handsAt()),
    domeAt: () => toScreen(dome.localToWorld(new THREE.Vector3(0, 0.3, 0))),
    // Cada nota: el diente del peine vibra; con el ritmo justo, él da una patadita y ella alza el ramo
    pluck(m, i, dance) {
      const tooth = teeth[toothOf(m)];
      if (tooth) tooth.v = 1;
      if (!dance) return;
      const p = i % 2 ? gp : bp;
      if (p && (p !== bp || bride.piece.group.visible)) k.to(p, { kick: i % 2 ? 0.8 : 0.55, duration: 0.11, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' });
    },
    // La cúpula sube y llega ella
    async arrive() {
      k.to(domeMat, { emissiveIntensity: 1.4, duration: 0.25, yoyo: true, repeat: 1 });
      k.to(dome.position, { y: 1.3, duration: 0.7, ease: 'power2.in', delay: 0.2 });
      k.to(dome.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: 'power2.in', delay: 0.5 });
      bride.piece.group.visible = true;
      k.fromTo(bride.piece.group.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(2.2)', delay: 0.55 });
      k.fromTo(bride.piece.group.rotation, { y: -Math.PI }, { y: 0, duration: 0.9, ease: 'power3.out', delay: 0.55 });
      if (gp) k.to(gp, { look: 1, lean: 0.8, duration: 0.5, delay: 0.9 });
      if (bp) k.fromTo(bp, { look: 0 }, { look: 1, lean: 0.8, duration: 0.5, delay: 1.3 });
      await k.wait(1500);
      dome.visible = false;
    },
    // Al final: la base los deja al frente y se juntan de la mano
    async together() {
      const turn = Math.round(table.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      const spinBack = Math.round(danceSpin / (Math.PI * 2)) * Math.PI * 2;
      k.to(table.rotation, { y: turn, duration: 1.3, ease: 'power2.inOut' });
      k.to({ s: danceSpin }, { s: spinBack, duration: 1.3, ease: 'power2.inOut', onUpdate() { danceSpin = this.targets()[0].s; } });
      k.to(mood, { nod: 0, wobble: 0, swing: 0, duration: 0.6 });
      await k.wait(1100);
      k.to(gSpot.position, { x: PAIR_X, z: 0.2, duration: 0.9, ease: 'power2.inOut' });
      k.to(bSpot.position, { x: -PAIR_X, z: 0.2, duration: 0.9, ease: 'power2.inOut' });
      k.to(view, { dist: baseDist * 0.78, ty: 0.36, duration: 1.6, ease: 'power2.inOut' });
      const both = [gp, bp].filter(Boolean);
      k.to(both, { look: 1, lean: 0.5, hold: 0, duration: 0.6, delay: 0.3 });
      await k.wait(1000);
      k.to(both, { hold: 1, duration: 0.6 });
      await k.wait(700);
      k.to(both, { look: 0.25, lean: 1, duration: 0.8 });
    },
    // Cada cuadro: manivela, base, cilindro, peine y el ánimo de los dos
    frame(dt, t, s) {
      if (!alive) return;
      crank.rotation.x = -s.crank;
      if (!s.ending) {
        table.rotation.y = s.ang;
        danceSpin += s.spin * dt;
      }
      cyl.rotation.x = s.notePos * ((Math.PI * 2) / MELODIA.length);
      for (const th of teeth) {
        th.v = Math.max(0, th.v - dt * 3.2);
        th.g.rotation.x = Math.sin(t * 90) * 0.12 * th.v;
      }
      // el ánimo se acerca suave a lo que toca
      const goal = s.ending ? { nod: 0, wobble: 0, swing: 0 } : s.mood === 'sleep' ? { nod: 0.42, wobble: 0, swing: 0 } : s.mood === 'dizzy' ? { nod: 0, wobble: 1, swing: 0.4 } : { nod: 0, wobble: 0, swing: s.inZone ? 1 : 0.35 * Math.min(1, s.omega / ZONA_MIN) };
      const f = Math.min(1, dt * 4);
      if (!s.ending) for (const key of ['nod', 'wobble', 'swing']) mood[key] += (goal[key] - mood[key]) * f;
      for (const p of [gp, bp]) {
        if (!p) continue;
        p.nod = mood.nod;
        p.wobble = mood.wobble;
        p.swing = mood.swing;
        p.spin = danceSpin;
      }
      // mareados: se tambalean
      const sway = mood.wobble * Math.sin(t * 9) * 0.12;
      gSpot.rotation.z = sway;
      bSpot.rotation.z = -sway;
      groom.piece.update?.(t, 1);
      if (bride.piece.group.visible) bride.piece.update?.(t, 1);
      domeMat.emissiveIntensity = Math.max(domeMat.emissiveIntensity * 0.98, 0.6 + 0.4 * Math.sin(t * 3));
      place();
      renderer.render(scene, camera);
    },
  };
}

// Si no hay 3D: la caja plana de antes, con dos figuritas
function musicBox2D(k, { top, height }) {
  const { w } = k.size();
  const BW = Math.min(w * 0.6, 230);
  const BH = 150;
  const cx = w * 0.5 - 8;
  const boxT = top + height * 0.42;
  const RX = BW * 0.4;
  const RY = 46;
  k.css(`
    .d22-box { position:absolute; left:${cx - BW / 2}px; top:${boxT}px; width:${BW}px; height:${BH}px; border-radius:16px 16px 24px 24px;
      background:linear-gradient(180deg,#fde4d6 0%,#f4bfb4 45%,#e39ca0 100%); border:4px solid #d9a441; box-shadow:0 18px 30px rgba(10,0,10,.5); }
    .d22-stage { position:absolute; left:${cx - RX}px; top:${boxT - RY}px; width:${RX * 2}px; height:${RY * 2}px; border-radius:50%;
      background:radial-gradient(ellipse at 50% 35%, #fff8fb, #f8c9da 65%, #e99ab6); border:3px solid #d9a441; }
    .d22-dancer { position:absolute; left:0; top:0; font-size:54px; line-height:1; transform-origin:50% 100%; }
    .d22-crank2 { position:absolute; width:16px; height:16px; margin:-8px; border-radius:50%; background:#e2b955; }
    .d22-crank2 i { position:absolute; left:5px; bottom:8px; width:6px; height:40px; border-radius:3px; background:#d9a441; transform-origin:50% 100%; }
    .d22-crank2 i::after { content:''; position:absolute; left:-5px; top:-8px; width:16px; height:16px; border-radius:50%; background:#ff6b9a; }
  `);
  k.el('div', 'd22-box');
  k.el('div', 'd22-stage');
  const piv = { x: cx + BW / 2 + 16, y: boxT + BH / 2 };
  const crank = k.el('div', 'd22-crank2', k.root, '<i></i>');
  Object.assign(crank.style, { left: `${piv.x}px`, top: `${piv.y}px` });
  const arm = crank.firstChild;
  const dancers = ['🤵', '👰'].map((e) => ({ el: k.el('div', 'd22-dancer', k.root, e), x: 0, y: 0, s: 1 }));
  dancers[1].el.style.opacity = '0';
  let ending = false;
  return {
    is3d: false,
    piv,
    heads: () => dancers.map((d) => ({ x: d.x, y: d.y - 50 * d.s })),
    hands: () => ({ x: cx, y: boxT - 20 }),
    domeAt: () => ({ x: dancers[1].x, y: dancers[1].y - 30 }),
    pluck() {},
    async arrive() {
      k.to(dancers[1].el, { opacity: 1, duration: 0.6 });
      await k.wait(600);
    },
    async together() {
      ending = true;
      dancers.forEach((d, i) => k.to(d, { x: cx + (i ? -28 : 28), y: boxT + RY - 2, s: 1.05, duration: 1.2, ease: 'power2.inOut' }));
      await k.wait(1300);
    },
    frame(dt, t, s) {
      arm.style.transform = `rotate(${((s.crank * 180) / Math.PI).toFixed(1)}deg)`;
      const sway = s.mood === 'dizzy' ? Math.sin(t * 16) * 12 : 0;
      dancers.forEach((d, i) => {
        if (!ending) {
          const th = s.ang + i * Math.PI;
          const sn = Math.sin(th);
          d.x = cx + RX * Math.cos(th);
          d.y = boxT + RY * sn;
          d.s = 0.7 + 0.15 * (sn + 1);
        }
        d.el.style.transform = `translate(${d.x - 27}px, ${d.y - 60}px) scale(${d.s}) rotate(${i ? -sway : sway}deg)`;
        d.el.style.zIndex = d.y > boxT ? 4 : 2;
      });
    },
  };
}

export default async function (k) {
  const { clamp } = k;
  const { w, h } = k.size();
  const medT = h * 0.15;
  const progT = medT + 142;
  const stageTop = progT + 16;
  const stageH = h - stageTop;

  k.css(`
    .d22 { background: radial-gradient(120% 70% at 50% 0%, #5a2a52 0%, #2c1131 55%, #140719 100%); }
    .d22-gl { position:absolute; left:0; top:${stageTop}px; width:${w}px; height:${stageH}px; z-index:1; pointer-events:none; }
    .d22-zone { position:absolute; left:0; right:0; top:${h * 0.5}px; bottom:0; z-index:12; }
    .d22-meter { position:absolute; left:50%; top:${medT}px; width:260px; height:130px; margin-left:-130px; z-index:4; overflow:visible; }
    .d22-prog { position:absolute; left:16%; right:16%; top:${progT}px; height:10px; border-radius:6px; background:rgba(255,255,255,.16); overflow:hidden; z-index:4; }
    .d22-prog i { position:absolute; inset:0; transform-origin:0 50%; transform:scaleX(0); background:linear-gradient(90deg,#ff9cc0,#ffd166); }
    .d22-mood { position:absolute; left:12px; top:${stageTop + 6}px; z-index:6; font:800 22px var(--sans); color:#fff; white-space:nowrap;
      text-shadow:0 2px 6px rgba(0,0,0,.4); pointer-events:none; }
    .d22-hrt { position:relative; display:block; width:var(--s,12px); height:var(--s,12px); background:var(--c,#ff4f7e); transform:rotate(-45deg); }
    .d22-hrt::before, .d22-hrt::after { content:''; position:absolute; width:var(--s,12px); height:var(--s,12px); border-radius:50%; background:inherit; }
    .d22-hrt::before { top:calc(var(--s,12px) * -0.5); left:0; }
    .d22-hrt::after { top:0; left:calc(var(--s,12px) * 0.5); }
    .d22-fly { position:absolute; z-index:21; }
    .d22-medal { position:absolute; z-index:30; left:50%; top:50%; width:min(62vw,250px); height:min(62vw,250px); margin:calc(min(62vw,250px) / -2) 0 0 calc(min(62vw,250px) / -2);
      border-radius:50%; overflow:hidden; touch-action:none; opacity:0;
      background:radial-gradient(circle at 50% 40%, #fff0f6, #ffb3cf 78%); box-shadow:0 0 0 4px #fff, 0 0 40px rgba(255,140,190,.6); }
    .d22-cuerda { position:absolute; left:16%; top:${progT - 22}px; z-index:4; font:700 13px var(--sans); color:#f7d9e6; }
    .d22-big { position:absolute; width:60px; height:60px; z-index:20; display:grid; place-items:center; pointer-events:none;
      filter:drop-shadow(0 0 16px rgba(255,90,140,.9)); }
  `);

  // ---------- La caja (3D si se puede) ----------
  let box = null;
  try {
    box = await musicBox3D(k, k.root, { top: stageTop, height: stageH });
  } catch (err) {
    console.warn('Caja de música sin 3D', err);
  }
  if (!k.alive) return;
  box ??= musicBox2D(k, { top: stageTop, height: stageH });
  const piv = box.piv;
  const mood = k.el('div', 'd22-mood', k.root);

  // ---------- Medidor (arco) ----------
  k.root.insertAdjacentHTML(
    'beforeend',
    `<svg class="d22-meter" viewBox="0 0 260 130">
      <path d="${arcPath(0, 1)}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="14" stroke-linecap="round"/>
      <path d="${arcPath(ZONA_MIN / ESCALA, ZONA_MAX / ESCALA)}" fill="none" stroke="#7fe3a8" stroke-width="14" opacity=".8"/>
      <line class="d22-needle" x1="130" y1="105" x2="130" y2="25" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>
      <circle cx="130" cy="105" r="7" fill="#ffd166"/>
      <text x="34" y="128" text-anchor="middle" fill="#f7d9e6" font-size="14" font-weight="700">lento</text>
      <text x="226" y="128" text-anchor="middle" fill="#f7d9e6" font-size="14" font-weight="700">rápido</text>
    </svg>`
  );
  const meter = k.root.lastElementChild;
  const needle = meter.querySelector('.d22-needle');
  const prog = k.el('div', 'd22-prog', k.root, '<i></i>').firstChild;
  k.el('div', 'd22-cuerda', k.root, 'Cuerda 🎐');
  // la campanita cuando empieza a tocar sola
  const music2 = () => k.material('campana').play(0.4);

  // Zona de arrastre: la mitad de abajo de la pantalla
  const zone = k.el('div', 'd22-zone', k.root);

  // ---------- Estado ----------
  let idx = 0; // siguiente nota de la melodía
  let noteAcc = 0; // radianes acumulados para la próxima nota
  let crankRad = 0;
  let prev = null; // ángulo anterior del dedo alrededor de la manivela
  let moved = 0; // radianes girados desde el último cuadro
  let started = false;
  let arrived = false; // la novia ya llegó
  let ang = 0; // ángulo de la base giratoria
  let omega = 0; // velocidad suavizada (rad/s)
  let slowT = 0;
  let fastT = 0;
  let heartT = 0;
  let zoneSay = false;
  let cuerda = 0; // 0 floja, 1 llena
  let ratchet = 0; // radianes para el siguiente clic
  let dirBase = 0; // el sentido en que ella empezó a girar
  let alReves = false; // secreto
  let quieto = 0; // segundos sin girar (para saber que soltó)
  let sola = false; // la caja toca sola
  let solaNotas = 0;
  let llenaSay = false;
  let cur = ''; // estado actual: '', 'sleep' o 'dizzy'
  let zzzT = 0;
  let done = false;
  let ending = false;
  let stopHand = null;
  const inZone = () => omega >= ZONA_MIN && omega <= ZONA_MAX;

  // Bot de prueba (tools/bots/d22.mjs): dónde está la manivela
  k.root.__bot = { piv: () => piv };

  const setMood = (m) => {
    cur = m;
    mood.textContent = m === 'sleep' ? 'z z z' : m === 'dizzy' ? MAREO : '';
    if (m === 'sleep') k.say('¡Se duermen! Un poquito más rápido');
    else if (m === 'dizzy') {
      k.say('¡Se marean! Más despacio');
      k.buzz(15);
    } else k.say('¡Ahí van otra vez! 🎶');
  };

  // Con la primera vuelta de la manivela llega ella
  const arrive = async () => {
    arrived = true;
    k.say('¡Llegó ella! 💐');
    k.sfx('reveal');
    k.haptic('latido');
    const d = box.domeAt();
    k.wait(500).then(() => k.alive && k.fx.emit('chispa', d.x, d.y, { n: 18, colors: ['#ffd27a', '#ffc9dc', '#fff3c4'], size: 18, spread: 90, up: 50 }));
    await box.arrive();
    if (!k.alive || done) return;
    k.sfx('hello');
    await k.wait(900);
    if (!done && !cur) k.say('Ahora sí: a bailar 🎶');
  };

  // Final: se juntan al frente, se toman de la mano y sus corazones se unen en uno
  const endShow = async () => {
    if (done) return;
    done = true;
    ending = true;
    cur = '';
    mood.textContent = '';
    k.say('¡Bailamos! 💖');
    await box.together();
    if (!k.alive) return;
    const hands = box.hands();
    k.sfx('tie');
    k.haptic('exito');
    k.fx.emit('chispa', hands.x, hands.y, { n: 16, colors: ['#ffd27a', '#fff3c4'], size: 18, spread: 60, up: 30 });
    await k.wait(900);
    const [ha, hb] = box.heads();
    const mid = { x: (ha.x + hb.x) / 2, y: Math.min(ha.y, hb.y) - 62 };
    [ha, hb].forEach((c) => {
      const f = k.el('div', 'd22-hrt d22-fly', k.root);
      f.style.setProperty('--s', '12px');
      f.style.left = `${c.x - 6}px`;
      f.style.top = `${c.y - 6}px`;
      k.to(f, { left: mid.x - 6, top: mid.y - 6, duration: 0.9, ease: 'power2.in', onComplete: () => f.remove() });
    });
    await k.wait(900);
    const big = k.el('div', 'd22-big', k.root, '<div class="d22-hrt" style="--s:44px;--c:#ff3d6e"></div>');
    big.style.left = `${mid.x - 30}px`;
    big.style.top = `${mid.y - 30}px`;
    k.tl()
      .fromTo(big, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
      .to(big, { scale: 1.12, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    k.sfx('heartSend');
    k.buzz([20, 40, 20]);
    k.burst(mid.x, mid.y, { chars: ['💖', '✨', '💗'], n: 16, spread: 130, up: 90, size: 22, dur: 1.4 });
    k.juice.firma({ x: mid.x, y: mid.y, color: '#ff9cc0', kinds: ['corazon', 'brillo'] });
    k.coro([72, 76, 79], { dur: 3, gain: 0.04 });
    await k.wait(3200);
    if (!k.alive) return;
    k.to([meter, prog.parentNode], { opacity: 0, duration: 0.5 });

    // La pieza: las manillas de corazón en el visor 3D
    const medal = k.el('div', 'd22-medal');
    let visor = null;
    try {
      visor = await k.piece.viewer(medal, { auto: 0.6, pitch: 0.2, distance: 0.95 });
    } catch (err) {
      console.warn('Sin visor 3D', err);
    }
    if (visor) {
      k.fromTo(medal, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' });
      k.say('Las manillas de corazón, ya en tu colección 💞', { keep: false });
      await k.wait(3800);
      await k.to(medal, { opacity: 0, duration: 0.5 });
    }
    medal.remove();

    // Recuerdo para el 24: los dos corazones unidos
    await k.souvenirCard({
      linea: 'Dale cuerda · 22 dic',
      fondo: ['#5a2a52', '#ffb3cf'],
      tinta: '#5a2a52',
      dibujo: (g, S) => {
        const corazon = (x, y, r, col) => {
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(x, y + r * 0.9);
          g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
          g.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
          g.fill();
        };
        corazon(S * 0.38, S * 0.36, S * 0.16, '#ff4f7e');
        corazon(S * 0.62, S * 0.36, S * 0.16, '#ff9cc0');
        g.strokeStyle = '#ffd166';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(S / 2, S * 0.36, S * 0.3, 0.2 * Math.PI, 0.8 * Math.PI);
        g.stroke();
      },
    });

    k.finish({
      emoji: '💖',
      title: 'Bailamos',
      message: `${MENSAJE}\nLa prometida ya está en tu colección, junto a él 💐`,
      note: 'La caja de música en 3D: la manivela tiene trinquete (un clic por diente) y gira el cilindro con púas, que pellizca su diente del peine. El novio llegó el día 5 y la prometida llega hoy, con la primera vuelta. Al girar se tensa la cuerda; llena, ella suelta y la caja toca sola mientras bailan, y sus corazones se unen. Al final, las manillas en 3D. Secreto: girar al revés suena al revés. Faltan los textos reales (22a–22b).',
    });
  };

  // ---------- Control: girar la manivela ----------
  k.drag(zone, {
    start: (p) => {
      prev = Math.atan2(p.y - piv.y, p.x - piv.x);
    },
    move: (p) => {
      const a = Math.atan2(p.y - piv.y, p.x - piv.x);
      if (prev === null) {
        prev = a;
        return;
      }
      const ds = norm(a - prev);
      const d = Math.abs(ds);
      prev = a;
      if (d > 1.2 || done || sola) return; // salto del dedo: no cuenta
      if (d > 0.02) quieto = 0;
      // el sentido en que empezó es "hacia adelante"; al revés suena la melodía al revés (secreto)
      if (!dirBase && d > 0.05) dirBase = Math.sign(ds);
      const reves = dirBase && Math.sign(ds) === -dirBase && d > 0.01;
      if (reves && !alReves && arrived) {
        alReves = true;
        k.juice.float('¡Al revés! 🙃', piv.x - 60, piv.y - 40, { color: '#ffd166', size: 20 });
      }
      moved += d;
      crankRad += reves ? -d : d;
      noteAcc += d;
      // el trinquete: un clic por diente
      ratchet += d;
      while (ratchet >= (Math.PI * 2) / DIENTES) {
        ratchet -= (Math.PI * 2) / DIENTES;
        k.material('metal').play(cuerda >= 1 ? 0.08 : 0.16 + cuerda * 0.1);
        k.haptic('clic');
      }
      // la cuerda se tensa (más en el ritmo justo), solo hacia adelante y cuando ya llegó ella
      if (arrived && !reves && cuerda < 1) {
        cuerda = Math.min(1, cuerda + (d / (Math.PI * 2 * VUELTAS_CUERDA)) * (inZone() ? 1.4 : 0.7));
        if (cuerda >= 1 && !llenaSay) {
          llenaSay = true;
          k.sfx('locked');
          k.haptic('golpe');
          k.say('¡Cuerda llena! Suelta y escucha 🎶', { keep: true });
        }
      }
      while (noteAcc >= HALF_PI) {
        noteAcc -= HALF_PI;
        const m = MELODIA[idx];
        k.tine(m, { gain: 0.09, decay: 1.1 });
        box.pluck(m, idx, arrived && inZone());
        idx = reves ? (idx - 1 + MELODIA.length) % MELODIA.length : (idx + 1) % MELODIA.length;
        if (!arrived && idx >= 4) arrive();
      }
    },
    end: () => {
      prev = null;
    },
  });

  k.say('Gira la manivela en círculos 🎶');
  // Si en 4 s no ha girado, una manito muestra el gesto
  k.wait(4000).then(() => {
    if (!started && !done) stopHand = k.hand(piv.x - 16, piv.y + 34, { dx: 26, dy: -30, icon: '👆' });
  });

  // ---------- Simulación ----------
  k.loop((dt, t) => {
    const inst = moved / Math.max(dt, 0.001);
    moved = 0;
    if (sola) {
      // la caja toca sola: el cilindro gira con la cuerda, que se va aflojando
      const w0 = cuerda > 0.15 ? AUTO_W : AUTO_W * (0.4 + cuerda * 4);
      omega += (w0 - omega) * Math.min(1, dt * 3);
      cuerda = Math.max(0, cuerda - dt / 26);
      noteAcc += omega * dt;
      while (noteAcc >= HALF_PI) {
        noteAcc -= HALF_PI;
        const m = MELODIA[idx];
        k.tine(m, { gain: 0.09, decay: 1.3 });
        box.pluck(m, idx, true);
        idx = (idx + 1) % MELODIA.length;
        solaNotas++;
        // a mitad de la melodía se juntan y sus corazones se unen, sobre la música que sigue sola
        if (solaNotas === 21) endShow();
        if (solaNotas >= MELODIA.length) {
          sola = false;
          omega = 0;
        }
      }
    } else if (dt > 0) omega += (Math.min(inst, 30) - omega) * Math.min(1, dt * 5);
    quieto += dt;
    // cuerda llena y ella soltó: toca sola
    if (cuerda >= 1 && !sola && !done && quieto > 0.6) {
      sola = true;
      k.hush();
      k.say('Mira cómo bailan solos 💃🕺', { keep: false });
      music2();
      k.haptic('exito');
    }

    if (!started && omega > 0.5) {
      started = true;
      stopHand?.();
      stopHand = null;
    }

    // Hasta que llega ella no cuenta el ritmo: primero la tiene que traer
    if (started && arrived && !done && !sola) {
      slowT = omega < LENTO ? slowT + dt : 0;
      fastT = omega > RAPIDO ? fastT + dt : 0;
      const want = fastT > 0.4 ? 'dizzy' : slowT > 1 ? 'sleep' : '';
      if (want !== cur) setMood(want);
      if (cur === 'sleep') {
        zzzT += dt;
        if (zzzT > 1.1) {
          zzzT = 0;
          const [a] = box.heads();
          k.burst(a.x + 16, a.y - 10, { chars: ['z'], n: 1, spread: 22, up: 50, size: 20, dur: 1.6, colors: ['#cfe6ff'] });
        }
      }
      if (inZone()) {
        if (!zoneSay) {
          zoneSay = true;
          k.say('¡Así, justo bien! 💖');
        }
        heartT += dt;
        if (heartT > 0.5) {
          heartT = 0;
          const c = box.heads()[Math.random() < 0.5 ? 0 : 1];
          k.burst(c.x, c.y - 8, { chars: ['♥', '💗'], n: 1, spread: 26, up: 50, size: 18, colors: ['#ff7aa8'] });
        }
      }
    }

    // La base gira según la velocidad; ellos también dan vueltitas mientras bailan
    if (!ending) ang += omega * 0.5 * dt;
    box.frame(dt, t, {
      crank: crankRad,
      ang,
      spin: arrived && !ending ? omega * (sola ? 0.5 : 0.35) : 0,
      notePos: idx + noteAcc / HALF_PI,
      mood: sola ? '' : cur,
      omega,
      inZone: arrived && (sola || inZone()),
      ending,
    });

    // Medidor y barra de progreso
    const f = clamp(omega / ESCALA, 0, 1);
    const a = Math.PI * (1 - f);
    needle.setAttribute('x2', (130 + 80 * Math.cos(a)).toFixed(1));
    needle.setAttribute('y2', (105 - 80 * Math.sin(a)).toFixed(1));
    prog.style.transform = `scaleX(${clamp(cuerda, 0, 1)})`;
  });
}
