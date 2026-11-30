// La capa donde se juega el regalo de cada día, encima del cuarto.
// play(day) abre el minijuego y se cumple cuando ella vuelve al cuarto: { finished, failed }.
import { gsap } from 'gsap';
import { GAMES, loadGame, letraDelDia } from '../gifts/catalog.js';
import { openGift } from '../gifts/kit.js';

export function createPlayer({ audio, toggleMute }) {
  const el = document.getElementById('play');
  const shell = el.querySelector('.play-shell');
  const frame = el.querySelector('.play-frame');
  const soundBtn = el.querySelector('[data-a="sound"]');
  let session = null;

  const syncSound = () => {
    soundBtn.classList.toggle('muted', audio.muted);
    soundBtn.setAttribute('aria-label', audio.muted ? 'Activar sonido' : 'Silenciar');
  };

  el.querySelector('[data-a="close"]').addEventListener('click', () => session?.leave());
  el.querySelector('[data-a="restart"]').addEventListener('click', () => session?.restart());
  soundBtn.addEventListener('click', () => {
    toggleMute();
    syncSound();
  });
  // El botón "atrás" del celular cierra el regalo en vez de salir de la página.
  addEventListener('popstate', () => {
    if (session && !history.state?.regalo) session.leave({ fromHistory: true });
  });

  // Baja el regalo de un día antes de que lo abra (así abre al instante).
  const prefetch = (day) => {
    if (day >= 1 && day <= 24) loadGame(day).catch(() => {});
  };

  // onFinished: se llama apenas sale la tarjeta final (ahí ya cuenta como abierto).
  // onShown: cuando la capa ya tapa el cuarto (para pausarlo).
  function play(day, { nextHint = '', onFinished, onShown } = {}) {
    const def = GAMES[day - 1];
    let game = null;
    let finished = false;
    let mod = null;
    let done;
    const result = new Promise((r) => (done = r));

    el.querySelector('.play-day').textContent = `Día ${String(day).padStart(2, '0')}`;
    el.querySelector('.play-name').textContent = def.title;
    el.classList.remove('hidden', 'loaded');
    document.body.classList.add('playing');
    syncSound();
    try {
      history.pushState({ ...(history.state ?? {}), regalo: day }, '');
    } catch {
      // sin historial: el botón ✕ igual funciona
    }
    gsap.killTweensOf([el, shell]);
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out', onComplete: () => onShown?.() });
    gsap.fromTo(shell, { y: 36, scale: 0.965 }, { y: 0, scale: 1, duration: 0.7, ease: 'power3.out' });

    const start = () => {
      game?.close();
      game = openGift(frame, def, {
        audio,
        letter: letraDelDia(day),
        nextHint,
        exitLabel: 'Guardar en la caja',
        onFinish: () => {
          if (!finished) onFinished?.();
          finished = true;
        },
        onReplay: start,
        onExit: () => session?.leave(),
      });
      game.start(mod.default);
      el.classList.add('loaded');
      if (import.meta.env.DEV) window.__regalo = game; // para probar desde la consola
    };

    session = {
      restart: () => mod && start(),
      leave({ fromHistory = false, failed = false } = {}) {
        if (session !== this) return;
        session = null;
        if (!fromHistory && history.state?.regalo) history.back();
        gsap.killTweensOf([el, shell]); // (si todavía estaba entrando, que no termine de entrar)
        gsap.to(shell, { y: 24, scale: 0.97, duration: 0.4, ease: 'power2.in' });
        gsap.to(el, {
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
          onComplete: () => {
            game?.close();
            game = null;
            el.classList.add('hidden');
            document.body.classList.remove('playing');
            gsap.set(shell, { y: 0, scale: 1 });
            done({ finished, failed });
          },
        });
      },
    };
    const me = session;

    loadGame(day)
      .then((m) => {
        if (session !== me) return;
        mod = m;
        start();
      })
      .catch((err) => {
        // Sin internet (o el archivo no bajó): se vuelve al cuarto y se muestra la tarjeta del regalo.
        console.error(err);
        me.leave({ failed: true });
      });

    return result;
  }

  return {
    play,
    prefetch,
    get open() {
      return !!session;
    },
  };
}
