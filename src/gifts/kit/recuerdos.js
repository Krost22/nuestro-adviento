// Recuerdos para el día 24 (mejora 8 de PLAN-AAA.md): al terminar cada regalo se guarda una miniatura
// de lo que ella hizo ese día (su casita, su tira de fotos, su Polaroid, su vale sellado…). El 24 los
// muestra a lo largo del hilo rojo. Se guardan en IndexedDB, que aguanta imágenes; si Safari los borra
// (pasa si no entra en una semana), el 24 usa dibujos por defecto.
//
//   guardarRecuerdo(día, blob, etiqueta)    leerRecuerdos() → Map(día → { url, label, at })
//   borrarRecuerdos()                        miniatura(lienzo | imagen | url, lado) → Blob
const DB = 'adviento-recuerdos';
const STORE = 'dias';
let opening = null;

function db() {
  if (!('indexedDB' in window)) return Promise.reject(new Error('Sin IndexedDB'));
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  opening.catch(() => (opening = null));
  return opening;
}

async function run(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function guardarRecuerdo(day, blob, label = '') {
  try {
    await run('readwrite', (s) => s.put({ blob, label, at: Date.now() }, Number(day)));
    return true;
  } catch {
    return false;
  }
}

export async function leerRecuerdos() {
  const out = new Map();
  try {
    const d = await db();
    await new Promise((resolve) => {
      const req = d.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (!c) return resolve();
        out.set(Number(c.key), { label: c.value.label, at: c.value.at, url: URL.createObjectURL(c.value.blob) });
        c.continue();
      };
      req.onerror = () => resolve();
    });
  } catch {
    // sin recuerdos: el 24 usa sus dibujos
  }
  return out;
}

export async function borrarRecuerdos() {
  try {
    await run('readwrite', (s) => s.clear());
  } catch {
    // nada que borrar
  }
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

// Convierte lo que sea (lienzo, imagen, ImageBitmap o dirección de imagen) en una miniatura de `size` px
// por el lado más largo. WebP si se puede (guarda transparencia y pesa poco); si no, PNG.
export async function miniatura(src, size = 320) {
  let img = src;
  if (typeof src === 'string') img = await loadImage(src);
  else if (src instanceof HTMLImageElement && !src.complete) await new Promise((r) => (src.onload = r));
  const w0 = img.naturalWidth || img.videoWidth || img.width;
  const h0 = img.naturalHeight || img.videoHeight || img.height;
  if (!w0 || !h0) throw new Error('Imagen vacía');
  const s = Math.min(1, size / Math.max(w0, h0));
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w0 * s));
  cv.height = Math.max(1, Math.round(h0 * s));
  const c = cv.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const blob = (await new Promise((r) => cv.toBlob(r, 'image/webp', 0.86))) ?? (await new Promise((r) => cv.toBlob(r, 'image/png')));
  if (!blob) throw new Error('No se pudo guardar la imagen');
  // Algunos navegadores ignoran WebP y devuelven PNG: da igual, los dos sirven
  return blob;
}
