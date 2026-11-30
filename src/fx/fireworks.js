import * as THREE from 'three';
import { sparkAtlas, fxTime, KIND, ATLAS_GLSL } from './atlas.js';

// Partículas de luz: chispitas al tocar las cosas, remolinos mágicos y fuegos artificiales.
// Todas viven en una sola malla de puntos. Cada partícula tiene su tamaño, su forma
// (punto, destello, corazón o chispa), titila sola y se enfría hasta apagarse.

const PALETTE = ['#ff6fae', '#ffd27a', '#ffffff', '#ff9fd0', '#9fd3ff', '#f6c453', '#ff5a7a', '#c9a0ff'].map((c) => new THREE.Color(c));
const WHITE = new THREE.Color('#ffffff');
const GOLD = new THREE.Color('#ffd27a');
const ROSE = new THREE.Color('#ff5f9a');
const SHELLS = ['peony', 'ring', 'chrys', 'willow', 'peony', 'heart', 'double', 'ring', 'willow', 'heart'];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const _dir = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _c = new THREE.Color();
const _size = new THREE.Vector2();

// Cuántos píxeles mide 1 unidad del mundo a 1 unidad de distancia (para el tamaño de los puntos).
export function pointScale(renderer, camera) {
  return (renderer.getDrawingBufferSize(_size).y * 0.5) / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
}

export class Fireworks {
  constructor(scene, { max = 2600, camera = null } = {}) {
    this.max = max;
    this.camera = camera; // para que los corazones y los aros miren hacia quien los ve
    this.onFlash = null; // (posición, color, fuerza): el estallido ilumina el cuarto
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.par = new Float32Array(max * 4); // tamaño, vida (1 → 0), forma, semilla
    this.vel = new Float32Array(max * 3);
    this.base = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max).fill(1);
    this.size = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.trail = new Float32Array(max); // chispas por segundo que deja atrás
    this.trailAcc = new Float32Array(max);
    this.crackle = new Uint8Array(max); // chisporrotea al apagarse
    this.next = 0;
    this.rockets = [];
    this.emitters = [];

    const geo = new THREE.BufferGeometry();
    const dyn = (arr, n) => new THREE.BufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', dyn(this.pos, 3));
    geo.setAttribute('aColor', dyn(this.col, 3));
    geo.setAttribute('aParams', dyn(this.par, 4));
    this.geo = geo;
    const uScale = { value: 600 };
    this.points = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uAtlas: { value: sparkAtlas() }, uTime: fxTime, uScale },
        vertexShader: /* glsl */ `
          attribute vec3 aColor;
          attribute vec4 aParams;
          uniform float uScale;
          uniform float uTime;
          varying vec3 vColor;
          varying float vKind;
          varying float vAngle;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            float seed = aParams.w;
            float twinkle = 0.7 + 0.3 * sin(uTime * (14.0 + seed * 26.0) + seed * 80.0);
            vColor = aColor * twinkle;
            vKind = aParams.z;
            vAngle = seed * 6.2832 + uTime * (seed - 0.5) * 2.4;
            gl_PointSize = aParams.x * uScale / max(0.2, -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          ${ATLAS_GLSL}
          varying vec3 vColor;
          varying float vKind;
          varying float vAngle;
          void main() {
            float m = sparkShape(gl_PointCoord - 0.5, vKind, vAngle);
            if (m < 0.004) discard;
            gl_FragColor = vec4(vColor * m, 1.0);
          }`,
      })
    );
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    this.points.onBeforeRender = (renderer, _scene, camera) => (uScale.value = pointScale(renderer, camera));
    scene.add(this.points);
  }

  #spawn(x, y, z, vx, vy, vz, color, { life = 1.2, size = 0.07, kind = KIND.dot, drag = 1.1, gravity = 1.3, bright = 2.2, trail = 0, crackle = false } = {}) {
    const i = this.next;
    this.next = (this.next + 1) % this.max;
    const i3 = i * 3;
    this.pos[i3] = x;
    this.pos[i3 + 1] = y;
    this.pos[i3 + 2] = z;
    this.vel[i3] = vx;
    this.vel[i3 + 1] = vy;
    this.vel[i3 + 2] = vz;
    this.base[i3] = color.r * bright;
    this.base[i3 + 1] = color.g * bright;
    this.base[i3 + 2] = color.b * bright;
    this.life[i] = this.maxLife[i] = life;
    this.size[i] = size;
    this.drag[i] = drag;
    this.grav[i] = gravity;
    this.trail[i] = trail;
    this.trailAcc[i] = Math.random();
    this.crackle[i] = crackle ? 1 : 0;
    this.par[i * 4 + 2] = kind;
    this.par[i * 4 + 3] = Math.random();
    this.active = this.fresh = true;
  }

  #randomDir(out, speed) {
    // dirección al azar repartida por toda la esfera
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u) * speed;
    return out.set(Math.cos(a) * s, u * speed, Math.sin(a) * s);
  }

  // Hacia dónde mira la cámara (para dibujar formas de frente).
  #facing() {
    if (this.camera) {
      this.camera.updateMatrixWorld();
      _right.setFromMatrixColumn(this.camera.matrixWorld, 0);
      _up.setFromMatrixColumn(this.camera.matrixWorld, 1);
    } else {
      _right.set(1, 0, 0);
      _up.set(0, 1, 0);
    }
  }

  // ---------- Chispitas mágicas (al tocar algo, al encender, al amarrar el hilo…) ----------
  sparkle(origin, color = GOLD, count = 24, speed = 1) {
    for (let k = 0; k < count; k++) {
      this.#randomDir(_dir, speed * rand(0.3, 1.1));
      const star = k % 3 === 0;
      this.#spawn(origin.x + _dir.x * 0.06, origin.y + _dir.y * 0.06, origin.z + _dir.z * 0.06, _dir.x, _dir.y + speed * 0.35, _dir.z, k % 5 === 0 ? WHITE : color, {
        life: rand(0.8, 1.7),
        size: star ? rand(0.16, 0.3) : rand(0.045, 0.085),
        kind: star ? (k % 6 === 0 ? KIND.flake : KIND.star) : KIND.dot,
        drag: 2.4,
        gravity: -0.12, // flotan un poquito hacia arriba
        bright: star ? 2.0 : 2.6,
      });
    }
  }

  // Corazoncitos que suben flotando.
  hearts(origin, color = ROSE, count = 8, spread = 0.35) {
    for (let k = 0; k < count; k++) {
      this.#spawn(origin.x + rand(-spread, spread), origin.y + rand(-0.05, 0.1), origin.z + rand(-spread, spread), rand(-0.25, 0.25), rand(0.5, 1.1), rand(-0.25, 0.25), k % 4 === 0 ? WHITE : color, {
        life: rand(1.4, 2.4),
        size: rand(0.12, 0.22),
        kind: KIND.heart,
        drag: 0.9,
        gravity: -0.25,
        bright: 1.7,
      });
    }
  }

  // Chorro continuo (una fuente de chispas) durante `duration` segundos.
  fountain(origin, { color = GOLD, rate = 70, duration = 1.2, speed = 2.4, spread = 0.3, direction = null, kinds = [KIND.dot, KIND.dot, KIND.star] } = {}) {
    this.emitters.push({ type: 'fountain', origin: origin.clone(), color, rate, left: duration, speed, spread, direction: direction ? direction.clone().normalize() : new THREE.Vector3(0, 1, 0), kinds, acc: 0 });
    this.active = true;
  }

  // Remolino que sube girando alrededor de un punto (magia al abrir un regalo o al aparecer una pieza).
  spiral(center, { color = GOLD, radius = 0.6, height = 1.6, turns = 2.5, duration = 1.2, rate = 110 } = {}) {
    this.emitters.push({ type: 'spiral', origin: center.clone(), color, rate, left: duration, duration, radius, height, turns, acc: 0, phase: Math.random() * 6.28 });
    this.active = true;
  }

  // ---------- Fuegos artificiales ----------
  // Estallido redondo clásico.
  burst(origin, color = pick(PALETTE), count = 110, speed = 2.4, { trail = 0, life = 1.6, gravity = 1.3, drag = 1.1, crackle = 0.2, size = 0.075 } = {}) {
    for (let k = 0; k < count; k++) {
      this.#randomDir(_dir, speed * rand(0.72, 1.08));
      this.#spawn(origin.x, origin.y, origin.z, _dir.x, _dir.y, _dir.z, k % 7 === 0 ? WHITE : color, {
        life: life * rand(0.8, 1.2),
        size: size * rand(0.8, 1.25),
        drag,
        gravity,
        trail,
        crackle: Math.random() < crackle,
      });
    }
  }

  // Aro de chispas que mira (más o menos) hacia la cámara.
  ring(origin, color = pick(PALETTE), count = 70, speed = 2.6) {
    this.#facing();
    const u = _right.clone().applyAxisAngle(_up, rand(-0.9, 0.9));
    const v = _up.clone().applyAxisAngle(_right, rand(-0.7, 0.7));
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const s = speed * rand(0.96, 1.04);
      _dir.copy(u).multiplyScalar(Math.cos(a) * s).addScaledVector(v, Math.sin(a) * s);
      this.#spawn(origin.x, origin.y, origin.z, _dir.x, _dir.y, _dir.z, color, { life: rand(1.5, 1.9), size: 0.08, drag: 1.3, gravity: 0.5, bright: 2.6 });
    }
  }

  // Un corazón que se abre en el cielo, de frente a la cámara.
  heart(origin, color = ROSE, { count = 96, speed = 2.3, size = 0.085 } = {}) {
    this.#facing();
    const right = _right.clone();
    const up = _up.clone();
    for (let k = 0; k < count; k++) {
      const t = (k / count) * Math.PI * 2;
      const hx = Math.sin(t) ** 3;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.12;
      const s = speed * rand(0.97, 1.03);
      _dir.copy(right).multiplyScalar(hx * s).addScaledVector(up, hy * s);
      this.#spawn(origin.x, origin.y, origin.z, _dir.x, _dir.y, _dir.z, k % 8 === 0 ? WHITE : color, {
        life: rand(1.9, 2.3),
        size: k % 6 === 0 ? size * 2.2 : size,
        kind: k % 6 === 0 ? KIND.heart : KIND.dot,
        drag: 1.55,
        gravity: 0.22,
        bright: 2.8,
      });
    }
    // relleno: unas chispas más lentas por dentro
    for (let k = 0; k < 26; k++) {
      this.#randomDir(_dir, speed * rand(0.1, 0.45));
      this.#spawn(origin.x, origin.y, origin.z, _dir.x, _dir.y, _dir.z, WHITE, { life: rand(0.9, 1.5), size: 0.05, drag: 1.6, gravity: 0.3, bright: 1.8 });
    }
  }

  #shell(pos, type, color) {
    const other = pick(PALETTE);
    switch (type) {
      case 'ring':
        this.ring(pos, color, 76, 2.7);
        this.burst(pos, other, 40, 1.0, { life: 1.1, crackle: 0 });
        break;
      case 'heart':
        this.heart(pos, Math.random() < 0.5 ? ROSE : PALETTE[6]);
        break;
      case 'willow': // dorado que cae como un sauce, dejando hilos de chispas
        this.burst(pos, GOLD, 64, 2.1, { trail: 26, life: 2.6, gravity: 1.7, drag: 0.85, crackle: 0, size: 0.06 });
        break;
      case 'chrys': // crisantemo: cada chispa deja una colita
        this.burst(pos, color, 90, 2.5, { trail: 12, life: 1.7, crackle: 0.35 });
        break;
      case 'double':
        this.burst(pos, color, 96, 2.7, { life: 1.7 });
        this.burst(pos, other, 54, 1.35, { life: 1.3, crackle: 0.5 });
        break;
      default:
        this.burst(pos, color, 130, 2.5);
    }
    this.onFlash?.(pos, type === 'willow' ? GOLD : color, type === 'heart' ? 1.3 : 1);
  }

  // Lanza un cohete desde `from` que explota a la altura `height` sobre su punto de salida.
  // Devuelve los segundos que faltan para que explote (para el sonido).
  // options: { color, type } o directamente un color.
  launch(from, height = 3, options = {}) {
    const { color = pick(PALETTE), type = pick(SHELLS) } = options?.isColor ? { color: options } : options;
    const fuse = height / 4.2;
    this.rockets.push({ pos: from.clone(), vel: new THREE.Vector3(rand(-0.2, 0.2), 4.2, rand(-0.2, 0.2)), fuse, color, type, acc: 0, wobble: Math.random() * 6 });
    this.active = true;
    return fuse;
  }

  update(dt) {
    if (!this.active) return;
    this.fresh = false; // ¿nació alguna partícula durante este cuadro?
    const { pos, vel, col, par, base, life, maxLife } = this;

    // Cohetes: suben con una colita dorada y un leve zigzag
    this.rockets = this.rockets.filter((r) => {
      r.pos.addScaledVector(r.vel, dt);
      r.wobble += dt * 18;
      r.pos.x += Math.sin(r.wobble) * 0.25 * dt;
      r.fuse -= dt;
      r.acc += dt * 95;
      while (r.acc >= 1) {
        r.acc -= 1;
        this.#spawn(r.pos.x, r.pos.y, r.pos.z, rand(-0.12, 0.12), rand(-0.9, -0.2), rand(-0.12, 0.12), GOLD, { life: rand(0.25, 0.55), size: 0.045, drag: 2, gravity: 0.6, bright: 1.8 });
      }
      this.#spawn(r.pos.x, r.pos.y, r.pos.z, r.vel.x, r.vel.y, r.vel.z, WHITE, { life: 0.05, size: 0.11, drag: 0, gravity: 0, bright: 3 }); // la cabeza
      if (r.fuse > 0) return true;
      this.#shell(r.pos, r.type, r.color);
      return false;
    });

    // Fuentes y remolinos
    this.emitters = this.emitters.filter((e) => {
      e.left -= dt;
      e.acc += e.rate * dt;
      while (e.acc >= 1) {
        e.acc -= 1;
        if (e.type === 'fountain') {
          this.#randomDir(_dir, e.spread).add(e.direction).normalize().multiplyScalar(e.speed * rand(0.6, 1.1));
          const kind = pick(e.kinds);
          this.#spawn(e.origin.x, e.origin.y, e.origin.z, _dir.x, _dir.y, _dir.z, Math.random() < 0.2 ? WHITE : e.color, {
            life: rand(0.8, 1.5),
            size: kind === KIND.dot ? rand(0.04, 0.075) : rand(0.14, 0.24),
            kind,
            drag: 1.2,
            gravity: 2.4,
            bright: 2.4,
          });
        } else {
          const f = 1 - Math.max(0, e.left) / e.duration; // 0 → 1
          const a = e.phase + f * e.turns * Math.PI * 2 + rand(-0.12, 0.12);
          const r = e.radius * (1 - f * 0.55);
          const star = Math.random() < 0.4;
          this.#spawn(e.origin.x + Math.cos(a) * r, e.origin.y + f * e.height, e.origin.z + Math.sin(a) * r, Math.cos(a) * 0.25, rand(0.15, 0.5), Math.sin(a) * 0.25, Math.random() < 0.25 ? WHITE : e.color, {
            life: rand(0.7, 1.3),
            size: star ? rand(0.14, 0.24) : rand(0.04, 0.07),
            kind: star ? KIND.star : KIND.dot,
            drag: 1.6,
            gravity: -0.1,
            bright: 2.4,
          });
        }
      }
      return e.left > 0;
    });

    let alive = 0;
    for (let i = 0; i < this.max; i++) {
      if (life[i] <= 0) continue;
      const i3 = i * 3;
      life[i] -= dt;
      if (life[i] <= 0) {
        par[i * 4] = 0;
        col[i3] = col[i3 + 1] = col[i3 + 2] = 0;
        if (this.crackle[i]) {
          for (let k = 0; k < 3; k++) this.#spawn(pos[i3], pos[i3 + 1], pos[i3 + 2], rand(-0.5, 0.5), rand(-0.5, 0.5), rand(-0.5, 0.5), WHITE, { life: rand(0.08, 0.22), size: 0.055, drag: 3, gravity: 0, bright: 3 });
        }
        continue;
      }
      alive++;
      const damp = 1 - Math.min(1, this.drag[i] * dt);
      vel[i3] *= damp;
      vel[i3 + 1] = (vel[i3 + 1] - this.grav[i] * dt) * damp;
      vel[i3 + 2] *= damp;
      pos[i3] += vel[i3] * dt;
      pos[i3 + 1] += vel[i3 + 1] * dt;
      pos[i3 + 2] += vel[i3 + 2] * dt;
      const f = life[i] / maxLife[i];
      // Nace blanca de tan caliente, toma su color y se enfría hacia el naranja antes de apagarse.
      const heat = f > 0.86 ? (f - 0.86) * 5 : 0;
      const k = Math.pow(f, 1.25);
      const cool = 1 - f;
      col[i3] = (base[i3] + heat) * k;
      col[i3 + 1] = (base[i3 + 1] + heat) * k * (1 - cool * 0.3);
      col[i3 + 2] = (base[i3 + 2] + heat) * k * (1 - cool * 0.55);
      par[i * 4] = this.size[i] * (0.45 + 0.55 * f);
      par[i * 4 + 1] = f;
      if (this.trail[i] > 0) {
        this.trailAcc[i] += this.trail[i] * dt;
        while (this.trailAcc[i] >= 1) {
          this.trailAcc[i] -= 1;
          _c.setRGB(base[i3], base[i3 + 1], base[i3 + 2]);
          this.#spawn(pos[i3], pos[i3 + 1], pos[i3 + 2], rand(-0.06, 0.06), rand(-0.06, 0.06), rand(-0.06, 0.06), _c, { life: rand(0.3, 0.6), size: this.size[i] * 0.5, drag: 2.5, gravity: 0.25, bright: 0.5 * k });
        }
      }
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = a.aColor.needsUpdate = a.aParams.needsUpdate = true;
    // Cuando se apaga la última, descansa (no gasta nada hasta el próximo efecto).
    this.active = alive > 0 || this.fresh || this.rockets.length > 0 || this.emitters.length > 0;
  }
}
