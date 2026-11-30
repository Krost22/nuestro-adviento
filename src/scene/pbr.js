import * as THREE from 'three';
import { seeded } from './textures.js';
import { tier } from './stage.js';

// Texturas procedurales de alta calidad (color + relieve + rugosidad) y materiales físicos.
// Todo se genera en el navegador: no hay imágenes que descargar.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}

function tex(canvas, { srgb = true, repeat = [1, 1] } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 16;
  return t;
}

// ---------- Ruido (valor 2D que se repite, para texturas sin costuras) ----------
function hash2(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y, period, seed) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const px = ((xi % period) + period) % period;
  const py = ((yi % period) + period) % period;
  const px1 = (px + 1) % period;
  const py1 = (py + 1) % period;
  const a = hash2(px, py, seed);
  const b = hash2(px1, py, seed);
  const c = hash2(px, py1, seed);
  const d = hash2(px1, py1, seed);
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x, y, period, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let o = 0; o < octaves; o++) {
    sum += amp * valueNoise(x * f, y * f, period * f, seed + o * 13);
    amp *= 0.5;
    f *= 2;
  }
  return sum;
}

// Convierte un mapa de alturas (gris) en un mapa de normales que se repite sin costuras.
function heightToNormal(heights, w, h, strength = 2) {
  const [c, g] = makeCanvas(w, h);
  const img = g.createImageData(w, h);
  const at = (x, y) => heights[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

const cache = new Map();
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
};

// ---------- Piso de madera (tablones con veta, juntas y barniz) ----------
export function woodFloorMaps() {
  return once('woodFloor', () => {
    const S = 1024;
    const rows = 6;
    const rh = S / rows;
    const rnd = seeded(101);
    const albedo = new Uint8ClampedArray(S * S * 4);
    const height = new Float32Array(S * S);
    const rough = new Uint8ClampedArray(S * S * 4);
    // Cortes de cada fila (los tablones tienen largos distintos)
    const cuts = Array.from({ length: rows }, () => {
      const list = [];
      let x = -rnd() * 400;
      while (x < S) {
        list.push(x);
        x += 300 + rnd() * 380;
      }
      return list;
    });
    const plankTone = new Map();
    for (let y = 0; y < S; y++) {
      const r = Math.floor(y / rh);
      const ly = y - r * rh;
      for (let x = 0; x < S; x++) {
        const list = cuts[r];
        let p = 0;
        while (p + 1 < list.length && list[p + 1] <= x) p++;
        const key = r * 100 + p;
        if (!plankTone.has(key)) plankTone.set(key, [rnd(), rnd()]);
        const [tone, grainSeed] = plankTone.get(key);
        const lx = x - list[p];
        // Veta: ruido estirado a lo largo del tablón + anillos
        const n = fbm(x / 160, (y + grainSeed * 999) / 9, 64, 7 + Math.floor(grainSeed * 50), 4);
        const rings = Math.sin((y + n * 40 + grainSeed * 70) * 0.32) * 0.5 + 0.5;
        const grain = n * 0.7 + rings * 0.3;
        const seam = Math.min(ly, rh - ly, lx, 9999) < 2.2 ? 1 : 0;
        const base = 0.36 + tone * 0.16;
        const v = base * (0.72 + grain * 0.5) * (seam ? 0.35 : 1);
        const i = (y * S + x) * 4;
        albedo[i] = Math.min(255, v * 255 * 1.18);
        albedo[i + 1] = Math.min(255, v * 255 * 0.78);
        albedo[i + 2] = Math.min(255, v * 255 * 0.55);
        albedo[i + 3] = 255;
        height[y * S + x] = seam ? -1.5 : grain * 0.35;
        const ro = (0.38 + n * 0.2 + (seam ? 0.3 : 0)) * 255;
        rough[i] = ro;
        rough[i + 1] = ro;
        rough[i + 2] = ro;
        rough[i + 3] = 255;
      }
    }
    const [ca, ga] = makeCanvas(S, S);
    ga.putImageData(new ImageData(albedo, S, S), 0, 0);
    const [cr, gr] = makeCanvas(S, S);
    gr.putImageData(new ImageData(rough, S, S), 0, 0);
    return {
      map: tex(ca, { repeat: [4, 4] }),
      normalMap: tex(heightToNormal(height, S, S, 1.6), { srgb: false, repeat: [4, 4] }),
      roughnessMap: tex(cr, { srgb: false, repeat: [4, 4] }),
    };
  });
}

// ---------- Tela tejida (relieve de hilos) ----------
export function weaveNormal() {
  return once('weave', () => {
    const S = 256;
    const cell = 8;
    const h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const cx = Math.floor(x / cell);
        const cy = Math.floor(y / cell);
        const fx = (x % cell) / cell;
        const fy = (y % cell) / cell;
        const over = (cx + cy) % 2 === 0;
        const thread = over ? Math.sin(fy * Math.PI) * (0.6 + 0.4 * Math.sin(fx * Math.PI)) : Math.sin(fx * Math.PI) * (0.6 + 0.4 * Math.sin(fy * Math.PI));
        h[y * S + x] = thread + valueNoise(x / 6, y / 6, S / 6, 3) * 0.25;
      }
    }
    return tex(heightToNormal(h, S, S, 1.4), { srgb: false });
  });
}

// ---------- Papel / cartón con grano fino ----------
export function paperNormal() {
  return once('paper', () => {
    const S = 256;
    const h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) h[y * S + x] = fbm(x / 16, y / 16, S / 16, 11, 4);
    return tex(heightToNormal(h, S, S, 2.2), { srgb: false });
  });
}

// ---------- Papel tapiz: rayas suaves con corazones en relieve ----------
export function wallpaperMaps() {
  return once('wallpaper', () => {
    const S = 512;
    const [c, g] = makeCanvas(S, S);
    g.fillStyle = '#c9a1ae';
    g.fillRect(0, 0, S, S);
    g.fillStyle = '#c096a4';
    for (let x = 0; x < S; x += 128) g.fillRect(x, 0, 56, S);
    g.fillStyle = 'rgba(255, 228, 236, 0.22)';
    for (let x = 60; x < S; x += 128) g.fillRect(x, 0, 3, S);
    // corazones
    const heart = (x, y, s) => {
      g.beginPath();
      g.moveTo(x, y + s * 0.3);
      g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      g.fill();
    };
    g.fillStyle = 'rgba(255, 236, 242, 0.3)';
    for (let y = 30; y < S; y += 128) {
      for (let x = 92; x < S; x += 128) {
        heart(x, y, 20);
        heart(x, y + 64, 20);
      }
    }
    // relieve a partir del brillo de la imagen
    const data = g.getImageData(0, 0, S, S).data;
    const h = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) h[i] = data[i * 4] / 255 + valueNoise((i % S) / 3, Math.floor(i / S) / 3, S / 3, 5) * 0.04;
    return { map: tex(c), normalMap: tex(heightToNormal(h, S, S, 2.5), { srgb: false }) };
  });
}

// ---------- Rama de pino rosada (tarjeta con transparencia para el árbol) ----------
export function needleCardTexture() {
  return once('needleCard', () => {
    const W = 512;
    const H = 256;
    const [c, g] = makeCanvas(W, H);
    const rnd = seeded(55);
    const twig = (x0, y0, x1, y1, width) => {
      g.strokeStyle = '#7a3e4e';
      g.lineWidth = width;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 6, x1, y1);
      g.stroke();
    };
    const needles = (x0, y0, x1, y1, len, count) => {
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t;
        const dir = Math.atan2(y1 - y0, x1 - x0);
        for (const side of [-1, 1]) {
          const a = dir + side * (0.75 + rnd() * 0.35);
          const l = len * (0.75 + rnd() * 0.4) * (1 - t * 0.35);
          const grad = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l);
          grad.addColorStop(0, '#b45a7c');
          grad.addColorStop(0.55, '#e99ab8');
          grad.addColorStop(1, rnd() > 0.45 ? '#fff1f6' : '#ffd0e1');
          g.strokeStyle = grad;
          g.lineWidth = 2.2 + rnd() * 1.4;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
          g.stroke();
        }
      }
    };
    const mid = H / 2;
    // ramitas laterales y luego la principal encima
    for (let k = 0; k < 7; k++) {
      const x = 70 + k * 58;
      const side = k % 2 ? -1 : 1;
      const x1 = x + 70;
      const y1 = mid + side * (55 + rnd() * 25);
      needles(x, mid, x1, y1, 30, 14);
      twig(x, mid, x1, y1, 3);
    }
    needles(10, mid, W - 20, mid - 4, 44, 46);
    twig(10, mid, W - 20, mid - 4, 6);
    // nieve rosada (flocado) en las puntas
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255, 246, 250, ${0.4 + rnd() * 0.5})`;
      g.beginPath();
      g.arc(rnd() * W, mid + (rnd() - 0.5) * H * 0.85, 1 + rnd() * 2.2, 0, Math.PI * 2);
      g.fill();
    }
    const t = tex(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

// ---------- Ventana: cielo nocturno (capa del fondo) ----------
export function nightSkyTexture() {
  return once('sky', () => {
    const W = 2048;
    const H = 1024;
    const [c, g] = makeCanvas(W, H);
    const rnd = seeded(12);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#070921');
    sky.addColorStop(0.45, '#1f1650');
    sky.addColorStop(0.72, '#5a2f6e');
    sky.addColorStop(0.9, '#c46a93');
    sky.addColorStop(1, '#f2a2b8');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    // nubes suaves
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W;
      const y = H * (0.35 + rnd() * 0.4);
      const r = 120 + rnd() * 260;
      const cl = g.createRadialGradient(x, y, 0, x, y, r);
      cl.addColorStop(0, `rgba(255, 170, 210, ${0.05 + rnd() * 0.06})`);
      cl.addColorStop(1, 'rgba(255, 170, 210, 0)');
      g.fillStyle = cl;
      g.save();
      g.translate(x, y);
      g.scale(2.6, 0.5);
      g.translate(-x, -y);
      g.fillRect(x - r, y - r, r * 2, r * 2);
      g.restore();
    }
    // estrellas con distintos brillos
    for (let i = 0; i < 900; i++) {
      const y = Math.pow(rnd(), 1.6) * H * 0.75;
      const r = rnd() < 0.04 ? 1.8 + rnd() * 1.2 : 0.4 + rnd() * 1.1;
      g.globalAlpha = (0.3 + rnd() * 0.7) * (1 - y / (H * 0.9));
      g.fillStyle = rnd() > 0.8 ? '#ffd9ec' : '#ffffff';
      g.beginPath();
      g.arc(rnd() * W, y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    // luna con halo y cráteres suaves
    const mx = W * 0.72;
    const my = H * 0.24;
    for (const [r, a] of [[420, 0.12], [220, 0.22], [120, 0.35]]) {
      const glow = g.createRadialGradient(mx, my, 40, mx, my, r);
      glow.addColorStop(0, `rgba(255, 236, 222, ${a})`);
      glow.addColorStop(1, 'rgba(255, 236, 222, 0)');
      g.fillStyle = glow;
      g.fillRect(mx - r, my - r, r * 2, r * 2);
    }
    const moon = g.createRadialGradient(mx - 14, my - 14, 10, mx, my, 62);
    moon.addColorStop(0, '#fffaf0');
    moon.addColorStop(1, '#f6e2cf');
    g.fillStyle = moon;
    g.beginPath();
    g.arc(mx, my, 62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(214, 190, 180, 0.35)';
    for (const [dx, dy, r] of [[-18, -10, 12], [16, 12, 9], [-6, 22, 7], [22, -20, 6]]) {
      g.beginPath();
      g.arc(mx + dx, my + dy, r, 0, Math.PI * 2);
      g.fill();
    }
    return tex(c, { repeat: [1, 1] });
  });
}

// ---------- Ventana: Cartagena (capa del medio, con transparencia arriba) ----------
export function cartagenaCityTexture() {
  return once('city', () => {
    const W = 2048;
    const H = 1024;
    const [c, g] = makeCanvas(W, H);
    const rnd = seeded(11);
    const horizon = H * 0.62;
    const circle = (x, y, r) => {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };

    // Bruma rosada del horizonte detrás de la ciudad
    const haze = g.createLinearGradient(0, horizon - 260, 0, horizon);
    haze.addColorStop(0, 'rgba(255, 150, 190, 0)');
    haze.addColorStop(1, 'rgba(255, 150, 190, 0.28)');
    g.fillStyle = haze;
    g.fillRect(0, horizon - 260, W, 260);

    // Casas coloniales
    const houseColors = ['#9a5170', '#a8794a', '#4a6a86', '#a2634a', '#6a805c', '#8e72a8', '#b09a52', '#558784'];
    let x = -20;
    while (x < W) {
      const w = 70 + rnd() * 90;
      const h = 80 + rnd() * 120;
      const top = horizon - h;
      const col = houseColors[Math.floor(rnd() * houseColors.length)];
      const wall = g.createLinearGradient(0, top, 0, horizon);
      wall.addColorStop(0, col);
      wall.addColorStop(1, '#2a1a2a');
      g.fillStyle = wall;
      g.fillRect(x, top, w, h);
      g.fillStyle = '#4a2622';
      g.fillRect(x - 4, top - 9, w + 8, 11);
      for (let wy = top + 18; wy < horizon - 40; wy += 34) {
        for (let wx = x + 12; wx < x + w - 18; wx += 26) {
          const lit = rnd() > 0.35;
          g.fillStyle = lit ? (rnd() > 0.2 ? '#ffd38a' : '#ffb4cf') : '#2a2236';
          g.fillRect(wx, wy, 11, 18);
          if (lit) {
            const gl = g.createRadialGradient(wx + 5, wy + 9, 0, wx + 5, wy + 9, 22);
            gl.addColorStop(0, 'rgba(255, 200, 140, 0.25)');
            gl.addColorStop(1, 'rgba(255, 200, 140, 0)');
            g.fillStyle = gl;
            g.fillRect(wx - 18, wy - 14, 46, 46);
          }
        }
      }
      if (rnd() > 0.45) {
        g.fillStyle = '#3a2a2a';
        g.fillRect(x + 6, top + h * 0.42, w - 12, 5);
        g.fillStyle = 'rgba(232, 90, 160, 0.9)';
        for (let k = 0; k < 7; k++) circle(x + 10 + rnd() * (w - 20), top + h * 0.42 + rnd() * 10, 4 + rnd() * 5);
      }
      x += w + 3;
    }

    // Torre del Reloj
    const tx = W * 0.3;
    g.fillStyle = '#c4a678';
    g.fillRect(tx - 80, horizon - 250, 160, 250);
    g.fillStyle = '#2a1e2a';
    g.beginPath();
    g.moveTo(tx - 38, horizon);
    g.lineTo(tx - 38, horizon - 90);
    g.arc(tx, horizon - 90, 38, Math.PI, 0);
    g.lineTo(tx + 38, horizon);
    g.fill();
    g.fillStyle = '#d4b688';
    g.fillRect(tx - 58, horizon - 380, 116, 130);
    const cg = g.createRadialGradient(tx, horizon - 318, 0, tx, horizon - 318, 90);
    cg.addColorStop(0, 'rgba(255, 236, 190, 0.6)');
    cg.addColorStop(1, 'rgba(255, 236, 190, 0)');
    g.fillStyle = cg;
    g.fillRect(tx - 90, horizon - 408, 180, 180);
    g.fillStyle = '#fff1c9';
    circle(tx, horizon - 318, 38);
    g.strokeStyle = '#5a4030';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(tx, horizon - 318);
    g.lineTo(tx, horizon - 344);
    g.moveTo(tx, horizon - 318);
    g.lineTo(tx + 18, horizon - 312);
    g.stroke();
    g.fillStyle = '#c4a678';
    g.fillRect(tx - 40, horizon - 440, 80, 60);
    g.beginPath();
    g.moveTo(tx - 48, horizon - 440);
    g.lineTo(tx, horizon - 520);
    g.lineTo(tx + 48, horizon - 440);
    g.fill();

    // Campanario
    const cx = W * 0.6;
    g.fillStyle = '#b4936f';
    g.fillRect(cx - 50, horizon - 300, 100, 300);
    g.fillStyle = '#ffd38a';
    g.fillRect(cx - 18, horizon - 260, 36, 50);
    g.fillStyle = '#d07a40';
    g.beginPath();
    g.arc(cx, horizon - 300, 52, Math.PI, 0);
    g.fill();
    g.fillStyle = '#b4936f';
    g.fillRect(cx - 10, horizon - 380, 20, 40);
    circle(cx, horizon - 384, 12);

    // Murallas con garitas y faroles
    g.fillStyle = '#4a3b45';
    g.fillRect(0, horizon - 16, W, 74);
    for (let mx = 0; mx < W; mx += 44) g.fillRect(mx, horizon - 32, 24, 18);
    for (const gx of [W * 0.12, W * 0.47, W * 0.86]) {
      g.fillRect(gx - 24, horizon - 70, 48, 54);
      g.beginPath();
      g.arc(gx, horizon - 70, 24, Math.PI, 0);
      g.fill();
    }
    for (let lx = 30; lx < W; lx += 120) {
      const lg = g.createRadialGradient(lx, horizon - 6, 0, lx, horizon - 6, 34);
      lg.addColorStop(0, 'rgba(255, 210, 140, 0.95)');
      lg.addColorStop(1, 'rgba(255, 210, 140, 0)');
      g.fillStyle = lg;
      g.fillRect(lx - 34, horizon - 40, 68, 68);
    }

    // Palmeras
    g.strokeStyle = '#1d1424';
    for (const px of [W * 0.05, W * 0.2, W * 0.72, W * 0.95]) {
      const base = horizon + 58;
      const topY = base - 230 - rnd() * 60;
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(px, base);
      g.quadraticCurveTo(px + 30, (base + topY) / 2, px + 14, topY);
      g.stroke();
      g.lineWidth = 7;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        g.beginPath();
        g.moveTo(px + 14, topY);
        g.quadraticCurveTo(px + 14 + Math.cos(a) * 60, topY - 30, px + 14 + Math.cos(a) * 110, topY + 30 + Math.abs(Math.sin(a)) * 30);
        g.stroke();
      }
    }

    // Mar Caribe con reflejos de la ciudad y de la luna
    const sea = g.createLinearGradient(0, horizon + 58, 0, H);
    sea.addColorStop(0, '#2c2152');
    sea.addColorStop(1, '#0a0a20');
    g.fillStyle = sea;
    g.fillRect(0, horizon + 58, W, H - horizon - 58);
    for (let i = 0; i < 700; i++) {
      const rx = rnd() * W;
      const ry = horizon + 64 + Math.pow(rnd(), 1.4) * (H - horizon - 64);
      const near = Math.abs(rx - W * 0.72) < 110;
      g.fillStyle = near ? `rgba(255, 240, 225, ${0.35 + rnd() * 0.4})` : `rgba(255, ${170 + rnd() * 60}, ${130 + rnd() * 60}, ${0.12 + rnd() * 0.3})`;
      g.fillRect(rx, ry, 8 + rnd() * 46, 1.6 + rnd() * 1.4);
    }
    return tex(c);
  });
}

// Gradiente vertical para que las velas brillen más cerca de la llama.
export function waxGlowTexture() {
  return once('wax', () => {
    const [c, g] = makeCanvas(4, 128);
    const grad = g.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0, '#000000');
    grad.addColorStop(0.6, '#2a1606');
    grad.addColorStop(0.9, '#c0743a');
    grad.addColorStop(1, '#ffd6a0');
    g.fillStyle = grad;
    g.fillRect(0, 0, 4, 128);
    const t = tex(c);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

// ---------- Materiales físicos ----------

export function fabric(color, { map = null, sheen = '#ffffff', roughness = 0.88, normalScale = 0.35, repeat = 6 } = {}) {
  const normalMap = weaveNormal().clone();
  normalMap.repeat.set(repeat, repeat);
  normalMap.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({
    color,
    map,
    roughness,
    sheen: 1,
    sheenColor: new THREE.Color(sheen),
    sheenRoughness: 0.6,
    normalMap,
    normalScale: new THREE.Vector2(normalScale, normalScale),
  });
}

export function goldMaterial({ roughness = 0.22 } = {}) {
  return once(`gold${roughness}`, () => new THREE.MeshPhysicalMaterial({ color: '#e9c46f', metalness: 1, roughness, clearcoat: 0.4, clearcoatRoughness: 0.15 }));
}

export function glassMaterial({ color = '#ffffff', roughness = 0.04, thickness = 0.15, opacity = 0.22 } = {}) {
  if (tier.transmission) {
    return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, transmission: 1, thickness, ior: 1.48, dispersion: 0.4, specularIntensity: 1, envMapIntensity: 1.2 });
  }
  // Vidrio simulado: casi transparente de frente y más reflejante en los bordes (efecto Fresnel del clearcoat).
  return new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, transparent: true, opacity, envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, depthWrite: false });
}

export function ceramicMaterial(map, color = '#ffffff') {
  return new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
}

export function satinMaterial(color, sheen = '#ffc8dc') {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.32,
    sheen: 1,
    sheenColor: new THREE.Color(sheen),
    sheenRoughness: 0.35,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
    anisotropy: 0.6,
  });
}

// ---------- Papel de regalo en alta resolución ----------
export function polkaPaper(bg, dot) {
  return once(`polka${bg}${dot}`, () => {
    const S = 512;
    const [c, g] = makeCanvas(S, S);
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.fillStyle = dot;
    for (const [x, y] of [[128, 128], [384, 384], [384, -128], [-128, 384], [640, 384], [384, 640], [128, 640], [640, 128]]) {
      g.beginPath();
      g.arc(x, y, 34, 0, Math.PI * 2);
      g.fill();
    }
    return tex(c);
  });
}

export function heartPaper(bg, heart) {
  return once(`hearts${bg}${heart}`, () => {
    const S = 512;
    const [c, g] = makeCanvas(S, S);
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    g.fillStyle = heart;
    const draw = (x, y, s) => {
      g.beginPath();
      g.moveTo(x, y + s * 0.3);
      g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      g.fill();
    };
    draw(128, 72, 104);
    draw(384, 328, 104);
    return tex(c);
  });
}

// Papel brillante (como papel de regalo de verdad) o cartón mate por dentro.
export function wrappingPaper(map, { glossy = true, repeat = [1, 1] } = {}) {
  const m = map.clone();
  m.repeat.set(...repeat);
  m.needsUpdate = true;
  const n = paperNormal().clone();
  n.repeat.set(repeat[0] * 2, repeat[1] * 2);
  n.needsUpdate = true;
  return new THREE.MeshPhysicalMaterial({
    map: m,
    normalMap: n,
    normalScale: new THREE.Vector2(0.25, 0.25),
    roughness: glossy ? 0.48 : 0.85,
    clearcoat: glossy ? 0.45 : 0,
    clearcoatRoughness: 0.22,
  });
}
