// Partículas del regalo: un solo lienzo encima de todo, con partículas recicladas y dibujos hechos una vez
// (chispa, brillo, corazón, estrella, flor, pétalo, copo, punto, anillo, gota, humo, moneda y confeti).
// k.burst y k.rain, que antes creaban un <span> con emoji por partícula, ahora usan esto: los 24 regalos
// lo ganan sin tocarlos. Los emoji conocidos (✨ 💖 🌸 ❄️ 🎉…) se cambian por su dibujo; los demás se
// dibujan como letra una sola vez y se reutilizan.
//
//   k.fx.emit('chispa', x, y, { n, size, colors, spread, up, life, gravity })
//   k.fx.spray('corazon', x, y, { angle, cone, speed: [min, max] })   ← en una dirección
//   k.fx.rain('copo', { n, dur, size })
//   k.fx.ring(x, y, { color, radius, width, life })
import { rand, TAU, rgba, shade } from './util.js';

const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif';
const SIZE = 64; // cada dibujo se hace en 64 × 64 (a doble resolución) y se escala al pintarlo
const sprites = new Map();

const HEART = typeof Path2D === 'function' ? new Path2D('M50 88 C20 62 4 44 4 28 C4 14 15 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C85 4 96 14 96 28 C96 44 80 62 50 88Z') : null;

function starPath(c, points, outer, inner, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = rot + (i * Math.PI) / points;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
}

const DRAW = {
  chispa(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 30);
    g.addColorStop(0, rgba(color, 0.95));
    g.addColorStop(0.22, rgba(color, 0.42));
    g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 30, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    starPath(c, 4, 27, 3.2);
    c.fill();
    c.globalAlpha = 0.65;
    starPath(c, 4, 13, 2.2, Math.PI / 4 - Math.PI / 2);
    c.fill();
  },
  brillo(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 30);
    g.addColorStop(0, rgba(color, 1));
    g.addColorStop(0.35, rgba(color, 0.55));
    g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 30, 0, TAU);
    c.fill();
  },
  corazon(c, color) {
    if (!HEART) return DRAW.punto(c, color);
    c.scale(0.54, 0.54);
    c.translate(-50, -47);
    const g = c.createLinearGradient(0, 0, 0, 92);
    g.addColorStop(0, shade(color, 0.38));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, -0.28));
    c.fillStyle = g;
    c.fill(HEART);
    c.lineWidth = 3;
    c.strokeStyle = shade(color, -0.4);
    c.globalAlpha = 0.45;
    c.stroke(HEART);
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.62)';
    c.beginPath();
    c.ellipse(30, 26, 12, 7, -0.5, 0, TAU);
    c.fill();
  },
  estrella(c, color) {
    const g = c.createLinearGradient(0, -26, 0, 26);
    g.addColorStop(0, shade(color, 0.45));
    g.addColorStop(1, shade(color, -0.2));
    c.fillStyle = g;
    starPath(c, 5, 27, 11.5);
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = shade(color, -0.35);
    c.globalAlpha = 0.5;
    c.stroke();
    c.globalAlpha = 0.7;
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(-6, -9, 5, 3, -0.6, 0, TAU);
    c.fill();
  },
  flor(c, color) {
    for (let i = 0; i < 5; i++) {
      c.save();
      c.rotate((i * TAU) / 5);
      const g = c.createLinearGradient(0, -3, 0, -27);
      g.addColorStop(0, shade(color, -0.18));
      g.addColorStop(1, shade(color, 0.32));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(0, -15, 9, 13.5, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#ffd54a';
    c.beginPath();
    c.arc(0, 0, 6.5, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(170,100,0,.45)';
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.arc(Math.cos(i) * 3, Math.sin(i * 1.7) * 3, 1.1, 0, TAU);
      c.fill();
    }
  },
  petalo(c, color) {
    const g = c.createLinearGradient(0, -24, 0, 22);
    g.addColorStop(0, shade(color, 0.35));
    g.addColorStop(1, shade(color, -0.15));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 23);
    c.bezierCurveTo(-17, 6, -12, -19, 0, -25);
    c.bezierCurveTo(12, -19, 17, 6, 0, 23);
    c.fill();
    c.strokeStyle = shade(color, -0.25);
    c.globalAlpha = 0.35;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 18);
    c.quadraticCurveTo(2, 0, 0, -18);
    c.stroke();
  },
  copo(c, color) {
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.shadowColor = 'rgba(255,255,255,.9)';
    c.shadowBlur = 6;
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.save();
      c.rotate((i * TAU) / 6);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -25);
      for (const [y, l] of [
        [-11, 7],
        [-18, 5.5],
      ]) {
        c.moveTo(0, y);
        c.lineTo(-l, y - l);
        c.moveTo(0, y);
        c.lineTo(l, y - l);
      }
      c.stroke();
      c.restore();
    }
  },
  punto(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 14);
    g.addColorStop(0, color);
    g.addColorStop(0.65, color);
    g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 14, 0, TAU);
    c.fill();
  },
  anillo(c, color) {
    c.strokeStyle = color;
    c.lineWidth = 5;
    c.beginPath();
    c.arc(0, 0, 21, 0, TAU);
    c.stroke();
  },
  gota(c, color) {
    const g = c.createLinearGradient(-12, -24, 12, 22);
    g.addColorStop(0, shade(color, 0.5));
    g.addColorStop(1, shade(color, -0.2));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, -25);
    c.bezierCurveTo(6, -12, 17, -2, 17, 9);
    c.arc(0, 9, 17, 0, Math.PI);
    c.bezierCurveTo(-17, -2, -6, -12, 0, -25);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath();
    c.ellipse(-6, 6, 3.5, 6, 0.3, 0, TAU);
    c.fill();
  },
  humo(c, color) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 30);
    g.addColorStop(0, rgba(color, 0.75));
    g.addColorStop(0.6, rgba(color, 0.3));
    g.addColorStop(1, rgba(color, 0));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 30, 0, TAU);
    c.fill();
  },
  moneda(c, color) {
    const g = c.createRadialGradient(-8, -9, 2, 0, 0, 26);
    g.addColorStop(0, '#fff3b8');
    g.addColorStop(0.5, color);
    g.addColorStop(1, shade(color, -0.3));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 25, 0, TAU);
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = shade(color, -0.25);
    c.stroke();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(255,240,190,.8)';
    c.beginPath();
    c.arc(0, 0, 19, 0, TAU);
    c.stroke();
    c.fillStyle = shade(color, -0.45);
    c.font = '700 22px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('♥', 0, 1);
  },
};

// Emoji que traen los juegos → [dibujo, color]
const GLYPHS = {
  '✨': ['chispa', '#fff1b8'],
  '✦': ['chispa', '#ffe39a'],
  '✧': ['chispa', '#ffffff'],
  '⭐': ['estrella', '#ffd23f'],
  '🌟': ['estrella', '#ffd23f'],
  '☀': ['brillo', '#ffcf4a'],
  '💖': ['corazon', '#ff5c9a'],
  '💗': ['corazon', '#ff7eb6'],
  '💕': ['corazon', '#ff8fbf'],
  '💞': ['corazon', '#ff6fa8'],
  '💓': ['corazon', '#ff6fa8'],
  '❤': ['corazon', '#e8283f'],
  '♥': ['corazon', '#ff5f8f'],
  '💛': ['corazon', '#ffcc33'],
  '💜': ['corazon', '#a77bff'],
  '🧡': ['corazon', '#ff9a3c'],
  '💙': ['corazon', '#5aa9ff'],
  '💚': ['corazon', '#4fd18b'],
  '🤍': ['corazon', '#ffffff'],
  '🌸': ['flor', '#ffb3cf'],
  '🌺': ['flor', '#ff5e7e'],
  '🌼': ['flor', '#ffd34d'],
  '🌷': ['petalo', '#ff7aa8'],
  '❄': ['copo', '#ffffff'],
  '✻': ['copo', '#ffffff'],
  '•': ['punto', '#ffffff'],
  '·': ['punto', '#ffffff'],
  '○': ['anillo', '#ffffff'],
  '💦': ['gota', '#7cc8ff'],
  '💧': ['gota', '#7cc8ff'],
  '🎉': ['confeti', null],
  '🎊': ['confeti', null],
  '💨': ['humo', '#e8e8f0'],
  '🪙': ['moneda', '#f0c24d'],
};
const DEFAULT_COLOR = { chispa: '#fff1b8', brillo: '#ffe7a8', corazon: '#ff5c9a', estrella: '#ffd23f', flor: '#ffb3cf', petalo: '#ffb3cf', copo: '#ffffff', punto: '#ffffff', anillo: '#ffffff', gota: '#7cc8ff', humo: '#eeeef4', moneda: '#f0c24d' };
const CONFETTI = ['#ff5c9a', '#ffd23f', '#7fe0a8', '#7cc8ff', '#ffffff', '#c7a6ff'];
// Cómo se mueve cada tipo: brillo aditivo, vuelta 3D (voltearse al caer), vaivén y gravedad propia
const KINDS = {
  chispa: { blend: 'lighter', spin: 2 },
  brillo: { blend: 'lighter', spin: 0 },
  corazon: { spin: 1.5 },
  estrella: { spin: 3 },
  flor: { spin: 2, flip: true, sway: 14, air: 2.2 },
  petalo: { spin: 3, flip: true, sway: 18, air: 2.6 },
  copo: { spin: 1.2, sway: 12, air: 2.4 },
  punto: { spin: 0 },
  anillo: { spin: 0 },
  gota: { spin: 0, align: true },
  humo: { spin: 0.6, grow: 1.8, air: 2 },
  moneda: { spin: 0, flip: true },
  confeti: { spin: 5, flip: true, sway: 10, air: 1.6 },
  glifo: { spin: 1.5 },
};

export function glyphKind(ch) {
  const key = String(ch).replace(/️/g, '');
  return GLYPHS[key] ?? ['glifo', key];
}

function sprite(kind, color) {
  const key = `${kind}|${color}`;
  let cv = sprites.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = SIZE * 2;
  const c = cv.getContext('2d');
  c.scale(2, 2);
  c.translate(SIZE / 2, SIZE / 2);
  if (kind === 'glifo') {
    c.font = `46px ${EMOJI_FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffffff';
    c.fillText(color, 0, 2);
  } else (DRAW[kind] ?? DRAW.punto)(c, color);
  sprites.set(key, cv);
  return cv;
}

export function installFx(k) {
  const parts = [];
  let layer = null;
  let stop = null;

  const ensure = () => {
    if (!layer) {
      layer = k.canvas(k.root, { cls: 'g-fx' });
    }
    if (!stop) stop = k.loop(tick);
  };

  function add(p) {
    const max = k.quality?.max ?? 420;
    if (parts.length >= max) parts.splice(0, parts.length - max + 1);
    const def = KINDS[p.kind] ?? KINDS.glifo;
    p.blend ??= def.blend ?? 'source-over';
    p.flip ??= !!def.flip;
    p.sway ??= def.sway ?? 0;
    p.air ??= def.air ?? 0;
    p.grow ??= def.grow ?? 1;
    p.align ??= !!def.align;
    p.t = -(p.delay ?? 0);
    p.fp = rand(0, TAU);
    p.fv = p.flip ? rand(5, 11) : 0;
    p.sp = rand(0, TAU);
    if (p.kind === 'confeti') {
      p.cw = p.size * rand(0.38, 0.55);
      p.ch = p.size * rand(0.18, 0.28);
    } else if (p.kind !== 'ring') p.img = sprite(p.kind, p.kind === 'glifo' ? p.color : p.color ?? DEFAULT_COLOR[p.kind] ?? '#fff');
    parts.push(p);
    ensure();
    return p;
  }

  function tick(dt) {
    const c = layer.ctx;
    const d = layer.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, layer.cv.width, layer.cv.height);
    const H = layer.h;
    let w = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.t += dt;
      if (p.t < 0) {
        parts[w++] = p;
        continue;
      }
      if (p.t >= p.life || p.y > H + 80) continue;
      // física: aire, gravedad, vaivén, giro y vuelta
      const drag = p.drag + p.air;
      if (drag) {
        const f = Math.exp(-drag * dt);
        p.vx *= f;
        if (p.air) p.vy = p.vy * f + (p.term ?? 90) * (1 - f) * (p.g ? 1 : 0);
      }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.fp += p.fv * dt;
      p.sp += dt * 2.2;
      parts[w++] = p;

      const f = p.t / p.life;
      let a = p.alpha ?? 1;
      if (p.fade === 'end') a *= f > 0.8 ? (1 - f) / 0.2 : 1;
      else a *= f < 0.08 ? f / 0.08 : f > 0.55 ? (1 - f) / 0.45 : 1;
      if (a <= 0.004) continue;
      c.globalAlpha = Math.min(1, a);
      c.globalCompositeOperation = p.blend;
      const pop = p.s0 + (1 - p.s0) * Math.min(1, p.t / 0.16);
      const s = pop * (1 + (p.grow - 1) * f);
      const x = p.x + (p.sway ? Math.sin(p.sp) * p.sway : 0);
      if (p.kind === 'ring') {
        const r = p.radius * (1 - (1 - f) * (1 - f) * (1 - f));
        c.setTransform(d, 0, 0, d, 0, 0);
        c.strokeStyle = p.color;
        c.lineWidth = p.width * (1 - f * 0.6);
        c.beginPath();
        c.arc(x, p.y, Math.max(0.1, r), 0, TAU);
        c.stroke();
        continue;
      }
      const rot = p.align ? Math.atan2(p.vy, p.vx) + Math.PI / 2 : p.rot;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const sx = s * (p.flip ? Math.cos(p.fp) : 1);
      c.setTransform(cos * sx * d, sin * sx * d, -sin * s * d, cos * s * d, x * d, p.y * d);
      if (p.kind === 'confeti') {
        c.fillStyle = p.color;
        c.fillRect(-p.cw / 2, -p.ch / 2, p.cw, p.ch);
      } else c.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
    }
    parts.length = w;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    if (!parts.length) {
      stop?.();
      stop = null;
    }
  }

  const colorFor = (kind, colors, i, fallback) => (colors ? colors[i % colors.length] : kind === 'confeti' ? CONFETTI[i % CONFETTI.length] : fallback);

  const fx = {
    // Estallido hacia arriba que cae (como el k.burst de siempre)
    emit(kind, x, y, { n = 12, size = 22, colors = null, spread = 90, up = 70, life = 1.1, gravity = 640, drag = 0.6, spin = null, alpha = 1, blend, delay = 0 } = {}) {
      const def = KINDS[kind] ?? KINDS.glifo;
      for (let i = 0; i < n; i++) {
        const h = rand(up * 0.4, up + spread * 0.5);
        add({
          kind,
          color: colorFor(kind, colors, i, undefined),
          x,
          y,
          vx: rand(-spread, spread) / (life * 0.8),
          vy: -Math.sqrt(2 * gravity * Math.max(1, h)),
          g: gravity,
          drag,
          size: size * rand(0.6, 1.2),
          life: life * rand(0.85, 1.15),
          rot: rand(-0.6, 0.6),
          vr: rand(-1, 1) * (spin ?? def.spin ?? 1.5),
          s0: 0.3,
          alpha,
          blend,
          delay: delay ? rand(0, delay) : 0,
        });
      }
    },
    // Chorro en una dirección (ángulo en radianes; 0 = derecha, −π/2 = arriba)
    spray(kind, x, y, { n = 10, size = 18, colors = null, angle = -Math.PI / 2, cone = 0.9, speed = [140, 320], life = 0.9, gravity = 380, drag = 1.4, alpha = 1, blend } = {}) {
      const def = KINDS[kind] ?? KINDS.glifo;
      for (let i = 0; i < n; i++) {
        const a = angle + rand(-cone / 2, cone / 2);
        const v = rand(speed[0], speed[1]);
        add({
          kind,
          color: colorFor(kind, colors, i, undefined),
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          g: gravity,
          drag,
          size: size * rand(0.65, 1.2),
          life: life * rand(0.8, 1.2),
          rot: rand(-Math.PI, Math.PI),
          vr: rand(-1, 1) * (def.spin ?? 1.5),
          s0: 0.5,
          alpha,
          blend,
        });
      }
    },
    // Lluvia desde arriba de toda la pantalla
    rain(kind, { n = 26, dur = 3.2, size = 26, colors = null, wind = 0 } = {}) {
      const { w, h } = k.size();
      const def = KINDS[kind] ?? KINDS.glifo;
      for (let i = 0; i < n; i++) {
        const life = dur * rand(0.7, 1.3);
        add({
          kind,
          color: colorFor(kind, colors, i, undefined),
          x: rand(0, w),
          y: -40,
          vx: rand(-20, 20) + wind,
          vy: (h + 120) / life,
          g: 0,
          drag: 0,
          air: 0,
          size: size * rand(0.6, 1.3),
          life,
          delay: rand(0, dur * 0.6),
          rot: rand(0, TAU),
          vr: rand(-1, 1) * Math.max(1.2, def.spin ?? 1.5) * 2.5,
          sway: def.sway ?? 16,
          s0: 1,
          fade: 'end',
        });
      }
    },
    // Onda que se abre (para golpes, encajes, momentos firma)
    ring(x, y, { color = 'rgba(255,255,255,.85)', radius = 70, width = 3, life = 0.6 } = {}) {
      add({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, drag: 0, air: 0, color, radius, width, life, size: 0, rot: 0, vr: 0, s0: 1, fade: 'end', blend: 'source-over' });
    },
    // Una sola partícula (para estelas que siguen al dedo)
    one(kind, x, y, o = {}) {
      add({ kind, x, y, vx: o.vx ?? 0, vy: o.vy ?? 0, g: o.gravity ?? 0, drag: o.drag ?? 2, size: o.size ?? 14, life: o.life ?? 0.6, rot: o.rot ?? rand(0, TAU), vr: o.vr ?? 0, s0: o.s0 ?? 1, color: o.color, alpha: o.alpha ?? 1, blend: o.blend, fade: o.fade });
    },
    clear() {
      parts.length = 0;
    },
    get count() {
      return parts.length;
    },
  };

  // ---------- Los de antes: mismos parámetros, ahora en el lienzo ----------
  const burst = (x, y, { chars = ['✨'], n = 10, spread = 90, up = 70, size = 22, dur = 1.1, colors = null } = {}) => {
    for (let i = 0; i < n; i++) {
      const [kind, col] = glyphKind(chars[i % chars.length]);
      const color = kind === 'glifo' ? col : colors ? colors[i % colors.length] : kind === 'confeti' ? CONFETTI[i % CONFETTI.length] : col;
      const h = rand(up * 0.4, up + spread * 0.5);
      add({
        kind,
        color,
        x,
        y,
        vx: rand(-spread, spread) / (dur * 0.8),
        vy: -Math.sqrt(2 * 640 * h),
        g: 640,
        drag: 0.6,
        air: 0,
        size: size * rand(0.6, 1.2),
        life: dur * rand(0.85, 1.15),
        rot: rand(-0.6, 0.6),
        vr: rand(-2.5, 2.5),
        s0: 0.3,
      });
    }
  };
  const rain = (chars = ['🌸'], { n = 26, dur = 3.2, size = 26 } = {}) => {
    const { w, h } = k.size();
    for (let i = 0; i < n; i++) {
      const [kind, col] = glyphKind(chars[i % chars.length]);
      const color = kind === 'confeti' ? CONFETTI[i % CONFETTI.length] : col;
      const life = dur * rand(0.7, 1.3);
      add({
        kind,
        color,
        x: rand(0, w),
        y: -40,
        vx: rand(-25, 25),
        vy: (h + 120) / life,
        g: 0,
        drag: 0,
        air: 0,
        size: size * rand(0.6, 1.3),
        life,
        delay: rand(0, dur * 0.6),
        rot: rand(0, TAU),
        vr: rand(-3.8, 3.8),
        sway: KINDS[kind]?.sway ?? 12,
        s0: 1,
        fade: 'end',
      });
    }
  };

  k.fx = fx;
  k.burst = burst;
  k.rain = rain;
}
