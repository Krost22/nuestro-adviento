// Optimiza los modelos hechos en Blender (carpeta Models/, ver tools/blender) para que pesen poco en la web.
//
//   node tools/optimizar-modelos.mjs <carpeta del proyecto> [nombre…]
//
// Cada modelo original está en Models/<nombre>.glb y su versión para la web queda en src/collection/models/<nombre>.glb.
//
// Los modelos ya vienen de Blender con los triángulos justos y las texturas horneadas, así que no se reducen:
// se conservan sus nodos (agujas del reloj, copa de la palmera, mechas…) y los huesos y la caminata de los
// muñecos, se rellena el fondo de las texturas (para que de lejos no se les meta negro en los bordes) y se
// comprimen: texturas WebP y geometría con meshopt.
//   · `color` y `detail`: tamaño en px de la textura de color y del mapa de relieve.
//   · `orm` (brillo y sombra de contacto) y `luz` (mapa emisivo): por defecto 1024.
//   · `colorVertice`: bits del color de cada vértice (por defecto 12). Las agujas del arbolito traen su color así:
//     con 8 pesa 400 KB menos y de cerca se ve igual.
import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, textureCompress, dedup, prune, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

const MODELS = [
  { out: 'palmera', color: 2048, detail: 2048 },
  { out: 'velitas', color: 2048, detail: 2048, luz: 1024 },
  { out: 'torre-reloj', color: 2048, detail: 2048, luz: 2048 },
  { out: 'casa-balcon', color: 2048, detail: 2048, luz: 2048 },
  { out: 'novia', color: 2048, detail: 2048 },
  { out: 'novio', color: 2048, detail: 2048 },
  { out: 'mishy', color: 2048, detail: 2048 },
  { out: 'yoshi', color: 2048, detail: 2048 },
  { out: 'manillas-yin-yang', color: 2048, detail: 1024 },
  { out: 'amor-en-botella', color: 1024, detail: 1024 },
  { out: 'relojes-pareja', color: 1024, detail: 1024 },
  { out: 'cactus-matera-iniciales', color: 1024, detail: 1024 },
  { out: 'cactus-matera-carita', color: 1024, detail: 1024 },
  { out: 'bolas-plateadas', color: 1024, detail: 1024 },
  { out: 'kirby-tejido', color: 2048, detail: 1024 },
  { out: 'oso-flor', color: 1024, detail: 1024 },
  { out: 'casita-dulce', color: 2048, detail: 1024 },
  { out: 'arbolito-menta', color: 1024, detail: 1024, colorVertice: 8 },
  { out: 'grogu-peluche', color: 1024, detail: 1024 },
  { out: 'manillas-corazon', color: 1024, detail: 1024 },
  { out: 'regalo-dorado', color: 2048, detail: 1024 },
  { out: 'regalo-carmesi', color: 1024, detail: 1024 },
  { out: 'regalo-plateado', color: 1024, detail: 1024 },
  { out: 'muneco-rojo', color: 1024, detail: 1024 }, // (los muñecos traen huesos y su caminata: se conservan)
  { out: 'muneco-lila', color: 1024, detail: 1024 },
  { out: 'frasco', color: 2048, detail: 1024, luz: 2048 },
  { out: 'radio', color: 2048, detail: 2048, luz: 1024 },
  { out: 'medias', color: 2048, detail: 1024 },
  { out: 'switch-lite', color: 2048, detail: 1024 },
  { out: 'pesebre', color: 2048, detail: 1024, luz: 1024 },
];

const project = process.argv[2];
const only = process.argv.slice(3);
if (!project) throw new Error('Falta la carpeta del proyecto');
const outDir = path.join(project, 'src/collection/models');

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const countTris = (doc) =>
  doc
    .getRoot()
    .listMeshes()
    .flatMap((m) => m.listPrimitives())
    .reduce((n, p) => n + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0);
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
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizeColor: def.colorVertice ?? 12, quantizeTexcoord: 14 })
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

fs.mkdirSync(outDir, { recursive: true });
for (const def of MODELS) {
  if (only.length && !only.includes(def.out)) continue;
  const file = path.join(project, 'Models', `${def.out}.glb`);
  const t0 = Date.now();
  console.log(`▸ ${def.out}`);
  const { doc, before, after } = await deBlender(def, file);
  const dest = path.join(outDir, `${def.out}.glb`);
  await io.write(dest, doc);
  const mb = (f) => (fs.statSync(f).size / 1048576).toFixed(2);
  console.log(`   ${Math.round(before)} → ${Math.round(after)} triángulos · ${mb(file)} MB → ${mb(dest)} MB · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
