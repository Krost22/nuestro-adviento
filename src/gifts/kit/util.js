// Utilidades pequeñas que comparten las piezas del kit de los regalos.

export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

// '#rgb', '#rrggbb' o 'rgb(r, g, b)' → [r, g, b]
export function rgb(color) {
  if (Array.isArray(color)) return color;
  const s = String(color).trim();
  if (s.startsWith('#')) {
    const h = s.length === 4 ? [...s.slice(1)].map((c) => c + c).join('') : s.slice(1, 7);
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/(\d+(?:\.\d+)?)/g);
  return m ? m.slice(0, 3).map(Number) : [255, 255, 255];
}
export const rgba = (color, a) => {
  const [r, g, b] = rgb(color);
  return `rgba(${r},${g},${b},${a})`;
};
// Aclara (amt > 0) u oscurece (amt < 0) un color. amt va de −1 a 1.
export function shade(color, amt) {
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  const [r, g, b] = rgb(color);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

const reduceMQ = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
// "Reducir movimiento" del sistema (o ?quieto=1 en la dirección, para probarlo)
export const reducedMotion = () => !!reduceMQ?.matches || new URLSearchParams(location.search).has('quieto');
