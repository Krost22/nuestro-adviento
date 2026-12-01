// La pieza real del día dentro del regalo (mejora 10 de PLAN-AAA.md).
//
//   const foto = await k.piece.photo()           { url, w, h, canvas } de la pieza de hoy (o { day, model })
//   const giro = await k.piece.spin(el)          la pieza girando dentro de `el`; se gira con el dedo
//   const visor = await k.piece.viewer(el)       visor 3D en vivo (para el momento firma): se gira con el
//                                                dedo y, al tocarla, hace su gesto de la colección
//                                                ({ def }: otra pieza, como uno de los novios)
// El visor es un segundo lienzo 3D pequeño: se crea al final del regalo y se libera al cerrarlo.
// Si el celular no puede con WebGL, devuelve null y el juego usa la foto.
import { piecePhoto, pieceSpin, buildDayPiece, prepareDayPiece, forgetSpins } from '../model3d.js';
import { clamp } from './util.js';

export function installPiece(k) {
  k.cleanup(forgetSpins);

  // Arrastre horizontal con inercia: devuelve el estado { pos, vel, auto, dragging }
  const spinControl = (el, { perPx, auto }) => {
    const st = { pos: 0, vel: auto, auto, dragging: false, moved: 0 };
    let lastX = 0;
    let lastT = 0;
    k.drag(el, {
      start: (p) => {
        st.dragging = true;
        st.moved = 0;
        lastX = p.x;
        lastT = performance.now();
        st.vel = 0;
      },
      move: (p) => {
        const now = performance.now();
        const dx = p.x - lastX;
        const dts = Math.max(0.008, (now - lastT) / 1000);
        lastX = p.x;
        lastT = now;
        st.moved += Math.abs(dx);
        st.pos -= dx * perPx;
        st.vel = clamp(st.vel * 0.4 + ((-dx * perPx) / dts) * 0.6, -40, 40);
      },
      end: () => {
        st.dragging = false;
      },
    });
    st.step = (dt) => {
      if (st.dragging) return;
      st.vel += (st.auto - st.vel) * Math.min(1, dt * 1.3);
      st.pos += st.vel * dt;
    };
    return st;
  };

  k.piece = {
    photo: (opts = {}) => piecePhoto(opts.day ?? k.day, opts),
    // Descarga y prepara la pieza antes de que haga falta (para que el visor abra al instante)
    preload: (day = k.day, def) => prepareDayPiece(day, def).catch(() => {}),

    async spin(el, { day = k.day, frames = 24, size = 280, pitch = 0.14, auto = 0.07, model = null } = {}) {
      const { frames: imgs, w, h } = await pieceSpin(day, { frames, size, pitch, model });
      if (!k.alive) return null;
      const cv = k.el('canvas', 'g-spin', el);
      const c = cv.getContext('2d');
      const n = imgs.length;
      const fit = () => {
        const r = el.getBoundingClientRect();
        const s = Math.min(r.width / w, r.height / h) || 1;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.style.width = `${w * s}px`;
        cv.style.height = `${h * s}px`;
        cv.width = Math.round(w * s * dpr);
        cv.height = Math.round(h * s * dpr);
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      k.cleanup(() => ro.disconnect());
      // `auto` en vueltas por segundo; el arrastre recorre una vuelta en ~1,4 anchos de la pieza
      const st = spinControl(cv, { perPx: n / (Math.max(1, cv.clientWidth) * 1.4), auto: auto * n });
      let last = -1;
      const stop = k.loop((dt) => {
        st.step(dt);
        const i = ((Math.round(st.pos) % n) + n) % n;
        if (i === last) return;
        last = i;
        c.clearRect(0, 0, cv.width, cv.height);
        c.drawImage(imgs[i], 0, 0, cv.width, cv.height);
      });
      return {
        canvas: cv,
        get frame() {
          return last;
        },
        set(i) {
          st.pos = i;
        },
        stop() {
          stop();
          ro.disconnect();
        },
      };
    },

    async viewer(el, { day = k.day, def, auto = 0.3, pitch = 0.2, distance = 1, onTap = null } = {}) {
      const [THREE, { RoomEnvironment }, built] = await Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js'), buildDayPiece(day, def)]);
      if (!k.alive) return null;
      const { piece } = built;
      const canvas = k.el('canvas', 'g-viewer', el);
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch {
        canvas.remove();
        return null;
      }
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      const keyLight = new THREE.DirectionalLight('#fff1e0', 2.1);
      keyLight.position.set(-2.5, 4, 3.5);
      const fillLight = new THREE.DirectionalLight('#ffd9e6', 0.7);
      fillLight.position.set(3, 1.5, 2);
      scene.add(keyLight, fillLight, new THREE.HemisphereLight('#fff6ee', '#3a2230', 0.35));

      const pivot = new THREE.Group();
      pivot.add(piece.group);
      scene.add(pivot);
      const box = new THREE.Box3().setFromObject(piece.group);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      piece.group.position.x -= center.x;
      piece.group.position.z -= center.z;
      const radius = size.length() / 2 || 1;
      const target = new THREE.Vector3(0, center.y, 0);
      const camera = new THREE.PerspectiveCamera(28, 1, radius / 50, radius * 30);
      const baseDist = (radius / Math.sin((camera.fov * Math.PI) / 360)) * distance;
      const place = () => {
        // Si el visor es más alto que ancho, se aleja para que la pieza quepa a lo ancho
        const d = baseDist / Math.min(1, camera.aspect);
        camera.position.set(0, target.y + Math.sin(pitch) * d, Math.cos(pitch) * d);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      };
      const fit = () => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        renderer.setSize(r.width, r.height, false);
        camera.aspect = r.width / r.height;
        place();
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);

      // Lo que usan las piezas en su gesto (chispas, corazones, ondas) pasa a las partículas 2D del regalo
      const toScreen = (pos) => {
        const v = pos.clone().project(camera);
        const r = canvas.getBoundingClientRect();
        const o = k.root.getBoundingClientRect();
        return { x: ((v.x + 1) / 2) * r.width + r.left - o.left, y: ((1 - v.y) / 2) * r.height + r.top - o.top };
      };
      const fxCtx = {
        camera,
        toast() {},
        sound: (name) => k.sfx(name),
        sparkle: (pos, color = '#ffd27a', count = 24) => {
          const p = toScreen(pos);
          k.fx.emit('chispa', p.x, p.y, { n: Math.min(20, count), colors: [color], size: 22, spread: 70, up: 60 });
        },
        hearts: (pos, color = '#ff5f9a', count = 8) => {
          const p = toScreen(pos);
          k.fx.emit('corazon', p.x, p.y, { n: Math.min(12, count), colors: [color], size: 20, spread: 60, up: 80 });
        },
        ring: (pos, o = {}) => {
          const p = toScreen(pos);
          k.fx.ring(p.x, p.y, { color: o.color ?? 'rgba(255,255,255,.85)', radius: 90 });
        },
        flash: () => k.juice.flash('#fff6e6', { alpha: 0.18 }),
        at: (y = 0.6, z = 0) => piece.group.localToWorld(new THREE.Vector3(0, y, z)),
      };

      const st = spinControl(canvas, { perPx: 0.012, auto });
      let t0 = 0;
      k.on(canvas, 'pointerdown', () => (t0 = performance.now()));
      k.on(canvas, 'pointerup', () => {
        if (st.moved < 8 && performance.now() - t0 < 400) {
          piece.tap?.(fxCtx);
          onTap?.();
        }
      });
      const stopLoop = k.loop((dt, t) => {
        st.step(dt);
        pivot.rotation.y = st.pos;
        piece.update?.(t, 1);
        renderer.render(scene, camera);
      });

      let alive = true;
      const destroy = () => {
        if (!alive) return;
        alive = false;
        stopLoop();
        ro.disconnect();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      };
      k.cleanup(destroy);
      const tmp = new THREE.Vector3();
      return {
        canvas,
        piece,
        camera,
        scene,
        tap: () => piece.tap?.(fxCtx),
        // Dónde se ve en la pantalla del regalo un punto de la pieza (un Object3D, como una mano, o un Vector3)
        toScreen(target) {
          if (target?.isObject3D) target.getWorldPosition(tmp);
          else tmp.copy(target);
          return toScreen(tmp);
        },
        // Giro solo (radianes por segundo); 0 = quieta mirando al frente
        setAuto(v) {
          st.auto = v;
        },
        get yaw() {
          return st.pos;
        },
        // Gira hasta `yaw` (radianes) en `seconds`
        spinTo(yaw, seconds = 0.8) {
          return k.to(st, { pos: yaw, vel: 0, duration: seconds, ease: 'power2.inOut' });
        },
        destroy,
      };
    },
  };
}
