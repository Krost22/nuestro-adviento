// Día 13 · Ordena nuestra historia — arrastrar y girar; pieza: relojes de pareja
// Parte A: ordenar 6 momentos con su foto (la fecha aparece al encajar). Parte B: un reloj se gira
// con el dedo alrededor de su centro; cada 60° avanza un momento y al final marca "Hoy" con un contador.

// PROVISIONAL: los 6 momentos en orden real (título, emoji y fecha) y la fecha en que empezó todo.
const MOMENTOS = [
  { t: 'El día que nos conocimos', e: '💫', f: 'feb 2025' },
  { t: 'Primera cita', e: '☕', f: 'mar 2025' },
  { t: 'El primer "te quiero"', e: '💬', f: 'abr 2025' },
  { t: 'Primer viaje juntos', e: '🧳', f: 'jun 2025' },
  { t: 'Conociste a mi familia', e: '🏡', f: 'ago 2025' },
  { t: 'Nuestra primera Navidad', e: '🎄', f: 'dic 2025' },
];
const INICIO = '2025-02-14';

const CARD_H = 68;
const GAP = 10;
const STEP = CARD_H + GAP;
const LIST_TOP = 96;

// Tiempo desde la fecha de inicio y su formato: días y el resto en horas, minutos y segundos
const desdeInicio = () => Date.now() - new Date(`${INICIO}T00:00:00`).getTime();
const cuenta = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    txt: `${Math.floor((s % 86400) / 3600)} h ${Math.floor((s % 3600) / 60)} min ${s % 60} s`,
  };
};

export default async function (k) {
  const { w, h } = k.size();
  const N = MOMENTOS.length;
  const slotY = (i) => LIST_TOP + i * STEP;
  let phase = 'sort'; // sort → clock → hoy
  let z = 10;

  k.css(`
    .d13 { background: radial-gradient(120% 60% at 50% 0%, #4a1f3d 0%, #22112b 55%, #120818 100%); color:#fff4ef; }
    .d13-card { position:absolute; top:0; left:16px; width:${w - 32}px; height:${CARD_H}px; display:flex; align-items:center; gap:12px;
      padding:0 14px 0 8px; border-radius:16px; background:#fff6f1; color:#2a1520; box-shadow:0 4px 12px rgba(0,0,0,.3);
      cursor:grab; touch-action:none; }
    .d13-card.lift { box-shadow:0 18px 32px rgba(0,0,0,.5); }
    .d13-card.ok { box-shadow:0 0 0 3px #e2b955, 0 6px 16px rgba(226,185,85,.4); }
    .d13-ph { flex:none; width:52px; height:52px; border-radius:50%; background-size:cover; background-position:center; box-shadow:0 0 0 2px #fff; }
    .d13-tt { flex:1; min-width:0; font:800 16px/1.2 var(--sans); }
    .d13-dt { flex:none; font:600 12px var(--mono); color:#b0426c; opacity:0; }

    .d13-clock { position:absolute; border-radius:50%; background:linear-gradient(145deg,#fff1b8,#c9962f 40%,#f7e09a 55%,#9a6418);
      box-shadow:0 22px 44px rgba(0,0,0,.55); }
    .d13-face { position:absolute; inset:12px; border-radius:50%; overflow:hidden;
      background:radial-gradient(circle at 50% 35%,#ffe6ee,#f4a5c1 75%,#e27aa2); box-shadow:inset 0 0 0 2px rgba(255,255,255,.5); }
    .d13-hand { position:absolute; border-radius:6px; background:#2a1520; box-shadow:0 2px 4px rgba(0,0,0,.3); }
    .d13-pin { position:absolute; left:50%; top:50%; width:14px; height:14px; margin:-7px 0 0 -7px; border-radius:50%;
      background:#2a1520; box-shadow:0 0 0 3px #f7e09a; }
    .d13-crown { position:absolute; width:16px; height:24px; border-radius:5px; background:linear-gradient(90deg,#9a6418,#f7e09a,#c9962f); }
    .d13-mom, .d13-now { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;
      text-align:center; padding:0 22px; }
    .d13-mom { justify-content:flex-start; padding-top:26px; }
    .d13-mph { width:84px; height:84px; border-radius:50%; background-size:cover; background-position:center;
      box-shadow:0 0 0 3px #fff, 0 6px 14px rgba(120,30,70,.35); margin-bottom:12px; }
    .d13-mtt { max-width:180px; font:800 15px/1.2 var(--sans); color:#2a1520; }
    .d13-mdt { margin-top:4px; font:600 12px var(--mono); color:#b0426c; }
    .d13-now small { font:600 11px var(--mono); letter-spacing:.12em; text-transform:uppercase; color:#7a2a50; }
    .d13-now b { margin:4px 0 6px; font:400 30px/1 var(--serif); color:#2a1520; }
    .d13-now span { font:600 13px var(--mono); color:#2a1520; }
    .d13-lila { position:absolute; display:flex; align-items:center; justify-content:center; border-radius:50%; color:#fff; font-size:34px;
      background:radial-gradient(circle at 40% 30%,#f1eaff,#b197ff 55%,#7b5ad8); box-shadow:0 0 0 6px #5b3fb0, 0 14px 30px rgba(0,0,0,.45); }
  `);

  // ---------- Parte A: ordenar ----------
  const cards = MOMENTOS.map((m, pos) => {
    const el = k.el('div', 'd13-card');
    k.el('div', 'd13-ph', el).style.backgroundImage = `url("${k.photo(m.t, m.e, { w: 160, h: 160, caption: false })}")`;
    k.el('div', 'd13-tt', el, m.t);
    k.el('div', 'd13-dt', el, m.f);
    return { el, dt: el.querySelector('.d13-dt'), pos, y: 0, locked: false };
  });

  // Orden revuelto, que no salga ya en orden
  let order;
  do {
    order = cards.slice().sort(() => Math.random() - 0.5);
  } while (order.every((c, i) => c.pos === i));
  order.forEach((c, i) => {
    c.y = slotY(i);
    k.set(c.el, { y: c.y });
  });

  // Mueve una tarjeta a la posición `want`. Las que ya encajaron no se cruzan.
  const moveCard = (c, want) => {
    const cur = order.indexOf(c);
    if (want === cur) return;
    const dir = Math.sign(want - cur);
    let t = cur;
    while (t !== want && !order[t + dir].locked) t += dir;
    if (t === cur) return;
    order.splice(cur, 1);
    order.splice(t, 0, c);
    order.forEach((other, i) => {
      if (other === c) return;
      other.y = slotY(i);
      k.to(other.el, { y: other.y, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
    });
  };

  for (const c of cards) {
    let off = 0;
    k.drag(c.el, {
      start: (pt) => {
        if (phase !== 'sort' || c.locked) return false;
        k.gsap.killTweensOf(c.el);
        c.el.classList.add('lift');
        c.el.style.zIndex = ++z;
        off = pt.y - c.y;
        k.to(c.el, { scale: 1.04, duration: 0.15 });
      },
      move: (pt) => {
        c.y = pt.y - off;
        k.set(c.el, { y: c.y });
        moveCard(c, k.clamp(Math.round((c.y - LIST_TOP) / STEP), 0, N - 1));
      },
      end: () => {
        c.el.classList.remove('lift');
        c.y = slotY(order.indexOf(c));
        k.to(c.el, { y: c.y, scale: 1, duration: 0.22, ease: 'power2.out', overwrite: 'auto' });
        k.sfx('click', { gain: 0.4 });
      },
    });
  }

  // Al encajar: borde dorado y fecha. Las que tiemblan: sacudida.
  const reveal = (c) => {
    c.locked = true;
    c.el.classList.add('ok');
    k.to(c.dt, { opacity: 1, duration: 0.5 });
    k.sfx('click', { gain: 0.6 });
  };
  const shake = (c) => {
    const tl = k.tl();
    [-9, 9, -6, 6, 0].forEach((x) => tl.to(c.el, { x, duration: 0.07 }));
  };

  const bar = k.el('div', 'g-bottom');
  const btn = k.el('button', 'g-btn primary', bar, '¿Así fue?');
  k.fromTo(
    cards.map((c) => c.el),
    { opacity: 0 },
    { opacity: 1, duration: 0.4, stagger: 0.07 }
  );
  k.say('Ordena nuestra historia: lo primero arriba');

  // Primer toque: lo que está bien queda fijo; segundo toque fallido: se acomoda solo.
  for (let checks = 1; ; checks++) {
    await k.tap(btn);
    let wrong = 0;
    for (const c of cards) {
      if (c.locked) continue;
      if (order.indexOf(c) === c.pos) reveal(c);
      else wrong++;
    }
    if (wrong === 0) {
      k.sfx('chord');
      k.say('¡Así fue! 💗');
      break;
    }
    if (checks >= 2) {
      order.sort((a, b) => a.pos - b.pos);
      order.forEach((c, i) => {
        if (c.locked) return;
        c.y = slotY(i);
        k.to(c.el, { y: c.y, duration: 0.6, ease: 'back.out(1.3)', overwrite: 'auto' });
        reveal(c);
      });
      k.say('Te ayudo un poquito 😉');
      break;
    }
    cards.forEach((c) => {
      if (!c.locked) shake(c);
    });
    k.say('Casi… las que tiemblan no van en su lugar');
  }

  phase = 'clock';
  await k.wait(1200);
  k.to(cards.map((c) => c.el), { opacity: 0, duration: 0.5 });
  k.to(bar, { opacity: 0, duration: 0.4 });
  await k.wait(550);
  cards.forEach((c) => c.el.remove());
  bar.remove();

  // ---------- Parte B: el reloj ----------
  const D = Math.min(w * 0.64, 250);
  const cx = w / 2;
  const cy = h * 0.42;

  const clock = k.el('div', 'd13-clock');
  Object.assign(clock.style, { width: `${D}px`, height: `${D}px`, left: `${cx - D / 2}px`, top: `${cy - D / 2}px` });
  const face = k.el('div', 'd13-face', clock);
  const mom = k.el('div', 'd13-mom', face);
  const mph = k.el('div', 'd13-mph', mom);
  const mtt = k.el('div', 'd13-mtt', mom);
  const mdt = k.el('div', 'd13-mdt', mom);
  const now = k.el('div', 'd13-now', face, '<small>Llevamos</small><b></b><span></span>');
  k.set(now, { opacity: 0 });
  const hand = (len, wid) => {
    const e = k.el('div', 'd13-hand', clock);
    Object.assign(e.style, { width: `${wid}px`, height: `${len}px`, left: `${D / 2 - wid / 2}px`, top: `${D / 2 - len}px` });
    k.set(e, { transformOrigin: '50% 100%', rotation: 0 });
    return e;
  };
  const hHour = hand(D * 0.26, 8);
  const hMin = hand(D * 0.4, 5);
  k.el('div', 'd13-pin', clock);
  const crown = k.el('div', 'd13-crown', clock);
  Object.assign(crown.style, { left: `${D - 6}px`, top: `${D / 2 - 12}px` });

  const LD = 92;
  const lila = k.el('div', 'd13-lila', k.root, '♥');
  Object.assign(lila.style, {
    width: `${LD}px`,
    height: `${LD}px`,
    left: `${cx + D / 2 - 6 - LD / 2}px`,
    top: `${cy + D / 2 - 14 - LD / 2}px`,
  });

  k.say('Gira alrededor del reloj para viajar en el tiempo');
  k.fromTo(clock, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.5)' });
  k.sfx('rise');

  let shown = 0; // momentos ya mostrados; 7 = Hoy
  let onHoy;
  const hoyP = new Promise((r) => (onHoy = r));

  const showMoment = (n) => {
    const m = MOMENTOS[n - 1];
    mph.style.backgroundImage = `url("${k.photo(m.t, m.e, { w: 240, h: 240, caption: false })}")`;
    mtt.textContent = m.t;
    mdt.textContent = m.f;
    k.fromTo(mom, { opacity: 0.2, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)', overwrite: 'auto' });
    k.sfx('tag');
    k.buzz(6);
  };

  const goHoy = () => {
    phase = 'hoy';
    k.to(mom, { opacity: 0, duration: 0.35 });
    k.fromTo(now, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.3, ease: 'back.out(1.4)' });
    k.sfx('sparkleUp');
    k.buzz([15, 30, 15]);
    k.say('Y aquí estamos… hoy 💗');

    // Contador en vivo: se escribe solo cuando cambia el segundo
    const days = now.querySelector('b');
    const hms = now.querySelector('span');
    let last = -1;
    k.loop(() => {
      const ms = desdeInicio();
      const s = Math.floor(ms / 1000);
      if (s === last) return;
      last = s;
      const c = cuenta(ms);
      days.textContent = `${c.d} ${c.d === 1 ? 'día' : 'días'}`;
      hms.textContent = c.txt;
    });

    // Los dos relojes laten juntos
    (async () => {
      await k.wait(900);
      k.fromTo(lila, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' });
      k.sfx('heartbeat');
      await k.wait(1000);
      k.sfx('heartbeat');
      k.tl({ repeat: -1, repeatDelay: 0.5 })
        .to([clock, lila], { scale: 1.05, duration: 0.14, ease: 'power1.out' })
        .to([clock, lila], { scale: 1, duration: 0.2 })
        .to([clock, lila], { scale: 1.035, duration: 0.12 })
        .to([clock, lila], { scale: 1, duration: 0.3 });
    })();
    onHoy();
  };

  // Gesto: arrastrar en círculo alrededor del centro del reloj
  let turn = 0; // grados acumulados en sentido horario
  let prevA = 0;
  k.drag(k.root, {
    start: (pt) => {
      if (phase !== 'clock') return false;
      const dx = pt.x - cx;
      const dy = pt.y - cy;
      if (Math.hypot(dx, dy) < 34) return false;
      prevA = Math.atan2(dy, dx);
    },
    move: (pt) => {
      if (phase !== 'clock') return;
      const a = Math.atan2(pt.y - cy, pt.x - cx);
      let d = a - prevA;
      if (d > Math.PI) d -= Math.PI * 2;
      else if (d < -Math.PI) d += Math.PI * 2;
      prevA = a;
      turn = Math.max(0, turn + (d * 180) / Math.PI);
      k.set(hMin, { rotation: turn });
      k.set(hHour, { rotation: turn / 12 });
      const pasos = Math.min(7, Math.floor(turn / 60));
      while (shown < pasos) {
        shown++;
        if (shown <= 6) showMoment(shown);
        else goHoy();
      }
    },
  });

  await hoyP;
  await k.wait(4500);
  const c = cuenta(desdeInicio());
  k.finish({
    emoji: '⏳',
    title: 'Mi tiempo favorito es contigo',
    message: `Llevamos ${c.d} días, ${c.txt}.\nY el tiempo que falta lo quiero igual de contigo.`,
    note: 'Necesito la fecha en que empezó todo y de 6 a 12 momentos con foto y fecha.',
  });
}
