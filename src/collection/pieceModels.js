import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { tier } from '../scene/stage.js';

// Modelos 3D de las piezas de la colección (hechos en Blender y optimizados para web; ver tools/blender y README).
// Solo se descargan los de las piezas que pueden aparecer hoy: los de días futuros no hacen falta.

const URLS = import.meta.glob('./models/*.glb', { query: '?url', import: 'default', eager: true });
const cache = new Map();
const loading = new Map(); // los que están bajando (si se piden otra vez, se espera la misma descarga)
let loader;

// En el celular (nivel 'low') las texturas de más de 1024 px se bajan a 1024 al cargarlas: cada una ocupa
// así la cuarta parte de la memoria de video (con las 24 piezas, de unos 770 MB a unos 340 MB), y en una pantalla de
// celular no se nota. Las de 1024 o menos (caritas, letras, nombres, la foto) quedan intactas.
const MAX_TEXTURE = tier.name === 'low' ? 1024 : Infinity;
const SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap'];
const capped = new WeakSet();

// Una copia más pequeña de la imagen. (Como la que arma GLTFLoader: sin premultiplicar ni convertir colores.)
async function shrinkImage(image, width, height) {
  const options = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  try {
    const small = await createImageBitmap(image, { ...options, resizeWidth: width, resizeHeight: height, resizeQuality: 'high' });
    if (small.width === width) return small;
    small.close(); // (el navegador no supo achicarla)
  } catch {
    // se hace con un lienzo
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  try {
    const small = await createImageBitmap(canvas, options);
    canvas.width = canvas.height = 0; // (en iPhone los lienzos tienen un límite de memoria: no se guardan)
    return small;
  } catch {
    return canvas;
  }
}

export async function capTextures(material, max = MAX_TEXTURE) {
  for (const slot of SLOTS) {
    const texture = material[slot];
    const image = texture?.image;
    if (!image?.width || capped.has(texture.source)) continue;
    capped.add(texture.source);
    const k = max / Math.max(image.width, image.height);
    if (!(k < 1)) continue;
    const small = await shrinkImage(image, Math.round(image.width * k), Math.round(image.height * k));
    if (!small) continue;
    image.close?.(); // (la original, cuatro veces más grande, se suelta)
    texture.image = small; // (si la comparten varios materiales, les cambia a todos)
    texture.needsUpdate = true;
  }
}

async function prepare(scene, name) {
  const materials = new Set();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    const m = o.material;
    if (m.map) m.map.anisotropy = 8;
    // En equipos lentos se quita el relieve fino: ahorra memoria y casi no se nota en piezas pequeñas.
    if (tier.name === 'low' && m.normalMap) {
      m.normalMap.image?.close?.();
      m.normalMap.dispose();
      m.normalMap = null;
    }
    m.envMapIntensity = 1.4;
    m.name = name;
    materials.add(m);
  });
  for (const m of materials) await capTextures(m);
}

export function preloadPieceModels(names) {
  loader ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return Promise.all(
    [...new Set(names)].map((name) => {
      if (cache.has(name)) return null;
      if (loading.has(name)) return loading.get(name);
      const url = URLS[`./models/${name}.glb`];
      if (!url) return console.warn(`No existe el modelo "${name}" en src/collection/models.`);
      const job = loader
        .loadAsync(url)
        .then(async (gltf) => {
          await prepare(gltf.scene, name);
          cache.set(name, gltf.scene);
        })
        .catch((err) => console.warn(`No se pudo cargar el modelo "${name}"; se usa la pieza hecha con formas simples.`, err))
        .finally(() => loading.delete(name));
      loading.set(name, job);
      return job;
    })
  );
}

export const hasPieceModel = (name) => cache.has(name);

// Una copia del modelo, apoyada en y = 0, centrada, y del tamaño pedido
// (cabe dentro de `height` de alto y `width` de ancho). Devuelve null si el modelo no está cargado.
// Con `fit: false` queda tal cual está en el archivo (los de Blender ya vienen a su tamaño y en su puesto).
export function pieceModel(name, { height = Infinity, width = Infinity, fit = true } = {}) {
  const source = cache.get(name);
  if (!source) return null;
  const model = source.clone(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const k = fit ? Math.min(height / size.y, width / Math.max(size.x, size.z)) : 1;
  if (fit) model.position.set(-center.x, -box.min.y, -center.z);
  const group = new THREE.Group();
  group.add(model);
  group.scale.setScalar(k);
  const materials = new Set();
  model.traverse((o) => o.isMesh && materials.add(o.material));
  return {
    group,
    size: size.multiplyScalar(k),
    materials: [...materials],
    // Lo que se agregue a `raw` queda en las coordenadas del archivo (para pegarle cosas al modelo).
    raw: model,
    // Un punto del archivo, pasado a las coordenadas donde está `group` (ya con el tamaño pedido).
    point: (x, y, z) => new THREE.Vector3(x, y, z).add(model.position).multiplyScalar(k),
  };
}

// Busca puntos sobre la superficie de un modelo lanzando rayos hacia su eje (para colgarle lucecitas).
// spots: lista de [ángulo, altura] · devuelve la posición de cada punto, un poco separada de la superficie.
// Los rayos son horizontales, así que cada uno solo se prueba contra los triángulos que cruzan su altura
// (el Raycaster de Three.js los probaría todos: con modelos de cientos de miles de triángulos eran segundos).
export function surfacePoints(object, spots, { from = 4, lift = 0.02 } = {}) {
  object.updateMatrixWorld(true);
  const heights = spots.map(([, y]) => y);
  const order = heights.map((_, i) => i).sort((a, b) => heights[a] - heights[b]);
  const candidates = spots.map(() => []); // por rayo: [a, b, c, culling] de cada triángulo que cruza su altura
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  object.traverse((o) => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position;
    const index = o.geometry.index;
    const culling = o.material.side !== THREE.DoubleSide; // igual que Mesh.raycast
    const back = o.material.side === THREE.BackSide;
    const count = index ? index.count : pos.count;
    for (let t = 0; t < count; t += 3) {
      const ia = index ? index.getX(t) : t;
      const ib = index ? index.getX(t + 1) : t + 1;
      const ic = index ? index.getX(t + 2) : t + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      const lo = Math.min(a.y, b.y, c.y);
      const hi = Math.max(a.y, b.y, c.y);
      // Rayos cuya altura cae dentro del triángulo (búsqueda binaria sobre las alturas ordenadas)
      let first = 0;
      let last = order.length;
      while (first < last) {
        const mid = (first + last) >> 1;
        if (heights[order[mid]] < lo) first = mid + 1;
        else last = mid;
      }
      for (let k = first; k < order.length && heights[order[k]] <= hi; k++) {
        if (back) candidates[order[k]].push(c.clone(), b.clone(), a.clone(), culling);
        else candidates[order[k]].push(a.clone(), b.clone(), c.clone(), culling);
      }
    }
  });
  const ray = new THREE.Ray();
  const hit = new THREE.Vector3();
  const out = [];
  spots.forEach(([angle, y], i) => {
    ray.origin.set(Math.sin(angle) * from, y, Math.cos(angle) * from);
    ray.direction.set(-Math.sin(angle), 0, -Math.cos(angle));
    const list = candidates[i];
    let best = Infinity;
    for (let k = 0; k < list.length; k += 4) {
      if (!ray.intersectTriangle(list[k], list[k + 1], list[k + 2], list[k + 3], hit)) continue;
      best = Math.min(best, ray.origin.distanceTo(hit));
    }
    if (best < Infinity) out.push(ray.at(best, new THREE.Vector3()).addScaledVector(ray.direction, -lift));
  });
  return out;
}
