// Inclinar bien hecho (sección 2.11 de PLAN-AAA.md): la posición en que ella sostiene el celular es el
// centro (se calibra sola con las primeras lecturas), hay una zona muerta alrededor para que no se mueva
// solo, y la lectura se suaviza. Devuelve x e y de −1 a 1, para usarlos como velocidad.
// Hay que pedir permiso antes con k.askMotion(); si eligió el dedo, el juego usa su plan B.
//
//   const tilt = k.tilt({ zonaMuerta: 3, rango: 22, suavizado: 0.18 });
//   en cada cuadro: botella.x += tilt.x * velocidad * dt;
//   tilt.calibrate()   vuelve a tomar la posición de ahora como el centro
import { clamp } from './util.js';

export function installSensors(k) {
  k.tilt = ({ zonaMuerta = 3, rango = 22, suavizado = 0.18, invertirY = false } = {}) => {
    const st = { x: 0, y: 0, rawX: 0, rawY: 0, ready: false };
    let nx = null;
    let ny = null;
    let samples = [];
    // Con el celular de lado se cambian los ejes, para que "derecha" siga siendo derecha
    const axes = (e) => {
      const ang = (screen.orientation?.angle ?? window.orientation ?? 0) | 0;
      const x = e.gamma ?? 0;
      const y = e.beta ?? 0;
      if (ang === 90) return [y, -x];
      if (ang === -90 || ang === 270) return [-y, x];
      if (ang === 180) return [-x, -y];
      return [x, y];
    };
    const shape = (d) => {
      const a = Math.abs(d);
      if (a < zonaMuerta) return 0;
      return Math.sign(d) * clamp((a - zonaMuerta) / Math.max(1, rango - zonaMuerta), 0, 1);
    };
    k.onTilt((e) => {
      const [x, y] = axes(e);
      if (nx === null) {
        samples.push([x, y]);
        if (samples.length >= 6) {
          nx = samples.reduce((s, v) => s + v[0], 0) / samples.length;
          ny = samples.reduce((s, v) => s + v[1], 0) / samples.length;
          st.ready = true;
        }
        return;
      }
      st.rawX = x - nx;
      st.rawY = y - ny;
      const tx = shape(st.rawX);
      const ty = shape(st.rawY) * (invertirY ? -1 : 1);
      st.x += (tx - st.x) * suavizado;
      st.y += (ty - st.y) * suavizado;
    });
    st.calibrate = () => {
      nx = null;
      ny = null;
      samples = [];
      st.ready = false;
      st.x = st.y = 0;
    };
    return st;
  };
}
