// El tiempo del regalo y la calidad automática.
// - k.time: escala del tiempo (cámara lenta y pausa de impacto). Mueve a la vez las animaciones de GSAP
//   y los bucles de k.loop. Al cerrar el regalo vuelve a 1.
// - k.quality: mide cuántos cuadros por segundo da el celular y decide cuántas partículas aguanta.
// - k.onPause / k.onResume: avisan cuando ella sale de la app o vuelve (para pausar relojes propios).
import { gsap } from 'gsap';
import { reducedMotion } from './util.js';

export function installTime(k) {
  let scale = 1; // la que pidió el juego (cámara lenta)
  let frozen = 0; // pausas de impacto en curso
  let ramp = 0;
  const effective = () => (frozen > 0 ? 0 : scale);
  const apply = () => gsap.globalTimeline.timeScale(effective());
  const stopRamp = () => {
    cancelAnimationFrame(ramp);
    ramp = 0;
  };

  k.time = {
    get scale() {
      return effective();
    },
    // Cambia la escala de golpe (1 = normal, 0.3 = cámara lenta, 0 = quieto)
    set(v) {
      stopRamp();
      scale = Math.max(0, v);
      apply();
    },
    // Lleva la escala a `to` en `seconds` de tiempo real, con una curva suave. Se cumple al llegar.
    ease(to, seconds = 0.4) {
      stopRamp();
      const from = scale;
      const t0 = performance.now();
      return new Promise((resolve) => {
        const step = (now) => {
          if (!k.alive) return resolve();
          // (el reloj del cuadro puede venir un pelito antes que t0: sin el Math.max, la escala se pasaría de largo)
          const p = Math.max(0, Math.min(1, (now - t0) / (seconds * 1000)));
          scale = from + (to - from) * (1 - (1 - p) * (1 - p));
          apply();
          if (p < 1) ramp = requestAnimationFrame(step);
          else {
            ramp = 0;
            resolve();
          }
        };
        ramp = requestAnimationFrame(step);
      });
    },
    // Congela todo unos milisegundos (pausa de impacto). Se pueden encadenar.
    freeze(ms = 60) {
      frozen++;
      apply();
      return new Promise((resolve) =>
        setTimeout(() => {
          frozen = Math.max(0, frozen - 1);
          if (k.alive) apply();
          resolve();
        }, ms)
      );
    },
  };
  k.cleanup(() => {
    stopRamp();
    frozen = 0;
    scale = 1;
    gsap.globalTimeline.timeScale(1);
  });

  // ---------- Calidad automática ----------
  // Se mide la mediana del tiempo entre cuadros durante 2 s (empezando 1 s después de abrir, cuando ya
  // cargó lo pesado). Con la mediana, un tirón suelto no cuenta.
  const q = {
    level: 'alta', // alta · media · baja
    fps: 60,
    max: 420, // partículas en pantalla
    get reduceMotion() {
      return reducedMotion();
    },
  };
  const LIMITS = { alta: 420, media: 240, baja: 140 };
  let raf = 0;
  const deltas = [];
  let prev = 0;
  let t0 = 0;
  const sample = (now) => {
    if (!k.alive) return;
    if (!t0) t0 = now;
    if (now - t0 > 1000) {
      if (prev) deltas.push(now - prev);
      prev = now;
    }
    if (now - t0 < 3000) raf = requestAnimationFrame(sample);
    else if (deltas.length > 10) {
      const sorted = deltas.sort((a, b) => a - b);
      const med = sorted[Math.floor(sorted.length / 2)];
      q.fps = Math.round(1000 / med);
      q.level = med <= 20 ? 'alta' : med <= 36 ? 'media' : 'baja';
      q.max = LIMITS[q.level];
    }
  };
  raf = requestAnimationFrame(sample);
  k.cleanup(() => cancelAnimationFrame(raf));
  k.quality = q;

  // ---------- Pausa al salir de la app ----------
  const pauses = [];
  const resumes = [];
  k.onPause = (fn) => pauses.push(fn);
  k.onResume = (fn) => resumes.push(fn);
  k.on(document, 'visibilitychange', () => {
    for (const fn of document.hidden ? pauses : resumes) {
      try {
        fn();
      } catch (err) {
        console.error(err);
      }
    }
  });
}
