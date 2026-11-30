// Texturas hechas a mano (mejora 13 de PLAN-AAA.md): punto de crochet, fieltro, papel, cartón, madera y
// tela. Así lo que se dibuja en 2D combina con las piezas tejidas de la colección. Cada textura se genera
// una vez (a doble resolución, sin costuras al repetirse) y se reutiliza.
//
//   k.craft.fill(ctx, path2d, 'tejido', '#e8799f')        rellena una forma en un lienzo
//   ctx.fillStyle = k.craft.pattern(ctx, 'fieltro', color) patrón para pintar lo que sea
//   el.style.background = k.craft.css('papel', '#fff7ea')   fondo para un elemento HTML
//   k.craft.kinds → ['tejido', 'fieltro', 'papel', 'carton', 'madera', 'tela']
import { rand, shade, rgba } from './util.js';

const S = 24; // lado de la baldosa en px lógicos (se dibuja al doble)
const tiles = new Map();
const urls = new Map();

// Dibuja `fn` nueve veces corrida un lado de baldosa: lo que se sale por un borde entra por el otro.
const wrap = (fn) => {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) fn(dx, dy);
};

const DRAW = {
  tejido(c, color) {
    // Puntos en V, como el tejido de los muñecos: cada punto son dos "piernas" inclinadas.
    const W = S / 2;
    for (let row = 0; row < 2; row++)
      for (let col = 0; col < 2; col++) {
        const cx = col * W + W / 2;
        const cy = row * W + W / 2;
        const tone = shade(color, rand(-0.07, 0.07));
        for (const side of [-1, 1]) {
          c.save();
          c.translate(cx + side * 2.6, cy);
          c.rotate(side * 0.45);
          const g = c.createLinearGradient(-3, 0, 3, 0);
          g.addColorStop(0, shade(tone, -0.18));
          g.addColorStop(0.5, shade(tone, 0.16));
          g.addColorStop(1, shade(tone, -0.18));
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(0, 0, 3, 6.2, 0, 0, Math.PI * 2);
          c.fill();
          c.strokeStyle = rgba(shade(color, -0.45), 0.35);
          c.lineWidth = 0.6;
          c.stroke();
          c.restore();
        }
      }
    // pelusita de la lana
    c.strokeStyle = rgba(shade(color, 0.5), 0.2);
    c.lineWidth = 0.4;
    for (let i = 0; i < 26; i++) {
      const x = rand(0, S);
      const y = rand(0, S);
      const a = rand(0, Math.PI * 2);
      const l = rand(1, 2.6);
      wrap((dx, dy) => {
        c.beginPath();
        c.moveTo(x + dx, y + dy);
        c.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
        c.stroke();
      });
    }
  },
  fieltro(c, color) {
    for (let i = 0; i < 6; i++) {
      const x = rand(0, S);
      const y = rand(0, S);
      const r = rand(4, 9);
      const tone = Math.random() < 0.5 ? shade(color, 0.12) : shade(color, -0.1);
      wrap((dx, dy) => {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, rgba(tone, 0.35));
        g.addColorStop(1, rgba(tone, 0));
        c.fillStyle = g;
        c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      });
    }
    c.lineWidth = 0.45;
    for (let i = 0; i < 240; i++) {
      const x = rand(0, S);
      const y = rand(0, S);
      const a = rand(0, Math.PI * 2);
      const l = rand(1.2, 3.6);
      c.strokeStyle = rgba(Math.random() < 0.5 ? shade(color, 0.35) : shade(color, -0.3), rand(0.12, 0.26));
      wrap((dx, dy) => {
        c.beginPath();
        c.moveTo(x + dx, y + dy);
        c.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
        c.stroke();
      });
    }
  },
  papel(c, color) {
    c.lineWidth = 0.5;
    for (let i = 0; i < 16; i++) {
      const x = rand(0, S);
      const y = rand(0, S);
      const a = rand(0, Math.PI);
      const l = rand(4, 10);
      c.strokeStyle = rgba(shade(color, Math.random() < 0.5 ? 0.4 : -0.12), 0.18);
      wrap((dx, dy) => {
        c.beginPath();
        c.moveTo(x + dx, y + dy);
        c.quadraticCurveTo(x + dx + Math.cos(a) * l * 0.5 + rand(-1, 1), y + dy + Math.sin(a) * l * 0.5 + rand(-1, 1), x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l);
        c.stroke();
      });
    }
    for (let i = 0; i < 50; i++) {
      const x = rand(0, S);
      const y = rand(0, S);
      c.fillStyle = rgba(shade(color, -0.35), rand(0.04, 0.1));
      c.fillRect(x, y, 0.6, 0.6);
    }
  },
  carton(c, color) {
    for (let x = 0; x < S; x += 4) {
      const g = c.createLinearGradient(x, 0, x + 4, 0);
      g.addColorStop(0, rgba(shade(color, -0.14), 0.5));
      g.addColorStop(0.5, rgba(shade(color, 0.1), 0.35));
      g.addColorStop(1, rgba(shade(color, -0.14), 0.5));
      c.fillStyle = g;
      c.fillRect(x, 0, 4, S);
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = rgba(shade(color, -0.4), rand(0.05, 0.14));
      c.fillRect(rand(0, S), rand(0, S), 0.7, 0.7);
    }
  },
  madera(c, color) {
    c.lineWidth = 0.7;
    for (let i = 0; i < 7; i++) {
      const y0 = (i + rand(0, 0.6)) * (S / 7);
      const amp = rand(0.4, 1.4);
      const ph = rand(0, Math.PI * 2);
      c.strokeStyle = rgba(shade(color, -0.3), rand(0.14, 0.3));
      for (const dy of [-S, 0, S]) {
        c.beginPath();
        for (let x = 0; x <= S; x += 1) {
          const y = y0 + dy + Math.sin((x / S) * Math.PI * 2 + ph) * amp;
          if (x === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }
    }
  },
  tela(c, color) {
    // tejido plano: hilos que pasan por encima y por debajo
    const step = 4;
    for (let y = 0; y < S; y += step)
      for (let x = 0; x < S; x += step) {
        const over = ((x + y) / step) % 2 === 0;
        c.fillStyle = rgba(over ? shade(color, 0.14) : shade(color, -0.12), 0.55);
        if (over) c.fillRect(x, y + 0.6, step, step - 1.2);
        else c.fillRect(x + 0.6, y, step - 1.2, step);
      }
  },
};

export function craftTile(kind, color = '#e8799f') {
  const key = `${kind}|${color}`;
  let cv = tiles.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = cv.height = S * 2;
  const c = cv.getContext('2d');
  c.scale(2, 2);
  c.fillStyle = color;
  c.fillRect(0, 0, S, S);
  (DRAW[kind] ?? DRAW.fieltro)(c, color);
  tiles.set(key, cv);
  return cv;
}

export function installCraft(k) {
  k.craft = {
    kinds: Object.keys(DRAW),
    tile: craftTile,
    // `size`: lado de la baldosa en px lógicos (24 por defecto)
    pattern(ctx, kind, color, size = S) {
      const p = ctx.createPattern(craftTile(kind, color), 'repeat');
      try {
        p.setTransform(new DOMMatrix().scale((0.5 * size) / S));
      } catch {
        // navegador sin setTransform: el patrón sale al doble, igual se ve bien
      }
      return p;
    },
    css(kind, color, size = S) {
      const key = `${kind}|${color}`;
      if (!urls.has(key)) urls.set(key, craftTile(kind, color).toDataURL('image/png'));
      return `url(${urls.get(key)}) 0 0 / ${size}px ${size}px repeat`;
    },
    fill(ctx, path, kind, color, { size = S } = {}) {
      ctx.save();
      ctx.fillStyle = k.craft.pattern(ctx, kind, color, size);
      if (path instanceof Path2D) ctx.fill(path);
      else ctx.fill();
      ctx.restore();
    },
  };
}
