// Fotos de las piezas de la colección, para usarlas como dibujo dentro de un minijuego 2D.
// La pieza se dibuja una sola vez con Three.js en un lienzo aparte, se recorta, se guarda como imagen
// y el lienzo 3D se libera (así los regalos siguen siendo 2D y livianos en el celular).
//
//   modelPhoto('oso-flor')        foto de un modelo 3D (archivo de src/collection/models)
//   piecePhoto(día)               foto de la pieza de ese día, sea modelo 3D o pieza hecha en código
//   pieceSpin(día, { frames })    vistas alrededor de la pieza, para girarla con el dedo
//   pieceParts(día, tomas)        fotos por separado de las partes de una pieza, todas a la misma escala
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
        if (m.userData.muneco) {
          // el muñeco comparte su malla y sus texturas con el de la colección: solo se suelta lo suyo
          if (o.material.normalMap?.isCanvasTexture) o.material.normalMap.dispose();
          o.material.dispose();
          return;
        }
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

// Los muñecos de crochet tienen huesos. Para las fotos se usa el muñeco de la colección (dolls.js): parado en su
// postura quieta, con los brazos abajo, y con su material de lana (la pelusa de su color); así también se le puede
// estirar un brazo (opción `mano`).
const DOLLS = { 'muneco-rojo': 'rojo', 'muneco-lila': 'lila' };
async function dollPiece(model) {
  const dolls = await import('../collection/dolls.js');
  // con las mismas opciones que en la colección (la pelusa de su color)
  const options = COLLECTION.find((d) => d.type === 'yarnDoll' && d.options?.model === model)?.options ?? { model };
  let d = dolls.riggedDoll(options);
  if (!d) {
    await dolls.preloadDolls();
    d = dolls.riggedDoll(options);
  }
  if (!d) return null;
  d.update(0);
  d.group.userData.muneco = true;
  // con la luz de estudio de las fotos, la pelusa completa lo aclara de más: un poco menos, para que conserve su color
  d.group.traverse((o) => {
    if (o.isMesh && 'sheen' in o.material) o.material.sheen = 0.45;
  });
  return d;
}

async function loadModel(r, name) {
  let model = r.models.get(name);
  if (model) return model;
  if (DOLLS[name]) {
    const d = await dollPiece(DOLLS[name]);
    if (d) {
      r.models.set(name, d.group);
      return d.group;
    }
  }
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
// mano (solo los muñecos): { lado: 1 izquierda | -1 derecha, dir: [x, y, z] } estira ese brazo hacia dir, y la foto
// devuelve además `mano: { x, y }`, dónde quedó la palma (en píxeles de la foto recortada).
// Devuelve { url, w, h, canvas } con la imagen ya recortada a lo que ocupa el modelo.
export async function modelPhoto(name, { size = 640, yaw = 0, pitch = 0.16, pad = 6, mano = null } = {}) {
  const id = `m|${name}|${size}|${yaw}|${pitch}|${mano ? `${mano.lado}:${mano.dir.join(',')}` : ''}`;
  if (cache.has(id)) return cache.get(id);
  if (mano && DOLLS[name]) {
    const job = (async () => {
      const r = await getRig();
      const d = await dollPiece(DOLLS[name]);
      if (!d) throw new Error(`No cargó el muñeco "${name}"`);
      d.alcanzar(mano.lado, mano.dir);
      const full = shoot(r, d.group, { size, yaw, pitch });
      const p = d.hand(mano.lado).getWorldPosition(new r.THREE.Vector3()).project(r.camera);
      const b = bounds(full, pad);
      const res = await finish(crop(full, b));
      res.mano = { x: (p.x * 0.5 + 0.5) * size - b[0], y: (-p.y * 0.5 + 0.5) * size - b[1] };
      d.group.traverse((o) => {
        if (!o.isMesh) return;
        if (o.material.normalMap?.isCanvasTexture) o.material.normalMap.dispose();
        o.material.dispose();
      });
      release();
      return res;
    })();
    cache.set(id, job);
    job.catch(() => cache.delete(id));
    return job;
  }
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
  const [{ P }, THREE] = await Promise.all([prepareDayPiece(day, def), import('three')]);
  const piece = P.buildPiece(def);
  piece.studio?.(); // aquí la luz es de estudio, no la del cuarto
  // Los brillos (destellos, halos, rayos) suman luz sin tapar lo de atrás: este lienzo es transparente y, si además
  // sumaran opacidad, saldrían como una mancha negra sobre el fondo del regalo.
  piece.group.traverse((o) => {
    for (const m of [o.material ?? []].flat()) {
      if (m.blending !== THREE.AdditiveBlending) continue;
      Object.assign(m, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    }
  });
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

// Fotos sueltas de las partes de una pieza (por ejemplo, las figuras del pesebre), todas con la misma cámara y a la misma
// escala, para armar con ellas un dibujo dentro del juego.
// shots: [{ id, nodes: [nombres de los nodos], stretch: cuánto se estira a lo ancho (1), flip: en espejo, origin: medir
//   desde el centro de la pieza y no desde el nodo (las mallas sueltas tienen corrido su punto por la compresión) }]
// scale: píxeles por unidad del modelo · pitch: qué tan desde arriba se mira (radianes).
// Devuelve { id: { url, w, h, x, y } }, en unidades del modelo: w × h es el tamaño de la foto, y (x, y) dónde queda su
// centro, medido desde el pie del nodo (x hacia la derecha, y hacia abajo). Si hay varios nodos, desde el primero.
export async function pieceParts(day, shots, { scale = 900, pitch = 0.3 } = {}) {
  const { piece } = await buildDayPiece(day);
  const r = await getRig();
  const { THREE, renderer, scene } = r;
  const root = new THREE.Group();
  root.add(piece.group);
  const all = [];
  root.traverse((o) => (o.isMesh || o.isPoints || o.isSprite) && all.push(o));
  const right = new THREE.Vector3(1, 0, 0);
  const up = new THREE.Vector3(0, Math.cos(pitch), -Math.sin(pitch));
  const back = new THREE.Vector3(0, Math.sin(pitch), Math.cos(pitch)); // hacia la cámara
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  const p = new THREE.Vector3();
  const out = {};
  for (const { id, nodes, stretch = 1, flip = false, origin = false } of shots) {
    for (const o of all) o.visible = false;
    const targets = nodes.map((n) => root.getObjectByName(n)).filter(Boolean);
    const meshes = [];
    for (const t of targets)
      t.traverse((o) => {
        o.visible = true;
        if (o.isMesh) meshes.push(o);
      });
    if (!meshes.length) continue;
    root.scale.x = stretch * (flip ? -1 : 1);
    root.updateMatrixWorld(true);
    // El marco justo, mirando dónde cae cada punto
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const o of meshes) {
      const pos = o.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        const x = p.dot(right);
        const y = p.dot(up);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const pad = 3 / scale;
    const w = x1 - x0 + pad * 2;
    const h = y1 - y0 + pad * 2;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
    camera.position.copy(right).multiplyScalar(cx).addScaledVector(up, cy).addScaledVector(back, 6);
    camera.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, back));
    camera.updateProjectionMatrix();
    renderer.setSize(Math.ceil(w * scale), Math.ceil(h * scale), false);
    scene.add(root);
    renderer.render(scene, camera);
    scene.remove(root);
    const cv = document.createElement('canvas');
    cv.width = renderer.domElement.width;
    cv.height = renderer.domElement.height;
    cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
    if (origin) p.set(0, 0, 0);
    else targets[0].getWorldPosition(p);
    const { url } = await finish(cv);
    out[id] = { url, w, h, x: cx - p.dot(right), y: p.dot(up) - cy };
  }
  release();
  return out;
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

// ---------- El abrazo de los dos muñequitos (día 24) ----------
// Cuadros de los dos muñecos dibujados con la misma cámara: empiezan tomados de la mano y de frente (como las fotos con
// `mano`), se sueltan, se voltean a mirarse, dan unos pasitos y se abrazan (él por encima de los hombros de ella, ella
// por la cintura de él, frente con frente). Se dibujan en el celular mientras ella sigue el hilo.
// Devuelve { frames, w, h, ancla, centro, alto } en píxeles de los cuadros recortados: ancla = donde se tocan las
// manos en el primer cuadro, centro = entre los dos en el abrazo, alto = lo que mide un muñeco.
export async function parejaAbrazo({ cuadros = 18, size = 560, pitch = 0.08, yaw = 0 } = {}) {
  const id = `abrazo|${cuadros}|${size}|${pitch}|${yaw}`;
  if (cache.has(id)) return cache.get(id);
  const job = (async () => {
    const r = await getRig();
    const { THREE, renderer, scene, camera } = r;
    const [el, ella] = await Promise.all([dollPiece('lila'), dollPiece('rojo')]);
    if (!el || !ella) throw new Error('Sin muñecos para el abrazo');
    const pareja = new THREE.Group();
    pareja.add(el.group, ella.group);
    const suave = (x) => x * x * (3 - 2 * x);
    const tramo = (t, a, b) => suave(Math.min(1, Math.max(0, (t - a) / (b - a))));
    const DIR_EL = [0.8, -0.58, 0.14];
    const DIR_ELLA = [-0.8, -0.58, 0.14];
    // tomados de la mano: cada uno a la distancia justa para que las palmas se toquen en el centro
    const palma = (d, lado, dirMano) => {
      d.group.position.set(0, 0, 0);
      d.group.rotation.set(0, 0, 0);
      d.fijar({ reach: 1, ladoMano: lado, dirMano });
      d.update(0);
      d.group.updateMatrixWorld(true);
      return d.hand(lado).getWorldPosition(new THREE.Vector3()).x;
    };
    const X0el = Math.abs(palma(el, 1, DIR_EL)) - 0.012;
    const X0ella = Math.abs(palma(ella, -1, DIR_ELLA)) - 0.012;
    const X1 = 0.215; // abrazados
    const GIRO = 1.08; // ~62°: se miran, y la cámara alcanza a verles la carita
    const pose = (t) => {
      const suelta = tramo(t, 0, 0.22);
      const giro = tramo(t, 0.05, 0.4);
      const paso = tramo(t, 0.16, 0.62);
      const abrazo = tramo(t, 0.48, 0.86);
      el.group.position.x = -(X0el + (X1 - X0el) * paso);
      ella.group.position.x = X0ella + (X1 - X0ella) * paso;
      el.group.rotation.y = GIRO * giro;
      ella.group.rotation.y = -GIRO * giro;
      const andar = Math.sin(paso * Math.PI) * (1 - abrazo);
      el.fijar({ walk: andar, reach: 1 - suelta, ladoMano: 1, dirMano: DIR_EL, hug: abrazo, alto: 0.55, cabeza: -0.16 });
      ella.fijar({ walk: andar, reach: 1 - suelta, ladoMano: -1, dirMano: DIR_ELLA, hug: abrazo, alto: -0.4, cabeza: 0.16 });
      el.update(t * 2.4);
      ella.update(t * 2.4 + 0.35);
      pareja.updateMatrixWorld(true);
    };
    const caja = () => {
      pareja.traverse((o) => o.isSkinnedMesh && o.computeBoundingBox());
      return new THREE.Box3().setFromObject(pareja);
    };
    // la cámara: que quepan el primer y el último cuadro
    scene.add(pareja);
    pose(0);
    const box = caja();
    pose(1);
    box.union(caja());
    const c = box.getCenter(new THREE.Vector3());
    const radius = box.getSize(new THREE.Vector3()).length() / 2 || 1;
    const dist = radius / Math.sin((camera.fov * Math.PI) / 360);
    renderer.setSize(size, size, false);
    camera.position.set(c.x + Math.sin(yaw) * Math.cos(pitch) * dist, c.y + Math.sin(pitch) * dist, c.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(c);
    camera.near = dist / 50;
    camera.far = dist * 4;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(); // (para proyectar puntos antes del primer render)
    const enPixel = (v) => {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * size, y: (-p.y * 0.5 + 0.5) * size };
    };
    const fulls = [];
    let ancla = null;
    for (let i = 0; i < cuadros; i++) {
      pose(i / (cuadros - 1));
      if (i === 0) {
        const a = el.hand(1).getWorldPosition(new THREE.Vector3());
        const b = ella.hand(-1).getWorldPosition(new THREE.Vector3());
        ancla = enPixel(a.add(b).multiplyScalar(0.5));
      }
      renderer.render(scene, camera);
      const full = document.createElement('canvas');
      full.width = full.height = size;
      full.getContext('2d', { willReadFrequently: true }).drawImage(renderer.domElement, 0, 0);
      fulls.push(full);
      await new Promise((res) => setTimeout(res, 0)); // no trabar el juego mientras se dibujan
    }
    scene.remove(pareja);
    const pies = enPixel(new THREE.Vector3(0, 0, 0));
    const cabeza = enPixel(new THREE.Vector3(0, el.height, 0));
    const centro = enPixel(new THREE.Vector3(0, el.height * 0.6, 0));
    // un mismo recorte para todos los cuadros
    let b = null;
    for (const f of fulls) {
      const q = bounds(f, 6);
      b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
    }
    const frames = fulls.map((f) => crop(f, b));
    for (const d of [el, ella])
      d.group.traverse((o) => {
        if (!o.isMesh) return;
        if (o.material.normalMap?.isCanvasTexture) o.material.normalMap.dispose();
        o.material.dispose();
      });
    release();
    const menos = (p) => ({ x: p.x - b[0], y: p.y - b[1] });
    return { frames, w: b[2] - b[0], h: b[3] - b[1], ancla: menos(ancla), centro: menos(centro), alto: pies.y - cabeza.y };
  })();
  cache.set(id, job);
  job.catch(() => cache.delete(id));
  return job;
}
