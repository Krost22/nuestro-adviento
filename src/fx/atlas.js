import * as THREE from 'three';

// Recursos que comparten todos los efectos de partículas:
// - una sola textura con las cuatro formas (punto suave, destello de 4 puntas, corazón y chispa de 6 puntas);
// - el reloj de los efectos (hace titilar las partículas dentro del shader, sin gastar procesador).

export const KIND = { dot: 0, star: 1, heart: 2, flake: 3 };
export const fxTime = { value: 0 };

let atlas;
export function sparkAtlas() {
  if (atlas) return atlas;
  const S = 128; // tamaño de cada forma
  const c = document.createElement('canvas');
  c.width = c.height = S * 2;
  const g = c.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, S * 2, S * 2);
  g.globalCompositeOperation = 'lighter';

  const glow = (cx, cy, r, stops) => {
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    for (const [at, a] of stops) grad.addColorStop(at, `rgba(255,255,255,${a})`);
    g.fillStyle = grad;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
  };
  // Rayo fino que se desvanece hacia las puntas.
  const spike = (cx, cy, angle, length, width) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(angle);
    const grad = g.createLinearGradient(-length, 0, length, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-length, 0);
    g.quadraticCurveTo(0, -width, length, 0);
    g.quadraticCurveTo(0, width, -length, 0);
    g.fill();
    g.restore();
  };

  // 0 · Punto suave con el centro caliente
  glow(S / 2, S / 2, S * 0.46, [[0, 1], [0.18, 0.75], [0.45, 0.22], [1, 0]]);

  // 1 · Destello de 4 puntas (como el brillo de una foto)
  const sx = S + S / 2;
  spike(sx, S / 2, 0, S * 0.47, S * 0.035);
  spike(sx, S / 2, Math.PI / 2, S * 0.47, S * 0.035);
  spike(sx, S / 2, Math.PI / 4, S * 0.2, S * 0.022);
  spike(sx, S / 2, -Math.PI / 4, S * 0.2, S * 0.022);
  glow(sx, S / 2, S * 0.22, [[0, 1], [0.3, 0.5], [1, 0]]);

  // 2 · Corazón con un halo
  const hx = S / 2;
  const hy = S + S * 0.24;
  const hs = S * 0.5;
  g.shadowColor = 'rgba(255,255,255,0.9)';
  g.shadowBlur = S * 0.09;
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(hx, hy + hs * 0.3);
  g.bezierCurveTo(hx, hy, hx - hs * 0.5, hy, hx - hs * 0.5, hy + hs * 0.3);
  g.bezierCurveTo(hx - hs * 0.5, hy + hs * 0.6, hx, hy + hs * 0.8, hx, hy + hs);
  g.bezierCurveTo(hx, hy + hs * 0.8, hx + hs * 0.5, hy + hs * 0.6, hx + hs * 0.5, hy + hs * 0.3);
  g.bezierCurveTo(hx + hs * 0.5, hy, hx, hy, hx, hy + hs * 0.3);
  g.fill();
  g.shadowBlur = 0;

  // 3 · Chispa de 6 puntas
  const fx = S + S / 2;
  const fy = S + S / 2;
  for (let k = 0; k < 3; k++) spike(fx, fy, (k / 3) * Math.PI, S * 0.44, S * 0.028);
  glow(fx, fy, S * 0.16, [[0, 1], [0.4, 0.4], [1, 0]]);

  atlas = new THREE.CanvasTexture(c);
  atlas.flipY = false; // la esquina de arriba a la izquierda es (0, 0), igual que gl_PointCoord
  atlas.colorSpace = THREE.NoColorSpace;
  return atlas;
}

// Trozo de shader compartido: lee la forma `kind` del atlas en el punto `p` (de -0.5 a 0.5), girada `angle`.
export const ATLAS_GLSL = /* glsl */ `
  uniform sampler2D uAtlas;
  float sparkShape(vec2 p, float kind, float angle) {
    // Los corazones solo se ladean un poquito; las estrellas giran completas.
    float a = kind > 1.5 && kind < 2.5 ? sin(angle) * 0.3 : (kind < 0.5 ? 0.0 : angle);
    float c = cos(a);
    float s = sin(a);
    vec2 q = clamp(mat2(c, -s, s, c) * p + 0.5, 0.004, 0.996);
    float k = floor(kind + 0.5);
    vec2 cell = vec2(mod(k, 2.0), floor(k / 2.0));
    return texture2D(uAtlas, (q + cell) * 0.5).r;
  }
`;
