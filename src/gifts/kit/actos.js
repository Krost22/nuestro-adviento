// Los actos de un regalo (sección 4 de PLAN-AAA.md): presenta, desarrolla, giro y cierre.
// Muestra el avance con puntitos abajo, pasa de un acto a otro con un barrido de luz y recuerda hasta
// dónde llegó: si ella cierra el regalo a la mitad, el juego puede retomar desde ese acto.
//
//   const actos = k.acts(['El moño', 'El hilo', 'El sello', 'La carta']);
//   const desde = actos.saved;          // el acto más avanzado al que llegó antes (0 si es la primera vez)
//   await actos.go(1);                  // pasa al acto 1 (con barrido)
//   await actos.go(2, { titulo: '¡El sello!' });
// Al terminar el regalo (k.finish) se borra lo guardado: la próxima vez empieza desde el principio.
export const actKey = (day) => `adviento:acto:d${String(day).padStart(2, '0')}`;

export function installActs(k) {
  k.acts = (names = [], { dots = true, guardar = true, arriba = false } = {}) => {
    const key = actKey(k.day);
    let saved = 0;
    try {
      saved = Math.min(names.length - 1, Number(localStorage.getItem(key)) || 0);
    } catch {
      saved = 0;
    }
    let current = -1;
    let el = null;
    if (dots && names.length > 1) {
      el = k.el('div', `g-acts${arriba ? ' top' : ''}`);
      el.innerHTML = names.map((n) => `<i title="${n}"></i>`).join('');
    }
    const paint = () => el && [...el.children].forEach((d, i) => (d.classList.toggle('on', i <= current), d.classList.toggle('now', i === current)));
    return {
      names,
      get index() {
        return current;
      },
      get saved() {
        return saved;
      },
      async go(i, { barrido = current >= 0, titulo = '', color } = {}) {
        current = Math.max(0, Math.min(names.length - 1, i));
        paint();
        if (el?.children[current]) k.juice.pop(el.children[current], { scale: 1.6 });
        if (guardar && current > saved) {
          saved = current;
          try {
            localStorage.setItem(key, String(current));
          } catch {
            // sin almacenamiento
          }
        }
        if (titulo) k.juice.verb(titulo, { top: '40%' });
        if (barrido) await k.juice.sweep(color ? { color } : {});
      },
      hide() {
        if (el) k.to(el, { opacity: 0, duration: 0.3 });
      },
      show() {
        if (el) k.to(el, { opacity: 1, duration: 0.3 });
      },
      clear() {
        saved = 0;
        try {
          localStorage.removeItem(key);
        } catch {
          // sin almacenamiento
        }
      },
    };
  };
}
