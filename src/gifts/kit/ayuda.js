// Enseñar jugando y ayudar sin que se note (secciones 2.3 y 2.4 de PLAN-AAA.md).
//
// k.teach: enseñanza escalonada de un paso.
//   const paso = k.teach({
//     verbo: '¡Jala!',                       la palabra en grande al empezar
//     objeto: el,                            lo que invita al gesto (respira con un halo)
//     mano: { x, y, dx, dy },                la manito (o una función que la calcula en ese momento)
//     meta: el,                              lo que brilla si se demora
//     alAtascarse: () => { … },              a los 20 s sin avanzar: el juego da un empujoncito
//   });
//   paso.progress()   cada vez que ella avanza (quita las ayudas y reinicia los tiempos)
//   paso.done()       al terminar el paso
//
// k.assist: ayuda invisible, de 0 (nada) a 3 (mucha). Sube con el tiempo sin avanzar y con los fallos;
// al avanzar baja de a uno. El juego la consulta para agrandar imanes, frenar cosas o resaltar metas.
//   k.assist.fail()   k.assist.progress()   k.assist.level   k.assist.pick(40, 55, 70, 90)
//   k.assist.on((nivel) => …)
export function installHelp(k) {
  // ---------- Ayuda invisible ----------
  let level = 0;
  let fails = 0;
  let last = performance.now();
  let floor = 0;
  let floorAt = 0;
  let timer = 0;
  const subs = [];
  const set = (n) => {
    if (n === level) return;
    level = n;
    for (const fn of subs) fn(level);
  };
  const compute = () => {
    const now = performance.now();
    const idle = (now - last) / 1000;
    if (floor && now - floorAt > 10000) {
      floor--;
      floorAt = now;
    }
    const byTime = idle >= 30 ? 3 : idle >= 20 ? 2 : idle >= 12 ? 1 : 0;
    const byFails = fails >= 6 ? 3 : fails >= 4 ? 2 : fails >= 2 ? 1 : 0;
    set(Math.max(byTime, byFails, floor));
  };
  const ensure = () => {
    if (timer) return;
    last = performance.now();
    timer = setInterval(() => k.alive && compute(), 500);
    k.cleanup(() => clearInterval(timer));
  };
  k.assist = {
    get level() {
      return level;
    },
    get idle() {
      return (performance.now() - last) / 1000;
    },
    start() {
      ensure();
    },
    stop() {
      clearInterval(timer);
      timer = 0;
      set(0);
    },
    fail(n = 1) {
      ensure();
      fails += n;
      compute();
    },
    progress() {
      ensure();
      fails = 0;
      last = performance.now();
      floor = Math.max(0, level - 1);
      floorAt = last;
      set(floor);
    },
    pick(...values) {
      return values[Math.min(level, values.length - 1)];
    },
    on(fn) {
      subs.push(fn);
      return () => subs.splice(subs.indexOf(fn) >>> 0, 1);
    },
  };

  // ---------- Enseñanza escalonada ----------
  k.teach = ({ verbo = '', decir = '', objeto = null, mano = null, meta = null, alAtascarse = null, tiempos = [4, 10, 20] } = {}) => {
    let lastP = performance.now();
    let hand = null;
    let metaGlow = null;
    let objGlow = objeto ? k.juice.glow(objeto) : null;
    let stuck = false;
    let over = false;
    if (verbo) k.juice.verb(verbo);
    if (decir) k.say(decir);
    k.assist.start();
    const clearHints = () => {
      hand?.();
      hand = null;
      metaGlow?.();
      metaGlow = null;
    };
    const id = setInterval(() => {
      if (over || !k.alive) return;
      const idle = (performance.now() - lastP) / 1000;
      if (idle >= tiempos[0] && !hand && mano) {
        const m = typeof mano === 'function' ? mano() : mano;
        if (m) hand = k.hand(m.x, m.y, { dx: m.dx ?? 0, dy: m.dy ?? 0, icon: m.icon ?? '👆' });
      }
      if (idle >= tiempos[1] && !metaGlow && meta) {
        const el = typeof meta === 'function' ? meta() : meta;
        if (el) metaGlow = k.juice.glow(el, { color: 'rgba(255,236,170,.95)', size: 22 });
      }
      if (idle >= tiempos[2] && !stuck) {
        stuck = true;
        alAtascarse?.();
      }
    }, 250);
    k.cleanup(() => clearInterval(id));
    return {
      progress() {
        lastP = performance.now();
        stuck = false;
        clearHints();
        objGlow?.();
        objGlow = null;
        k.assist.progress();
      },
      done() {
        over = true;
        clearInterval(id);
        clearHints();
        objGlow?.();
        objGlow = null;
      },
    };
  };
}
