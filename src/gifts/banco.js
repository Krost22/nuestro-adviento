// Banco del kit: una pantalla del laboratorio para probar cada parte del kit AAA (PLAN-AAA.md, sección 4)
// sin abrir un regalo. Se abre con el botón "🧰 Banco del kit" o con laboratorio.html?banco=1.
export default async function (k) {
  const { w } = k.size();
  k.css(`
    .bk { position:absolute; inset:0; overflow-y:auto; touch-action:pan-y; padding:14px 14px 90px; background:
      radial-gradient(120% 60% at 50% 0%, #4a2440 0%, #24121d 60%, #160a11 100%); }
    .bk h2 { margin:6px 0 2px; font:400 30px/1 var(--serif); }
    .bk h2 em { color:#ff9fb9; }
    .bk > p { margin:0 0 12px; font-size:13px; line-height:1.45; color:rgba(255,240,245,.7); }
    .bk section { margin:0 0 12px; padding:12px; border-radius:16px; background:rgba(255,255,255,.06); }
    .bk h3 { margin:0 0 8px; font:600 11px var(--mono); letter-spacing:.14em; text-transform:uppercase; color:#ffb3cc; }
    .bk .row { display:flex; flex-wrap:wrap; gap:6px; }
    .bk button { min-height:38px; padding:0 12px; border:0; border-radius:999px; background:rgba(255,255,255,.12); color:#fff; font-size:13.5px; font-weight:700; }
    .bk button.on { background:#e2477f; }
    .bk .pad { position:relative; height:150px; margin-top:8px; border-radius:14px; background:rgba(0,0,0,.25); display:grid; place-items:center;
      color:rgba(255,255,255,.45); font-size:13px; touch-action:none; }
    .bk .obj { width:74px; height:74px; display:grid; place-items:center; font-size:46px; }
    .bk .info { margin-top:8px; font:500 12px var(--mono); color:rgba(255,255,255,.65); }
    .bk .sw { display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; }
    .bk .sw div { height:64px; border-radius:12px; display:grid; place-items:end center; padding-bottom:4px; font:600 11px var(--mono); color:#fff; text-shadow:0 1px 2px #000; }
    .bk .stage3d { position:relative; height:260px; margin-top:8px; border-radius:14px; background:radial-gradient(circle at 50% 40%, #3a2a3a, #1a1016); display:grid; place-items:center; overflow:hidden; }
    .bk .stage3d img { max-width:80%; max-height:90%; }
    .bk select { min-height:38px; border-radius:999px; padding:0 10px; background:#2a1520; color:#fff; border:1px solid rgba(255,255,255,.2); font-size:14px; }
  `);
  const page = k.el('div', 'bk');
  page.innerHTML = `
    <h2>Banco del <em>kit</em></h2>
    <p>Aquí se prueba cada parte del kit AAA sin abrir un regalo. Toca, escucha y mira; con el celular en la mano se siente la vibración (Android).</p>
    <section data-s="fx"><h3>Partículas</h3><div class="row"></div><div class="pad" data-pad="fx">Toca aquí: chispas donde tocas</div></section>
    <section data-s="jugo"><h3>Jugo</h3><div class="row"></div><div class="pad"><div class="obj" data-obj>💖</div></div></section>
    <section data-s="vib"><h3>Vibración</h3><div class="row"></div></section>
    <section data-s="mat"><h3>Sonido por material</h3><div class="row"></div><div class="pad" data-pad="mat">Arrastra aquí: roce de lana</div></section>
    <section data-s="mus"><h3>Música del día y combos</h3><div class="row" data-r="estilo"></div><div class="row" data-r="capas" style="margin-top:6px"></div><div class="row" data-r="remates" style="margin-top:6px"></div><div class="info" data-info="mus">Sin música</div></section>
    <section data-s="ens"><h3>Enseñanza y ayuda invisible</h3><div class="row"></div><div class="pad" data-pad="ens"><div class="obj" data-meta>🎁</div></div><div class="info" data-info="ayuda"></div></section>
    <section data-s="actos"><h3>Actos</h3><div class="row"></div><div class="info" data-info="actos"></div></section>
    <section data-s="tex"><h3>Texturas hechas a mano</h3><div class="sw"></div></section>
    <section data-s="pieza"><h3>La pieza real</h3><div class="row"></div><div class="stage3d" data-stage>Escoge un día y cómo verla</div></section>
    <section data-s="fin"><h3>Recuerdo y tarjeta final</h3><div class="row"></div><div class="info" data-info="calidad"></div></section>`;
  const $ = (s) => page.querySelector(s);
  const row = (s, sel = '.row') => page.querySelector(`[data-s="${s}"] ${sel}`);
  const btn = (parent, label, fn) => {
    const b = k.el('button', '', parent, label);
    k.on(b, 'click', (e) => {
      k.haptic('toque');
      fn(e, b);
    });
    return b;
  };
  const centerOf = (el) => k.center(el);

  // ---------- Partículas ----------
  const pad = $('[data-pad="fx"]');
  for (const kind of ['chispa', 'corazon', 'estrella', 'flor', 'petalo', 'copo', 'confeti', 'moneda', 'gota', 'humo', 'punto']) {
    btn(row('fx'), kind, () => {
      const c = centerOf(pad);
      k.fx.emit(kind, c.x, c.y, { n: 16, size: kind === 'confeti' ? 26 : 24, spread: 110, up: 110 });
    });
  }
  btn(row('fx'), 'lluvia 🌸', () => k.fx.rain('flor', { n: 30, dur: 3 }));
  btn(row('fx'), 'onda', () => {
    const c = centerOf(pad);
    k.fx.ring(c.x, c.y, { color: '#ffd27a', radius: 120, width: 4 });
  });
  btn(row('fx'), 'k.burst de antes', () => {
    const c = centerOf(pad);
    k.burst(c.x, c.y, { chars: ['💖', '✨', '🌸'], n: 16 });
  });
  k.on(pad, 'pointerdown', (e) => {
    const p = k.pt(e);
    k.fx.spray('chispa', p.x, p.y, { n: 12, angle: -Math.PI / 2, cone: 2.4, speed: [80, 260] });
    k.fx.ring(p.x, p.y, { radius: 50, life: 0.45 });
    k.material('vidrio').play(0.6);
    k.haptic('toque');
  });

  // ---------- Jugo ----------
  const obj = $('[data-obj]');
  let glowOff = null;
  const jugo = [
    ['pop', () => k.juice.pop(obj)],
    ['aplastar', () => k.juice.squash(obj)],
    ['bamboleo', () => k.juice.wobble(obj)],
    ['sacudida', () => k.juice.shake(6)],
    ['pausa de impacto', async () => {
      k.juice.squash(obj, { amount: 0.25 });
      k.material('madera').play(1);
      await k.juice.hitstop(90);
      k.juice.shake(4);
    }],
    ['cámara lenta', () => {
      k.juice.slowmo(0.25, 1.2);
      k.juice.pop(obj, { scale: 1.4, duration: 1.2 });
    }],
    ['destello', () => k.juice.flash('#fff6e6')],
    ['+3', () => {
      const c = centerOf(obj);
      k.juice.float('+3', c.x, c.y - 30, { color: '#ffd27a' });
    }],
    ['halo', (e, b) => {
      if (glowOff) {
        glowOff();
        glowOff = null;
        b.classList.remove('on');
      } else {
        glowOff = k.juice.glow(obj);
        b.classList.add('on');
      }
    }],
    ['verbo', () => k.juice.verb('¡Jala!')],
    ['barrido', () => k.juice.sweep()],
    ['momento firma', () => {
      const c = centerOf(obj);
      k.juice.firma({ x: c.x, y: c.y });
      k.juice.pop(obj, { scale: 1.5, duration: 1.4 });
    }],
  ];
  jugo.forEach(([label, fn]) => btn(row('jugo'), label, fn));

  // ---------- Vibración ----------
  for (const name of ['suave', 'toque', 'clic', 'exito', 'golpe', 'latido']) btn(row('vib'), name, () => k.haptic(name));
  let purr = null;
  btn(row('vib'), 'ronroneo (mantener)', (e, b) => {
    if (purr) {
      purr();
      purr = null;
      b.classList.remove('on');
    } else {
      purr = k.haptic.loop('ronroneo');
      b.classList.add('on');
    }
  });

  // ---------- Materiales ----------
  for (const name of k.material.names) btn(row('mat'), name, () => k.material(name).play(0.8));
  const matPad = $('[data-pad="mat"]');
  const wool = k.material('lana').loop();
  let lastX = null;
  k.drag(matPad, {
    start: (p) => (lastX = p.x),
    move: (p) => {
      const v = Math.abs(p.x - lastX);
      lastX = p.x;
      wool.set(Math.min(0.3, v / 30));
      if (Math.random() < 0.3) k.fx.one('humo', p.x, p.y, { size: 18, life: 0.5, alpha: 0.4 });
    },
    end: () => wool.set(0),
  });

  // ---------- Música ----------
  let music = null;
  let style = 'caja';
  const musInfo = $('[data-info="mus"]');
  const showMus = () => (musInfo.textContent = music?.playing ? `Estilo «${style}» · capas: ${music.layer} de 4 · combo: ${k.combo.count}` : `Sin música · combo: ${k.combo.count}`);
  const KEYS = { caja: ['C', 'mayor', 84], navidad: ['D', 'mayor', 104], juguete: ['F', 'mayor', 112], noche: ['A', 'menor', 72], pixel: ['G', 'mayor', 128], serenata: ['D', 'mayor', 84], playa: ['E', 'mayor', 104] };
  const estilo = row('mus', '[data-r="estilo"]');
  for (const s of Object.keys(KEYS)) {
    btn(estilo, s, (e, b) => {
      style = s;
      const [key, mode, bpm] = KEYS[s];
      music = k.music({ key, mode, bpm, style: s, level: 4 });
      estilo.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      showMus();
    });
  }
  btn(estilo, '■ parar', () => {
    music?.stop();
    estilo.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
    setTimeout(showMus, 50);
  });
  const capas = row('mus', '[data-r="capas"]');
  for (let n = 0; n <= 4; n++)
    btn(capas, `capas ${n}`, () => {
      music?.level(n);
      showMus();
    });
  const remates = row('mus', '[data-r="remates"]');
  for (const s of ['logro', 'paso', 'giro', 'final']) btn(remates, `remate ${s}`, () => music?.sting(s));
  btn(remates, 'coro', () => k.coro([64, 68, 71, 76], { dur: 3 }));
  btn(remates, 'cuerda (acorde)', () => [62, 66, 69, 74].forEach((m, i) => k.cuerda(m, { when: (k.audioTime() ?? 0) + i * 0.06 })));
  btn(remates, 'combo +1', () => {
    k.combo.hit();
    showMus();
  });
  btn(remates, 'combo 0', () => {
    k.combo.reset();
    showMus();
  });
  btn(remates, 'bajar (voz)', () => music?.duck(0.2, 2));
  showMus();

  // ---------- Enseñanza y ayuda ----------
  const meta = $('[data-meta]');
  const ayudaInfo = $('[data-info="ayuda"]');
  let paso = null;
  const showHelp = () => (ayudaInfo.textContent = `Ayuda invisible: nivel ${k.assist.level} de 3 · imán sugerido ${k.assist.pick(40, 55, 70, 90)} px · ${Math.round(k.assist.idle)} s sin avanzar`);
  k.assist.on(showHelp);
  const helpTimer = setInterval(showHelp, 1000);
  k.cleanup(() => clearInterval(helpTimer));
  btn(row('ens'), 'empezar a enseñar', () => {
    paso?.done();
    const c = centerOf(meta);
    paso = k.teach({
      verbo: '¡Toca!',
      objeto: meta,
      mano: () => ({ x: c.x, y: c.y + 10, dy: -6 }),
      meta,
      alAtascarse: () => k.say('Pasaron 20 s: aquí el juego daría un empujoncito', { keep: false }),
    });
    k.say('No toques nada: a los 4 s sale la manito, a los 10 s brilla la meta y a los 20 s ayuda', { keep: false });
  });
  k.on(meta, 'pointerdown', () => {
    if (!paso) return;
    paso.progress();
    k.juice.pop(meta);
    k.combo.hit();
    k.haptic('exito');
    const c = centerOf(meta);
    k.fx.emit('estrella', c.x, c.y, { n: 8, size: 20 });
  });
  btn(row('ens'), 'fallar', () => {
    k.assist.fail();
    k.juice.wobble(meta);
    showHelp();
  });
  btn(row('ens'), 'avanzar', () => {
    k.assist.progress();
    showHelp();
  });
  showHelp();

  // ---------- Actos ----------
  const actos = k.acts(['Presenta', 'Desarrolla', 'Giro', 'Cierre'], { arriba: true });
  const actInfo = $('[data-info="actos"]');
  const showAct = () => (actInfo.textContent = `Acto actual: ${actos.names[actos.index] ?? '—'} · guardado: ${actos.names[actos.saved]}`);
  await actos.go(0, { barrido: false });
  showAct();
  btn(row('actos'), 'siguiente acto', async () => {
    await actos.go((actos.index + 1) % actos.names.length, { titulo: actos.names[(actos.index + 1) % actos.names.length] });
    showAct();
  });
  btn(row('actos'), 'olvidar avance', () => {
    actos.clear();
    showAct();
  });

  // ---------- Texturas ----------
  const sw = row('tex', '.sw');
  const COLORS = { tejido: '#e5322b', fieltro: '#8fbf7a', papel: '#f6ecd9', carton: '#c99a63', madera: '#9a6238', tela: '#7cc8ff' };
  for (const kind of k.craft.kinds) {
    const d = k.el('div', '', sw, kind);
    d.style.background = k.craft.css(kind, COLORS[kind] ?? '#e8799f');
  }

  // ---------- La pieza ----------
  const stage = $('[data-stage]');
  const sel = k.el('select', '', row('pieza'));
  sel.innerHTML = Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}">Día ${i + 1}</option>`).join('');
  let current = null;
  const clearStage = () => {
    current?.stop?.();
    current?.destroy?.();
    current = null;
    stage.innerHTML = '';
  };
  btn(row('pieza'), 'foto', async () => {
    clearStage();
    stage.textContent = 'Tomando la foto…';
    const t0 = performance.now();
    const foto = await k.piece.photo({ day: Number(sel.value) });
    stage.innerHTML = `<img src="${foto.url}" alt="">`;
    k.say(`Foto lista en ${Math.round(performance.now() - t0)} ms`, { keep: false });
  });
  btn(row('pieza'), 'girar con el dedo', async () => {
    clearStage();
    stage.textContent = 'Preparando las vistas…';
    const t0 = performance.now();
    const spin = await k.piece.spin(stage, { day: Number(sel.value) });
    stage.firstChild?.nodeType === 3 && stage.firstChild.remove();
    current = spin;
    k.say(`24 vistas en ${Math.round(performance.now() - t0)} ms: arrástrala`, { keep: false });
  });
  btn(row('pieza'), 'visor 3D', async () => {
    clearStage();
    stage.textContent = 'Armando la pieza…';
    const v = await k.piece.viewer(stage, { day: Number(sel.value) });
    stage.firstChild?.nodeType === 3 && stage.firstChild.remove();
    current = v;
    k.say(v ? 'Gírala con el dedo y tócala: hace su gesto' : 'Este equipo no pudo abrir el visor 3D', { keep: false });
  });

  // ---------- Recuerdo y final ----------
  const q = k.quality;
  const calidad = $('[data-info="calidad"]');
  const showQ = () => (calidad.textContent = `Calidad: ${q.level} · ${q.fps} cuadros/s · partículas máx. ${q.max} · reducir movimiento: ${q.reduceMotion ? 'sí' : 'no'}`);
  setTimeout(showQ, 3300);
  showQ();
  btn(row('fin'), 'guardar recuerdo', async () => {
    const cv = document.createElement('canvas');
    cv.width = 320;
    cv.height = 240;
    const c = cv.getContext('2d');
    c.fillStyle = k.craft.pattern(c, 'tejido', '#e5322b');
    c.fillRect(0, 0, 320, 240);
    c.fillStyle = '#fff';
    c.font = '700 34px Manrope, sans-serif';
    c.textAlign = 'center';
    c.fillText('Banco del kit', 160, 130);
    const url = await k.souvenir(cv, { label: 'Prueba del banco' });
    k.say(url ? 'Recuerdo guardado: sale en la tarjeta final' : 'No se pudo guardar', { keep: false });
  });
  btn(row('fin'), 'tarjeta final', () => k.finish({ emoji: '🧰', title: 'Banco del kit', message: 'Así se ve la tarjeta final con el recuerdo del día.' }));

  void w;
}
