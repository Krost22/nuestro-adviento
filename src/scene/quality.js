// Niveles de calidad: el computador usa todo; el celular, lo que aguante.
// Se puede forzar con ?calidad=alta | media | baja

export const isMobile = matchMedia('(pointer: coarse)').matches;

// (El vidrio con refracción de verdad obliga a dibujar toda la escena dos veces en cada cuadro;
// con tantos objetos no vale la pena: el vidrio se simula con reflejos y transparencia en todos los niveles.)
export const TIERS = {
  high: { name: 'high', dpr: 2, ao: 'High', aoHalfRes: false, dof: true, chromatic: true, shadowSize: 4096, transmission: false, smaa: 'ULTRA', needleCards: 1 },
  // (La oclusión a media resolución de N8AO deja la imagen negra con este pipeline: se usa completa con menos muestras.)
  medium: { name: 'medium', dpr: 1.5, ao: 'Low', aoHalfRes: false, dof: true, chromatic: true, shadowSize: 2048, transmission: false, smaa: 'HIGH', needleCards: 0.75 },
  low: { name: 'low', dpr: 1.25, ao: null, aoHalfRes: false, dof: false, chromatic: false, shadowSize: 1024, transmission: false, smaa: 'MEDIUM', needleCards: 0.5 },
};

const ORDER = ['high', 'medium', 'low'];
const FORCED = { alta: 'high', media: 'medium', baja: 'low' };

function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  } catch {
    return '';
  }
}

export function detectTier() {
  const forced = FORCED[new URLSearchParams(location.search).get('calidad')];
  if (forced) return { ...TIERS[forced], forced: true };
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  if (isMobile) return { ...(memory >= 6 && cores >= 8 ? TIERS.medium : TIERS.low) };
  const gpu = gpuName().toLowerCase();
  const integrated = /intel|uhd|iris|mali|adreno|apple m1$|swiftshader|llvmpipe/.test(gpu);
  return { ...(integrated || cores < 6 ? TIERS.medium : TIERS.high) };
}

export function lowerTier(tier) {
  const next = ORDER[ORDER.indexOf(tier.name) + 1];
  return next ? { ...TIERS[next] } : null;
}
