// Día 16 · Arma el pesebre — arrastrar
// Seis figuras para el pesebre: cada una va a su sombra y enciende un bombillo de la guirnalda.
// Con las seis, la estrella brilla y suena el comienzo de "Noche de paz" en caja de música.

// PROVISIONAL: la frase que sale al encajar cada figura.
const FRASES = {
  mula: 'La mula: por cargar lo que hace falta',
  maria: 'María: por tu ternura con todos',
  jose: 'José: por cuidarnos sin hacer ruido',
  buey: 'El buey: por tu paciencia de cada día',
  pastor: 'El pastor: por ir a ver al Niño',
  oveja: 'La oveja: por cada abrazo que das',
};

// Comienzo de "Noche de paz" (dominio público): [nota MIDI, pulsos]
const MELODIA = [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3]];
const PULSO = 0.6; // segundos por pulso

// Figura SVG sencilla: túnica en trapecio, manto y cabeza redonda
const figura = (tunica, manto, cubierta, extra = '') => `
  <path d="M13 62 L17 30 L35 30 L39 62Z" fill="${tunica}"/>
  <path d="M9 62 L14 28 Q26 22 38 28 L43 62 L36 62 L33 40 L19 40 L16 62Z" fill="${manto}"/>
  <circle cx="26" cy="16" r="8.5" fill="#f1c79a"/>
  ${cubierta}${extra}`;

// dx: separación desde el centro del pesebre. front: va adelante, fuera del pesebre.
const FIGURAS = [
  { id: 'mula', dx: -99, icon: '🐴' },
  {
    id: 'maria',
    dx: -36,
    svg: figura('#f5f2fb', '#8fbbe6', '<path d="M16.5 17 Q17 5 26 5.5 Q35 5 35.5 17 L35.5 21 Q26 14 16.5 21Z" fill="#c9e2fb"/>'),
  },
  {
    id: 'jose',
    dx: 36,
    svg: figura(
      '#c08650',
      '#7a4b26',
      '<path d="M17 14 Q26 3 35 14 L35 12 Q26 6 17 12Z" fill="#4a2e18"/>',
      '<path d="M45 26 L45 64" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/>'
    ),
  },
  { id: 'buey', dx: 99, icon: '🐂' },
  {
    id: 'pastor',
    dx: -60,
    front: true,
    svg: figura(
      '#5f9e6a',
      '#3f7a52',
      '<path d="M16 18 Q26 2 36 18 L36 13 Q26 6 16 13Z" fill="#2f5e40"/>',
      '<path d="M46 64 L46 30 Q46 22 51 24" fill="none" stroke="#8a5f32" stroke-width="3" stroke-linecap="round"/>'
    ),
  },
  { id: 'oveja', dx: 60, front: true, icon: '🐑' },
];

const figHTML = (f) => (f.svg ? `<svg viewBox="0 0 52 64" aria-hidden="true">${f.svg}</svg>` : `<span class="d16-em">${f.icon}</span>`);

export default async function (k) {
  const { rand } = k;
  const { w: W, h: H } = k.size();
  const cx = W / 2;

  // Medidas: el pesebre se ajusta al ancho y el resto sigue el alto
  const SW = Math.min(W * 0.8, 300);
  const SX = cx - SW / 2;
  const RT = H * 0.28; // punta del techo
  const ROOF = 56;
  const HUT_T = RT + ROOF;
  const HUT_H = 150;
  const HUT_B = HUT_T + HUT_H;
  const BACK_Y = HUT_T + 80; // centro de las figuras de atrás
  const FRONT_Y = HUT_B + 4; // centro de las de adelante
  const STAR_Y = H * 0.12;
  const CABLE_Y = H * 0.22;
  const X0 = W * 0.16;
  const X1 = W * 0.84;
  const sagY = (t) => CABLE_Y + 72 * t * (1 - t); // punto de la guirnalda (curva cuadrática)
  const TRAY_Y = H * 0.8;
  const FIG_W = 56;
  const FIG_H = 66;
  const TRAY_S = 0.78;
  const SNAP = 50; // distancia para encajar
  const LIFT = 26; // la figura va un poco arriba del dedo

  k.css(`
    .d16 { background: linear-gradient(180deg, #0a1233 0%, #17286a 58%, #2b2f6e 100%); }
    .d16-st { position:absolute; border-radius:50%; background:#fff; pointer-events:none; }
    .d16-glow { position:absolute; left:${cx - 90}px; top:${STAR_Y - 90}px; width:180px; height:180px; border-radius:50%; pointer-events:none;
      background:radial-gradient(circle, rgba(255,240,180,.6) 0%, rgba(255,240,180,0) 66%); }
    .d16-rays { position:absolute; left:${cx - 130}px; top:${STAR_Y - 130}px; width:260px; height:260px; border-radius:50%; opacity:0; pointer-events:none;
      background:repeating-conic-gradient(from 0deg, rgba(255,230,140,.55) 0deg 6deg, rgba(255,230,140,0) 6deg 30deg);
      -webkit-mask-image:radial-gradient(circle, #000 12%, transparent 70%); mask-image:radial-gradient(circle, #000 12%, transparent 70%); }
    .d16-star { position:absolute; left:${cx - 30}px; top:${STAR_Y - 30}px; width:60px; height:60px; text-align:center; pointer-events:none;
      font:54px/60px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif; }
    .d16-cable { position:absolute; left:0; top:0; width:${W}px; height:${H}px; pointer-events:none; }
    .d16-bulb { position:absolute; width:14px; height:14px; border-radius:50%; background:#3d3658; transition:background .5s, box-shadow .5s; }
    .d16-bulb.on { background:#ffe58a; box-shadow:0 0 12px 5px rgba(255,220,120,.85); }
    .d16-roof { position:absolute; left:${SX}px; top:${RT}px; width:0; height:0;
      border-left:${SW / 2}px solid transparent; border-right:${SW / 2}px solid transparent; border-bottom:${ROOF}px solid #8b5a2e; }
    .d16-hut { position:absolute; left:${SX}px; top:${HUT_T}px; width:${SW}px; height:${HUT_H}px;
      background:repeating-linear-gradient(90deg, rgba(0,0,0,.16) 0 2px, transparent 2px 30px), linear-gradient(180deg,#7a4b2a,#5a3620); }
    .d16-paja { position:absolute; left:${SX}px; top:${HUT_B - 34}px; width:${SW}px; height:34px;
      background:repeating-linear-gradient(80deg, #ecc96c 0 4px, #c99f3e 4px 7px); box-shadow:inset 0 4px 0 #f6dd8c; }
    .d16-post { position:absolute; top:${HUT_T - 6}px; width:12px; height:${HUT_H + 14}px; border-radius:3px; background:linear-gradient(90deg,#4a2a16,#7a4b2a); }
    .d16-tag { position:absolute; left:${cx - 40}px; top:${HUT_T + 10}px; width:80px; padding:3px 0; border-radius:8px; border:1px solid #c79a4a;
      background:#23150c; color:#ffe2a0; font:700 15px/1.3 var(--mono); text-align:center; }
    .d16-cuna { position:absolute; left:${cx - 42}px; top:${HUT_B - 54}px; width:84px; height:40px; border-radius:6px 6px 14px 14px;
      background:linear-gradient(#e9c66a 0 10px, #9a6236 10px, #5e3a1e); box-shadow:0 2px 0 rgba(0,0,0,.25); }
    .d16-fig { position:absolute; left:0; top:0; width:${FIG_W}px; height:${FIG_H}px; display:flex; align-items:center; justify-content:center; touch-action:none; }
    .d16-fig svg { width:${FIG_W}px; height:${FIG_H}px; overflow:visible; filter:drop-shadow(0 3px 3px rgba(0,0,0,.35)); }
    .d16-em { font:50px/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif; filter:drop-shadow(0 3px 3px rgba(0,0,0,.35)); }
    .d16-ghost { filter:brightness(0); opacity:.26; pointer-events:none; }
  `);

  // ---------- Cielo y estrella ----------
  for (let i = 0; i < 40; i++) {
    const s = k.el('div', 'd16-st', k.root);
    const d = rand(1.5, 3.5);
    Object.assign(s.style, { left: `${rand(0, W)}px`, top: `${rand(0, H * 0.75)}px`, width: `${d}px`, height: `${d}px` });
    k.fromTo(s, { opacity: 0.15 }, { opacity: 1, duration: rand(1.2, 2.8), delay: rand(0, 2), yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  const glow = k.el('div', 'd16-glow', k.root);
  const rays = k.el('div', 'd16-rays', k.root);
  k.el('div', 'd16-star', k.root, '⭐');
  k.fromTo(glow, { scale: 0.85, opacity: 0.4 }, { scale: 1.05, opacity: 0.65, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  // ---------- Guirnalda con 6 bombillos apagados ----------
  k.el(
    'div',
    '',
    k.root,
    `<svg class="d16-cable" viewBox="0 0 ${W} ${H}"><path d="M${X0} ${CABLE_Y} Q${cx} ${CABLE_Y + 36} ${X1} ${CABLE_Y}" fill="none" stroke="#9b8a5e" stroke-width="2"/></svg>`
  );
  const bulbs = [0.1, 0.26, 0.42, 0.58, 0.74, 0.9].map((t) => {
    const b = k.el('div', 'd16-bulb', k.root);
    b.style.left = `${X0 + (X1 - X0) * t - 7}px`;
    b.style.top = `${sagY(t) - 7}px`;
    return b;
  });

  // ---------- Pesebre ----------
  k.el('div', 'd16-roof', k.root);
  k.el('div', 'd16-hut', k.root);
  k.el('div', 'd16-paja', k.root);
  k.el('div', 'd16-post', k.root).style.left = `${SX - 6}px`;
  k.el('div', 'd16-post', k.root).style.left = `${SX + SW - 6}px`;
  k.el('div', 'd16-tag', k.root, '24 dic');
  k.el('div', 'd16-cuna', k.root);

  // ---------- Sombras y figuras ----------
  const place = (el, x, y, s = 1) => k.set(el, { x: x - FIG_W / 2, y: y - FIG_H / 2, scale: s });
  const slotOf = (f) => ({ x: cx + f.dx, y: f.front ? FRONT_Y : BACK_Y });
  const trayX = (i) => ((W - 24) / FIGURAS.length) * (i + 0.5) + 12;
  const trayOrder = FIGURAS.map((_, i) => i).sort(() => Math.random() - 0.5);

  FIGURAS.forEach((f) => {
    const g = k.el('div', 'd16-fig d16-ghost', k.root, figHTML(f));
    g.style.zIndex = 2;
    const s = slotOf(f);
    place(g, s.x, s.y);
  });

  const piezas = FIGURAS.map((f, i) => {
    const el = k.el('div', 'd16-fig', k.root, figHTML(f));
    const home = { x: trayX(trayOrder[i]), y: TRAY_Y };
    el.style.zIndex = 10;
    place(el, home.x, home.y, TRAY_S);
    return { f, el, home, slot: slotOf(f), locked: false };
  });

  k.say('Lleva cada figura a su sombra en el pesebre', { keep: false });
  const p0 = piezas[0];
  let quitaMano = k.hand(p0.home.x, p0.home.y, { dx: p0.slot.x - p0.home.x, dy: p0.slot.y - p0.home.y, delay: 1.4 });

  let placed = 0;
  let todasListas = null;
  const alTerminar = new Promise((r) => (todasListas = r));
  let z = 30;

  const encaja = (p) => {
    p.locked = true;
    p.el.style.zIndex = p.f.front ? 7 : 6;
    k.to(p.el, { x: p.slot.x - FIG_W / 2, y: p.slot.y - FIG_H / 2, scale: 1, duration: 0.3, ease: 'back.out(1.6)' });
    k.sfx('click');
    k.buzz(10);
    bulbs[placed].classList.add('on');
    k.burst(p.slot.x, p.slot.y - 30, { chars: ['✨'], n: 4, spread: 30, up: 28, size: 16 });
    k.say(FRASES[p.f.id], { keep: false });
    placed++;
    if (placed === piezas.length) todasListas();
  };

  for (const p of piezas) {
    k.drag(p.el, {
      start: (pt) => {
        if (p.locked) return false;
        quitaMano?.();
        quitaMano = null;
        p.el.style.zIndex = ++z;
        place(p.el, pt.x, pt.y - LIFT, 1);
        k.sfx('tag', { gain: 0.5 });
      },
      move: (pt) => place(p.el, pt.x, pt.y - LIFT, 1),
      end: (pt) => {
        if (p.locked) return;
        if (Math.hypot(pt.x - p.slot.x, pt.y - LIFT - p.slot.y) < SNAP) encaja(p);
        else {
          p.el.style.zIndex = 10;
          k.to(p.el, { x: p.home.x - FIG_W / 2, y: p.home.y - FIG_H / 2, scale: TRAY_S, duration: 0.4, ease: 'back.out(1.4)' });
        }
      },
    });
  }

  // ---------- Final: las seis listas ----------
  await alTerminar;
  k.hush();
  k.say('Empieza la Novena 🌟');
  k.to(glow, { scale: 1.6, opacity: 1, duration: 1.2, ease: 'power2.out', overwrite: true });
  k.fromTo(rays, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' });
  k.to(rays, { rotation: 360, duration: 28, repeat: -1, ease: 'none' });
  k.burst(cx, STAR_Y, { chars: ['✨', '⭐'], n: 12, spread: 120, up: 80, size: 18 });
  k.sfx('sparkleUp');

  const t0 = k.audioTime();
  const total = MELODIA.reduce((s, [, p]) => s + p, 0) * PULSO;
  if (t0 !== null) {
    let t = t0 + 0.3;
    for (const [m, p] of MELODIA) {
      k.tine(m, { when: t, gain: 0.12 });
      t += p * PULSO;
    }
    await k.wait(total * 1000 + 1200);
  } else {
    // Sin audio programable: una nota tras otra
    for (const [m, p] of MELODIA) {
      k.tine(m, { gain: 0.12 });
      await k.wait(p * PULSO * 1000);
    }
    await k.wait(1200);
  }

  k.finish({
    emoji: '🌟',
    title: 'Empieza la Novena',
    message: 'Las seis figuras ya están en su lugar.',
    note: 'En el calendario: cada día hasta el 24 llega una figura nueva al pesebre del cuarto, y el Niño Dios llega en Nochebuena. Necesito una frase por figura.',
  });
}
