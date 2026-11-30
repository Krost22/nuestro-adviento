// Vibraciones con nombre (sección 5 de PLAN-AAA.md), siempre junto a un sonido.
// Android vibra de verdad (navigator.vibrate). En iPhone, Safari 18 hace vibrar al interruptor
// <input type="checkbox" switch>; aquí se toca uno oculto. Según los reportes eso dejó de funcionar
// por código en iOS 26.5: es adorno, y ningún regalo depende de vibrar.
//
//   k.haptic('toque' | 'clic' | 'exito' | 'golpe' | 'latido' | 'suave')
//   const parar = k.haptic.loop('ronroneo' | 'latido')   ← mientras dura algo (acariciar, abrazar)
//   k.buzz(ms | patrón)                                    ← lo de antes, sigue igual
const PATTERNS = {
  suave: [5],
  toque: [8],
  clic: [12],
  exito: [15, 40, 15],
  éxito: [15, 40, 15],
  golpe: [35],
  latido: [20, 90, 30],
};
const LOOPS = {
  ronroneo: [6, 24],
  latido: [20, 90, 30, 560],
};

const isIOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
let iosSwitch = null;
function iosTap() {
  try {
    if (!iosSwitch) {
      const label = document.createElement('label');
      label.setAttribute('aria-hidden', 'true');
      label.style.display = 'none';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      label.appendChild(input);
      // Que este clic de mentiras no lo oiga nadie más (ni el sonido de clic del cuarto)
      const stop = (e) => e.stopPropagation();
      label.addEventListener('click', stop);
      input.addEventListener('click', stop);
      document.body.appendChild(label);
      iosSwitch = label;
    }
    iosSwitch.click();
  } catch {
    // sin vibración
  }
}

export function installHaptics(k) {
  const canVibrate = typeof navigator.vibrate === 'function';
  const allowed = () => navigator.userActivation?.hasBeenActive !== false;
  const play = (pattern) => {
    if (!allowed() || !k.alive) return;
    if (canVibrate) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // sin vibración
      }
      return;
    }
    if (!isIOS) return;
    // En iPhone cada golpe es un toquecito: se dan los de las posiciones pares del patrón
    let t = 0;
    pattern.forEach((ms, i) => {
      if (i % 2 === 0) {
        if (t === 0) iosTap();
        else setTimeout(() => k.alive && iosTap(), t);
      }
      t += ms;
    });
  };

  const haptic = (name = 'toque') => play(Array.isArray(name) ? name : PATTERNS[name] ?? [Number(name) || 8]);
  haptic.loop = (name = 'ronroneo') => {
    // En iPhone no hay vibración continua: un toquecito cada tanto (ronroneo) o dos por latido
    const unit = !canVibrate && isIOS ? (name === 'latido' ? [1, 110, 1, 590] : [1, 140]) : LOOPS[name] ?? LOOPS.ronroneo;
    const period = unit.reduce((a, b) => a + b, 0);
    // En Android se manda un tramo de ~1 s y se renueva antes de que se acabe
    const reps = Math.max(1, Math.round(1000 / period));
    const chunk = Array.from({ length: reps }, () => unit).flat();
    let on = true;
    let id = 0;
    const step = () => {
      if (!on || !k.alive) return;
      play(chunk);
      id = setTimeout(step, reps * period - 20);
    };
    step();
    const stop = () => {
      if (!on) return;
      on = false;
      clearTimeout(id);
      if (canVibrate) {
        try {
          navigator.vibrate(0);
        } catch {
          // sin vibración
        }
      }
    };
    k.cleanup(stop);
    return stop;
  };

  k.haptic = haptic;
  k.buzz = (p = 10) => play(Array.isArray(p) ? p : [p]);
}
