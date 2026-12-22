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
// El control es una manivela grande de frente, abajo y al centro (la del costado de la caja se mueve con ella):
//   · la perilla va pegada al dedo, y el aro que la rodea se llena con la cuerda y se pone verde al ritmo justo;
//   · también sirve girar en cualquier otra parte de la pantalla, hacer círculos chiquitos o dar toquecitos;
//   · al soltar sigue girando un poco con el impulso, así que no hay que hacerlo todo sin levantar el dedo.
// Secreto: girar al revés hace sonar la melodía al revés (la cuerda se llena igual).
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

const ZONA_MIN = 2.6; // rad/s: velocidad justa (menos de media vuelta por segundo ya sirve)
const ZONA_MAX = 10.5;
const LENTO = 1.2; // por debajo se duermen
const RAPIDO = 14; // por encima se marean
const VUELTAS_CUERDA = 10; // vueltas para llenar la cuerda (en el ritmo justo rinde más)
const IMPULSO = 5.5; // rad/s que da un toquecito
const FRENO = 1.5; // qué tan rápido se frena al soltarla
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

// ---------- La caja de música en 3D ----------
// Medidas en unidades de los novios (cada uno mide ~0,84 en la colección).
const BOX = { w: 2.0, h: 0.74, d: 1.32 };
const TURN_R = 0.6; // base giratoria
const DANCE_R = 0.33; // dónde bailan
const PAIR_X = 0.26; // juntos al frente, como en su pedestal de la colección
const WIN = { w: 1.1, h: 0.36, y: -0.37, depth: 0.18 }; // vitrina del mecanismo
const NOTES = [...new Set(MELODIA)].sort((a, b) => a - b); // un diente del peine por nota
const TEETH = NOTES.length * 2 + 1; // con dientes de adorno entre medio

async function musicBox3D(k, el, { top, height, full, dial }) {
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
  renderer.setSize(w, full, false); // la caja arriba y la manivela grande abajo, en el mismo lienzo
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

  // La manivela grande, de frente: es la que ella gira. Va en su propia escena (el aro mide 1 de radio).
  const dScene = new THREE.Scene();
  dScene.environment = envTex;
  const dKey = new THREE.DirectionalLight('#fff1e0', 2.2);
  dKey.position.set(-1.6, 2.6, 4);
  dKey.castShadow = true;
  dKey.shadow.mapSize.set(512, 512);
  Object.assign(dKey.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 1, far: 8 });
  dKey.shadow.bias = -0.0006;
  dKey.shadow.radius = 4;
  dScene.add(dKey, new THREE.HemisphereLight('#fff6ee', '#3a2230', 0.35));
  const face = [Math.PI / 2, 0, 0]; // los cilindros, de cara a la cámara
  add(new THREE.CylinderGeometry(0.9, 0.93, 0.12, 72), lacquer, dScene, { pos: [0, 0, -0.06], rot: face });
  add(new THREE.TorusGeometry(0.9, 0.035, 10, 96), gold, dScene);
  add(new THREE.TorusGeometry(0.44, 0.012, 8, 72), gold, dScene, { pos: [0, 0, 0.005], cast: false });
  const big = new THREE.Group();
  dScene.add(big);
  // el trinquete: una rueda con sus dientes, que gira con el brazo
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 48), brass, big, { pos: [0, 0, 0.05], rot: face });
  for (let i = 0; i < DIENTES; i++) {
    const a = (i / DIENTES) * Math.PI * 2;
    add(new THREE.BoxGeometry(0.08, 0.07, 0.06), brass, big, { pos: [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0.05], rot: [0, 0, a] });
  }
  add(new RoundedBoxGeometry(0.86, 0.15, 0.08, 3, 0.035), gold, big, { pos: [0.31, 0, 0.16] });
  add(new THREE.CylinderGeometry(0.13, 0.15, 0.14, 40), gold, big, { pos: [0, 0, 0.19], rot: face });
  const knob = new THREE.Group();
  knob.position.set(0.66, 0, 0.2);
  big.add(knob);
  const knobMat = new THREE.MeshPhysicalMaterial({ color: '#ff5c90', roughness: 0.25, clearcoat: 1, emissive: new THREE.Color('#ff4f86'), emissiveIntensity: 0 });
  add(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 32), gold, knob, { pos: [0, 0, 0.05], rot: face });
  add(new THREE.SphereGeometry(0.21, 36, 24), knobMat, knob, { pos: [0, 0, 0.2] });
  const DIAL_HALF = 1.24; // lo que se ve desde el centro, en radios
  const dCam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
  dCam.position.z = DIAL_HALF / Math.tan((12 * Math.PI) / 180);
  const dSide = dial.r * DIAL_HALF * 2;
  const dView = [dial.x - dSide / 2, full - (dial.y - top) - dSide / 2, dSide, dSide];
  renderer.autoClear = false;

  // Cámara: de frente, un poco desde arriba y a la derecha (para ver la manivela)
  const camera = new THREE.PerspectiveCamera(30, w / height, 0.1, 60);
  const target = new THREE.Vector3(0.14, 0.2, 0);
  const dir = new THREE.Vector3(0.3, 0.36, 1).normalize();
  const vfov = (camera.fov * Math.PI) / 180;
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
  const baseDist = Math.max(1.36 / Math.tan(hfov / 2), 1.36 / Math.tan(vfov / 2));
  // se encuadra en la parte de arriba, pero se dibuja hasta el fondo: si se acerca, la caja no sale cortada
  const view = { dist: baseDist, ty: target.y, baja: 0 }; // baja: píxeles que se corre la caja hacia abajo
  const place = () => {
    camera.setViewOffset(w, height, 0, -view.baja, w, full);
    target.y = view.ty;
    camera.position.copy(target).addScaledVector(dir, view.dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };
  place();

  const tmp = new THREE.Vector3();
  const toScreen = (v) => {
    tmp.copy(v).project(camera);
    return { x: ((tmp.x + 1) / 2) * w, y: top + ((1 - tmp.y) / 2) * full };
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
      // la manivela grande ya hizo lo suyo: se retira para dejarles el escenario
      k.to(dScene.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.5, ease: 'back.in(1.6)', onComplete: () => (dScene.visible = false) });
      k.to(table.rotation, { y: turn, duration: 1.3, ease: 'power2.inOut' });
      k.to({ s: danceSpin }, { s: spinBack, duration: 1.3, ease: 'power2.inOut', onUpdate() { danceSpin = this.targets()[0].s; } });
      k.to(mood, { nod: 0, wobble: 0, swing: 0, duration: 0.6 });
      await k.wait(1100);
      k.to(gSpot.position, { x: PAIR_X, z: 0.2, duration: 0.9, ease: 'power2.inOut' });
      k.to(bSpot.position, { x: -PAIR_X, z: 0.2, duration: 0.9, ease: 'power2.inOut' });
      k.to(view, { dist: baseDist * 0.78, ty: 0.36, baja: (full - height) * 0.45, duration: 1.6, ease: 'power2.inOut' });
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
      big.rotation.z = HALF_PI - s.crank;
      const grip = knob.scale.x + ((s.grip ? 1.14 : 1) - knob.scale.x) * Math.min(1, dt * 14);
      knob.scale.setScalar(grip);
      knobMat.emissiveIntensity = (grip - 1) * 2.4;
      renderer.clear();
      renderer.setViewport(0, 0, w, full);
      renderer.render(scene, camera);
      if (dScene.visible) {
        renderer.clearDepth();
        renderer.setViewport(...dView);
        renderer.render(dScene, dCam);
      }
    },
  };
}

// Si no hay 3D: la caja plana de antes, con dos figuritas
function musicBox2D(k, { top, height, dial }) {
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
    .d22-disco { position:absolute; left:${dial.x - dial.r * 0.92}px; top:${dial.y - dial.r * 0.92}px; width:${dial.r * 1.84}px; height:${dial.r * 1.84}px; border-radius:50%; z-index:2;
      background:radial-gradient(circle at 40% 30%, #f7a9c0, #c9587a); border:4px solid #e2b955; box-sizing:border-box; }
    .d22-disco i { position:absolute; left:50%; bottom:50%; width:14px; height:${dial.r * 0.66}px; margin-left:-7px; border-radius:7px; background:#e2b955; transform-origin:50% 100%; }
    .d22-disco i::after { content:''; position:absolute; left:-14px; top:-20px; width:42px; height:42px; border-radius:50%; background:radial-gradient(circle at 35% 30%, #ffb0c9, #ff4f86); }
  `);
  k.el('div', 'd22-box');
  k.el('div', 'd22-stage');
  const piv = { x: cx + BW / 2 + 16, y: boxT + BH / 2 };
  const crank = k.el('div', 'd22-crank2', k.root, '<i></i>');
  Object.assign(crank.style, { left: `${piv.x}px`, top: `${piv.y}px` });
  const arms = [crank.firstChild, k.el('div', 'd22-disco', k.root, '<i></i>').firstChild];
  const dancers = ['🤵', '👰'].map((e) => ({ el: k.el('div', 'd22-dancer', k.root, e), x: 0, y: 0, s: 1 }));
  dancers[1].el.style.opacity = '0';
  let ending = false;
  return {
    is3d: false,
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
      k.to(arms[1].parentNode, { opacity: 0, duration: 0.5 });
      dancers.forEach((d, i) => k.to(d, { x: cx + (i ? -28 : 28), y: boxT + RY - 2, s: 1.05, duration: 1.2, ease: 'power2.inOut' }));
      await k.wait(1300);
    },
    frame(dt, t, s) {
      for (const arm of arms) arm.style.transform = `rotate(${((s.crank * 180) / Math.PI).toFixed(1)}deg)`;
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
  // Arriba la caja; abajo, al centro y al alcance del pulgar, la manivela grande
  const R = clamp(Math.min(w * 0.28, h * 0.145), 72, 124);
  const dial = { x: w / 2, y: h - R * 1.24 - Math.min(14, h * 0.015), r: R };
  const stageTop = 54;
  const stageH = dial.y - R * 1.12 - stageTop;
  const full = h - stageTop;

  k.css(`
    .d22 { background: radial-gradient(120% 70% at 50% 0%, #5a2a52 0%, #2c1131 55%, #140719 100%); }
    .d22-gl { position:absolute; left:0; top:${stageTop}px; width:${w}px; height:${full}px; z-index:1; pointer-events:none; }
    .d22-zone { position:absolute; inset:0; z-index:12; touch-action:none; cursor:grab; }
    .d22-zone:active { cursor:grabbing; }
    .d22-aro { position:absolute; left:${dial.x - R * 1.24}px; top:${dial.y - R * 1.24}px; width:${R * 2.48}px; height:${R * 2.48}px; z-index:4; overflow:visible; pointer-events:none; }
    .d22-aro path, .d22-aro circle { fill:none; stroke-linecap:round; }
    .d22-pista { stroke:rgba(255,255,255,.17); stroke-width:10; transition:stroke .3s; }
    .d22-aro.bien .d22-pista { stroke:rgba(127,227,168,.55); }
    .d22-lleno { stroke:url(#d22-g); stroke-width:10; }
    .d22-aro.bien .d22-lleno { filter:drop-shadow(0 0 5px rgba(255,209,102,.9)); }
    .d22-flecha { stroke:#fff; stroke-width:4; stroke-linejoin:round; }
    .d22-flechas { opacity:.9; transition:opacity .5s; }
    .d22-aro.ya .d22-flechas { opacity:0; }
    .d22-dedo { position:absolute; left:0; top:0; z-index:13; font-size:46px; line-height:1; pointer-events:none; opacity:0; transition:opacity .3s; filter:drop-shadow(0 4px 8px rgba(0,0,0,.45)); }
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
    .d22-big { position:absolute; width:60px; height:60px; z-index:20; display:grid; place-items:center; pointer-events:none;
      filter:drop-shadow(0 0 16px rgba(255,90,140,.9)); }
  `);

  // ---------- La caja (3D si se puede) ----------
  let box = null;
  try {
    box = await musicBox3D(k, k.root, { top: stageTop, height: stageH, full, dial });
  } catch (err) {
    console.warn('Caja de música sin 3D', err);
  }
  if (!k.alive) return;
  box ??= musicBox2D(k, { top: stageTop, height: stageH, dial });
  const mood = k.el('div', 'd22-mood', k.root);

  // ---------- El aro de la cuerda, alrededor de la manivela ----------
  const flecha = (g) => `<path class="d22-flecha" transform="rotate(${g}) translate(0 -108)" d="M-4 -5 L3 0 L-4 5"/>`;
  k.root.insertAdjacentHTML(
    'beforeend',
    `<svg class="d22-aro" viewBox="-124 -124 248 248" aria-hidden="true">
      <defs><linearGradient id="d22-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#ff7fae"/></linearGradient></defs>
      <circle class="d22-pista" r="108"/>
      <circle class="d22-lleno" r="108" pathLength="100" stroke-dasharray="0 200" transform="rotate(-90)" opacity="0"/>
      <g class="d22-flechas">${[22, 34, 46, 142, 154, 166, 262, 274, 286].map(flecha).join('')}</g>
    </svg>`
  );
  const aro = k.root.lastElementChild;
  const lleno = aro.querySelector('.d22-lleno');
  const dedo = k.el('div', 'd22-dedo', k.root, '👆');
  // la campanita cuando empieza a tocar sola
  const music2 = () => k.material('campana').play(0.4);

  // Zona de arrastre: toda la pantalla (aunque no le atine a la manivela, sirve)
  const zone = k.el('div', 'd22-zone', k.root);

  // ---------- Estado ----------
  let idx = 0; // siguiente nota de la melodía
  let noteAcc = 0; // radianes acumulados para la próxima nota
  let notas = 0; // cuántas han sonado
  let crankRad = 0; // hacia dónde va la manivela (0 = arriba, a favor del reloj)
  let crankVis = 0; // la que se dibuja: la sigue suave
  let toque = null; // el dedo que está girando (null si no hay)
  let vel = 0; // impulso con el que sigue sola al soltarla (rad/s, con signo)
  let sentido = 1; // último sentido de giro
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
  let neto = 0; // lo girado al comienzo, para saber cuál es su sentido
  let dirBase = 0; // el sentido en que ella empezó a girar
  let contra = 0; // radianes seguidos en contra de ese sentido
  let reves = false;
  let alReves = false; // secreto
  let quieto = 1.8; // segundos sin girar (la primera muestra del gesto sale pronto)
  let guia = -1; // avance de la muestra del gesto (-1 si no se está mostrando)
  let llenaT = 0;
  let jugando = 0; // segundos dándole cuerda (si se demora, rinde más)
  let sola = false; // la caja toca sola
  let solaNotas = 0;
  let llenaSay = false;
  let cur = ''; // estado actual: '', 'sleep' o 'dizzy'
  let zzzT = 0;
  let done = false;
  let ending = false;
  const inZone = () => omega >= ZONA_MIN && omega <= ZONA_MAX;

  // Bot de prueba (tools/bots/d22.mjs): dónde está la manivela
  k.root.__bot = { piv: () => dial, estado: () => ({ cuerda, omega, notas, crankRad, crankVis, reves, sola, cur }) };

  const setMood = (m) => {
    cur = m;
    mood.textContent = m === 'sleep' ? 'z z z' : m === 'dizzy' ? MAREO : '';
    if (m === 'sleep') k.say('Se están durmiendo… dale otra vueltica 😴');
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
    if (!done && !cur && !sola && cuerda < 1) k.say('Sigue girando hasta llenar el aro 🎶');
  };

  // Final: se juntan al frente, se toman de la mano y sus corazones se unen en uno
  const endShow = async () => {
    if (done) return;
    done = true;
    ending = true;
    cur = '';
    mood.textContent = '';
    k.say('¡Bailamos! 💖');
    k.to(aro, { opacity: 0, duration: 0.4 });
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
      note: 'La caja de música en 3D: la manivela tiene trinquete (un clic por diente) y gira el cilindro con púas, que pellizca su diente del peine. El novio llegó el día 5 y la prometida llega hoy, con la primera vuelta. Al girar se tensa la cuerda; llena, ella suelta y la caja toca sola mientras bailan, y sus corazones se unen. Al final, las manillas en 3D. La manivela grande de abajo se gira pegada al dedo, en cualquier parte de la pantalla o con toquecitos, y sigue con el impulso al soltarla. Secreto: girar al revés suena al revés. Faltan los textos reales (22a–22b).',
    });
  };

  // ---------- Control: girar la manivela ----------
  // Todo lo que gira la manivela (el dedo o el impulso) pasa por aquí
  const avanzar = (ds) => {
    const d = Math.abs(ds);
    if (!d || done || sola || cuerda >= 1) return;
    const sg = Math.sign(ds);
    sentido = sg;
    moved += d;
    if (d > 0.004) quieto = 0;
    // El sentido en que empezó es "hacia adelante". Hay que girar un buen tramo en contra para que cuente como
    // al revés (secreto): un temblor o un reacomodo del dedo no.
    if (!dirBase) {
      neto += ds;
      if (Math.abs(neto) > 0.6) dirBase = Math.sign(neto);
    } else if (sg === dirBase) {
      contra = 0;
      reves = false;
    } else {
      contra += d;
      if (contra > 2.2) reves = true;
    }
    if (reves && !alReves && arrived) {
      alReves = true;
      k.juice.float('¡Al revés! 🙃', dial.x, dial.y - R * 1.3, { color: '#ffd166', size: 20 });
    }
    // el trinquete: un clic por diente
    ratchet += d;
    while (ratchet >= (Math.PI * 2) / DIENTES) {
      ratchet -= (Math.PI * 2) / DIENTES;
      k.material('metal').play(0.16 + cuerda * 0.1);
      k.haptic('clic');
    }
    // la cuerda se tensa siempre que gire; en el ritmo justo rinde más, a lo loco menos, y si se está demorando ayuda
    const ayuda = 1 + clamp((jugando - 20) / 20, 0, 1.5);
    cuerda = Math.min(1, cuerda + (d / (Math.PI * 2 * VUELTAS_CUERDA)) * (inZone() ? 1.3 : omega > RAPIDO ? 0.4 : 0.9) * ayuda);
    noteAcc += d;
    while (noteAcc >= HALF_PI) {
      noteAcc -= HALF_PI;
      const m = MELODIA[idx];
      k.tine(m, { gain: 0.09, decay: 1.1 });
      box.pluck(m, idx, arrived && inZone());
      idx = reves ? (idx - 1 + MELODIA.length) % MELODIA.length : (idx + 1) % MELODIA.length;
      notas++;
      if (!arrived && notas >= 4) arrive();
    }
    if (cuerda >= 1 && !llenaSay) {
      llenaSay = true;
      vel = 0;
      k.sfx('locked');
      k.haptic('golpe');
      k.fx.emit('chispa', dial.x, dial.y, { n: 20, colors: ['#ffd27a', '#ffc9dc', '#fff3c4'], size: 18, spread: 150, up: 60 });
      k.say('¡Cuerda llena! Suelta y escucha 🎶', { keep: true });
    }
  };

  // Dos maneras de leer el dedo a la vez:
  //   · pegada: el ángulo del dedo alrededor de la manivela (la perilla va debajo del dedo);
  //   · suelta: cuánto dobla el camino del dedo. Un punto lo sigue como con una correa corta, y el ángulo de la
  //     correa da una vuelta por cada círculo, sin importar dónde lo haga ni de qué tamaño.
  // Empieza pegada si toca la manivela; si sus círculos no la rodean, pasa sola a suelta.
  const CORREA = 12;
  k.drag(zone, {
    start: (p) => {
      const dx = p.x - dial.x;
      const dy = p.y - dial.y;
      const r = Math.hypot(dx, dy);
      toque = { pegada: r < R * 1.5, a: null, cx: p.x, cy: p.y, ha: null, sumA: 0, sumH: 0, x: p.x, y: p.y, largo: 0, t: performance.now(), vel };
      vel = 0;
      // la perilla llega al dedo (esto no cuenta como girar)
      if (toque.pegada && r > R * 0.22 && !sola && !done) {
        toque.a = Math.atan2(dy, dx);
        crankRad += norm(toque.a + HALF_PI - crankRad);
      }
    },
    move: (p) => {
      const q = toque;
      if (!q) return;
      q.largo += Math.hypot(p.x - q.x, p.y - q.y);
      q.x = p.x;
      q.y = p.y;
      if (done || sola) return;
      // la correa
      let dh = 0;
      const lx = p.x - q.cx;
      const ly = p.y - q.cy;
      const l = Math.hypot(lx, ly);
      if (l > CORREA) {
        q.cx = p.x - (lx / l) * CORREA;
        q.cy = p.y - (ly / l) * CORREA;
        const ha = Math.atan2(ly, lx);
        if (q.ha !== null) dh = norm(ha - q.ha);
        if (Math.abs(dh) > 2.2) dh = 0; // se devolvió en línea recta: no es girar
        q.ha = ha;
        q.sumH += dh;
      }
      if (!q.pegada) {
        crankRad += dh;
        avanzar(dh);
        return;
      }
      const dx = p.x - dial.x;
      const dy = p.y - dial.y;
      if (Math.hypot(dx, dy) < R * 0.22) {
        q.a = null; // tan cerca del centro el ángulo no dice nada
      } else {
        const a = Math.atan2(dy, dx);
        const d = q.a === null ? 0 : norm(a - q.a);
        q.a = a;
        crankRad += norm(a + HALF_PI - crankRad);
        if (Math.abs(d) < 2.4) {
          q.sumA += d;
          avanzar(d);
        }
      }
      // ya dio media vuelta más que la manivela: está haciendo los círculos a un lado
      if (Math.abs(q.sumH) - Math.abs(q.sumA) > 3.2) q.pegada = false;
    },
    end: () => {
      const q = toque;
      toque = null;
      if (!q || done || sola || cuerda >= 1) return;
      // un toquecito la empuja; si venía girando, sigue con el impulso que llevaba
      if (q.largo < 10 && performance.now() - q.t < 350) vel = clamp(q.vel + IMPULSO * (dirBase || 1), -9, 9);
      else vel = Math.min(omega, 9) * sentido;
    },
  });

  k.say('Agarra la perilla y gírala en círculos 🎶');

  // ---------- Simulación ----------
  k.loop((dt, t) => {
    // sin el dedo, sigue con el impulso y se va frenando
    if (!toque && !sola && Math.abs(vel) > 0.25) {
      crankRad += vel * dt;
      avanzar(vel * dt);
      vel *= Math.exp(-dt * FRENO);
    } else if (!toque) vel = 0;
    const inst = moved / Math.max(dt, 0.001);
    moved = 0;
    if (sola) {
      // la caja toca sola: el cilindro gira con la cuerda, que se va aflojando
      const w0 = cuerda > 0.15 ? AUTO_W : AUTO_W * (0.4 + cuerda * 4);
      omega += (w0 - omega) * Math.min(1, dt * 3);
      cuerda = Math.max(0, cuerda - dt / 26);
      noteAcc += omega * dt;
      crankRad += omega * dt * sentido;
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
    // cuerda llena: toca sola apenas suelta (y si no suelta, también, un momentico después)
    if (cuerda >= 1 && !sola && !done) llenaT += dt;
    if (llenaT > (toque ? 1.8 : 0.6) && !sola && !done) {
      sola = true;
      if (cur) {
        cur = '';
        mood.textContent = '';
      }
      k.say('Mira cómo bailan solos 💃🕺', { keep: false });
      music2();
      k.haptic('exito');
    }

    if (!started && omega > 0.5) {
      started = true;
      aro.classList.add('ya');
    }

    // Muestra del gesto: un dedito gira la manivela una vuelta. Sale al comienzo y cada vez que se queda quieta.
    if (!toque && !vel && !sola && !done && cuerda < 1 && quieto > 3) {
      if (guia < 0) guia = 0;
      guia += dt;
      const paso = guia % 3.4; // 2,2 s girando y una pausa
      if (paso < 2.2) crankRad += (Math.PI * 2 * dt) / 2.2;
      dedo.style.opacity = paso < 2.4 ? 1 : 0;
    } else if (guia >= 0) {
      guia = -1;
      dedo.style.opacity = 0;
    }
    // la perilla llega al dedo con suavidad y de ahí en adelante va pegada, sin retraso
    const sigue = toque?.pegada ? 18 + 60 * clamp((performance.now() - toque.t) / 220, 0, 1) : 24;
    crankVis += (crankRad - crankVis) * Math.min(1, dt * sigue);
    if (guia >= 0) dedo.style.transform = `translate(${(dial.x + Math.sin(crankVis) * R * 0.68 - 20).toFixed(1)}px, ${(dial.y - Math.cos(crankVis) * R * 0.68 - 4).toFixed(1)}px)`;

    // Hasta que llega ella no cuenta el ritmo: primero la tiene que traer
    if (started && arrived && !done && !sola && cuerda < 1) {
      jugando += dt;
      slowT = omega < LENTO ? slowT + dt : 0;
      fastT = omega > RAPIDO ? fastT + dt : 0;
      const want = fastT > 0.8 ? 'dizzy' : slowT > 3 ? 'sleep' : '';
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
      crank: crankVis,
      grip: !!toque && !sola && !done,
      ang,
      spin: arrived && !ending ? omega * (sola ? 0.5 : 0.35) : 0,
      notePos: idx + noteAcc / HALF_PI,
      mood: sola ? '' : cur,
      omega,
      inZone: arrived && (sola || inZone()),
      ending,
    });

    // El aro: la cuerda que lleva, y verde cuando va al ritmo justo
    lleno.setAttribute('stroke-dasharray', `${(cuerda * 100).toFixed(2)} 200`);
    lleno.setAttribute('opacity', cuerda > 0.004 ? 1 : 0);
    aro.classList.toggle('bien', !done && (sola || inZone()));
  });
}
