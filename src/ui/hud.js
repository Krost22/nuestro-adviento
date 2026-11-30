// Interfaz en HTML encima de la escena 3D.
const $ = (sel) => document.querySelector(sel);
const finePointer = matchMedia('(pointer: fine)').matches;
const phone = matchMedia('(max-width: 600px)'); // igual que el @media de celular en style.css
let swap = null; // animación del botón de cambiar de mesa cuando se pasa al otro lado

export function createHud() {
  const status = $('#status');
  const hint = $('#hint');
  const toggle = $('#btn-toggle');
  const view = $('#btn-view');
  const full = $('#btn-full');
  const toasts = $('#toasts');
  const gift = $('#gift');
  const sw = $('#btn-switch');
  const finale = $('#btn-finale');
  const loader = $('#loader');
  const cursor = $('#cursor');
  const sound = $('#btn-sound');

  // ---------- Cursor propio: sigue al mouse con suavidad y crece sobre lo que se puede tocar ----------
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const smooth = { ...pos };
  if (finePointer) {
    document.body.classList.add('custom-cursor');
    addEventListener('pointermove', (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      cursor.classList.add('visible');
    });
    document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
    const loop = () => {
      smooth.x += (pos.x - smooth.x) * 0.22;
      smooth.y += (pos.y - smooth.y) * 0.22;
      cursor.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
  } else {
    cursor.remove();
  }

  // ---------- Pantalla completa (si el navegador la permite) ----------
  if (!document.documentElement.requestFullscreen) full.remove();
  else {
    full.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    });
  }

  return {
    onToggle: (fn) => toggle.addEventListener('click', fn),
    onView: (fn) => view.addEventListener('click', fn),
    onSwitch: (fn) => sw.addEventListener('click', fn),
    onFinale: (fn) => finale.addEventListener('click', fn),
    onMute: (fn) => sound.addEventListener('click', fn),

    setMuted(muted) {
      sound.classList.toggle('muted', muted);
      sound.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar');
    },

    // Al terminar de cargar: botón para entrar (el sonido solo puede empezar con un toque).
    // onChoose(sound) se llama dentro del mismo toque: Safari solo enciende el audio así.
    waitForEnter(onChoose) {
      loader.classList.add('can-enter');
      return new Promise((resolve) => {
        let chosen = false;
        const choose = (sound) => {
          if (chosen) return;
          chosen = true;
          onChoose?.(sound);
          resolve({ sound });
        };
        $('#btn-enter').addEventListener('click', () => choose(true));
        $('#btn-enter-quiet').addEventListener('click', () => choose(false));
      });
    },

    setProgress(p, text) {
      loader.querySelector('.loader-bar span').style.transform = `scaleX(${p})`;
      loader.querySelector('.loader-pct').textContent = `${Math.round(p * 100)}%`;
      if (text) loader.querySelector('.loader-text').textContent = text;
    },

    // label: texto dentro del cursor ("Abrir", "Ver"…); locked: estilo oscuro
    setCursor(label, locked = false) {
      if (!finePointer) return;
      cursor.classList.toggle('active', !!label);
      cursor.classList.toggle('locked', !!label && locked);
      if (label) cursor.querySelector('.cursor-label').textContent = label;
    },

    // Botón para cambiar de mesa: a dónde lleva, cuántas piezas hay y si hay algo nuevo.
    // Se pone del lado hacia donde queda la otra mesa: en el calendario a la derecha (la colección),
    // en la colección a la izquierda (los regalos). En celular se queda siempre abajo a la izquierda.
    setSwitch({ mode, count, hasNew }) {
      const inCollection = mode === 'collection';
      const fill = () => {
        sw.querySelector('.switch-icon').textContent = inCollection ? '🎁' : '🎠';
        sw.querySelector('.switch-label').textContent = inCollection ? 'Calendario' : 'Colección';
        sw.querySelector('.switch-count').textContent = `${String(count).padStart(2, '0')} / 24`;
        sw.setAttribute('aria-label', inCollection ? 'Volver al calendario' : 'Ir a la colección');
        sw.classList.toggle('has-new', !inCollection && hasNew);
        sw.classList.toggle('left', inCollection);
      };
      toggle.classList.toggle('hidden', inCollection);
      const moves = sw.classList.contains('left') !== inCollection && !phone.matches && sw.animate;
      if (!moves) return fill();
      // Se va por su borde y entra por el otro lado
      swap?.cancel();
      const out = inCollection ? 1 : -1; // el lado por donde se va: el borde donde está ahora
      const off = (s) => ({ opacity: 0, transform: `translate(${s * 28}px, -50%)` });
      swap = sw.animate([{ opacity: getComputedStyle(sw).opacity, transform: 'translate(0, -50%)' }, off(out)], { duration: 260, easing: 'ease-in', fill: 'forwards' });
      const leaving = swap;
      leaving.onfinish = () => {
        fill();
        // entra desde su nuevo borde y termina en lo que diga el CSS (medio transparente mientras la cámara viaja)
        swap = sw.animate([off(-out)], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
        leaving.cancel();
      };
    },

    showFinaleButton(show) {
      finale.classList.toggle('hidden', !show);
    },

    setStatus(text) {
      status.textContent = text;
    },

    setHint(text) {
      hint.querySelector('.hint-text').textContent = text ?? '';
      hint.classList.toggle('hidden', !text);
      // reinicia la animación de entrada
      hint.style.animation = 'none';
      void hint.offsetWidth;
      hint.style.animation = '';
    },

    setBoxOpen(isOpen) {
      toggle.querySelector('.btn-label').textContent = isOpen ? 'Cerrar la caja' : 'Abrir la caja';
    },

    setBusy(busy) {
      toggle.disabled = busy;
      sw.disabled = busy;
      finale.disabled = busy;
    },

    toast(title, body) {
      const el = document.createElement('div');
      el.className = 'toast';
      el.innerHTML = `<strong></strong><span></span>`;
      el.querySelector('strong').textContent = title;
      el.querySelector('span').textContent = body ?? '';
      toasts.replaceChildren(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => {
        el.classList.remove('show');
        setTimeout(() => el.remove(), 500);
      }, 3800);
    },

    // Tarjeta provisional del regalo (cada regalo interactivo la reemplazará).
    showGift({ day, emoji, title, teaser }, nextHint) {
      gift.querySelector('.gift-day').textContent = `Día ${String(day).padStart(2, '0')} · Regalo`;
      gift.querySelector('.gift-emoji').textContent = emoji;
      gift.querySelector('.gift-title').textContent = title;
      gift.querySelector('.gift-teaser').textContent = teaser;
      const next = gift.querySelector('.gift-next');
      next.classList.toggle('hidden', !nextHint);
      next.querySelector('p').textContent = nextHint ?? '';
      gift.classList.remove('hidden');
      requestAnimationFrame(() => requestAnimationFrame(() => gift.classList.add('show')));
      return new Promise((resolve) => {
        gift.querySelector('.gift-close').addEventListener(
          'click',
          () => {
            gift.classList.remove('show');
            setTimeout(() => gift.classList.add('hidden'), 500);
            resolve();
          },
          { once: true }
        );
      });
    },

    hideLoader() {
      loader.classList.add('done');
      document.body.classList.add('ready');
      setTimeout(() => loader.remove(), 1400);
    },
  };
}
