// El papelito que sale del frasco: se desenrolla encima del cuarto. También deja repasar los de otros días.
// (Los textos están en src/data/notas.js; lo que ya salió se guarda solo en este navegador.)
import { NOTAS, NOTAS_DE_FECHA } from '../data/notas.js';

const KEY = 'adviento-2026:notas';
// n: el número en NOTAS, o la fecha ('12-24') si es uno especial
const texto = (n) => (typeof n === 'number' ? NOTAS[n] : NOTAS_DE_FECHA[n]);

// Qué papelitos han salido: [{ n, f: fecha }], uno por día.
export function createNotas(calendar) {
  const { y, m, d } = calendar.today;
  const hoy = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  let salidas = [];
  try {
    salidas = JSON.parse(localStorage.getItem(KEY) || '[]').filter((s) => s && texto(s.n) && typeof s.f === 'string');
  } catch {
    // sin almacenamiento
  }
  const usadas = () => new Set(salidas.map((s) => s.n));
  const especial = hoy.slice(5);
  const sigue = () => (NOTAS_DE_FECHA[especial] && !usadas().has(especial) ? especial : NOTAS.findIndex((_, i) => !usadas().has(i)));
  return {
    hoy,
    salidas,
    // ¿Queda alguno para otro día?
    get quedan() {
      return sigue() !== -1;
    },
    // Quedan papelitos por salir y el de hoy todavía no ha salido
    get pendiente() {
      return calendar.currentDay > 0 && sigue() !== -1 && !salidas.some((s) => s.f === hoy);
    },
    sacar() {
      if (!this.pendiente) return false;
      salidas.push({ n: sigue(), f: hoy });
      try {
        localStorage.setItem(KEY, JSON.stringify(salidas));
      } catch {
        // navegación privada: no pasa nada
      }
      return true;
    },
  };
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fecha = (f) => {
  const [, m, d] = f.split('-').map(Number);
  return `${d} de ${MESES[m - 1]}`;
};

// Abre el papelito y espera a que se cierre. sound(nombre) hace sonar los efectos.
export function abrirNota(notas, { nueva = false, sound = () => {} } = {}) {
  const { salidas, hoy } = notas;
  let i = salidas.length - 1;
  const el = document.createElement('div');
  el.className = 'nota';
  el.tabIndex = -1;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'nota-num');
  el.innerHTML = `
    <div class="nota-hoja">
      <i class="nota-rollo arriba"></i>
      <div class="nota-papel"><div class="nota-dentro">
        <p id="nota-num" class="nota-num mono"></p>
        <p class="nota-texto"></p>
        <p class="nota-pie"></p>
        <svg class="nota-lacre" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.6A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.4c0 6-8.5 10.9-8.5 10.9z" /></svg>
      </div></div>
      <i class="nota-rollo abajo"></i>
    </div>
    <div class="nota-mandos">
      <button class="nota-flecha" data-a="antes" aria-label="Papelito anterior"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
      <button class="btn primary nota-cerrar"><span class="btn-label">Guardar en el frasco</span></button>
      <button class="nota-flecha" data-a="despues" aria-label="Papelito siguiente"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
    </div>`;
  const $ = (s) => el.querySelector(s);
  const antes = $('[data-a=antes]');
  const despues = $('[data-a=despues]');
  const pinta = () => {
    const s = salidas[i];
    $('.nota-num').textContent = `Papelito ${i + 1} · ${fecha(s.f)}`;
    $('.nota-texto').textContent = texto(s.n);
    $('.nota-texto').classList.toggle('larga', texto(s.n).length > 110);
    $('.nota-pie').textContent = s.f !== hoy ? 'De los que ya salieron' : !notas.quedan ? 'Este fue el último' : nueva ? 'Mañana sale otro' : 'El de hoy ya salió: mañana hay otro';
    antes.disabled = i === 0;
    despues.disabled = i === salidas.length - 1;
    const solo = salidas.length < 2;
    antes.classList.toggle('oculta', solo);
    despues.classList.toggle('oculta', solo);
  };
  let cambiando = false;
  const pasa = (k) => {
    if (cambiando || i + k < 0 || i + k >= salidas.length) return;
    cambiando = true;
    sound('paper');
    el.classList.add('pasa');
    setTimeout(() => {
      i += k;
      pinta();
      el.classList.remove('pasa');
      cambiando = false;
    }, 220);
  };
  pinta();
  document.body.append(el);
  const antesFoco = document.activeElement;
  return new Promise((resolve) => {
    let cerrada = false;
    const cierra = () => {
      if (cerrada) return;
      cerrada = true;
      removeEventListener('keydown', tecla, true);
      el.classList.remove('show');
      sound('paper');
      setTimeout(() => el.remove(), 620);
      antesFoco?.focus?.({ preventScroll: true });
      setTimeout(resolve, 260);
    };
    const tecla = (e) => {
      if (e.key === 'Escape') cierra();
      else if (e.key === 'ArrowLeft') pasa(-1);
      else if (e.key === 'ArrowRight') pasa(1);
      else if (e.key === 'Tab') {
        // el foco se queda en los botones del papelito
        const b = [...el.querySelectorAll('button:not(:disabled):not(.oculta)')];
        const k = b.indexOf(document.activeElement);
        b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
        e.preventDefault();
      } else return;
      e.stopPropagation();
    };
    addEventListener('keydown', tecla, true);
    antes.addEventListener('click', () => pasa(-1));
    despues.addEventListener('click', () => pasa(1));
    $('.nota-cerrar').addEventListener('click', cierra);
    el.addEventListener('click', (e) => e.target === el && cierra());
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.classList.add('show');
        el.focus({ preventScroll: true });
      })
    );
  });
}
