// Día 22 · Dale cuerda — girar
// Una caja de música con dos bailarines. Gira la manivela en círculos: cada cuarto de vuelta
// suena la siguiente nota de "Estrellita". Ni muy lento (se duermen) ni muy rápido (se marean).
// Si mantienen el ritmo justo un rato, se juntan al frente y sus corazones se unen.

// PROVISIONAL: el mensaje final.
const MENSAJE = 'Dos bailarines, una canción y un corazón para los dos 💖';

// "Estrellita, ¿dónde estás?" (dominio público), en notas MIDI
const MELODIA = [
  72, 72, 79, 79, 81, 81, 79,
  77, 77, 76, 76, 74, 74, 72,
  79, 79, 77, 77, 76, 76, 74,
  79, 79, 77, 77, 76, 76, 74,
  72, 72, 79, 79, 81, 81, 79,
  77, 77, 76, 76, 74, 74, 72,
];

const ZONA_MIN = 4; // rad/s: velocidad justa
const ZONA_MAX = 9;
const LENTO = 2.5; // por debajo se duermen
const RAPIDO = 12; // por encima se marean
const ESCALA = 14; // rad/s al final del medidor
const SEG_ZONA = 12; // segundos en la zona justa para terminar
const MAREO = '\u{1F635}‍\u{1F4AB}'; // 😵‍💫
const HALF_PI = Math.PI / 2;

const norm = (d) => {
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

// Arco del medidor (centro 130,105; radio 95) entre dos fracciones 0..1
const arcPath = (f0, f1) => {
  const p = (f) => {
    const a = Math.PI * (1 - f);
    return `${(130 + 95 * Math.cos(a)).toFixed(1)} ${(105 - 95 * Math.sin(a)).toFixed(1)}`;
  };
  return `M${p(f0)} A95 95 0 0 1 ${p(f1)}`;
};

export default async function (k) {
  const { clamp } = k;
  const { w, h } = k.size();
  const BW = Math.min(w * 0.6, 230);
  const BH = 150;
  const cx = w * 0.5 - 8;
  const boxL = cx - BW / 2;
  const boxT = h * 0.55;
  const RX = BW * 0.4; // radio horizontal del escenario
  const RY = 46; // radio vertical del escenario
  const piv = { x: boxL + BW + 16, y: boxT + BH / 2 }; // eje de la manivela
  const medT = h * 0.15;
  const progT = medT + 142;

  k.css(`
    .d22 { background: radial-gradient(120% 70% at 50% 0%, #5a2a52 0%, #2c1131 55%, #140719 100%); }
    .d22-zone { position:absolute; left:0; right:0; top:${h * 0.5}px; bottom:0; z-index:12; }
    .d22-box { position:absolute; left:${boxL}px; top:${boxT}px; width:${BW}px; height:${BH}px; z-index:0;
      border-radius:16px 16px 24px 24px; background:linear-gradient(180deg,#fde4d6 0%,#f4bfb4 45%,#e39ca0 100%);
      border:4px solid #d9a441; box-shadow:inset 0 0 0 3px #fbe7a6, inset 0 -14px 22px rgba(150,50,70,.25), 0 18px 30px rgba(10,0,10,.5); }
    .d22-box::before { content:''; position:absolute; left:14px; right:14px; bottom:14px; height:6px; border-radius:3px; background:#d9a441; }
    .d22-stage { position:absolute; left:${cx - RX}px; top:${boxT - RY}px; width:${RX * 2}px; height:${RY * 2}px; z-index:1; border-radius:50%;
      background:radial-gradient(ellipse at 50% 35%, #fff8fb, #f8c9da 65%, #e99ab6); border:3px solid #d9a441;
      box-shadow:inset 0 -6px 12px rgba(150,40,80,.25), 0 6px 14px rgba(0,0,0,.3); }
    .d22-dancer { position:absolute; left:0; top:0; width:44px; height:90px; transform-origin:50% 100%; }
    .d22-dancer::after { content:''; position:absolute; left:12px; bottom:-4px; width:20px; height:6px; border-radius:4px; background:#5b3a4a; }
    .d22-head { position:absolute; left:10px; top:2px; width:24px; height:24px; border-radius:50%;
      background:radial-gradient(circle at 50% 65%, #ffd9c2 55%, #6b3a2a 57%); }
    .d22-girl .d22-body { position:absolute; left:0; top:27px; width:0; height:0; border-left:22px solid transparent;
      border-right:22px solid transparent; border-bottom:60px solid #f48fb1; }
    .d22-boy .d22-body { position:absolute; left:8px; top:27px; width:28px; height:60px; border-radius:12px 12px 6px 6px;
      background:linear-gradient(90deg,#9b86c9,#c9b8ea 50%,#9b86c9); }
    .d22-key { position:absolute; left:34px; top:-22px; width:3px; height:28px; background:#d9a441; border-radius:2px; }
    .d22-key .d22-hrt { position:absolute; left:-5px; top:-16px; }
    .d22-hrt { position:relative; display:block; width:var(--s,12px); height:var(--s,12px); background:var(--c,#ff4f7e); transform:rotate(-45deg); }
    .d22-hrt::before, .d22-hrt::after { content:''; position:absolute; width:var(--s,12px); height:var(--s,12px); border-radius:50%; background:inherit; }
    .d22-hrt::before { top:calc(var(--s,12px) * -0.5); left:0; }
    .d22-hrt::after { top:0; left:calc(var(--s,12px) * 0.5); }
    .d22-crank { position:absolute; left:${piv.x - 50}px; top:${piv.y - 50}px; width:100px; height:100px; z-index:5; pointer-events:none; }
    .d22-crank svg { display:block; overflow:visible; }
    .d22-meter { position:absolute; left:50%; top:${medT}px; width:260px; height:130px; margin-left:-130px; z-index:4; overflow:visible; }
    .d22-prog { position:absolute; left:16%; right:16%; top:${progT}px; height:10px; border-radius:6px; background:rgba(255,255,255,.16); overflow:hidden; z-index:4; }
    .d22-prog i { position:absolute; inset:0; transform-origin:0 50%; transform:scaleX(0); background:linear-gradient(90deg,#ff9cc0,#ffd166); }
    .d22-mood { position:absolute; left:8px; top:${boxT + 10}px; z-index:6; font:800 22px var(--sans); color:#fff; white-space:nowrap;
      text-shadow:0 2px 6px rgba(0,0,0,.4); pointer-events:none; }
    .d22-fly { position:absolute; z-index:21; }
    .d22-big { position:absolute; width:60px; height:60px; z-index:20; display:grid; place-items:center; pointer-events:none;
      filter:drop-shadow(0 0 16px rgba(255,90,140,.9)); }
  `);

  // ---------- Escenario y caja ----------
  k.el('div', 'd22-box', k.root);
  k.el('div', 'd22-stage', k.root);
  const mood = k.el('div', 'd22-mood', k.root);

  const mk = (cls) => {
    const el = k.el(
      'div',
      `d22-dancer ${cls}`,
      k.root,
      '<div class="d22-key"><div class="d22-hrt"></div></div><div class="d22-head"></div><div class="d22-body"></div>'
    );
    return { el, heart: el.querySelector('.d22-hrt'), pos: { x: 0, y: 0, s: 1 }, front: false };
  };
  const dancers = [mk('d22-girl'), mk('d22-boy')];

  // ---------- Medidor (arco) ----------
  k.root.insertAdjacentHTML(
    'beforeend',
    `<svg class="d22-meter" viewBox="0 0 260 130">
      <path d="${arcPath(0, 1)}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="14" stroke-linecap="round"/>
      <path d="${arcPath(ZONA_MIN / ESCALA, ZONA_MAX / ESCALA)}" fill="none" stroke="#7fe3a8" stroke-width="14" opacity=".8"/>
      <line class="d22-needle" x1="130" y1="105" x2="130" y2="25" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>
      <circle cx="130" cy="105" r="7" fill="#ffd166"/>
      <text x="34" y="128" text-anchor="middle" fill="#f7d9e6" font-size="14" font-weight="700">lento</text>
      <text x="226" y="128" text-anchor="middle" fill="#f7d9e6" font-size="14" font-weight="700">rápido</text>
    </svg>`
  );
  const meter = k.root.lastElementChild;
  const needle = meter.querySelector('.d22-needle');

  const prog = k.el('div', 'd22-prog', k.root, '<i></i>').firstChild;

  // ---------- Manivela ----------
  const crank = k.el(
    'div',
    'd22-crank',
    k.root,
    `<svg viewBox="-50 -50 100 100" width="100" height="100">
      <circle r="16" fill="#8a5a3b"/>
      <g class="d22-arm">
        <rect x="-3.5" y="-40" width="7" height="40" rx="3.5" fill="#d9a441"/>
        <circle cy="-42" r="8" fill="#ff6b9a" stroke="#fff3c2" stroke-width="2"/>
      </g>
      <circle r="10" fill="#e2b955"/>
    </svg>`
  );
  const arm = crank.querySelector('.d22-arm');

  // Zona de arrastre: la mitad de abajo de la pantalla
  const zone = k.el('div', 'd22-zone', k.root);

  // ---------- Estado ----------
  let idx = 0; // siguiente nota de la melodía
  let noteAcc = 0; // radianes acumulados para la próxima nota
  let crankRad = 0;
  let prev = null; // ángulo anterior del dedo alrededor de la manivela
  let moved = 0; // radianes girados desde el último cuadro
  let started = false;
  let ang = 0; // ángulo de la ronda de los bailarines
  let omega = 0; // velocidad suavizada (rad/s)
  let slowT = 0;
  let fastT = 0;
  let zoneT = 0;
  let heartT = 0;
  let zoneSay = false;
  let cur = ''; // estado actual: '', 'sleep' o 'dizzy'
  let zzzT = 0;
  let done = false;
  let ending = false;
  let stopHand = null;

  const setMood = (m) => {
    cur = m;
    mood.textContent = m === 'sleep' ? 'z z z' : m === 'dizzy' ? MAREO : '';
    if (m === 'sleep') k.say('¡Se duermen!');
    else if (m === 'dizzy') {
      k.say('¡Se marean!');
      k.buzz(15);
    } else k.say('¡Ahí van otra vez! 🎶');
  };

  // Final: se juntan al frente y sus corazones se unen en uno
  const endShow = async () => {
    if (done) return;
    done = true;
    ending = true;
    cur = '';
    mood.textContent = '';
    k.say('¡Bailamos! 💖');
    dancers.forEach((d, i) => {
      d.front = true;
      k.to(d.pos, { x: cx + (i ? 28 : -28), y: boxT + RY - 2, s: 1.05, duration: 1.2, ease: 'power2.inOut' });
    });
    await k.wait(1300);
    const ha = k.center(dancers[0].heart);
    const hb = k.center(dancers[1].heart);
    const mid = { x: (ha.x + hb.x) / 2, y: (ha.y + hb.y) / 2 };
    dancers.forEach((d) => k.to(d.heart, { opacity: 0, duration: 0.3 }));
    [ha, hb].forEach((c) => {
      const f = k.el('div', 'd22-hrt d22-fly', k.root);
      f.style.setProperty('--s', '12px');
      f.style.left = `${c.x - 6}px`;
      f.style.top = `${c.y - 6}px`;
      k.to(f, { left: mid.x - 6, top: mid.y - 6, duration: 0.9, ease: 'power2.in', onComplete: () => f.remove() });
    });
    await k.wait(900);
    const big = k.el('div', 'd22-big', k.root, '<div class="d22-hrt" style="--s:44px;--c:#ff3d6e"></div>');
    big.style.left = `${mid.x - 30}px`;
    big.style.top = `${mid.y - 30}px`;
    k.tl()
      .fromTo(big, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
      .to(big, { scale: 1.12, duration: 0.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    k.sfx('heartSend');
    k.buzz([20, 40, 20]);
    k.burst(mid.x, mid.y, { chars: ['💖', '✨', '💗'], n: 16, spread: 130, up: 90, size: 22, dur: 1.4 });
    await k.wait(2200);
    k.finish({
      emoji: '💖',
      title: 'Bailamos',
      message: MENSAJE,
      note: 'La melodía la toca el motor de sonido; puede ser un villancico o una melodía tuya.',
    });
  };

  // ---------- Control: girar la manivela ----------
  k.drag(zone, {
    start: (p) => {
      prev = Math.atan2(p.y - piv.y, p.x - piv.x);
    },
    move: (p) => {
      const a = Math.atan2(p.y - piv.y, p.x - piv.x);
      if (prev === null) {
        prev = a;
        return;
      }
      const d = Math.abs(norm(a - prev));
      prev = a;
      if (d > 1.2 || done) return; // salto del dedo: no cuenta
      moved += d;
      crankRad += d;
      noteAcc += d;
      while (noteAcc >= HALF_PI) {
        noteAcc -= HALF_PI;
        k.tine(MELODIA[idx], { gain: 0.09, decay: 1.1 });
        idx = (idx + 1) % MELODIA.length;
      }
    },
    end: () => {
      prev = null;
    },
  });

  k.say('Gira la manivela en círculos 🎶');
  // Si en 4 s no ha girado, una manito muestra el gesto
  k.wait(4000).then(() => {
    if (!started && !done) stopHand = k.hand(piv.x - 16, piv.y + 30, { dx: 26, dy: -30, icon: '👆' });
  });

  // ---------- Simulación ----------
  k.loop((dt, t) => {
    const inst = moved / Math.max(dt, 0.001);
    moved = 0;
    omega += (Math.min(inst, 30) - omega) * Math.min(1, dt * 5);

    if (!started && omega > 0.5) {
      started = true;
      stopHand?.();
      stopHand = null;
    }

    if (started && !done) {
      slowT = omega < LENTO ? slowT + dt : 0;
      fastT = omega > RAPIDO ? fastT + dt : 0;
      const want = fastT > 0.4 ? 'dizzy' : slowT > 1 ? 'sleep' : '';
      if (want !== cur) setMood(want);
      if (cur === 'sleep') {
        zzzT += dt;
        if (zzzT > 1.1) {
          zzzT = 0;
          k.burst(cx + 36, boxT - 30, { chars: ['z'], n: 1, spread: 22, up: 50, size: 20, dur: 1.6, colors: ['#cfe6ff'] });
        }
      }
      const inZone = omega >= ZONA_MIN && omega <= ZONA_MAX;
      if (inZone) {
        if (!zoneSay) {
          zoneSay = true;
          k.say('¡Así, justo bien! 💖');
        }
        zoneT += dt;
        heartT += dt;
        if (heartT > 0.5) {
          heartT = 0;
          const d = dancers[Math.random() < 0.5 ? 0 : 1];
          k.burst(d.pos.x, d.pos.y - 80, { chars: ['♥', '💗'], n: 1, spread: 26, up: 50, size: 18, colors: ['#ff7aa8'] });
        }
        if (zoneT >= SEG_ZONA) endShow();
      }
    }

    // Los bailarines giran según la velocidad; al final quedan al frente
    if (!ending) ang += omega * 0.5 * dt;
    const sway = cur === 'dizzy' ? Math.sin(t * 16) * 12 : 0;
    dancers.forEach((d, i) => {
      if (!ending) {
        const th = ang + i * Math.PI;
        const sn = Math.sin(th);
        d.pos.x = cx + RX * Math.cos(th);
        d.pos.y = boxT + RY * sn;
        d.pos.s = 0.7 + 0.15 * (sn + 1); // atrás más pequeños
        d.front = sn > 0;
      }
      d.el.style.transform = `translate(${d.pos.x - 22}px, ${d.pos.y - 90}px) scale(${d.pos.s}) rotate(${i ? -sway : sway}deg)`;
      d.el.style.zIndex = d.front ? 4 : 2;
    });

    // Medidor, manivela y barra de progreso
    const f = clamp(omega / ESCALA, 0, 1);
    const a = Math.PI * (1 - f);
    needle.setAttribute('x2', (130 + 80 * Math.cos(a)).toFixed(1));
    needle.setAttribute('y2', (105 - 80 * Math.sin(a)).toFixed(1));
    arm.setAttribute('transform', `rotate(${((crankRad * 180) / Math.PI).toFixed(1)})`);
    prog.style.transform = `scaleX(${clamp(zoneT / SEG_ZONA, 0, 1)})`;
  });
}
