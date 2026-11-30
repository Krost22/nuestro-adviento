// Día 7 · Lleva la llama (Noche de las Velitas) — trazar · día especial
// Pasar la luz de una vela a otra, como los deseos que se comparten. Cuatro actos (PLAN-AAA.md, día 7):
//   1) El fósforo: ella lo raspa en la caja (como la moneda del día 2) y se prende. La llama se inclina al revés
//      del dedo y titila; si el dedo va muy rápido se achica, pero nunca se apaga.
//   2) Las velitas: cada vela que prende alumbra su pedazo de andén y la luz revela las casas y la gente. Cada
//      una suma un instrumento al villancico: 10 velas, 10 capas.
//   3) El corazón (momento firma): la cámara sube y se ve que las velas forman un corazón; desde ahí toda la
//      calle se enciende en ola, como en la tradición.
//   4) El deseo: ella mantiene el dedo sobre las velitas de la colección (en 3D) y pide un deseo, con latido.
//      Sube su farolito, seguido de muchos que forman "E ♥ V" en el cielo (anticipa el día 14).
// Secreto: tocar la luna la esconde en una nube, y sale guiñando.

// PROVISIONAL: un deseo o agradecimiento por vela (10).
const DESEOS = [
  'Que sigamos riéndonos así',
  'Viajar juntos en 2027',
  'Más domingos de no hacer nada',
  'Gracias por tu paciencia',
  'Bailar más (aunque yo pise)',
  'Gracias por escogerme',
  'Que nunca nos falte el café',
  'Conocer la nieve juntos',
  'Que tu familia esté siempre bien',
  'Gracias por este año',
];
const MENSAJE = 'Que se cumpla lo que pediste.\nYo también pedí algo… y tiene que ver contigo.';
const CERA = ['#ffffff', '#ff8fb4', '#ffd166', '#ff7a7a', '#8fe3b0', '#8fd3ff', '#c7a6ff', '#ffb38a', '#fff3c4', '#ff9cc0'];
const NOTAS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const HOUSE_COLORS = ['#d9826f', '#d9b04f', '#6fb3a8', '#9c86c4', '#e09468', '#c9748f'];
const CLOTHES = ['#d9667a', '#4f7fb8', '#e0a84a', '#7a5ab0', '#3f9a7a', '#c95a4a', '#5a8fd0'];

// Mancha de luz suave, dibujada una vez y reutilizada (barato en celular).
function sprite(inner, outer) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, outer);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return cv;
}

export default async function (k) {
  const { rand, clamp } = k;
  const calm = () => k.quality.reduceMotion;
  const cv = k.canvas();
  const c = cv.ctx;
  let W = cv.w;
  let H = cv.h;
  const N = DESEOS.length;
  const GLOW = sprite('rgba(255,214,140,.95)', 'rgba(255,150,60,.32)');
  const SOFT = sprite('rgba(255,236,200,.5)', 'rgba(255,200,120,.14)');

  k.css(`
    .d07 { background:#0b0820; }
    .d07 .g-say { background:rgba(30,14,30,.66); }
    .d07-wish { position:absolute; z-index:6; transform:translate(-50%,-100%); max-width:78%; text-align:center; padding:7px 13px; border-radius:14px;
      background:rgba(28,14,22,.8); border:1px solid rgba(255,214,140,.7); color:#ffe9bf; font:700 20px/1.15 var(--hand);
      box-shadow:0 0 24px rgba(255,190,90,.45); pointer-events:none; }
    .d07-velitas { position:absolute; z-index:5; border-radius:50%; }
  `);

  // ---------- Música: el villancico suma una capa por vela (4 del kit y 6 propias) ----------
  let voices = 0;
  const music = k.music({
    key: 'G',
    mode: 'mayor',
    bpm: 92,
    style: 'navidad',
    level: 0,
    onStep: (s8, bar, t, ch, x) => {
      // 2 · el tiple: rasgueo en el 1 y el 3, y un repique arriba
      if (voices >= 2) {
        if (s8 === 0 || s8 === 4) ch.forEach((m, i) => x.cuerda(t + i * 0.014, m - 12, 0.05, 1.1, 0.55));
        if (s8 === 3 || s8 === 7) [...ch].reverse().forEach((m, i) => x.cuerda(t + i * 0.01, m, 0.028, 0.7, 0.6));
      }
      // 4 · la guacharaca y las maracas
      if (voices >= 4) {
        if (s8 === 2 || s8 === 6) x.block(t, 0.03);
        if (s8 % 2 === 1) x.shaker(t, 0.012);
      }
      // 6 · la flauta, un contracanto con las notas del acorde
      if (voices >= 6) {
        const FL = [0, -1, 2, -1, 1, -1, 2, 1];
        const a = FL[s8];
        if (a >= 0) x.flauta(t, ch[a] + 12, 0.03, x.eighth * 1.7);
      }
      // 8 · el coro
      if (voices >= 8 && s8 === 0) x.coro(t, ch, x.eighth * 8, 0.04);
      // 9 · la celesta, arriba
      if (voices >= 9 && s8 % 2 === 1) x.tine(t, ch[(s8 >> 1) % 3] + 24, 0.025, 0.8);
      // 10 · las campanas grandes
      if (voices >= 10 && s8 === 0 && bar % 2 === 0) x.bell(t, ch[0] + 12, 0.05);
    },
  });
  const acts = k.acts(['El fósforo', 'Las velitas', 'El corazón', 'El deseo']);
  acts.go(0, { barrido: false });

  // Mensajes: la instrucción que se queda y los cortos, que la devuelven al irse
  let standing = '';
  let sayTok = 0;
  const tell = (text) => {
    standing = text;
    sayTok++;
    k.say(text);
  };
  const blurt = (text) => {
    const tok = ++sayTok;
    k.say(text, { keep: false });
    k.wait(2900).then(() => k.alive && tok === sayTok && standing && k.say(standing));
  };

  // Ambiente: brisa y grillos
  const wind = k.noiseLoop({ type: 'lowpass', f: 420, q: 0.6 });
  wind.set(0.012);
  let cricketT = 1.2;

  // ---------- La cámara ----------
  // 0: a la altura del andén · 1: desde arriba (se ve el corazón) · negativo: mirando al cielo
  const camO = { v: 0 };
  const HZ = () => H * (0.4 - 0.26 * camO.v);
  const heartS = () => Math.min(W * 0.4, H * 0.27) / 16;
  const centerY = () => H * (0.66 - 0.1 * camO.v);
  const squash = () => clamp(0.42 + 0.58 * camO.v, 0.42, 1);
  const heart = (t) => ({ x: 16 * Math.sin(t) ** 3, y: -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) });
  const HEART = [...Array(N)].map((_, i) => heart((i / N) * Math.PI * 2 + 0.0001));
  const candlePos = (i) => {
    const p = HEART[i];
    const s = heartS();
    const depth = (p.y + 11.7) / 28.7; // 0 atrás, 1 adelante
    return { x: W / 2 + p.x * s, y: centerY() + (p.y - 2.65) * s * squash(), sc: 1 + (1 - clamp(camO.v, 0, 1)) * (-0.2 + 0.26 * depth) };
  };
  // el andén en perspectiva: u (−1 izquierda … 1 derecha), v (0 cerca … 1 en el horizonte)
  const street = (u, v) => {
    const hz = HZ();
    return { x: W / 2 + u * W * 0.62 * (1 - 0.8 * v), y: hz + (H - hz) * Math.pow(1 - v, 1.5), s: 1 - 0.68 * v };
  };

  // ---------- Pintado una vez: cielo y ciudad, casas y gente (a oscuras y alumbradas) ----------
  const mk = (ww, hh, draw) => {
    const d = Math.min(2, cv.dpr || 1);
    const e = document.createElement('canvas');
    e.width = Math.max(1, Math.ceil(ww * d));
    e.height = Math.max(1, Math.ceil(hh * d));
    const g = e.getContext('2d');
    g.scale(d, d);
    draw(g, ww, hh);
    return e;
  };
  let sky = null;
  let vig = null;
  let houses = [];
  let people = [];
  let lights = [];
  const SKY0 = () => H * 0.7; // dónde queda el horizonte dentro del lienzo del cielo
  const paintSky = () => {
    const sh = H * 1.4;
    sky = mk(W, sh, (b) => {
      const hz = SKY0();
      const gr = b.createLinearGradient(0, 0, 0, hz);
      gr.addColorStop(0, '#05041a');
      gr.addColorStop(0.55, '#141033');
      gr.addColorStop(1, '#33204a');
      b.fillStyle = gr;
      b.fillRect(0, 0, W, hz + 2);
      for (let i = 0; i < 190; i++) {
        b.globalAlpha = rand(0.15, 0.7);
        b.fillStyle = '#fff';
        b.fillRect(rand(0, W), rand(0, hz - 40), rand(0.5, 1.3), rand(0.5, 1.3));
      }
      b.globalAlpha = 1;
      // la ciudad a lo lejos: murallas, cúpula y la Torre del Reloj, a contraluz
      b.fillStyle = '#100b20';
      b.fillRect(0, hz - 14, W, 16);
      for (let x = 0; x < W; x += 14) b.fillRect(x, hz - 20, 8, 6);
      b.beginPath();
      b.arc(W * 0.24, hz - 14, 22, Math.PI, 0);
      b.fill();
      b.fillRect(W * 0.24 - 2, hz - 48, 4, 12);
      const tx = W * 0.7;
      b.fillRect(tx - 11, hz - 80, 22, 66);
      b.beginPath();
      b.moveTo(tx - 15, hz - 80);
      b.lineTo(tx, hz - 106);
      b.lineTo(tx + 15, hz - 80);
      b.fill();
      b.fillStyle = '#ffd98a';
      b.beginPath();
      b.arc(tx, hz - 64, 5, 0, Math.PI * 2);
      b.fill();
    });
    vig = mk(64, 64, (v) => {
      const vg = v.createRadialGradient(32, 30, 12, 32, 32, 46);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(4,2,10,.72)');
      v.fillStyle = vg;
      v.fillRect(0, 0, 64, 64);
    });
  };
  const paintHouse = (hw, hh, color, lit, seed) =>
    mk(hw, hh, (g) => {
      const dark = '#1b1530';
      g.fillStyle = lit ? color : dark;
      g.fillRect(0, 7, hw, hh - 7);
      g.fillStyle = lit ? '#a5462f' : '#130f22';
      g.fillRect(-2, 0, hw + 4, 8);
      g.fillStyle = lit ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.04)';
      g.fillRect(0, 8, hw, 2);
      // ventanas del piso alto con balcón
      const nwin = hw > W * 0.23 ? 2 : 1;
      for (let i = 0; i < nwin; i++) {
        const ww = hw * 0.2;
        const wx = nwin === 1 ? hw / 2 - ww / 2 : hw * (0.18 + i * 0.44);
        const wy = hh * 0.2;
        const wh = hh * 0.26;
        g.fillStyle = lit ? '#ffcf7a' : '#241d3a';
        g.fillRect(wx, wy, ww, wh);
        g.fillStyle = lit ? 'rgba(120,60,30,.5)' : 'rgba(0,0,0,.4)';
        g.fillRect(wx + ww / 2 - 0.5, wy, 1, wh);
        g.fillStyle = lit ? '#6b3b22' : '#110d1e';
        g.fillRect(wx - 4, wy + wh, ww + 8, 3);
        for (let b = 0; b <= 5; b++) g.fillRect(wx - 3 + ((ww + 6) * b) / 5, wy + wh, 1.4, 7);
        g.fillRect(wx - 4, wy + wh + 7, ww + 8, 2);
      }
      // puerta con arco
      const dw = hw * 0.2;
      const dh = hh * 0.38;
      const dx = seed % 2 ? hw * 0.16 : hw * 0.62;
      g.fillStyle = lit ? '#6b3f2c' : '#0d0a18';
      g.beginPath();
      g.moveTo(dx, hh);
      g.lineTo(dx, hh - dh + dw / 2);
      g.arc(dx + dw / 2, hh - dh + dw / 2, dw / 2, Math.PI, 0);
      g.lineTo(dx + dw, hh);
      g.fill();
      // ventana baja con reja
      const lx = seed % 2 ? hw * 0.58 : hw * 0.16;
      g.fillStyle = lit ? '#ffd890' : '#211a35';
      g.fillRect(lx, hh * 0.6, hw * 0.2, hh * 0.22);
      g.fillStyle = lit ? 'rgba(80,40,20,.75)' : 'rgba(0,0,0,.5)';
      for (let b = 1; b < 4; b++) g.fillRect(lx + (hw * 0.2 * b) / 4, hh * 0.6, 1.2, hh * 0.22);
      // la luz de las velas viene de abajo
      if (lit) {
        const gr = g.createLinearGradient(0, hh, 0, 0);
        gr.addColorStop(0, 'rgba(255,170,80,.5)');
        gr.addColorStop(0.65, 'rgba(255,170,80,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, hw, hh);
      } else {
        g.fillStyle = 'rgba(0,0,0,.2)';
        g.fillRect(0, 0, hw, hh);
      }
    });
  // la gente, de pie con su velita: adulto, señora, niño, abuela
  const paintPerson = (kind, lit, cloth) =>
    mk(40, 100, (g) => {
      const dark = '#0c0916';
      const skin = lit ? '#e9b48c' : dark;
      const hair = lit ? '#2a1a14' : dark;
      const cl = lit ? cloth : dark;
      const kid = kind === 'nino';
      const s = kid ? 0.68 : kind === 'abuela' ? 0.9 : 1;
      g.translate(20, 100);
      g.scale(s, s);
      // piernas
      g.fillStyle = lit ? '#2b2433' : dark;
      if (kind !== 'senora' && kind !== 'abuela') {
        g.fillRect(-7, -40, 5.5, 40);
        g.fillRect(1.5, -40, 5.5, 40);
      } else {
        g.fillRect(-5, -16, 4, 16);
        g.fillRect(1, -16, 4, 16);
      }
      // cuerpo (falda o camisa)
      g.fillStyle = cl;
      g.beginPath();
      if (kind === 'senora' || kind === 'abuela') {
        g.moveTo(-9, -74);
        g.lineTo(9, -74);
        g.lineTo(15, -16);
        g.lineTo(-15, -16);
      } else {
        g.moveTo(-10, -76);
        g.lineTo(10, -76);
        g.lineTo(9, -38);
        g.lineTo(-9, -38);
      }
      g.closePath();
      g.fill();
      if (kind === 'abuela') {
        g.fillStyle = lit ? '#e8d6c0' : dark;
        g.beginPath();
        g.moveTo(-11, -74);
        g.lineTo(11, -74);
        g.lineTo(7, -56);
        g.lineTo(-7, -56);
        g.fill();
      }
      // brazos hacia la velita
      g.strokeStyle = cl;
      g.lineWidth = 4.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-8, -70);
      g.lineTo(-3, -54);
      g.moveTo(8, -70);
      g.lineTo(3, -54);
      g.stroke();
      // la velita en las manos
      g.fillStyle = lit ? '#fff6e6' : '#2a2238';
      g.fillRect(-1.6, -64, 3.2, 10);
      // cabeza y pelo
      g.fillStyle = skin;
      g.beginPath();
      g.arc(0, -85, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = hair;
      g.beginPath();
      g.arc(0, -87, 8.4, Math.PI * 1.05, Math.PI * 1.95);
      g.fill();
      if (kind === 'senora') g.fillRect(-8.4, -88, 3, 14);
      if (kind === 'abuela') {
        g.fillStyle = lit ? '#d8d2cc' : dark;
        g.beginPath();
        g.arc(0, -94, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    });
  const PEOPLE = [
    { u: -0.8, v: 0.84, kind: 'adulto' },
    { u: -0.63, v: 0.87, kind: 'nino' },
    { u: -0.4, v: 0.8, kind: 'senora' },
    { u: 0.33, v: 0.82, kind: 'senora' },
    { u: 0.5, v: 0.86, kind: 'adulto' },
    { u: 0.64, v: 0.85, kind: 'nino' },
    { u: 0.85, v: 0.8, kind: 'abuela' },
  ];
  const layout = () => {
    W = cv.w;
    H = cv.h;
    paintSky();
    houses = [];
    let x = -10;
    let i = 0;
    while (x < W + 10) {
      const hw = W * rand(0.19, 0.27);
      const hh = H * rand(0.12, 0.17);
      const color = HOUSE_COLORS[i % HOUSE_COLORS.length];
      houses.push({ x, w: hw, h: hh, dark: paintHouse(hw, hh, color, false, i), lit: paintHouse(hw, hh, color, true, i), il: 0 });
      x += hw - 1;
      i++;
    }
    people = PEOPLE.map((p, j) => {
      const cloth = CLOTHES[j % CLOTHES.length];
      return { ...p, dark: paintPerson(p.kind, false, cloth), lit: paintPerson(p.kind, true, cloth), il: 0, f: rand(0, 9) };
    });
    // la calle entera: velitas a los dos lados del andén, en los quicios y adelante
    lights = [];
    for (let v = 0.06; v < 0.95; v += 0.075) for (const u of [-0.93, 0.93]) lights.push({ u: u + rand(-0.03, 0.03), v, at: Infinity, f: rand(0, 9) });
    for (const u of [-0.62, -0.3, 0.3, 0.62]) lights.push({ u, v: 0.02, at: Infinity, f: rand(0, 9) });
    for (const u of [-0.7, -0.2, 0.2, 0.7]) lights.push({ u, v: 0.92, at: Infinity, f: rand(0, 9) });
  };
  layout();
  cv.onResize = layout;

  // ---------- Estado ----------
  const candles = [...Array(N)].map((_, i) => ({ lit: false, born: 0, flick: rand(0, 10), color: CERA[i], drip: rand(0.2, 0.8) }));
  const box = () => ({ x: W / 2, y: H - 122, w: 104, h: 58 });
  const strip = () => {
    const b = box();
    return { x: b.x - b.w / 2 + 6, y: b.y + b.h / 2 - 17, w: b.w - 12, h: 12 };
  };
  // el fósforo: la cabeza va arriba y a la izquierda del dedo
  const OFF = { x: -18, y: -44 };
  const match = { x: W / 2 + 6, y: H - 156, held: false, lit: false, scrape: 0, out: false, rest: true };
  const fl = { tilt: 0, size: 0, vx: 0, px: 0, py: 0, pt: 0, grow: 0 };
  let phase = 'match'; // match → carry → rise → wave → wish → lanterns → done
  const HOLD = 2.8; // segundos con el dedo para pedir el deseo
  let holdT = 0;
  let autoWish = false;
  let velBox = null;
  let viewer = null;
  let lesson = null;
  let wishTick = () => {};
  let arrived = 0;
  let lit = 0;
  let amb = { v: 0 }; // luz de toda la calle (la ola)
  let heartGlow = 0;
  let dash = 0;
  const sparks = [];
  const lanterns = [];
  const spark = (x, y, n, spread = 60, up = 120) => {
    for (let i = 0; i < n && sparks.length < 240; i++) sparks.push({ x, y, vx: rand(-spread, spread), vy: -rand(up * 0.3, up), t: 0, life: rand(0.5, 1.2), s: rand(1, 2.4) });
  };
  const stars = [...Array(40)].map(() => ({ x: Math.random(), y: rand(0.05, 0.9), r: rand(0.6, 1.6), p: rand(0, 6), s: rand(0.6, 1.8) }));
  const motes = [...Array(14)].map(() => ({ x: Math.random(), y: rand(0.45, 0.95), p: rand(0, 6), s: rand(0.3, 1) }));
  const moon = { hide: 0, wink: 0, cloudX: null, alpha: 1 };

  let lastWish = null;
  const showWish = (pos, text) => {
    if (lastWish?.isConnected) {
      const old = lastWish;
      k.gsap.killTweensOf(old);
      k.to(old, { opacity: 0, y: -18, duration: 0.25, onComplete: () => old.remove() });
    }
    const el = k.el('div', 'd07-wish', k.root, text);
    lastWish = el;
    k.set(el, { left: clamp(pos.x, W * 0.3, W * 0.7), top: Math.max(96, pos.y - 70) });
    k.fromTo(el, { opacity: 0, y: 14, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(2)' });
    k.to(el, { opacity: 0, y: -26, duration: 0.7, delay: 2.4, onComplete: () => el.remove() });
  };

  // ---------- Acto 1: raspar el fósforo ----------
  tell('Raspa el fósforo en la caja para prenderlo 🔥');
  const scrapeLoop = k.material('carton').loop();
  let onLit;
  const litP = new Promise((r) => (onLit = r));
  const ignite = () => {
    if (match.lit) return;
    match.lit = true;
    match.rest = false;
    scrapeLoop.set(0);
    k.sfx('flare');
    k.material('cera').play(0.8);
    k.haptic('golpe');
    spark(match.x + OFF.x, match.y + OFF.y, 26, 90, 160);
    k.juice.flash('#ffcf8a', { alpha: 0.2, duration: 0.5 });
    k.to(fl, { grow: 1, duration: 0.6, ease: 'back.out(3)' });
    fl.size = 1;
    onLit();
  };
  const strike = k.teach({
    verbo: '¡Raspa!',
    mano: () => {
      const s = strip();
      return { x: s.x + 10 - OFF.x, y: s.y + s.h / 2 - OFF.y, icon: '👆', dx: s.w - 20 };
    },
    alAtascarse: () => {
      // un empujoncito: el fósforo se raspa solo
      const s = strip();
      match.held = false;
      k.to(match, {
        x: s.x + s.w - 10 - OFF.x,
        y: s.y + s.h / 2 - OFF.y,
        duration: 0.35,
        ease: 'power2.in',
        onStart: () => (match.rest = false),
        onUpdate: () => {
          k.material('carton').play(0.4);
          spark(match.x + OFF.x, match.y + OFF.y, 2, 40, 60);
        },
        onComplete: ignite,
      });
    },
  });

  // ---------- Entrada: arrastrar (raspar, llevar la llama, pedir el deseo) ----------
  let holding = false;
  k.drag(cv.cv, {
    start: (p) => {
      // el secreto: tocar la luna
      const mp = moonPos();
      if (mp.y > -30 && Math.hypot(p.x - mp.x, p.y - mp.y) < 44 && moon.cloudX == null) {
        hideMoon();
        return false;
      }
      if (phase === 'match' || phase === 'carry') {
        const head = { x: match.x + OFF.x, y: match.y + OFF.y };
        const near = Math.hypot(p.x - match.x, p.y - match.y) < 90 || Math.hypot(p.x - head.x, p.y - head.y) < 90;
        if (!near) return false;
        match.held = true;
        match.rest = false;
        match.x = p.x;
        match.y = p.y;
        fl.px = p.x;
        fl.py = p.y;
        fl.pt = performance.now();
        if (match.lit) k.sfx('flare', { gain: 0.35 });
        return;
      }
      return false;
    },
    move: (p) => {
      if (!match.held) return;
      const now = performance.now();
      const dts = Math.max(0.008, (now - fl.pt) / 1000);
      const dx = p.x - fl.px;
      const speed = Math.hypot(dx, p.y - fl.py) / dts;
      fl.vx = fl.vx * 0.5 + (dx / dts) * 0.5;
      fl.px = p.x;
      fl.py = p.y;
      fl.pt = now;
      match.x = p.x;
      match.y = p.y;
      const head = { x: p.x + OFF.x, y: p.y + OFF.y };
      if (!match.lit) {
        // raspar: la cabeza tiene que pasar por la lija de la caja
        const s = strip();
        const on = head.x > s.x - 6 && head.x < s.x + s.w + 6 && head.y > s.y - 14 && head.y < s.y + s.h + 14;
        if (on) {
          match.scrape += Math.abs(dx) * (1 + k.assist.level * 0.4);
          scrapeLoop.set(clamp(speed / 9000, 0, 0.12), 1600 + speed * 0.3);
          if (Math.random() < 0.5) spark(head.x, head.y, 1, 40, 70);
          strike.progress();
          if (match.scrape > 160) ignite();
        } else scrapeLoop.set(0);
        return;
      }
      // la llama se achica si el dedo va muy rápido (nunca se apaga)
      fl.size = Math.min(fl.size, 1 - clamp((speed - 700) / 1700, 0, 0.6));
      lightNear(head);
    },
    end: () => {
      match.held = false;
      scrapeLoop.set(0);
    },
  });
  k.on(k.root, 'pointerdown', (e) => {
    if (phase !== 'wish') return;
    const p = k.pt(e);
    if (Math.hypot(p.x - W / 2, p.y - centerY()) < heartS() * 12) holding = true;
  });
  const release = () => (holding = false);
  k.on(k.root, 'pointerup', release);
  k.on(k.root, 'pointercancel', release);

  // ---------- La luna (secreto) ----------
  const moonPos = () => ({ x: W * 0.8, y: HZ() - H * 0.27 });
  const hideMoon = () => {
    moon.cloudX = -140;
    k.material('tela').play(0.3);
    k.to(moon, {
      cloudX: 160,
      duration: 3.2,
      ease: 'sine.inOut',
      onUpdate: () => {
        if (moon.cloudX > -10 && !moon.wink) {
          moon.wink = 1;
          k.wait(1200).then(() => {
            k.sfx('charm');
            blurt('La luna te guiñó el ojo 😉');
          });
          k.wait(3600).then(() => (moon.wink = 0));
        }
      },
      onComplete: () => (moon.cloudX = null),
    });
  };

  // ---------- Prender las velas ----------
  const wickOf = (i) => {
    const p = candlePos(i);
    return { x: p.x, y: p.y - 36 * p.sc - 5 };
  };
  const lightCandle = (i) => {
    const cd = candles[i];
    if (cd.lit) return;
    cd.lit = true;
    cd.born = performance.now();
    lit++;
    voices = lit;
    music.level(Math.min(4, Math.ceil(lit / 2)));
    const w0 = wickOf(i);
    showWish(w0, DESEOS[lit - 1]);
    k.sfx('relight');
    k.tine(67 + NOTAS[lit - 1], { gain: 0.08 });
    k.haptic('exito');
    spark(w0.x, w0.y, 18, 70, 150);
    k.assist.progress();
    lesson?.progress();
    if (lit === 1) acts.go(1, { barrido: false });
    if (lit < N) tell(`Lleva la llama a cada vela · ${lit} de ${N}`);
    if (lit === N) {
      phase = 'rise';
      match.held = false;
      onAll();
    }
  };
  const lightNear = (head) => {
    const R = 46 * (1 + 0.25 * k.assist.level);
    for (let i = 0; i < N; i++) {
      if (candles[i].lit) continue;
      const wk = wickOf(i);
      if (Math.hypot(head.x - wk.x, head.y - wk.y) < R) lightCandle(i);
    }
  };
  let onAll;
  const allLit = new Promise((r) => (onAll = r));

  // ---------- Dibujos ----------
  const drawFlame = (x, y, s, t, seed, grow = 1, tilt = 0) => {
    const f = (1 + Math.sin(t * 13 + seed) * 0.08 + Math.sin(t * 7.3 + seed * 2) * 0.06) * grow;
    const sway = Math.sin(t * 5 + seed) * 2.2 * s;
    c.globalCompositeOperation = 'lighter';
    const r = 54 * s * (0.94 + Math.sin(t * 9 + seed) * 0.06) * grow;
    c.drawImage(GLOW, x - r, y - 8 * s - r, r * 2, r * 2);
    c.globalCompositeOperation = 'source-over';
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(s, s * f * (1 + Math.abs(tilt) * 0.35));
    const g = c.createLinearGradient(0, -30, 0, 3);
    g.addColorStop(0, 'rgba(255,150,50,0)');
    g.addColorStop(0.3, '#ffa53c');
    g.addColorStop(0.7, '#fff0b8');
    g.addColorStop(0.92, '#ffffff');
    g.addColorStop(1, '#6fa8ff');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 3);
    c.bezierCurveTo(-9, -1, -7, -15, sway, -31);
    c.bezierCurveTo(7, -15, 9, -1, 0, 3);
    c.fill();
    c.restore();
  };
  const drawCandle = (cd, p, t) => {
    const s = p.sc;
    const bw = 15 * s;
    const bh = 36 * s;
    const { x, y } = p;
    const on = cd.lit ? Math.min(1, (performance.now() - cd.born) / 500) : 0;
    if (on) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 * on;
      c.drawImage(GLOW, x - 74 * s, y - 14 * s, 148 * s, 40 * s);
      c.globalAlpha = 0.16 * on;
      c.drawImage(GLOW, x - 10 * s, y + 4 * s, 20 * s, 70 * s);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
    c.fillStyle = '#7a5a22';
    c.beginPath();
    c.ellipse(x, y + 2 * s, 17 * s, 5.5 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = on ? '#e6c06a' : '#9c7f3e';
    c.beginPath();
    c.ellipse(x, y, 17 * s, 5.5 * s, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = on ? 1 : 0.62;
    c.fillStyle = cd.color;
    k.roundRect(c, x - bw / 2, y - bh, bw, bh, 3 * s);
    c.fill();
    const g = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = g;
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fillRect(x - bw / 2 + 2 * s, y - bh + 3 * s, 2.5 * s, bh - 8 * s);
    c.fillStyle = cd.color;
    c.beginPath();
    c.ellipse(x, y - bh, bw / 2, 3 * s, 0, 0, Math.PI * 2);
    c.fill();
    k.roundRect(c, x + bw / 2 - 5 * s, y - bh, 4.5 * s, (8 + cd.drip * 12) * s, 2.2 * s);
    c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = on ? '#ffb347' : '#2b1d14';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y - bh);
    c.lineTo(x + 0.5, y - bh - 6 * s);
    c.stroke();
    if (on) drawFlame(x, y - bh - 5 * s, 0.85 * s, t, cd.flick, on);
  };
  // la velita chiquita de la calle (la ola)
  const drawSmall = (x, y, s, t, seed, on) => {
    c.fillStyle = '#f3ead8';
    c.fillRect(x - 2.6 * s, y - 12 * s, 5.2 * s, 12 * s);
    if (on > 0) drawFlame(x, y - 12 * s, 0.38 * s, t, seed, on);
  };
  const LANT = mk(40, 56, (g) => {
    const gr = g.createLinearGradient(0, 4, 0, 50);
    gr.addColorStop(0, '#ffd89a');
    gr.addColorStop(0.6, '#ffab5c');
    gr.addColorStop(1, '#ff7f3a');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(5, 14);
    g.quadraticCurveTo(20, 2, 35, 14);
    g.lineTo(30, 50);
    g.lineTo(10, 50);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(160,70,20,.45)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(20, 6);
    g.lineTo(20, 50);
    g.moveTo(12, 9);
    g.lineTo(15, 50);
    g.moveTo(28, 9);
    g.lineTo(25, 50);
    g.stroke();
    g.fillStyle = '#fff6d0';
    g.beginPath();
    g.ellipse(20, 46, 5, 4, 0, 0, Math.PI * 2);
    g.fill();
  });
  const drawLantern = (x, y, s, t, p) => {
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.7;
    c.drawImage(GLOW, x - 70 * s, y - 66 * s, 140 * s, 140 * s);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 1.2 + p) * 0.06);
    c.drawImage(LANT, -20 * s, -28 * s, 40 * s, 56 * s);
    c.restore();
  };
  const drawBox = (t) => {
    const b = box();
    const s = strip();
    const near = match.lit ? 1 : 0.55;
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(b.x, b.y + b.h / 2 + 4, b.w * 0.55, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = near;
    c.fillStyle = '#d8c2a0';
    k.roundRect(c, b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 6);
    c.fill();
    c.fillStyle = '#e2477f';
    k.roundRect(c, b.x - b.w / 2 + 8, b.y - b.h / 2 + 7, b.w - 16, b.h - 28, 4);
    c.fill();
    c.fillStyle = '#fff4e6';
    c.font = '700 11px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('VELITAS', b.x, b.y - b.h / 2 + 7 + (b.h - 28) / 2);
    c.fillStyle = '#5a3a26';
    c.fillRect(s.x, s.y, s.w, s.h);
    c.fillStyle = 'rgba(255,255,255,.14)';
    for (let i = 0; i < 26; i++) c.fillRect(s.x + ((i * 37) % s.w), s.y + ((i * 7) % s.h), 1.5, 1.5);
    c.globalAlpha = 1;
    void t;
  };
  const drawMatch = (t) => {
    const head = { x: match.x + OFF.x, y: match.y + OFF.y };
    // el palito, de la cabeza al dedo
    c.strokeStyle = '#d9b48a';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(head.x, head.y);
    c.lineTo(match.x + 4, match.y + 6);
    c.stroke();
    c.fillStyle = match.lit ? '#3a2418' : '#c8323c';
    c.beginPath();
    c.ellipse(head.x, head.y, 4.2, 5.5, Math.atan2(OFF.y, OFF.x) + Math.PI / 2, 0, Math.PI * 2);
    c.fill();
    if (match.lit && !match.out) drawFlame(head.x, head.y - 2, 1.15 * fl.size, t, 0, fl.grow, fl.tilt);
  };
  const drawMoon = (t) => {
    const mp = moonPos();
    if (mp.y < -40 || moon.alpha <= 0.01) return;
    c.globalAlpha = moon.alpha;
    c.drawImage(SOFT, mp.x - 90, mp.y - 90, 180, 180);
    c.fillStyle = '#fff4d6';
    c.beginPath();
    c.arc(mp.x, mp.y, 21, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(200,190,160,.35)';
    for (const [dx, dy, r] of [
      [-7, -6, 4],
      [6, 5, 3],
      [-3, 9, 2.4],
    ]) {
      c.beginPath();
      c.arc(mp.x + dx, mp.y + dy, r, 0, Math.PI * 2);
      c.fill();
    }
    if (moon.wink) {
      c.strokeStyle = '#6b5a40';
      c.lineWidth = 2;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(mp.x - 7, mp.y - 2, 3.5, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
      c.fillStyle = '#6b5a40';
      c.beginPath();
      c.arc(mp.x + 7, mp.y - 3, 2.2, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(mp.x, mp.y + 4, 6, 0.15 * Math.PI, 0.85 * Math.PI);
      c.stroke();
      c.fillStyle = 'rgba(255,140,160,.45)';
      c.beginPath();
      c.arc(mp.x - 12, mp.y + 5, 3.2, 0, Math.PI * 2);
      c.arc(mp.x + 12, mp.y + 5, 3.2, 0, Math.PI * 2);
      c.fill();
    }
    if (moon.cloudX != null) {
      const cx = mp.x + moon.cloudX;
      c.fillStyle = '#2a2350';
      c.beginPath();
      for (const [dx, dy, r] of [
        [-26, 6, 16],
        [-8, -4, 22],
        [14, 2, 18],
        [30, 8, 13],
      ])
        c.arc(cx + dx, mp.y + dy, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,240,200,.35)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(cx - 8, mp.y - 4, 22, Math.PI * 1.1, Math.PI * 1.7);
      c.stroke();
    }
    c.globalAlpha = 1;
    void t;
  };

  // luz que llega a un punto: velas prendidas cercanas y la ola de toda la calle
  const lit2 = [];
  const lightAt = (x, y) => {
    const sig = W * 0.3;
    let s = 0;
    for (const L of lit2) {
      const dx = x - L.x;
      const dy = (y - L.y) * 0.8;
      s += Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig)) * L.on;
    }
    return Math.max(amb.v, 1 - Math.exp(-s * 1.3));
  };

  // ---------- El bucle ----------
  k.loop((dt, t) => {
    // grillos y brisa
    cricketT -= dt;
    if (cricketT <= 0) {
      cricketT = rand(0.6, 1.8);
      const t0 = k.audioTime();
      if (t0 != null && phase !== 'lanterns') for (let i = 0; i < 3; i++) k.note(98 + rand(0, 2), { type: 'sine', dur: 0.025, gain: 0.008, when: t0 + i * 0.07 });
    }
    // la llama: se inclina al revés del dedo y vuelve, crece despacio si se achicó
    fl.vx *= Math.pow(0.02, dt);
    const tiltT = clamp(-fl.vx / 900, -0.9, 0.9);
    fl.tilt += (tiltT - fl.tilt) * Math.min(1, dt * 10);
    fl.size = Math.min(1, fl.size + dt * 1.6);

    const hz = HZ();
    // luces que alumbran (para revelar casas y gente)
    lit2.length = 0;
    for (let i = 0; i < N; i++) {
      const cd = candles[i];
      if (!cd.lit) continue;
      const p = candlePos(i);
      lit2.push({ x: p.x, y: p.y, on: Math.min(1, (performance.now() - cd.born) / 600) });
    }
    if (match.lit && !match.out) lit2.push({ x: match.x + OFF.x, y: match.y + OFF.y, on: 0.45 * fl.size });

    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#05041a';
    c.fillRect(0, 0, W, H);
    c.drawImage(sky, 0, hz - SKY0(), W, H * 1.4);
    // estrellas que titilan
    c.fillStyle = '#fff';
    for (const s of stars) {
      const y = hz - (1 - s.y) * H * 0.45 - 30;
      if (y < -4) continue;
      c.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * s.s + s.p));
      c.beginPath();
      c.arc(s.x * W, y, s.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    drawMoon(t);
    // farolitos que están en el cielo (detrás de las casas al subir)
    // las casas: a oscuras y, encima, alumbradas según la luz que les llega
    const hsc = 1 - 0.2 * clamp(camO.v, 0, 1);
    for (const hs of houses) {
      const target = lightAt(hs.x + hs.w / 2, hz);
      hs.il += (target - hs.il) * Math.min(1, dt * 3);
      const hh = hs.h * hsc;
      c.drawImage(hs.dark, hs.x, hz + 4 - hh, hs.w, hh);
      if (hs.il > 0.01) {
        c.globalAlpha = hs.il;
        c.drawImage(hs.lit, hs.x, hz + 4 - hh, hs.w, hh);
        c.globalAlpha = 1;
      }
    }
    // el andén, con sus losas en perspectiva y la luz que se va sumando
    const gr = c.createLinearGradient(0, hz, 0, H);
    gr.addColorStop(0, '#2c1c2a');
    gr.addColorStop(1, '#120b14');
    c.fillStyle = gr;
    c.fillRect(0, hz + 4, W, H - hz);
    c.strokeStyle = 'rgba(255,255,255,.045)';
    c.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      const y = hz + (H - hz) * (i / 9) ** 1.7;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(W, y);
      c.stroke();
    }
    for (let i = -6; i <= 6; i++) {
      c.beginPath();
      c.moveTo(W / 2 + i * 26, hz + 4);
      c.lineTo(W / 2 + i * 110, H);
      c.stroke();
    }
    const glowAll = Math.max(lit / N, amb.v);
    if (glowAll > 0) {
      c.fillStyle = `rgba(255,160,80,${(glowAll * 0.12).toFixed(3)})`;
      c.fillRect(0, hz + 4, W, H - hz);
    }
    // la gente, al fondo del andén
    for (const pp of people) {
      const sp = street(pp.u, pp.v);
      const ph = H * 0.13 * sp.s * hsc;
      const pw = ph * 0.4;
      const target = lightAt(sp.x, sp.y);
      pp.il += (target - pp.il) * Math.min(1, dt * 3);
      c.drawImage(pp.dark, sp.x - pw / 2, sp.y - ph, pw, ph);
      if (pp.il > 0.01) {
        c.globalAlpha = pp.il;
        c.drawImage(pp.lit, sp.x - pw / 2, sp.y - ph, pw, ph);
        c.globalAlpha = 1;
        if (pp.il > 0.5) {
          const sc = pp.kind === 'nino' ? 0.68 : pp.kind === 'abuela' ? 0.9 : 1;
          drawFlame(sp.x, sp.y - 0.64 * sc * ph, 0.22 * sp.s * hsc, t, pp.f, Math.min(1, (pp.il - 0.5) * 2));
        }
      }
    }
    // la ola: velitas a lo largo de toda la calle
    const now = performance.now();
    for (const L of lights) {
      const sp = street(L.u, L.v);
      const on = clamp((now - L.at) / 300, 0, 1);
      drawSmall(sp.x, sp.y, sp.s * 1.3, t, L.f, on);
      if (on > 0) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 0.35 * on;
        c.drawImage(GLOW, sp.x - 40 * sp.s, sp.y - 16 * sp.s, 80 * sp.s, 30 * sp.s);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
      }
    }
    // el corazón de luz que une las velas
    if (phase !== 'match' && phase !== 'carry') {
      heartGlow = Math.min(1, heartGlow + dt * 0.7);
      dash += dt * 40;
      c.save();
      c.globalCompositeOperation = 'lighter';
      const pathHeart = () => {
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const wk = wickOf(i);
          if (i === 0) c.moveTo(wk.x, wk.y);
          else c.lineTo(wk.x, wk.y);
        }
        c.closePath();
      };
      c.lineJoin = 'round';
      c.strokeStyle = `rgba(255,170,90,${0.22 * heartGlow})`;
      c.lineWidth = 12;
      pathHeart();
      c.stroke();
      c.strokeStyle = `rgba(255,214,150,${0.8 * heartGlow})`;
      c.lineWidth = 2.5;
      c.setLineDash([10, 9]);
      c.lineDashOffset = -dash;
      pathHeart();
      c.stroke();
      c.setLineDash([]);
      c.restore();
    }
    // las velas del corazón (de atrás hacia adelante)
    const order = [...Array(N).keys()].map((i) => ({ i, p: candlePos(i) })).sort((a, b) => a.p.y - b.p.y);
    for (const { i, p } of order) drawCandle(candles[i], p, t);
    // la caja y el fósforo
    if (phase === 'match' || phase === 'carry') {
      if (phase === 'match') drawBox(t);
      if (match.rest && !match.lit) {
        // en reposo encima de la caja, respirando un poquito
        match.y = H - 156 + Math.sin(t * 2) * 1.2;
      }
      drawMatch(t);
      if (match.held && match.lit && Math.random() < 0.5) {
        const sp = Math.abs(fl.vx);
        if (sp > 60) spark(match.x + OFF.x, match.y + OFF.y - 14, 1, 20, 50);
      }
    }
    // pedir el deseo: anillo de progreso y latido
    if (phase === 'wish') {
      const cy = centerY();
      holdT = holding || autoWish ? Math.min(HOLD, holdT + dt) : Math.max(0, holdT - dt * 1.5);
      const q = holdT / HOLD;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.3 + q * 0.6;
      const r = heartS() * 11 + q * 30 + Math.sin(t * 6) * 4;
      c.drawImage(GLOW, W / 2 - r, cy - r, r * 2, r * 2);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      const rr = heartS() * 10.5;
      c.strokeStyle = 'rgba(255,255,255,.18)';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(W / 2, cy, rr, 0, Math.PI * 2);
      c.stroke();
      c.strokeStyle = '#ffd38a';
      c.beginPath();
      c.arc(W / 2, cy, rr, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2);
      c.stroke();
      if (holding && Math.random() < 0.5) {
        const a = rand(0, Math.PI * 2);
        sparks.push({ x: W / 2 + Math.cos(a) * rr * 1.4, y: cy + Math.sin(a) * rr * 1.4, vx: -Math.cos(a) * 90, vy: -Math.sin(a) * 90, t: 0, life: 0.9, s: 1.6, flat: true });
      }
      wishTick(dt, q);
    }
    // farolitos
    for (const L of lanterns) {
      const e = clamp((now - L.t0) / (L.dur * 1000), 0, 1);
      const ee = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      const from = L.from();
      const to = L.to();
      const x = from.x + (to.x - from.x) * ee + Math.sin(t * 0.9 + L.p) * 6 * (1 - e * 0.7);
      const y = from.y + (to.y - from.y) * ee + (e >= 1 ? Math.sin(t * 1.6 + L.p) * 2.5 : 0);
      if (!L.arrived && e >= 1) {
        L.arrived = true;
        arrived++;
        if (arrived % 4 === 0) k.tine(79 + [0, 2, 4, 7, 9][arrived % 5], { gain: 0.03, decay: 0.9 });
      }
      drawLantern(x, y, L.s * (0.7 + 0.3 * (1 - e) + (L.mine ? 0.2 : 0)), t, L.p);
    }
    // chispas y luciérnagas
    c.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.t += dt;
      if (!s.flat) s.vy += 60 * dt;
      s.vx *= 1 - dt * 1.5;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.t > s.life) {
        sparks.splice(i, 1);
        continue;
      }
      c.globalAlpha = 1 - s.t / s.life;
      c.fillStyle = '#ffd38a';
      c.beginPath();
      c.arc(s.x, s.y, s.s, 0, Math.PI * 2);
      c.fill();
    }
    const light = Math.max(lit / N, amb.v);
    for (const m of motes) {
      c.globalAlpha = (0.15 + light * 0.5) * (0.5 + 0.5 * Math.sin(t * m.s * 2 + m.p));
      const x = (m.x + Math.sin(t * 0.2 * m.s + m.p) * 0.04) * W;
      const y = (m.y + Math.cos(t * 0.3 * m.s + m.p) * 0.03) * H;
      c.drawImage(GLOW, x - 7, y - 7, 14, 14);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.drawImage(vig, 0, 0, W, H);
    // el visor de las velitas sigue al centro del corazón
    if (velBox) {
      const R = heartS() * 9.5;
      velBox.style.left = `${W / 2 - R}px`;
      velBox.style.top = `${centerY() - R}px`;
    }
  });

  // Para las pruebas automáticas: dónde está cada cosa
  k.root.__bot = {
    match: () => ({ x: match.x, y: match.y }),
    strip: () => strip(),
    off: OFF,
    wick: (i) => wickOf(i),
    lit: () => candles.map((cd) => cd.lit),
    center: () => ({ x: W / 2, y: centerY() }),
    moon: () => moonPos(),
  };

  // ---------- Acto 1 → 2 ----------
  await litP;
  strike.done();
  scrapeLoop.stop();
  phase = 'carry';
  tell('Lleva la llama a cada vela 🕯️');
  const firstWick = () => wickOf(5);
  lesson = k.teach({
    verbo: '¡Lleva la llama!',
    mano: () => {
      const w0 = firstWick();
      return { x: match.x, y: match.y, icon: '👆', dx: w0.x - OFF.x - match.x, dy: w0.y - OFF.y - match.y };
    },
    alAtascarse: () => {
      // la llama va sola hasta la vela apagada más cercana
      let best = -1;
      let bd = Infinity;
      const head = { x: match.x + OFF.x, y: match.y + OFF.y };
      for (let i = 0; i < N; i++) {
        if (candles[i].lit) continue;
        const wk = wickOf(i);
        const d = Math.hypot(wk.x - head.x, wk.y - head.y);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      if (best < 0) return;
      const wk = wickOf(best);
      k.to(match, { x: wk.x - OFF.x, y: wk.y - OFF.y, duration: 0.9, ease: 'power2.inOut', onComplete: () => lightCandle(best) });
    },
  });
  await allLit;
  lesson.done();

  // ---------- Acto 3: la cámara sube y se ve el corazón; la calle se enciende en ola ----------
  standing = '';
  sayTok++;
  k.hush();
  // el fósforo ya dio su luz: se apaga con un hilito de humo
  match.out = true;
  k.fx.emit('humo', match.x + OFF.x, match.y + OFF.y - 6, { n: 6, size: 18, spread: 10, up: 60, gravity: -40, life: 1.6 });
  k.material('cera').play(0.3);
  await k.wait(700);
  await acts.go(2, { barrido: false });
  phase = 'rise';
  const firma = k.juice.firma({ x: W / 2, y: centerY(), color: '#ffcf8a', kinds: ['brillo', 'chispa'], hold: 1.1 });
  k.to(camO, { v: 1, duration: calm() ? 1.6 : 2.8, ease: 'power2.inOut' });
  k.coro([67, 71, 74, 79], { dur: 4, gain: 0.07 });
  await firma;
  tell('¡Las velas forman un corazón! 💗');
  await k.wait(1100);
  // la ola: de la vela más cercana a la más lejana, desde el corazón hacia toda la calle
  phase = 'wave';
  const cy0 = centerY();
  const t0w = performance.now();
  const sorted = lights.map((L) => ({ L, d: Math.hypot(street(L.u, L.v).x - W / 2, street(L.u, L.v).y - cy0) })).sort((a, b) => a.d - b.d);
  const PENTA = [0, 2, 4, 7, 9];
  sorted.forEach(({ L, d }, j) => {
    L.at = t0w + d * 3.2;
    k.wait(d * 3.2).then(() => {
      if (!k.alive) return;
      if (j % 2 === 0) k.tine(67 + PENTA[(j / 2) % 5] + 12 * Math.floor(j / 10), { gain: 0.04, decay: 0.9 });
      const sp = street(L.u, L.v);
      spark(sp.x, sp.y - 12, 3, 30, 60);
    });
  });
  k.to(amb, { v: 1, duration: 2.4, delay: 0.3, ease: 'sine.inOut' });
  k.haptic('latido');
  await k.wait(2900);
  k.sfx('chord');
  blurt('¡Toda la calle se encendió! ✨');
  await k.wait(2200);

  // ---------- Acto 4: el deseo sobre las velitas de la colección ----------
  await acts.go(3, { barrido: false });
  velBox = k.el('div', 'd07-velitas');
  const R0 = heartS() * 9.5;
  Object.assign(velBox.style, { width: `${R0 * 2}px`, height: `${R0 * 2}px`, left: `${W / 2 - R0}px`, top: `${centerY() - R0}px` });
  try {
    viewer = await k.piece.viewer(velBox, { auto: 0.25, pitch: 0.42, distance: 0.95 });
  } catch (err) {
    console.warn('Sin visor 3D', err);
  }
  if (viewer) k.fromTo(velBox, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.6)' });
  else {
    const ph = await k.piece.photo().catch(() => null);
    if (ph) {
      const im = k.el('img', '', velBox);
      im.src = ph.url;
      im.alt = '';
      im.style.cssText = 'width:100%;height:100%;object-fit:contain';
    }
  }
  tell('Mantén el dedo en tus velitas y pide un deseo 🙏');
  phase = 'wish';
  let purr = null;
  let flareT = 0;
  let onWish;
  const wished = new Promise((r) => (onWish = r));
  wishTick = (dt, q) => {
    if (holding && !purr) {
      purr = k.haptic.loop('latido');
      wishLesson.progress();
    }
    if (!holding && purr) {
      purr();
      purr = null;
    }
    flareT -= dt;
    if (holding && flareT <= 0) {
      flareT = 0.7;
      viewer?.tap();
      k.tine(74 + Math.round(q * 12), { gain: 0.04 });
    }
    if (q >= 1 && phase === 'wish') {
      phase = 'lanterns';
      purr?.();
      purr = null;
      onWish();
    }
  };
  const wishLesson = k.teach({
    verbo: '¡Mantén!',
    mano: () => ({ x: W / 2, y: centerY(), icon: '👆', dy: 6 }),
    alAtascarse: () => (autoWish = true),
  });
  await wished;
  wishLesson.done();
  standing = '';
  sayTok++;
  k.hush();
  k.sfx('wish');
  k.sfx('rise', { delay: 0.3 });
  k.haptic('exito');
  k.coro([67, 71, 74, 79, 83], { dur: 5, gain: 0.07 });
  spark(W / 2, centerY(), 40, 140, 220);

  // ---------- Los farolitos: el suyo y cientos más, que forman E ♥ V en el cielo ----------
  // puntos de las letras, en coordenadas del cielo (relativas al horizonte)
  const TW = 300;
  const TH = 100;
  const tc = document.createElement('canvas');
  tc.width = TW;
  tc.height = TH;
  const tg = tc.getContext('2d');
  tg.fillStyle = '#000';
  tg.strokeStyle = '#000';
  tg.lineWidth = 9;
  tg.lineJoin = 'round';
  tg.font = '700 88px Georgia, serif';
  tg.textAlign = 'center';
  tg.textBaseline = 'middle';
  for (const [ch, x] of [
    ['E', 50],
    ['V', 250],
  ]) {
    tg.fillText(ch, x, 54);
    tg.strokeText(ch, x, 54);
  }
  tg.save();
  tg.translate(150, 52);
  tg.scale(2.3, 2.3);
  tg.beginPath();
  for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
    const p = heart(a);
    if (a === 0) tg.moveTo(p.x, p.y);
    else tg.lineTo(p.x, p.y);
  }
  tg.fill();
  tg.restore();
  const data = tg.getImageData(0, 0, TW, TH).data;
  const pts = [];
  const STEP = 8;
  for (let y = STEP / 2; y < TH; y += STEP) for (let x = STEP / 2; x < TW; x += STEP) if (data[(Math.round(y) * TW + Math.round(x)) * 4 + 3] > 128) pts.push({ x, y });
  const camEnd = -0.18;
  const scaleT = (W * 0.84) / TW;
  const skyPos = (px, py) => ({ x: W * 0.08 + px * scaleT, y: HZ() - H * 0.34 + py * scaleT });
  const mine = { x: 150, y: 52 };
  k.to(camO, { v: camEnd, duration: 3.6, ease: 'power2.inOut' });
  k.to(moon, { alpha: 0, duration: 3, delay: 1.5 });
  if (velBox) k.to(velBox, { opacity: 0, scale: 0.6, duration: 1.4, delay: 0.6 });
  const startAt = performance.now();
  lanterns.push({ from: () => ({ x: W / 2, y: centerY() - 20 }), to: () => skyPos(mine.x, mine.y), t0: startAt, dur: 5.2, s: 0.9, p: 0, mine: true });
  const count = calm() ? Math.min(40, pts.length) : pts.length;
  const pick = pts.sort(() => Math.random() - 0.5).slice(0, count);
  pick.forEach((pt, i) => {
    const src = Math.random() < 0.6 ? lights[i % lights.length] : PEOPLE[i % PEOPLE.length];
    lanterns.push({ from: () => street(src.u, src.v), to: () => skyPos(pt.x, pt.y), t0: startAt + 900 + i * (3600 / count), dur: rand(4.2, 5.4), s: rand(0.26, 0.36), p: rand(0, 6) });
  });
  await k.wait(4200);
  tell('E ♥ V');
  await k.wait(4800);
  k.juice.flash('#ffe6b8', { alpha: 0.18 });
  k.sfx('sparkleUp');
  music.sting('final');
  await k.wait(1600);
  k.souvenir(cv.cv, { label: 'Noche de Velitas' });
  await k.wait(900);

  k.finish({
    emoji: '🕯️',
    title: 'Feliz Noche de Velitas',
    message: MENSAJE,
    note: 'Cuatro actos: raspar el fósforo, llevar la llama (cada vela revela casas y gente y suma una capa al villancico: 10 velas, 10 capas), la cámara que sube y muestra el corazón con toda la calle encendiéndose en ola, y el deseo sobre las velitas 3D con los farolitos que forman E ♥ V. Secreto: tocar la luna. En el calendario: desde hoy las velas de la mesa del cuarto quedan prendidas (prometido). Necesito 10 deseos o agradecimientos de verdad.',
  });
}
