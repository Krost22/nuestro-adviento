import * as THREE from 'three';

// Texturas pintadas con canvas: no hay que descargar imágenes y pesan casi nada.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c, { repeat, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

// Generador pseudoaleatorio con semilla: la escena se ve igual en cada visita.
export function seeded(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawHeart(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y + s * 0.3);
  g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
  g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
  g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
  g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
  g.fill();
}

function circle(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

export function polkaTexture(bg, dot, repeat) {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = bg;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = dot;
  for (const [x, y] of [[32, 32], [96, 96], [96, -32], [-32, 96], [160, 96], [96, 160]]) circle(g, x, y, 9);
  return toTexture(c, { repeat });
}

export function heartsTexture(bg, heart, repeat) {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = bg;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = heart;
  drawHeart(g, 32, 18, 26);
  drawHeart(g, 96, 82, 26);
  return toTexture(c, { repeat });
}

// Mantel de cuadros (vichy) tejido de verdad: los hilos rosados y blancos se cruzan uno a uno,
// por eso los cuadros mezclados se ven con textura y los bordes quedan nítidos de cerca.
export function ginghamTexture(repeat) {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const img = g.createImageData(S, S);
  const rnd = seeded(77);
  const white = [255, 245, 247];
  const pink = [233, 132, 170];
  const thread = 4; // píxeles por hilo
  const noise = new Float32Array(S).map(() => 0.94 + rnd() * 0.12); // cada hilo tiene su tono
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const warp = x < S / 2 ? pink : white; // hilos verticales
      const weft = y < S / 2 ? pink : white; // hilos horizontales
      const tx = Math.floor(x / thread);
      const ty = Math.floor(y / thread);
      const over = (tx + ty) % 2 === 0; // cuál hilo pasa por encima
      const col = over ? warp : weft;
      // cada hilo es redondito: más claro en el centro que en los bordes
      const f = over ? (x % thread) / (thread - 1) : (y % thread) / (thread - 1);
      const shade = (0.86 + 0.14 * Math.sin(f * Math.PI)) * (over ? noise[tx] : noise[ty]);
      const i = (y * S + x) * 4;
      img.data[i] = Math.min(255, col[0] * shade);
      img.data[i + 1] = Math.min(255, col[1] * shade);
      img.data[i + 2] = Math.min(255, col[2] * shade);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = toTexture(c, { repeat });
  t.anisotropy = 16;
  return t;
}

export function woodFloorTexture() {
  const [c, g] = makeCanvas(1024, 1024);
  const rnd = seeded(3);
  const rows = 8;
  const rh = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    let x = -rnd() * 300;
    while (x < 1024) {
      const w = 260 + rnd() * 260;
      const l = 30 + rnd() * 10;
      g.fillStyle = `hsl(${18 + rnd() * 8}, ${32 + rnd() * 10}%, ${l}%)`;
      g.fillRect(x, r * rh, w, rh);
      g.strokeStyle = 'rgba(40, 18, 10, 0.18)';
      g.lineWidth = 1;
      for (let k = 0; k < 6; k++) {
        const yy = r * rh + 8 + rnd() * (rh - 16);
        g.beginPath();
        g.moveTo(x, yy);
        g.bezierCurveTo(x + w * 0.3, yy + rnd() * 6 - 3, x + w * 0.6, yy + rnd() * 6 - 3, x + w, yy);
        g.stroke();
      }
      g.fillStyle = 'rgba(30, 12, 8, 0.55)';
      g.fillRect(x, r * rh, 2, rh);
      x += w;
    }
    g.fillStyle = 'rgba(30, 12, 8, 0.55)';
    g.fillRect(0, r * rh, 1024, 3);
  }
  return toTexture(c, { repeat: [4, 4] });
}

export function wallpaperTexture() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#e8b4c2';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#e0a8b8';
  for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 28, 256);
  g.fillStyle = 'rgba(255, 230, 238, 0.35)';
  for (let y = 16; y < 256; y += 64) {
    drawHeart(g, 46, y, 12);
    drawHeart(g, 110, y + 32, 12);
    drawHeart(g, 174, y, 12);
    drawHeart(g, 238, y + 32, 12);
  }
  return toTexture(c, { repeat: [10, 6] });
}

export function rugTexture() {
  const [c, g] = makeCanvas(512, 512);
  const colors = ['#e88aaf', '#f6c3d6', '#fbe4ec', '#d9688f'];
  for (let i = 0; i < 12; i++) {
    g.fillStyle = colors[i % colors.length];
    circle(g, 256, 256, 256 - i * 21);
  }
  return toTexture(c);
}

export function numberTagTexture(day) {
  const S = 512;
  const [c, g] = makeCanvas(S, S);
  const m = S / 2;
  // Esmalte color crema con borde dorado doble
  const gold = g.createLinearGradient(0, 0, S, S);
  gold.addColorStop(0, '#f6dc8c');
  gold.addColorStop(0.5, '#d4a443');
  gold.addColorStop(1, '#f2d27c');
  g.fillStyle = gold;
  circle(g, m, m, m - 2);
  const enamel = g.createRadialGradient(m, m * 0.85, 10, m, m, m);
  enamel.addColorStop(0, '#fffaf3');
  enamel.addColorStop(1, '#f6e6dc');
  g.fillStyle = enamel;
  circle(g, m, m, m - 26);
  g.strokeStyle = 'rgba(212, 164, 67, 0.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(m, m, m - 44, 0, Math.PI * 2);
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#c79a2e';
  g.font = '500 34px "DM Mono", monospace';
  if ('letterSpacing' in g) g.letterSpacing = '8px';
  g.fillText('DÍA', m + 4, m - 118);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.fillStyle = '#8e1d4a';
  g.font = '400 250px "Instrument Serif", serif';
  g.fillText(String(day), m, m + 26);
  g.fillStyle = '#f08db4';
  drawHeart(g, m, m + 150, 34);
  return toTexture(c);
}

export function lidLabelTexture(title, subtitle) {
  const [c, g] = makeCanvas(1024, 512);
  const paper = g.createLinearGradient(0, 0, 0, 512);
  paper.addColorStop(0, '#fffaf4');
  paper.addColorStop(1, '#f8ebe4');
  g.fillStyle = paper;
  g.beginPath();
  g.roundRect(16, 16, 992, 480, 48);
  g.fill();
  const gold = g.createLinearGradient(0, 0, 1024, 512);
  gold.addColorStop(0, '#f6dc8c');
  gold.addColorStop(0.5, '#cf9f3f');
  gold.addColorStop(1, '#f2d27c');
  g.strokeStyle = gold;
  g.lineWidth = 12;
  g.stroke();
  g.strokeStyle = 'rgba(207, 159, 63, 0.6)';
  g.lineWidth = 2;
  g.beginPath();
  g.roundRect(44, 44, 936, 424, 30);
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#8e1d4a';
  g.font = 'italic 400 168px "Instrument Serif", serif';
  g.fillText(title, 512, 220);
  g.strokeStyle = 'rgba(194, 24, 91, 0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(300, 330);
  g.lineTo(470, 330);
  g.moveTo(554, 330);
  g.lineTo(724, 330);
  g.stroke();
  g.fillStyle = '#f08db4';
  drawHeart(g, 512, 314, 34);
  g.fillStyle = '#a0707e';
  g.font = '500 40px "DM Mono", monospace';
  if ('letterSpacing' in g) g.letterSpacing = '10px';
  g.fillText(subtitle.toUpperCase(), 517, 404);
  return toTexture(c);
}

export function softDotTexture() {
  const [c, g] = makeCanvas(64, 64);
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return toTexture(c, { srgb: false });
}

export function heartSpriteTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.shadowColor = 'rgba(255, 160, 200, 0.9)';
  g.shadowBlur = 18;
  g.fillStyle = '#ff8fbf';
  drawHeart(g, 64, 22, 84);
  return toTexture(c);
}

// La ventana: Cartagena de noche, vista desde el otro lado de la bahía.
export function cartagenaNightTexture() {
  const W = 2048;
  const H = 1024;
  const [c, g] = makeCanvas(W, H);
  const rnd = seeded(11);
  const horizon = H * 0.66;

  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#0a0d2c');
  sky.addColorStop(0.5, '#2b1d55');
  sky.addColorStop(0.82, '#7a3f78');
  sky.addColorStop(1, '#e07fa0');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  for (let i = 0; i < 320; i++) {
    g.globalAlpha = 0.35 + rnd() * 0.65;
    g.fillStyle = '#fff';
    circle(g, rnd() * W, rnd() * H * 0.5, rnd() * 1.8 + 0.4);
  }
  g.globalAlpha = 1;

  // Luna
  const mx = W * 0.8;
  const my = H * 0.18;
  const glow = g.createRadialGradient(mx, my, 20, mx, my, 220);
  glow.addColorStop(0, 'rgba(255,236,220,0.5)');
  glow.addColorStop(1, 'rgba(255,236,220,0)');
  g.fillStyle = glow;
  g.fillRect(mx - 240, my - 240, 480, 480);
  g.fillStyle = '#fff3df';
  circle(g, mx, my, 56);

  // Casas coloniales detrás de la muralla
  const houseColors = ['#8a4a63', '#9a6f3f', '#3f5f78', '#94573f', '#5f7552', '#86699a', '#a08c4a', '#4f7c78'];
  let x = -20;
  while (x < W) {
    const w = 70 + rnd() * 90;
    const h = 80 + rnd() * 110;
    const top = horizon - h;
    g.fillStyle = houseColors[Math.floor(rnd() * houseColors.length)];
    g.fillRect(x, top, w, h);
    g.fillStyle = '#5a2f2a';
    g.fillRect(x - 4, top - 9, w + 8, 11);
    for (let wy = top + 18; wy < horizon - 40; wy += 34) {
      for (let wx = x + 12; wx < x + w - 18; wx += 26) {
        g.fillStyle = rnd() > 0.38 ? '#ffd38a' : '#2a2236';
        g.fillRect(wx, wy, 11, 18);
      }
    }
    if (rnd() > 0.45) {
      g.fillStyle = '#3a2a2a';
      g.fillRect(x + 6, top + h * 0.42, w - 12, 5);
      g.fillStyle = 'rgba(232, 90, 160, 0.9)'; // buganvilla en el balcón
      for (let k = 0; k < 6; k++) circle(g, x + 10 + rnd() * (w - 20), top + h * 0.42 + rnd() * 10, 4 + rnd() * 5);
    }
    x += w + 3;
  }

  // Torre del Reloj
  const tx = W * 0.3;
  g.fillStyle = '#b8996d';
  g.fillRect(tx - 80, horizon - 250, 160, 250);
  g.fillStyle = '#2a1e2a';
  g.beginPath();
  g.moveTo(tx - 38, horizon);
  g.lineTo(tx - 38, horizon - 90);
  g.arc(tx, horizon - 90, 38, Math.PI, 0);
  g.lineTo(tx + 38, horizon);
  g.fill();
  g.fillStyle = '#c9aa7a';
  g.fillRect(tx - 58, horizon - 380, 116, 130);
  g.fillStyle = 'rgba(255, 236, 190, 0.35)';
  circle(g, tx, horizon - 318, 54);
  g.fillStyle = '#fff1c9';
  circle(g, tx, horizon - 318, 38);
  g.strokeStyle = '#5a4030';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(tx, horizon - 318);
  g.lineTo(tx, horizon - 344);
  g.moveTo(tx, horizon - 318);
  g.lineTo(tx + 18, horizon - 312);
  g.stroke();
  g.fillStyle = '#b8996d';
  g.fillRect(tx - 40, horizon - 440, 80, 60);
  g.beginPath();
  g.moveTo(tx - 48, horizon - 440);
  g.lineTo(tx, horizon - 520);
  g.lineTo(tx + 48, horizon - 440);
  g.fill();

  // Campanario de la catedral
  const cx = W * 0.6;
  g.fillStyle = '#a98a6a';
  g.fillRect(cx - 50, horizon - 300, 100, 300);
  g.fillStyle = '#ffd38a';
  g.fillRect(cx - 18, horizon - 260, 36, 50);
  g.fillStyle = '#c8743c';
  g.beginPath();
  g.arc(cx, horizon - 300, 52, Math.PI, 0);
  g.fill();
  g.fillStyle = '#a98a6a';
  g.fillRect(cx - 10, horizon - 380, 20, 40);
  circle(g, cx, horizon - 384, 12);

  // Murallas con garitas
  g.fillStyle = '#4a3b45';
  g.fillRect(0, horizon - 16, W, 74);
  for (let mxw = 0; mxw < W; mxw += 44) g.fillRect(mxw, horizon - 32, 24, 18);
  for (const gx of [W * 0.12, W * 0.47, W * 0.86]) {
    g.fillRect(gx - 24, horizon - 70, 48, 54);
    g.beginPath();
    g.arc(gx, horizon - 70, 24, Math.PI, 0);
    g.fill();
  }
  for (let lx = 30; lx < W; lx += 120) {
    const lg = g.createRadialGradient(lx, horizon - 6, 0, lx, horizon - 6, 26);
    lg.addColorStop(0, 'rgba(255, 210, 140, 0.9)');
    lg.addColorStop(1, 'rgba(255, 210, 140, 0)');
    g.fillStyle = lg;
    g.fillRect(lx - 26, horizon - 32, 52, 52);
  }

  // Palmeras
  g.strokeStyle = '#1d1424';
  g.fillStyle = '#1d1424';
  for (const px of [W * 0.05, W * 0.2, W * 0.72, W * 0.95]) {
    const base = horizon + 58;
    const topY = base - 230 - rnd() * 60;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(px, base);
    g.quadraticCurveTo(px + 30, (base + topY) / 2, px + 14, topY);
    g.stroke();
    g.lineWidth = 7;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      g.beginPath();
      g.moveTo(px + 14, topY);
      g.quadraticCurveTo(px + 14 + Math.cos(a) * 60, topY - 30, px + 14 + Math.cos(a) * 110, topY + 30 + Math.abs(Math.sin(a)) * 30);
      g.stroke();
    }
  }

  // Mar Caribe con reflejos
  const sea = g.createLinearGradient(0, horizon + 58, 0, H);
  sea.addColorStop(0, '#2a1f4f');
  sea.addColorStop(1, '#0b0b22');
  g.fillStyle = sea;
  g.fillRect(0, horizon + 58, W, H - horizon - 58);
  for (let i = 0; i < 420; i++) {
    const rx = rnd() * W;
    const ry = horizon + 64 + rnd() * (H - horizon - 64);
    const nearMoon = Math.abs(rx - mx) < 90;
    g.fillStyle = nearMoon ? 'rgba(255, 240, 220, 0.6)' : `rgba(255, ${170 + rnd() * 60}, ${120 + rnd() * 60}, ${0.15 + rnd() * 0.35})`;
    g.fillRect(rx, ry, 10 + rnd() * 40, 2);
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = 'rgba(255, 240, 220, 0.55)';
    g.fillRect(mx - 60 + rnd() * 120, horizon + 64 + rnd() * (H - horizon - 64), 20 + rnd() * 40, 2);
  }

  return toTexture(c);
}

// ---------- Texturas de la decoración ----------

const tagCache = new Map();
export function cachedNumberTag(day) {
  if (!tagCache.has(day)) tagCache.set(day, numberTagTexture(day));
  return tagCache.get(day);
}

export function mugTexture(kind) {
  const [c, g] = makeCanvas(512, 256);
  const red = '#c8323f';
  if (kind === 'red') {
    g.fillStyle = red;
    g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#fff6ef';
    g.lineWidth = 6;
    g.lineCap = 'round';
    for (const [cx, cy, s] of [[128, 128, 60], [384, 128, 60]]) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const ex = cx + Math.cos(a) * s;
        const ey = cy + Math.sin(a) * s;
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(ex, ey);
        g.stroke();
        for (const f of [0.55, 0.8]) {
          const mx = cx + Math.cos(a) * s * f;
          const my = cy + Math.sin(a) * s * f;
          for (const d of [-0.6, 0.6]) {
            g.beginPath();
            g.moveTo(mx, my);
            g.lineTo(mx + Math.cos(a + d) * 16, my + Math.sin(a + d) * 16);
            g.stroke();
          }
        }
      }
    }
  } else {
    g.fillStyle = '#fbf3ea';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = red;
    g.fillRect(0, 0, 512, 26);
    g.fillRect(0, 230, 512, 26);
    // Reno sencillo
    g.fillStyle = '#9a5b34';
    for (const ox of [80, 336]) {
      g.beginPath();
      g.ellipse(ox + 50, 150, 50, 28, 0, 0, Math.PI * 2);
      g.fill();
      g.fillRect(ox + 10, 160, 10, 50);
      g.fillRect(ox + 34, 165, 10, 45);
      g.fillRect(ox + 66, 165, 10, 45);
      g.fillRect(ox + 86, 160, 10, 50);
      g.beginPath();
      g.ellipse(ox + 105, 108, 18, 22, 0.4, 0, Math.PI * 2);
      g.fill();
      g.fillRect(ox + 92, 112, 14, 40);
      g.strokeStyle = '#6b3d22';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(ox + 100, 88);
      g.lineTo(ox + 92, 62);
      g.lineTo(ox + 80, 56);
      g.moveTo(ox + 94, 70);
      g.lineTo(ox + 104, 58);
      g.stroke();
      g.fillStyle = '#e8323f';
      circle(g, ox + 122, 112, 7);
      g.fillStyle = '#9a5b34';
    }
  }
  return toTexture(c);
}

export function candyStripeTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = '#fff6f0';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#d6283b';
  for (let k = -2; k < 4; k++) {
    g.beginPath();
    g.moveTo(k * 64, 0);
    g.lineTo(k * 64 + 32, 0);
    g.lineTo(k * 64 + 32 + 128, 128);
    g.lineTo(k * 64 + 128, 128);
    g.fill();
  }
  return toTexture(c, { repeat: [10, 1] });
}

export function notebookTexture() {
  const [c, g] = makeCanvas(256, 320);
  g.fillStyle = '#f4a9c2';
  g.fillRect(0, 0, 256, 320);
  g.fillStyle = 'rgba(255,255,255,0.35)';
  for (let y = 0; y < 320; y += 24) for (let x = (y / 24) % 2 ? 12 : 0; x < 256; x += 24) circle(g, x, y, 3);
  g.fillStyle = '#fff8ef';
  g.beginPath();
  g.roundRect(48, 70, 160, 80, 14);
  g.fill();
  g.fillStyle = '#c2185b';
  g.font = 'italic 400 34px "Instrument Serif", serif';
  g.textAlign = 'center';
  g.fillText('Nuestros', 128, 104);
  g.fillText('recuerdos', 128, 134);
  g.fillStyle = '#2f7a55';
  for (const [x, y] of [[70, 250], [190, 260]]) {
    g.beginPath();
    g.moveTo(x, y - 40);
    g.lineTo(x - 22, y);
    g.lineTo(x + 22, y);
    g.fill();
  }
  return toTexture(c);
}

export function steamTexture() {
  const [c, g] = makeCanvas(128, 128);
  const rnd = seeded(9);
  for (let i = 0; i < 14; i++) {
    const x = 40 + rnd() * 48;
    const y = 30 + rnd() * 68;
    const r = 14 + rnd() * 20;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  return toTexture(c);
}

export function clockFaceTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = '#fff6dc';
  circle(g, 64, 64, 62);
  g.strokeStyle = '#6b4a2a';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(64, 64, 58, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#6b4a2a';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    circle(g, 64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48, k % 3 ? 2.5 : 4.5);
  }
  return toTexture(c);
}

export function arcadeScreenTexture() {
  const [c, g] = makeCanvas(64, 64);
  g.fillStyle = '#1b1035';
  g.fillRect(0, 0, 64, 64);
  const heart = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  g.fillStyle = '#ff5fa2';
  heart.forEach((row, y) => [...row].forEach((ch, x) => ch === 'X' && g.fillRect(11 + x * 6, 14 + y * 6, 6, 6)));
  g.fillStyle = '#7fe0ff';
  g.fillRect(4, 56, 56, 3);
  const t = toTexture(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}

// Corazón blanco de borde difuminado: se tiñe con el color del material (corazones que se encienden).
export function heartGlowTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = '#ffffff';
  g.shadowColor = '#ffffff';
  g.shadowBlur = 22;
  drawHeart(g, 64, 27, 74);
  g.shadowBlur = 6;
  drawHeart(g, 64, 27, 74);
  return toTexture(c, { srgb: false });
}

// Pantalla encendida de un reloj inteligente: aro de actividad y la línea del pulso
// (el corazón va aparte, en su propio plano, para que pueda latir).
export function watchScreenTexture() {
  const [c, g] = makeCanvas(256, 256);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.shadowBlur = 10;
  const ring = g.createLinearGradient(40, 20, 216, 236);
  ring.addColorStop(0, '#ff8fc0');
  ring.addColorStop(1, '#b99cff');
  g.strokeStyle = ring;
  g.shadowColor = '#ff8fc0';
  g.lineWidth = 13;
  g.beginPath();
  g.arc(128, 128, 102, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.8);
  g.stroke();
  g.strokeStyle = '#ffd3e4';
  g.lineWidth = 6;
  g.beginPath();
  [[74, 190], [106, 190], [115, 172], [127, 208], [139, 180], [147, 190], [182, 190]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  return toTexture(c);
}

export function stripeTexture(a, b, stripes = 8, vertical = false) {
  const [c, g] = makeCanvas(128, 128);
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 ? b : a;
    if (vertical) g.fillRect((i * 128) / stripes, 0, 128 / stripes + 1, 128);
    else g.fillRect(0, (i * 128) / stripes, 128, 128 / stripes + 1);
  }
  return toTexture(c);
}

export function questionTexture() {
  const [c, g] = makeCanvas(128, 128);
  g.shadowColor = 'rgba(255, 150, 200, 0.9)';
  g.shadowBlur = 16;
  g.fillStyle = '#ffd6e6';
  g.font = 'italic 400 120px "Instrument Serif", serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('?', 64, 70);
  return toTexture(c);
}

// Puntos de crochet (en gris): se multiplica por el color del hilo y también da relieve.
let crochetCanvas;
export function crochetTexture(repeatU, repeatV) {
  if (!crochetCanvas) {
    const [c, g] = makeCanvas(128, 128);
    g.fillStyle = '#8a8a8a';
    g.fillRect(0, 0, 128, 128);
    const rows = 8;
    const cols = 8;
    const rh = 128 / rows;
    const cw = 128 / cols;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const x0 = k * cw + cw / 2 + (r % 2 ? cw / 2 : 0);
        const y = r * rh + rh / 2;
        // Cada punto es una "V" de dos óvalos; se repite a los lados para que la textura empate.
        for (const x of [x0, x0 - 128]) {
          for (const side of [-1, 1]) {
            g.save();
            g.translate(x + side * 3.2, y);
            g.rotate(side * 0.55);
            g.scale(0.55, 1);
            const grad = g.createRadialGradient(0, 0, 0, 0, 0, 7.5);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.7, '#d6d6d6');
            grad.addColorStop(1, 'rgba(160,160,160,0)');
            g.fillStyle = grad;
            g.beginPath();
            g.arc(0, 0, 7.5, 0, Math.PI * 2);
            g.fill();
            g.restore();
          }
        }
      }
      g.fillStyle = 'rgba(40,40,40,0.35)';
      g.fillRect(0, (r + 1) * rh - 1, 128, 1.5);
    }
    crochetCanvas = c;
  }
  // Sin espacio de color: el gris se usa tal cual para oscurecer un poco entre puntos.
  const t = new THREE.CanvasTexture(crochetCanvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatU, repeatV);
  t.anisotropy = 8;
  return t;
}

// Mochis: granulado suave (relieve) y polvito de almidón, más denso arriba.
let mochiGrain;
export function mochiGrainTexture() {
  if (mochiGrain) return mochiGrain;
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 256, 256);
  const rnd = seeded(41);
  for (let i = 0; i < 2600; i++) {
    const v = 110 + rnd() * 50;
    g.fillStyle = `rgb(${v},${v},${v})`;
    circle(g, rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.6);
  }
  mochiGrain = toTexture(c, { srgb: false, repeat: [3, 2] });
  return mochiGrain;
}

let mochiDust;
export function mochiDustTexture() {
  if (mochiDust) return mochiDust;
  const [c, g] = makeCanvas(512, 256);
  const rnd = seeded(43);
  // La parte de arriba de la textura corresponde a la parte de arriba del mochi.
  for (let i = 0; i < 5200; i++) {
    const y = Math.pow(rnd(), 1.8) * 150;
    const a = (1 - y / 150) * (0.35 + rnd() * 0.5);
    g.fillStyle = `rgba(255,255,255,${a})`;
    circle(g, rnd() * 512, y, 0.5 + rnd() * 1.4);
  }
  const haze = g.createLinearGradient(0, 0, 0, 120);
  haze.addColorStop(0, 'rgba(255,255,255,0.55)');
  haze.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = haze;
  g.fillRect(0, 0, 512, 120);
  mochiDust = toTexture(c);
  return mochiDust;
}
