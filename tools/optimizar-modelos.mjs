// Optimiza los modelos de Meshy AI y de Blender (carpeta Models/) para que pesen poco en la web.
//
//   node tools/optimizar-modelos.mjs <carpeta del proyecto> [nombre…]
//
// Cada modelo original está en Models/<nombre>.glb y su versión para la web queda en src/collection/models/<nombre>.glb.
//
// - Modelos normales: menos triángulos + texturas WebP + compresión meshopt.
//   · `error`: reduce solo hasta donde la forma se aleja ese tanto del original (fracción del tamaño del modelo):
//     con 0,0005 la diferencia no se ve. (`tris`, en cambio, reduce hasta ese número de triángulos.)
//   · `normals`: además cuida la curvatura (más triángulos en bordes y biseles); para cosas brillantes y duras.
//   · `bake`: el relieve fino que se pierde al quitar triángulos se pasa al mapa de relieve (normal map).
//   · `color` y `detail`: tamaño en px de la textura de color y de las de relieve/brillo (por defecto 1024 y 512).
// - Modelos con la textura hecha pedacitos (el arbolito de menta: 7,6 millones de triángulos): el color se pasa
//   a los vértices y se descarta la textura; así se puede reducir sin que los colores se dañen.
// - Modelos hechos en Blender (`blender`, ver tools/blender): ya vienen con los triángulos justos y las texturas
//   horneadas, así que no se reducen. Se conservan sus nodos (agujas del reloj, copa de la palmera, mechas…), se
//   rellena el fondo de las texturas, y se comprimen. `luz`: tamaño del mapa emisivo.
// - Los muñecos (muneco-rojo, muneco-lila) tienen huesos y animaciones: se optimizan aparte (ver README).
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplify, textureCompress, dedup, prune, meshopt, flatten, compactPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

const MODELS = [
  { out: 'oso-flor', error: 0.0005, color: 2048, detail: 1024, bake: true },
  { out: 'regalo-dorado', error: 0.0005, color: 2048 },
  { out: 'regalo-plateado', error: 0.0005, color: 2048 },
  { out: 'regalo-carmesi', error: 0.0005, normals: 0.25, color: 2048, detail: 1024, bake: true },
  { out: 'bolas-plateadas', error: 0.0005, normals: 0.5, color: 2048, detail: 1024, bake: true },
  { out: 'manillas-corazon', error: 0.0005, normals: 0.25, color: 2048, detail: 1024, bake: true },
  { out: 'amor-en-botella', error: 0.0005, normals: 0.25, color: 2048, detail: 1024, bake: true },
  { out: 'manillas-yin-yang', error: 0.0005, normals: 0.25, color: 2048, detail: 1024, bake: true },
  { out: 'casita-dulce', error: 0.0005, color: 2048, detail: 1024, bake: true },
  { out: 'arbolito-menta', tris: 250000, vertexColors: true },
  { out: 'grogu-peluche', error: 0.0005, color: 2048, detail: 1024, bake: true },
  { out: 'kirby-tejido', error: 0.0005, color: 2048, detail: 1024, bake: true },
  { out: 'relojes-pareja', error: 0.0005, normals: 0.5, color: 2048, detail: 1024, bake: true },
  { out: 'cactus-matera-carita', error: 0.0007, color: 2048, detail: 1024, bake: true },
  { out: 'cactus-matera-iniciales', error: 0.001, color: 2048, detail: 1024, bake: true },
  { out: 'palmera', blender: true, color: 2048, detail: 2048 },
  { out: 'velitas', blender: true, color: 2048, detail: 2048, luz: 1024 },
  { out: 'torre-reloj', blender: true, color: 2048, detail: 2048, luz: 2048 },
  { out: 'casa-balcon', blender: true, color: 2048, detail: 2048, luz: 2048 },
  { out: 'novia', blender: true, color: 2048, detail: 2048 },
  { out: 'novio', blender: true, color: 2048, detail: 2048 },
  { out: 'mishy', blender: true, color: 2048, detail: 2048 },
  { out: 'yoshi', blender: true, color: 2048, detail: 2048 },
  { out: 'frasco', blender: true, color: 2048, detail: 1024, luz: 2048 },
  { out: 'radio', blender: true, color: 2048, detail: 2048, luz: 1024 },
  { out: 'medias', blender: true, color: 2048, detail: 1024 },
];

const project = process.argv[2];
const only = process.argv.slice(3);
if (!project) throw new Error('Falta la carpeta del proyecto');
const outDir = path.join(project, 'src/collection/models');

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const countTris = (doc) =>
  doc
    .getRoot()
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((n, p) => n + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0);

// ---------- Modelos con textura ----------
const geometryOf = (prim) => ({
  pos: prim.getAttribute('POSITION').getArray(),
  nor: prim.getAttribute('NORMAL').getArray(),
  uv: prim.getAttribute('TEXCOORD_0').getArray(),
  idx: prim.getIndices().getArray(),
});

async function textured(def, file) {
  const doc = await io.read(file);
  const before = countTris(doc);
  const ratio = def.error ? 0 : Math.min(1, def.tris / before);
  const error = def.error ?? (ratio < 1 ? 0.02 : 0.0001);
  const color = def.color ?? 1024;
  const detail = def.detail ?? 512;
  await doc.transform(dedup(), flatten(), weld());
  // Con `bake`, el relieve fino que se pierde al quitar triángulos se pasa al mapa de relieve (normal map).
  const prims = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
  const high = def.bake ? prims.map((p) => Object.fromEntries(Object.entries(geometryOf(p)).map(([k, v]) => [k, v.slice()]))) : null;
  if (def.normals) prims.forEach((p) => simplifyWithNormals(p, error, def.normals));
  else await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error }));
  if (def.bake) {
    for (const [i, prim] of prims.entries()) {
      smoothNormals(prim);
      const material = prim.getMaterial();
      let tex = material.getNormalTexture();
      const png = await bakeNormals(high[i], geometryOf(prim), tex?.getImage());
      if (!tex) material.setNormalTexture((tex = doc.createTexture('normal')));
      tex.setImage(png).setMimeType('image/png');
    }
  }
  await doc.transform(
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [color, color], slots: /^baseColorTexture$/, quality: 86 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [detail, detail], slots: /^normalTexture$/, quality: def.bake ? 90 : 84 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [detail, detail], slots: /^(metallicRoughnessTexture|occlusionTexture|emissiveTexture)$/, quality: 84 }),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: 'high' })
  );
  return { doc, before, after: countTris(doc) };
}

// Reduce mirando también las normales (peso `normals`): deja más triángulos donde la superficie se curva rápido
// (bordes, biseles), que es donde un mapa de relieve no alcanza a disimular la falta de geometría.
function simplifyWithNormals(prim, error, weight) {
  const pos = new Float32Array(prim.getAttribute('POSITION').getArray());
  const nor = new Float32Array(prim.getAttribute('NORMAL').getArray());
  const idx = new Uint32Array(prim.getIndices().getArray());
  const [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, nor, 3, [weight, weight, weight], null, 0, error, []);
  prim.getIndices().setArray(out);
  compactPrimitive(prim);
}

// Normales suaves para el modelo reducido. Las que trae de fábrica son las del original en esos puntos (con todo su
// relieve), y sobre triángulos grandes hacen manchas; con normales suaves el relieve queda todo en el mapa.
// Se promedian por posición, así no se nota el corte donde se separan las islas de la textura.
function smoothNormals(prim) {
  const pos = prim.getAttribute('POSITION').getArray();
  const idx = prim.getIndices().getArray();
  const remap = MeshoptSimplifier.generatePositionRemap(pos, 3);
  const acc = new Float64Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const e1 = [0, 1, 2].map((k) => pos[b * 3 + k] - pos[a * 3 + k]);
    const e2 = [0, 1, 2].map((k) => pos[c * 3 + k] - pos[a * 3 + k]);
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; // largo = 2 × área
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) acc[remap[v] * 3 + k] += n[k];
  }
  const nor = new Float32Array(pos.length);
  for (let v = 0; v < pos.length / 3; v++) {
    const r = remap[v];
    const l = Math.hypot(acc[r * 3], acc[r * 3 + 1], acc[r * 3 + 2]) || 1;
    for (let k = 0; k < 3; k++) nor[v * 3 + k] = acc[r * 3 + k] / l;
  }
  prim.getAttribute('NORMAL').setArray(nor);
}

// ---------- Pasar el relieve del modelo original al reducido ----------
// El modelo reducido conserva las mismas coordenadas de textura (UV) que el original, así que no hace falta lanzar
// rayos: cada texel del mapa sabe en qué punto de cada superficie cae. Para cada texel se calcula la normal "real"
// (la del original con su propio mapa de relieve) y se escribe relativa a la superficie del reducido.
// El espacio tangente es el mismo que usa Three.js cuando el modelo no trae tangentes (getTangentFrame, con el eje Y
// del mapa invertido como hace GLTFLoader), así se ve igual que el original en la página.
async function bakeNormals(high, low, sourceImage) {
  let W = 2048;
  let H = 2048;
  let src = null;
  if (sourceImage) {
    const { data, info } = await sharp(sourceImage).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    src = data;
    W = info.width;
    H = info.height;
  }
  const N = new Float32Array(3);
  const T = new Float32Array(3);
  const B = new Float32Array(3);
  const au = new Float32Array(3);
  const av = new Float32Array(3);
  const cross = (o, a, b) => ((o[0] = a[1] * b[2] - a[2] * b[1]), (o[1] = a[2] * b[0] - a[0] * b[2]), (o[2] = a[0] * b[1] - a[1] * b[0]));

  // Recorre cada texel (de un mapa de W×H) cubierto por cada triángulo y deja N (normal interpolada)
  // y T, B (marco tangente ya escalado).
  function rasterize({ pos, nor, uv, idx }, W, H, visit) {
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t], i1 = idx[t + 1], i2 = idx[t + 2];
      const x0 = uv[i0 * 2] * W, y0 = uv[i0 * 2 + 1] * H;
      const x1 = uv[i1 * 2] * W, y1 = uv[i1 * 2 + 1] * H;
      const x2 = uv[i2 * 2] * W, y2 = uv[i2 * 2 + 1] * H;
      const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (Math.abs(area) < 1e-12) continue;
      const e1 = [pos[i1 * 3] - pos[i0 * 3], pos[i1 * 3 + 1] - pos[i0 * 3 + 1], pos[i1 * 3 + 2] - pos[i0 * 3 + 2]];
      const e2 = [pos[i2 * 3] - pos[i0 * 3], pos[i2 * 3 + 1] - pos[i0 * 3 + 1], pos[i2 * 3 + 2] - pos[i0 * 3 + 2]];
      const fn = [0, 0, 0];
      cross(fn, e1, e2);
      const d1u = (x1 - x0) / W, d1v = (y1 - y0) / H, d2u = (x2 - x0) / W, d2v = (y2 - y0) / H;
      for (let a = 0; a < 3; a++) (au[a] = e2[a] * d1u - e1[a] * d2u), (av[a] = e2[a] * d1v - e1[a] * d2v);
      const xmin = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5));
      const xmax = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5));
      const ymin = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5));
      const ymax = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - 0.5));
      for (let py = ymin; py <= ymax; py++) {
        const cy = py + 0.5;
        for (let px = xmin; px <= xmax; px++) {
          const cx = px + 0.5;
          const w1 = ((cx - x0) * (y2 - y0) - (x2 - x0) * (cy - y0)) / area;
          const w2 = ((x1 - x0) * (cy - y0) - (cx - x0) * (y1 - y0)) / area;
          const w0 = 1 - w1 - w2;
          if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
          for (let a = 0; a < 3; a++) N[a] = w0 * nor[i0 * 3 + a] + w1 * nor[i1 * 3 + a] + w2 * nor[i2 * 3 + a];
          const nl = Math.hypot(N[0], N[1], N[2]) || 1;
          for (let a = 0; a < 3; a++) N[a] /= nl;
          // Igual que getTangentFrame de Three.js: T = cross(au, N), B = cross(av, N), con el signo de la cara.
          const sgn = N[0] * fn[0] + N[1] * fn[1] + N[2] * fn[2] < 0 ? -1 : 1;
          cross(T, au, N);
          cross(B, av, N);
          const k = sgn / Math.sqrt(Math.max(T[0] * T[0] + T[1] * T[1] + T[2] * T[2], B[0] * B[0] + B[1] * B[1] + B[2] * B[2]) || 1);
          for (let a = 0; a < 3; a++) (T[a] *= k), (B[a] *= k);
          visit(px, py);
        }
      }
    }
  }

  // 1. Normal real del original en cada texel (geometría fina + su mapa de relieve). Se toman S×S muestras por texel
  //    y se promedian: el original tiene detalles más pequeños que un texel y una sola muestra los volvería ruido.
  const S = 3;
  const real = new Float32Array(W * H * 3);
  const has = new Uint8Array(W * H);
  rasterize(high, W * S, H * S, (sx, sy) => {
    const p = Math.floor(sy / S) * W + Math.floor(sx / S);
    let x = 0, y = 0, z = 1;
    if (src) (x = src[p * 3] / 127.5 - 1), (y = -(src[p * 3 + 1] / 127.5 - 1)), (z = src[p * 3 + 2] / 127.5 - 1);
    const r0 = T[0] * x + B[0] * y + N[0] * z;
    const r1 = T[1] * x + B[1] * y + N[1] * z;
    const r2 = T[2] * x + B[2] * y + N[2] * z;
    const l = Math.hypot(r0, r1, r2) || 1;
    real[p * 3] += r0 / l;
    real[p * 3 + 1] += r1 / l;
    real[p * 3 + 2] += r2 / l;
    has[p] = 1;
  });
  for (let p = 0; p < W * H; p++) {
    if (!has[p]) continue;
    const l = Math.hypot(real[p * 3], real[p * 3 + 1], real[p * 3 + 2]) || 1;
    for (let a = 0; a < 3; a++) real[p * 3 + a] /= l;
  }
  dilate(real, has, W, H, 4);

  // 2. Esa normal escrita relativa a la superficie del modelo reducido: se resuelve [T B N]·m = real.
  const out = new Float32Array(W * H * 3);
  const done = new Uint8Array(W * H);
  rasterize(low, W, H, (px, py) => {
    const p = py * W + px;
    let m0 = 0, m1 = 0, m2 = 1;
    if (has[p]) {
      const r0 = real[p * 3], r1 = real[p * 3 + 1], r2 = real[p * 3 + 2];
      const det = T[0] * (B[1] * N[2] - B[2] * N[1]) - B[0] * (T[1] * N[2] - T[2] * N[1]) + N[0] * (T[1] * B[2] - T[2] * B[1]);
      if (Math.abs(det) > 1e-12) {
        m0 = (r0 * (B[1] * N[2] - B[2] * N[1]) - B[0] * (r1 * N[2] - r2 * N[1]) + N[0] * (r1 * B[2] - r2 * B[1])) / det;
        m1 = (T[0] * (r1 * N[2] - r2 * N[1]) - r0 * (T[1] * N[2] - T[2] * N[1]) + N[0] * (T[1] * r2 - T[2] * r1)) / det;
        m2 = (T[0] * (B[1] * r2 - B[2] * r1) - B[0] * (T[1] * r2 - T[2] * r1) + r0 * (T[1] * B[2] - T[2] * B[1])) / det;
        if (m2 < 0.05) m2 = 0.05; // nunca apunta hacia adentro
      }
    }
    m1 = -m1; // GLTFLoader invierte el eje Y del mapa
    const l = Math.hypot(m0, m1, m2) || 1;
    out[p * 3] = m0 / l;
    out[p * 3 + 1] = m1 / l;
    out[p * 3 + 2] = m2 / l;
    done[p] = 1;
  });
  dilate(out, done, W, H, 8);
  const rgb = new Uint8Array(W * H * 3);
  for (let p = 0; p < W * H; p++) {
    if (!done[p]) (out[p * 3] = 0), (out[p * 3 + 1] = 0), (out[p * 3 + 2] = 1);
    for (let a = 0; a < 3; a++) rgb[p * 3 + a] = Math.max(0, Math.min(255, Math.round((out[p * 3 + a] * 0.5 + 0.5) * 255)));
  }
  return sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}

// Extiende los bordes de cada isla del mapa unos píxeles hacia afuera (para que el filtrado no traiga colores raros).
function dilate(data, mask, W, H, steps) {
  for (let s = 0; s < steps; s++) {
    const add = [];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x;
        if (mask[p]) continue;
        let n = 0, r0 = 0, r1 = 0, r2 = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
            const q = yy * W + xx;
            if (!mask[q]) continue;
            r0 += data[q * 3];
            r1 += data[q * 3 + 1];
            r2 += data[q * 3 + 2];
            n++;
          }
        if (n) add.push(p, r0, r1, r2);
      }
    if (!add.length) break;
    for (let i = 0; i < add.length; i += 4) {
      const p = add[i];
      const l = Math.hypot(add[i + 1], add[i + 2], add[i + 3]) || 1;
      data[p * 3] = add[i + 1] / l;
      data[p * 3 + 1] = add[i + 2] / l;
      data[p * 3 + 2] = add[i + 3] / l;
      mask[p] = 1;
    }
  }
}

// ---------- Modelos hechos en Blender ----------
async function deBlender(def, file) {
  const doc = await io.read(file);
  const before = countTris(doc);
  const root = doc.getRoot();
  root.listMeshes().forEach((m) => m.setName('')); // en el juego cada cosa se busca por el nombre de su nodo
  for (const m of root.listMaterials()) {
    const color = m.getBaseColorTexture();
    if (!color || m.getAlphaMode() !== 'OPAQUE') continue; // el velo de la novia usa la transparencia de su textura
    const orm = m.getMetallicRoughnessTexture();
    if (orm) m.setOcclusionTexture(orm); // la sombra de contacto viaja en el rojo
    const { mask, W, H } = await holes(color.getImage());
    for (const t of [color, orm, m.getNormalTexture()]) if (t) t.setImage(await fillHoles(t.getImage(), mask, W, H)).setMimeType('image/png');
  }
  await doc.transform(
    dedup(),
    weld(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [def.color, def.color], slots: /^baseColorTexture$/, quality: 88 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [def.detail, def.detail], slots: /^normalTexture$/, quality: 88 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [def.orm ?? 1024, def.orm ?? 1024], slots: /^(metallicRoughnessTexture|occlusionTexture)$/, quality: 84 }),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [def.luz ?? 1024, def.luz ?? 1024], slots: /^emissiveTexture$/, quality: 86 }),
    prune({ keepLeaves: true, keepAttributes: true }),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizeColor: 12, quantizeTexcoord: 14 })
  );
  return { doc, before, after: countTris(doc) };
}

// Lo que quedó negro del todo en el color es fondo (no pertenece a ninguna cara).
async function holes(image) {
  const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const mask = new Uint8Array(info.width * info.height);
  for (let p = 0; p < mask.length; p++) mask[p] = data[p * 3] + data[p * 3 + 1] + data[p * 3 + 2] > 0 ? 1 : 0;
  return { mask, W: info.width, H: info.height };
}

// Rellena el fondo con el promedio de lo que tenga cerca: de lejos (mipmaps) no se le mete negro a los bordes.
async function fillHoles(image, mask, W, H) {
  const { data } = await sharp(image).removeAlpha().resize(W, H).raw().toBuffer({ resolveWithObject: true });
  const levels = [{ w: W, h: H, c: new Float32Array(W * H * 3), a: new Float32Array(W * H) }];
  for (let p = 0; p < W * H; p++) if (mask[p]) (levels[0].a[p] = 1), levels[0].c.set([data[p * 3], data[p * 3 + 1], data[p * 3 + 2]], p * 3);
  while (levels.at(-1).w > 1) {
    const s = levels.at(-1);
    const w = s.w >> 1;
    const h = s.h >> 1;
    const d = { w, h, c: new Float32Array(w * h * 3), a: new Float32Array(w * h) };
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const q = y * w + x;
        for (const i of [0, 1, s.w, s.w + 1]) {
          const p = y * 2 * s.w + x * 2 + i;
          d.a[q] += s.a[p];
          for (let k = 0; k < 3; k++) d.c[q * 3 + k] += s.c[p * 3 + k];
        }
        if (d.a[q] > 1) {
          for (let k = 0; k < 3; k++) d.c[q * 3 + k] /= d.a[q];
          d.a[q] = 1;
        }
      }
    levels.push(d);
  }
  for (let l = levels.length - 2; l >= 0; l--) {
    const d = levels[l];
    const s = levels[l + 1];
    for (let p = 0; p < d.a.length; p++) {
      if (d.a[p] >= 1) continue;
      const q = Math.min(s.h - 1, ((p / d.w) | 0) >> 1) * s.w + Math.min(s.w - 1, (p % d.w) >> 1);
      const r = 1 - d.a[p];
      for (let k = 0; k < 3; k++) d.c[p * 3 + k] += s.c[q * 3 + k] * r;
      d.a[p] = 1;
    }
  }
  return sharp(Uint8Array.from(levels[0].c, (v) => Math.max(0, Math.min(255, Math.round(v)))), { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}

// ---------- Modelos muy densos: color en los vértices ----------
const srgbToLinear = new Float32Array(256).map((_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
});

async function vertexColored(def, file) {
  const src = await io.read(file);
  const node = src.getRoot().listNodes().find((n) => n.getMesh());
  const prim = node.getMesh().listPrimitives()[0];
  const pos = prim.getAttribute('POSITION').getArray();
  const nor = prim.getAttribute('NORMAL').getArray();
  const uv = prim.getAttribute('TEXCOORD_0').getArray();
  const idx = new Uint32Array(prim.getIndices().getArray());
  const before = idx.length / 3;
  const material = prim.getMaterial();
  const { data: px, info } = await sharp(material.getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  console.log(`   ${before} triángulos, ${pos.length / 3} vértices, textura ${W}×${H}`);

  // 1. Une los vértices que están en el mismo punto (la textura los tenía separados) y promedia su color y su normal.
  const remap = MeshoptSimplifier.generatePositionRemap(pos, 3);
  const nSrc = pos.length / 3;
  const newIndex = new Uint32Array(nSrc).fill(0xffffffff);
  let n = 0;
  for (let i = 0; i < nSrc; i++) if (remap[i] === i) newIndex[i] = n++;
  const P = new Float32Array(n * 3);
  const A = new Float32Array(n * 6); // normal (3) + color lineal (3)
  const cnt = new Uint32Array(n);
  for (let i = 0; i < nSrc; i++) {
    const k = newIndex[remap[i]];
    if (remap[i] === i) P.set(pos.subarray(i * 3, i * 3 + 3), k * 3);
    const tx = Math.min(W - 1, Math.max(0, Math.floor(uv[i * 2] * W)));
    const ty = Math.min(H - 1, Math.max(0, Math.floor(uv[i * 2 + 1] * H)));
    const t = (ty * W + tx) * 3;
    A[k * 6] += nor[i * 3];
    A[k * 6 + 1] += nor[i * 3 + 1];
    A[k * 6 + 2] += nor[i * 3 + 2];
    A[k * 6 + 3] += srgbToLinear[px[t]];
    A[k * 6 + 4] += srgbToLinear[px[t + 1]];
    A[k * 6 + 5] += srgbToLinear[px[t + 2]];
    cnt[k]++;
  }
  for (let k = 0; k < n; k++) {
    const l = Math.hypot(A[k * 6], A[k * 6 + 1], A[k * 6 + 2]) || 1;
    A[k * 6] /= l;
    A[k * 6 + 1] /= l;
    A[k * 6 + 2] /= l;
    A[k * 6 + 3] /= cnt[k];
    A[k * 6 + 4] /= cnt[k];
    A[k * 6 + 5] /= cnt[k];
  }
  for (let i = 0; i < idx.length; i++) idx[i] = newIndex[remap[idx[i]]];
  console.log(`   vértices únicos: ${n}`);

  // 2. Reduce triángulos cuidando la forma, la normal y los cambios de color.
  const [simplified, error] = MeshoptSimplifier.simplifyWithAttributes(idx, P, 3, A, 6, [0.4, 0.4, 0.4, 1.2, 1.2, 1.2], null, def.tris * 3, 0.05, ['Prune']);
  console.log(`   → ${simplified.length / 3} triángulos (error ${error.toFixed(5)})`);

  // 3. Se queda solo con los vértices que se usan.
  const used = new Int32Array(n).fill(-1);
  let m = 0;
  for (let i = 0; i < simplified.length; i++) {
    if (used[simplified[i]] < 0) used[simplified[i]] = m++;
    simplified[i] = used[simplified[i]];
  }
  const outP = new Float32Array(m * 3);
  for (let k = 0; k < n; k++) if (used[k] >= 0) outP.set(P.subarray(k * 3, k * 3 + 3), used[k] * 3);

  // 4. Cada vértice que quedó toma el promedio (color y normal) de todos los vértices originales más cercanos a él.
  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < m; i++) for (let a = 0; a < 3; a++) (min[a] = Math.min(min[a], outP[i * 3 + a])), (max[a] = Math.max(max[a], outP[i * 3 + a]));
  const extent = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  const G = 96;
  const cell = extent / G;
  const key = (x, y, z) => (x * 73856093) ^ (y * 19349663) ^ (z * 83492791);
  const grid = new Map();
  const cellOf = (v, a) => Math.floor((v - min[a]) / cell);
  for (let i = 0; i < m; i++) {
    const k = key(cellOf(outP[i * 3], 0), cellOf(outP[i * 3 + 1], 1), cellOf(outP[i * 3 + 2], 2));
    let list = grid.get(k);
    if (!list) grid.set(k, (list = []));
    list.push(i);
  }
  const acc = new Float64Array(m * 6);
  const accN = new Uint32Array(m);
  for (let k = 0; k < n; k++) {
    const x = P[k * 3];
    const y = P[k * 3 + 1];
    const z = P[k * 3 + 2];
    const cx = cellOf(x, 0);
    const cy = cellOf(y, 1);
    const cz = cellOf(z, 2);
    let best = -1;
    let bestD = Infinity;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          const list = grid.get(key(cx + dx, cy + dy, cz + dz));
          if (!list) continue;
          for (const i of list) {
            const d = (outP[i * 3] - x) ** 2 + (outP[i * 3 + 1] - y) ** 2 + (outP[i * 3 + 2] - z) ** 2;
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
        }
    if (best < 0) continue;
    for (let a = 0; a < 6; a++) acc[best * 6 + a] += A[k * 6 + a];
    accN[best]++;
  }
  const outN = new Float32Array(m * 3);
  const outC = new Uint16Array(m * 3);
  for (let k = 0; k < n; k++) {
    const i = used[k];
    if (i < 0) continue;
    const c = accN[i] || 1;
    const src6 = accN[i] ? acc : A;
    const o = accN[i] ? i * 6 : k * 6;
    const l = Math.hypot(src6[o], src6[o + 1], src6[o + 2]) || 1;
    outN[i * 3] = src6[o] / l;
    outN[i * 3 + 1] = src6[o + 1] / l;
    outN[i * 3 + 2] = src6[o + 2] / l;
    for (let a = 0; a < 3; a++) outC[i * 3 + a] = Math.round(Math.min(1, src6[o + 3 + a] / c) * 65535);
  }

  // 5. Documento nuevo, sin texturas.
  const doc = new Document();
  const buffer = doc.createBuffer();
  const mat = doc.createMaterial(def.out).setRoughnessFactor(0.62).setMetallicFactor(0).setDoubleSided(false);
  const out = doc
    .createPrimitive()
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(simplified).setBuffer(buffer))
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(outP).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(outN).setBuffer(buffer))
    .setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(outC).setNormalized(true).setBuffer(buffer))
    .setMaterial(mat);
  const outNode = doc.createNode(def.out).setMesh(doc.createMesh(def.out).addPrimitive(out)).setMatrix(node.getMatrix());
  doc.createScene().addChild(outNode);
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  return { doc, before, after: simplified.length / 3 };
}

fs.mkdirSync(outDir, { recursive: true });
for (const def of MODELS) {
  if (only.length && !only.includes(def.out)) continue;
  const file = path.join(project, 'Models', `${def.out}.glb`);
  const t0 = Date.now();
  console.log(`▸ ${def.out}`);
  const { doc, before, after } = await (def.blender ? deBlender(def, file) : def.vertexColors ? vertexColored(def, file) : textured(def, file));
  const dest = path.join(outDir, `${def.out}.glb`);
  await io.write(dest, doc);
  const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(2);
  console.log(`   ${Math.round(before)} → ${Math.round(after)} triángulos · ${mb(file)} MB → ${mb(dest)} MB · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
