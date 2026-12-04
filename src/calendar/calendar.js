import { CONFIG } from '../config.js';
import { borrarRecuerdos } from '../gifts/kit/recuerdos.js';

const STORAGE_KEY = `adviento-${CONFIG.year}:abiertos`;
const SEEN_KEY = `adviento-${CONFIG.year}:piezas-vistas`;
const FINALE_KEY = `adviento-${CONFIG.year}:final-visto`;
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Diferencia entre la hora del servidor y la del celular (para que cambiar la fecha no sirva).
async function serverOffsetMs() {
  try {
    const res = await fetch(location.href, { method: 'HEAD', cache: 'no-store' });
    const date = res.headers.get('date');
    if (date) return Date.parse(date) - Date.now();
  } catch {
    // Sin conexión: se usa el reloj del dispositivo.
  }
  return 0;
}

// Menú de prueba (botón del engranaje, con contraseña): vive solo en esta pestaña (sessionStorage).
const DEBUG_KEY = 'adviento:prueba';
const DEBUG_DATE_KEY = 'adviento:prueba-fecha';
export const debugState = {
  get on() {
    try {
      return sessionStorage.getItem(DEBUG_KEY) === '1';
    } catch {
      return false;
    }
  },
  set on(v) {
    try {
      if (v) sessionStorage.setItem(DEBUG_KEY, '1');
      else {
        sessionStorage.removeItem(DEBUG_KEY);
        sessionStorage.removeItem(DEBUG_DATE_KEY);
      }
    } catch {
      // sin almacenamiento
    }
  },
  get fecha() {
    try {
      return sessionStorage.getItem(DEBUG_DATE_KEY);
    } catch {
      return null;
    }
  },
  set fecha(v) {
    try {
      if (v) sessionStorage.setItem(DEBUG_DATE_KEY, v);
      else sessionStorage.removeItem(DEBUG_DATE_KEY);
    } catch {
      // sin almacenamiento
    }
  },
};

// Borra todo lo guardado en este navegador (regalos abiertos, piezas, recuerdos, actos). Deja la calibración del ritmo.
export async function borrarProgreso() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith('adviento') && key !== 'adviento:latencia') localStorage.removeItem(key);
  } catch {
    // sin almacenamiento
  }
  await borrarRecuerdos().catch(() => {});
}

// Modo de prueba (con ?dev=CLAVE en la versión publicada, o desde el menú de prueba):
//   ?fecha=2026-12-15   simula ese día
//   ?reset=1            borra lo guardado
//   ?abiertos=10        marca como abiertos los regalos del 1 al 10
function overrideDate() {
  const params = new URLSearchParams(location.search);
  const allowed = import.meta.env.DEV || params.get('dev') === CONFIG.devKey || debugState.on;
  if (!allowed) return null;
  if (params.has('reset')) {
    for (const key of [STORAGE_KEY, SEEN_KEY, FINALE_KEY]) saveSet(key, new Set());
    // También los recuerdos de cada regalo (para el día 24) y hasta qué acto había llegado en cada uno
    borrarRecuerdos();
    try {
      for (const key of Object.keys(localStorage)) if (key.startsWith('adviento:acto:')) localStorage.removeItem(key);
    } catch {
      // sin almacenamiento
    }
  }
  const n = Number(params.get('abiertos'));
  if (n > 0) saveSet(STORAGE_KEY, new Set(Array.from({ length: Math.min(24, n) }, (_, i) => i + 1)));
  const fecha = params.get('fecha') || (debugState.on ? debugState.fecha : null);
  const m = fecha && /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}

function colombiaDate(ms) {
  const d = new Date(ms + CONFIG.utcOffsetHours * 3600e3);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
}

function loadSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
}

function saveSet(key, set) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // Navegación privada: no se guarda, pero todo sigue funcionando.
  }
}

export async function createCalendar() {
  const forced = overrideDate();
  const offset = forced ? 0 : await serverOffsetMs();
  const today = forced ?? colombiaDate(Date.now() + offset);

  // Día de diciembre que ya llegó: 0 = todavía no es diciembre, 24+ = ya pasó Nochebuena.
  let currentDay = 0;
  if (today.y > CONFIG.year || (today.y === CONFIG.year && today.m === 12)) {
    currentDay = today.y > CONFIG.year ? 99 : today.d;
  }

  // Regalos abiertos: los que se terminaron en este navegador y, además, todos los de días que ya pasaron.
  // Así la colección siempre tiene las piezas de los días anteriores aunque el celular haya perdido lo guardado
  // (otro navegador, el de WhatsApp o Instagram, Safari que borró los datos, o se salió antes de la tarjeta final).
  // El de hoy NO entra: ese lo abre ella. Los días pasados se calculan con la fecha, no se guardan,
  // para que simular una fecha en el menú de prueba no deje marcas.
  const saved = loadSet(STORAGE_KEY);
  const opened = new Set(saved);
  for (let d = 1; d < Math.min(currentDay, 25); d++) opened.add(d);
  const seen = loadSet(SEEN_KEY);
  // Solo cuentan como vistas las piezas de regalos abiertos.
  for (const d of seen) if (!opened.has(d)) seen.delete(d);
  let finaleSeen = loadSet(FINALE_KEY).has(1);

  // Días que faltan para el 1 de diciembre.
  const msPerDay = 86400e3;
  const daysToStart = Math.round((Date.UTC(CONFIG.year, 11, 1) - Date.UTC(today.y, today.m - 1, today.d)) / msPerDay);

  return {
    today,
    currentDay,
    opened,
    daysToStart,
    isUnlocked: (day) => day <= currentDay,
    daysUntil: (day) => Math.max(0, day - currentDay + (currentDay === 0 ? daysToStart - 1 : 0)),
    status(day) {
      if (opened.has(day)) return 'opened';
      if (day > currentDay) return 'locked';
      return day === currentDay ? 'today' : 'available';
    },
    markOpened(day) {
      opened.add(day);
      saved.add(day);
      saveSet(STORAGE_KEY, saved);
    },
    // Piezas de la colección que ya se vieron aparecer.
    seen,
    markSeen(days) {
      days.forEach((d) => seen.add(d));
      saveSet(SEEN_KEY, seen);
    },
    get finaleSeen() {
      return finaleSeen;
    },
    markFinaleSeen() {
      finaleSeen = true;
      saveSet(FINALE_KEY, new Set([1]));
    },
    // ¿Ya cambió el día (pasó la medianoche de Colombia) desde que se abrió la página?
    dayChanged() {
      if (forced) return false;
      const now = colombiaDate(Date.now() + offset);
      return now.y !== today.y || now.m !== today.m || now.d !== today.d;
    },
    // Milisegundos que faltan para la próxima medianoche de Colombia.
    msToMidnight() {
      const local = Date.now() + offset + CONFIG.utcOffsetHours * 3600e3;
      return 86400e3 - (((local % 86400e3) + 86400e3) % 86400e3);
    },
    // Ahora, con la hora del servidor (en modo prueba: el día simulado con la hora real de Colombia).
    nowMs() {
      const real = Date.now() + offset;
      if (!forced) return real;
      const off = CONFIG.utcOffsetHours * 3600e3;
      const tod = (((real + off) % 86400e3) + 86400e3) % 86400e3;
      return Date.UTC(forced.y, forced.m - 1, forced.d) - off + tod;
    },
    // Siguiente regalo que se desbloquea y cuándo (00:00 de Colombia de ese día). null si ya no quedan.
    nextUnlock() {
      if (currentDay >= 24) return null;
      const day = currentDay + 1;
      return { day, at: Date.UTC(CONFIG.year, 11, day) - CONFIG.utcOffsetHours * 3600e3 };
    },
    todayLabel: () => `${today.d} de ${MONTHS[today.m - 1]}`,
    unlockLabel: (day) => `${day} de diciembre`,
  };
}
