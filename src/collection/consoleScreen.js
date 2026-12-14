// Lo que se ve en la pantalla de la Nintendo Switch Lite rosada (día 20): un jueguito pixel con nosotros dos.
// En reposo sale la portada («E ♥ V» y «PULSA A»); al tocar la consola corren, saltan y recogen corazones.
// Se dibuja en un lienzo de 160 × 90 (la pantalla es 16:9) unas pocas veces por segundo, como un juego viejo.

const W = 160;
const H = 90;
const FLOOR = 74; // dónde pisan
const FPS = 12;
export const PLAY_TIME = 4.4; // lo que dura la partida (segundos)
export const JUMPS = [0.85, 1.95, 3.05]; // cuándo salta ella (él, un pelito después)
const JUMP_TIME = 0.72;
const SPEED = 46; // px por segundo

// Los mismos personajes del juego del día 15 (src/gifts/d15.js)
const GIRL_MAP = { h: '#2b1530', s: '#f7cba4', e: '#1e0f18', d: '#ff7fb0', D: '#e25b92', b: '#4a2638' };
const GIRL = ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '.hsesessh.', '.hssssssh.', '.hsssssh..', '.hddddddh.', '.sddddddd.', '..dddddd..', '..DDDDDD..', '...DDDD...'];
const GIRL_LEGS = [['..ss..ss..', '.ss....ss.', 'bb......bb'], ['...ssss...', '...s..s...', '..bb..bb..']];
const GIRL_JUMP = ['...sss....', '..sss.....', '..bbb.....'];
const BOY_MAP = { h: '#1f1b2e', s: '#f0c09a', e: '#1e0f18', L: '#b9a3ff', l: '#8f78e6', p: '#3d4a7a', b: '#2a1d2e' };
const BOY = ['...hhhh...', '..hhhhhh..', '.hhhhhhhh.', '.hsesessh.', '..ssssss..', '...ssss...', '.LLLLLLLL.', 'sLlllllLLs', '.LLLLLLLL.', '..pppppp..'];
const BOY_LEGS = [['..pp..pp..', '..pp..pp..', '..pp..pp..', '.bbb..bbb.'], ['...pppp...', '...p..p...', '..pp..pp..', '.bbb..bbb.']];
const HEART_MAP = { r: '#ff4d7d', w: '#ffd1e0' };
const HEART = ['.rr.rr.', 'rwrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
const LETTERS = {
  E: ['xxx', 'x..', 'xx.', 'x..', 'xxx'],
  V: ['x.x', 'x.x', 'x.x', 'x.x', '.x.'],
  P: ['xxx', 'x.x', 'xxx', 'x..', 'x..'],
  U: ['x.x', 'x.x', 'x.x', 'x.x', 'xxx'],
  L: ['x..', 'x..', 'x..', 'x..', 'xxx'],
  S: ['xxx', 'x..', 'xxx', '..x', 'xxx'],
  A: ['xxx', 'x.x', 'xxx', 'x.x', 'x.x'],
  0: ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'],
  1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
  2: ['xxx', '..x', 'xxx', 'x..', 'xxx'],
  3: ['xxx', '..x', '.xx', '..x', 'xxx'],
};

// El cielo del atardecer, por franjas
const SKY = [[0, '#2b1a55'], [16, '#4b2874'], [30, '#85398a'], [42, '#cf5a92'], [52, '#ff9a8c']];
const STARS = [[12, 7], [31, 15], [47, 5], [66, 11], [84, 4], [99, 17], [112, 8], [131, 13], [137, 26], [22, 25]];
// Cartagena al fondo: casas (ancho, alto, ventanas) y la Torre del Reloj cada tanto
const CITY = [[18, 14], [12, 20], [20, 12], 'torre', [16, 17], [22, 13], [12, 21], [18, 15]];
const CITY_W = CITY.reduce((n, c) => n + (c === 'torre' ? 14 : c[0]), 0);

const mod = (a, b) => ((a % b) + b) % b;

// Altura del salto (0 a 1) según cuánto hace que empezó
const hop = (s) => (s > 0 && s < JUMP_TIME ? 1 - (2 * (s / JUMP_TIME) - 1) ** 2 : 0);

export function createConsoleScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');

  const sprite = (rows, colors, x, y, s = 1) =>
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = typeof colors === 'string' ? (row[i] === 'x' ? colors : null) : colors[row[i]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(Math.round(x) + i * s, Math.round(y) + j * s, s, s);
      }
    });
  const write = (text, x, y, color, s = 1) => {
    for (const ch of text) {
      if (LETTERS[ch]) sprite(LETTERS[ch], color, x, y, s);
      x += (ch === ' ' ? 2 : 4) * s;
    }
  };

  function backdrop(scroll) {
    SKY.forEach(([y, c], i) => {
      g.fillStyle = c;
      g.fillRect(0, y, W, (SKY[i + 1]?.[0] ?? FLOOR) - y);
    });
    g.fillStyle = '#fff3d6';
    for (const [x, y] of STARS) g.fillRect(x, y, 1, 1);
    // la luna
    for (const [x, y, w, h] of [[145, 5, 6, 12], [142, 8, 12, 6], [143, 6, 10, 10]]) g.fillRect(x, y, w, h);
    // la ciudad, que pasa despacito
    let x = -mod(scroll * 0.35, CITY_W);
    while (x < W) {
      for (const c of CITY) {
        if (c === 'torre') {
          g.fillStyle = '#5a2c63';
          g.fillRect(x + 1, 34, 12, 32);
          g.fillRect(x + 3, 27, 8, 8);
          g.fillRect(x + 5, 21, 4, 7);
          g.fillRect(x + 6, 17, 2, 5);
          g.fillStyle = '#ffe6a3';
          g.fillRect(x + 5, 37, 4, 4);
          x += 14;
          continue;
        }
        const [w, h] = c;
        g.fillStyle = h > 16 ? '#6b3470' : '#7a3c76';
        g.fillRect(x, 66 - h, w - 1, h);
        g.fillStyle = '#ffd98a';
        for (let i = 3; i < w - 4; i += 5) g.fillRect(x + i, 66 - h + 4, 2, 3);
        x += w;
      }
    }
    // la muralla: almenas, borde claro y piedras
    g.fillStyle = '#b5764c';
    g.fillRect(0, 64, W, H - 64);
    const off = mod(scroll, 16);
    g.fillStyle = '#d79a63';
    for (let i = -off; i < W; i += 16) g.fillRect(i, 60, 10, 5);
    g.fillRect(0, FLOOR, W, 2);
    g.fillStyle = '#9a5f3d';
    for (let i = -off; i < W; i += 16) {
      g.fillRect(i + 4, 68, 7, 1);
      g.fillRect(i, 80, 9, 1);
      g.fillRect(i + 8, 85, 9, 1);
    }
  }

  const girl = (x, y, step, jumping) => sprite([...GIRL, ...(jumping ? GIRL_JUMP : GIRL_LEGS[step])], GIRL_MAP, x, y - 28, 2);
  const boy = (x, y, step) => sprite([...BOY, ...BOY_LEGS[step]], BOY_MAP, x, y - 28, 2);

  // La portada
  function title(t) {
    backdrop(t * 5);
    const beat = Math.sin(t * 5) > 0.2 ? 1 : 0;
    for (const [dx, c] of [[2, '#5a1f58'], [0, '#fff6f1']]) {
      write('E', 38 + dx, 10 + dx, c, 5);
      write('V', 107 + dx, 10 + dx, c, 5);
    }
    sprite(HEART, HEART_MAP, 66 - beat, 11 - beat, 4);
    boy(57, FLOOR, 0);
    girl(83, FLOOR - beat, 1);
    if (t % 1.2 < 0.8) write('PULSA A', 54, 79, '#fff6f1', 2);
  }

  // La partida: `p` es el tiempo desde que empezó
  function play(p) {
    const scroll = p * SPEED;
    backdrop(scroll);
    const step = Math.floor(p * 8) % 2;
    const jump = (delay) => Math.max(...JUMPS.map((j) => hop(p - j - delay)));
    const GX = 76;
    let got = 0;
    for (const j of JUMPS) {
      // cada corazón está justo en la punta de un salto
      const at = j + JUMP_TIME / 2;
      if (p < at) sprite(HEART, HEART_MAP, GX + 3 + (at - p) * SPEED, 19 + Math.round(Math.sin(p * 9 + j)), 2);
      else {
        got++;
        const s = p - at;
        if (s < 0.45) {
          g.fillStyle = s < 0.2 ? '#ffffff' : '#ffd1e0';
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            g.fillRect(Math.round(GX + 10 + Math.cos(a) * (6 + s * 34)), Math.round(26 + Math.sin(a) * (6 + s * 34)), 2, 2);
          }
        }
      }
    }
    boy(GX - 32, FLOOR - jump(0.12) * 20, step);
    girl(GX, FLOOR - jump(0) * 22, 1 - step, jump(0) > 0);
    sprite(HEART, HEART_MAP, 6, 5, 2);
    write(String(got), 24, 6, '#fff6f1', 2);
  }

  let last = -1;
  return {
    canvas,
    /** Dibuja el cuadro de ahora. `p`: segundos de partida, o null en la portada. Devuelve si cambió algo. */
    draw(t, p = null) {
      const frame = Math.floor((p ?? t) * FPS) + (p === null ? 0 : 1e6);
      if (frame === last) return false;
      last = frame;
      const now = (frame % 1e6) / FPS;
      if (p === null) title(now);
      else play(now);
      return true;
    },
  };
}
