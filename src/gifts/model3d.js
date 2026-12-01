// Fotos de las piezas de la colección, para usarlas como dibujo dentro de un minijuego 2D.
// La pieza se dibuja una sola vez con Three.js en un lienzo aparte, se recorta, se guarda como imagen
// y el lienzo 3D se libera (así los regalos siguen siendo 2D y livianos en el celular).
//
//   modelPhoto('oso-flor')        foto de un modelo 3D (archivo de src/collection/models)
//   piecePhoto(día)               foto de la pieza de ese día, sea modelo 3D o pieza hecha en código
//   pieceSpin(día, { frames })    vistas alrededor de la pieza, para girarla con el dedo
//   buildDayPiece(día)            la pieza de la colección armada (para el visor 3D en vivo)
//   buildDayPiece(día, def)       una pieza extra de ese día (los novios: NOVIOS en src/data/collection.js)
import { COLLECTION } from '../data/collection.js';

const URLS = import.meta.glob('../collection/models/*.glb', { query: '?url', import: 'default', eager: true });
const cache = new Map();
let rig = null;
let idle = 0;

async function getRig() {
  clearTimeout(idle);
  if (rig) return rig;
  const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([
    import('three'),
    import('three/addons/loaders/GLTFLoader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    import('three/addons/environments/RoomEnvironment.js'),
  ]);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight('#fff1e0', 2.2);
  key.position.set(-2.5, 4, 3.5);
  const fill = new THREE.DirectionalLight('#ffd9e6', 0.7);
  fill.position.set(3, 1.5, 2);
  scene.add(key, fill);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.01, 100);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  rig = { THREE, renderer, scene, camera, loader, pmrem, models: new Map() };
  return rig;
}

// Cuando pasa un rato sin usarse, se suelta el lienzo 3D.
function release() {
  clearTimeout(idle);
  idle = setTimeout(() => {
    if (!rig) return;
    rig.models.forEach((m) =>
      m.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) o.material[k]?.dispose();
        o.material.dispose();
      })
    );
    rig.pmrem.dispose();
    rig.renderer.dispose();
    rig.renderer.forceContextLoss();
    rig = null;
  }, 2500);
}

async function loadModel(r, name) {
  let model = r.models.get(name);
  if (model) return model;
  const url = URLS[`../collection/models/${name}.glb`];
  if (!url) throw new Error(`No existe el modelo "${name}"`);
  model = (await r.loader.loadAsync(url)).scene;
  model.traverse((o) => {
    if (o.isMesh && o.material.map) o.material.map.anisotropy = 8;
  });
  r.models.set(name, model);
  return model;
}

// Dibuja `object` visto desde (yaw, pitch), del tamaño justo para que quepa entero, en un lienzo de size × size.
function shoot(r, object, { size, yaw, pitch }) {
  const { THREE, renderer, scene, camera } = r;
  renderer.setSize(size, size, false);
  scene.add(object);
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  const c = box.getCenter(new THREE.Vector3());
  const s = box.getSize(new THREE.Vector3());
  const radius = s.length() / 2 || 1;
  const dist = radius / Math.sin((camera.fov * Math.PI) / 360);
  camera.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * dist, c.y + Math.sin(pitch) * dist, c.z + Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(c);
  camera.near = dist / 50;
  camera.far = dist * 4;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  scene.remove(object);
  const full = document.createElement('canvas');
  full.width = full.height = size;
  full.getContext('2d', { willReadFrequently: true }).drawImage(renderer.domElement, 0, 0);
  return full;
}

// Rectángulo que ocupa lo dibujado (mira la transparencia)
function bounds(cv, pad = 6) {
  const size = cv.width;
  const data = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, size, size).data;
  let x0 = size;
  let y0 = size;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < size; y += 2)
    for (let x = 0; x < size; x += 2)
      if (data[(y * size + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 <= x0 || y1 <= y0) return [0, 0, size, size];
  return [Math.max(0, x0 - pad), Math.max(0, y0 - pad), Math.min(size, x1 + pad), Math.min(size, y1 + pad)];
}

function crop(cv, [x0, y0, x1, y1]) {
  const out = document.createElement('canvas');
  out.width = x1 - x0;
  out.height = y1 - y0;
  out.getContext('2d').drawImage(cv, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

async function finish(out) {
  const blob = await new Promise((res) => out.toBlob(res, 'image/png'));
  return { url: URL.createObjectURL(blob), w: out.width, h: out.height, canvas: out };
}

// name: archivo de src/collection/models (sin .glb).
// yaw / pitch: desde dónde se mira (radianes). size: lado del lienzo en px.
// Devuelve { url, w, h, canvas } con la imagen ya recortada a lo que ocupa el modelo.
export async function modelPhoto(name, { size = 640, yaw = 0, pitch = 0.16, pad = 6 } = {}) {
  const id = `m|${name}|${size}|${yaw}|${pitch}`;
  if (cache.has(id)) return cache.get(id);
  const job = (async () => {
    const r = await getRig();
    const model = await loadModel(r, name);
    const full = shoot(r, model, { size, yaw, pitch });
    const out = crop(full, bounds(full, pad));
    release();
    return finish(out);
  })();
  cache.set(id, job);
  job.catch(() => cache.delete(id));
  return job;
}

// ---------- La pieza de cada día ----------
export const pieceDef = (day) => COLLECTION.find((d) => d.day === day) ?? null;

// El archivo 3D que representa a la pieza sola (sin cojines ni adornos), o null si es una pieza hecha en código.
export function pieceModelName(day) {
  const def = pieceDef(day);
  if (!def) return null;
  if (def.type === 'yarnDoll' && def.options?.model) return `muneco-${def.options.model}`;
  if (def.type === 'bracelets') return def.options?.model ?? 'manillas-corazon';
  const ONE = {
    nameBaubles: 'bolas-plateadas',
    smileCactus: 'cactus-matera-carita',
    initialsCactus: 'cactus-matera-iniciales',
    loveBottle: 'amor-en-botella',
    coupleWatches: 'relojes-pareja',
    knitKirby: 'kirby-tejido',
    flowerBear: 'oso-flor',
    candyCottage: 'casita-dulce',
    mintTree: 'arbolito-menta',
    groguPlush: 'grogu-peluche',
  };
  return ONE[def.type] ?? null;
}

// Baja el código y los modelos que necesita la pieza de un día, o la pieza `def` (sin armarla todavía).
const prepared = new Map();
export function prepareDayPiece(day, def = pieceDef(day)) {
  const key = def ?? day;
  if (prepared.has(key)) return prepared.get(key);
  const job = (async () => {
    if (!def) throw new Error(`No hay pieza para el día ${day}`);
    const [P, { preloadPieceModels }] = await Promise.all([import('../collection/pieces.js'), import('../collection/pieceModels.js')]);
    const names = P.modelsOf(def);
    if (names.length) await preloadPieceModels(names);
    if (def.type === 'yarnDoll' && def.options?.model) {
      const dolls = await import('../collection/dolls.js');
      if (!dolls.riggedDoll(def.options)) await dolls.preloadDolls();
    }
    return { def, P };
  })();
  prepared.set(key, job);
  job.catch(() => prepared.delete(key));
  return job;
}

// La pieza tal como está en la colección (con sus animaciones y su gesto al tocarla).
// Devuelve { def, piece: { group, height, update(t, speed), tap(ctx) } }.
export async function buildDayPiece(day, def = pieceDef(day)) {
  const { P } = await prepareDayPiece(day, def);
  const piece = P.buildPiece(def);
  piece.studio?.(); // aquí la luz es de estudio, no la del cuarto
  return { def, piece };
}

// Foto de la pieza del día. Si es un modelo 3D, sale el modelo solo; si es una pieza hecha en código
// (gatitos, casa, palmera, velitas, torre, maquinita, pesebre…), se arma y se fotografía igual.
// `model`: para escoger un archivo concreto (por ejemplo, uno de los tres regalitos del día 23).
export async function piecePhoto(day, { size = 640, yaw = 0, pitch = 0.16, pad = 6, model = null } = {}) {
  const name = model ?? pieceModelName(day);
  if (name) return modelPhoto(name, { size, yaw, pitch, pad });
  const id = `p|${day}|${size}|${yaw}|${pitch}`;
  if (cache.has(id)) return cache.get(id);
  const job = (async () => {
    const { piece } = await buildDayPiece(day);
    const r = await getRig();
    const full = shoot(r, piece.group, { size, yaw, pitch });
    const out = crop(full, bounds(full, pad));
    release();
    return finish(out);
  })();
  cache.set(id, job);
  job.catch(() => cache.delete(id));
  return job;
}

// Vistas alrededor de la pieza (girando), todas recortadas con el mismo marco para que no salte al girar.
// Devuelve { frames: [lienzos], w, h }. 24 vistas de 280 px ocupan unos 7 MB: se sueltan al cerrar el regalo.
export async function pieceSpin(day, { frames = 24, size = 280, pitch = 0.14, model = null } = {}) {
  const id = `s|${day}|${frames}|${size}|${pitch}|${model}`;
  if (cache.has(id)) return cache.get(id);
  const job = (async () => {
    const r = await getRig();
    const name = model ?? pieceModelName(day);
    const object = name ? await loadModel(r, name) : (await buildDayPiece(day)).piece.group;
    const fulls = [];
    let box = null;
    for (let i = 0; i < frames; i++) {
      const cv = shoot(r, object, { size, yaw: (i / frames) * Math.PI * 2, pitch });
      const b = bounds(cv, 4);
      box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b;
      fulls.push(cv);
    }
    const out = fulls.map((cv) => crop(cv, box));
    release();
    return { frames: out, w: box[2] - box[0], h: box[3] - box[1] };
  })();
  cache.set(id, job);
  job.catch(() => cache.delete(id));
  return job;
}

// Suelta las vistas giratorias guardadas (pesan): se llama al cerrar el regalo.
export function forgetSpins() {
  for (const key of [...cache.keys()]) if (key.startsWith('s|')) cache.delete(key);
}
