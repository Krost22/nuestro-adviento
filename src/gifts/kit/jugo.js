// "Jugo": la respuesta que hace que cada toque se sienta (sección 2.1 de PLAN-AAA.md).
// Medio-alto, nunca extremo, y todo lo que sacude se apaga con "reducir movimiento".
//
//   k.juice.pop(el)             rebote de "¡aquí estoy!"
//   k.juice.squash(el)          aplastar y estirar al golpear o caer
//   k.juice.wobble(el)          bamboleo (algo que se niega o que se ríe)
//   k.juice.shake(fuerza)       sacudida suave de la pantalla
//   k.juice.hitstop(ms)         pausa de impacto
//   k.juice.slowmo(f, seg)      cámara lenta y vuelta suave a la normal
//   k.juice.ring(x, y)          onda que se abre
//   k.juice.float('+3', x, y)   texto que sube y se desvanece
//   k.juice.glow(el)            halo que respira (lo que se puede tocar); devuelve la función para quitarlo
//   k.juice.flash(color)        destello suave (nunca parpadeo)
//   k.juice.verb('¡Jala!')      el verbo en grande al empezar un gesto
//   k.juice.sweep()             barrido de luz entre actos
//   k.juice.firma({ x, y })     la receta del momento firma (sección 4)
import { rand } from './util.js';

export function installJuice(k) {
  const { gsap } = k;
  const calm = () => k.quality?.reduceMotion;

  const juice = {
    pop(el, { scale = 1.14, duration = 0.5 } = {}) {
      if (!el) return null;
      return k.tl().to(el, { scale, duration: 0.08, ease: 'power2.out' }).to(el, { scale: 1, duration, ease: 'elastic.out(1, 0.4)' });
    },
    squash(el, { amount = 0.16, axis = 'y', duration = 0.55 } = {}) {
      if (!el) return null;
      const a = calm() ? amount * 0.4 : amount;
      const [sx, sy] = axis === 'y' ? [1 + a, 1 - a] : [1 - a, 1 + a];
      return k.tl().to(el, { scaleX: sx, scaleY: sy, duration: 0.07, ease: 'power2.out' }).to(el, { scaleX: 1, scaleY: 1, duration, ease: 'elastic.out(1, 0.35)' });
    },
    wobble(el, { deg = 9, duration = 0.6 } = {}) {
      if (!el) return null;
      const d = calm() ? deg * 0.3 : deg;
      return k
        .tl()
        .to(el, { rotation: d, duration: 0.06 })
        .to(el, { rotation: -d * 0.7, duration: 0.08 })
        .to(el, { rotation: 0, duration, ease: 'elastic.out(1, 0.3)' });
    },
    // Sacudida de la pantalla (o de `el`). Se agranda un pelito mientras tiembla para que no se vean los bordes.
    shake(strength = 5, { duration = 0.32, el = k.root } = {}) {
      if (calm() || !el) return null;
      const s = Math.min(strength, 8);
      const steps = 6;
      const tl = k.tl();
      for (let i = 0; i < steps; i++) {
        const f = 1 - i / steps;
        tl.to(el, { x: rand(-s, s) * f, y: rand(-s, s) * f, scale: 1 + (s / 300) * f, duration: duration / steps, ease: 'none' });
      }
      return tl.to(el, { x: 0, y: 0, scale: 1, duration: 0.08 });
    },
    hitstop(ms = 60) {
      return k.time.freeze(ms);
    },
    // Cámara lenta al `factor` durante `seconds` (tiempo real) y vuelta a la normal en `back` segundos.
    async slowmo(factor = 0.3, seconds = 0.8, { back = 0.4 } = {}) {
      await k.time.ease(factor, 0.12);
      await new Promise((r) => setTimeout(r, seconds * 1000));
      if (k.alive) await k.time.ease(1, back);
    },
    ring(x, y, o = {}) {
      k.fx.ring(x, y, o);
    },
    float(text, x, y, { color = '#fff', size = 22, rise = 56 } = {}) {
      const el = k.el('span', 'g-float', k.root, text);
      el.style.color = color;
      el.style.fontSize = `${size}px`;
      k.set(el, { left: x, top: y, xPercent: -50, yPercent: -50 });
      k.tl({ onComplete: () => el.remove() })
        .fromTo(el, { y: 0, scale: 0.5, opacity: 0 }, { y: -rise * 0.25, scale: 1.08, opacity: 1, duration: 0.16, ease: 'back.out(3)' })
        .to(el, { y: -rise, scale: 1, opacity: 0, duration: 0.75, ease: 'power1.in' }, '+=0.12');
      return el;
    },
    // Halo que respira: no cambia el tamaño ni la posición del elemento (usa drop-shadow, que sigue su forma).
    glow(el, { color = 'rgba(255,226,160,.95)', size = 16, period = 1.1 } = {}) {
      if (!el) return () => {};
      const inline = el.style.filter;
      const computed = getComputedStyle(el).filter;
      const base = computed && computed !== 'none' ? computed : '';
      const o = { v: 0 };
      const tw = k.to(o, {
        v: 1,
        duration: period / 2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        onUpdate: () => (el.style.filter = `${base} drop-shadow(0 0 ${(2 + o.v * size).toFixed(1)}px ${color})`),
      });
      let on = true;
      return () => {
        if (!on) return;
        on = false;
        tw.kill();
        el.style.filter = inline;
      };
    },
    flash(color = '#ffffff', { alpha = 0.32, duration = 0.45 } = {}) {
      const el = k.el('div', 'g-flash');
      el.style.background = color;
      const a = calm() ? alpha * 0.5 : alpha;
      return k.fromTo(el, { opacity: a }, { opacity: 0, duration, ease: 'power2.out', onComplete: () => el.remove() });
    },
    // El verbo en grande, una palabra («¡Jala!», «¡Raspa!»), como en WarioWare. Se va solo.
    verb(text, { top = '34%', hold = 0.9, color } = {}) {
      const el = k.el('div', 'g-verb', k.root, text);
      el.style.top = top;
      if (color) el.style.color = color;
      k.tl({ onComplete: () => el.remove() })
        .fromTo(el, { scale: 0.4, opacity: 0, rotation: -6 }, { scale: 1, opacity: 1, rotation: -2, duration: 0.42, ease: 'back.out(2.2)' })
        .to(el, { scale: 1.06, duration: hold, ease: 'sine.inOut' })
        .to(el, { scale: 1.25, opacity: 0, duration: 0.3, ease: 'power2.in' });
      return el;
    },
    // Barrido de luz diagonal (transición entre actos). Se cumple a la mitad, cuando tapa más.
    sweep({ color = 'rgba(255,244,228,.55)', duration = 0.85 } = {}) {
      const el = k.el('div', 'g-sweep');
      el.style.setProperty('--c', color);
      return new Promise((resolve) => {
        k.fromTo(el, { xPercent: -130 }, { xPercent: 130, duration: calm() ? duration * 0.6 : duration, ease: 'power2.inOut', onComplete: () => el.remove() });
        setTimeout(resolve, duration * 450);
      });
    },
    // El momento firma: silencio corto, cámara lenta, onda y chispas grandes, latido y música completa.
    async firma({ x = null, y = null, color = '#ffd27a', kinds = ['chispa', 'corazon'], slow = 0.3, hold = 0.9 } = {}) {
      const music = k.music?.current;
      music?.duck(0.15, hold + 0.6);
      if (x != null) {
        juice.ring(x, y, { color, radius: 140, width: 5, life: 0.9 });
        juice.ring(x, y, { color: 'rgba(255,255,255,.7)', radius: 90, width: 3, life: 0.7 });
        kinds.forEach((kind, i) => k.fx.emit(kind, x, y, { n: 14, size: i ? 26 : 34, spread: 150, up: 140, life: 1.6 }));
      }
      juice.flash('#fff6e6', { alpha: 0.28, duration: 0.7 });
      k.haptic?.('latido');
      await juice.slowmo(slow, hold);
      music?.level(4);
    },
  };

  k.juice = juice;
}
