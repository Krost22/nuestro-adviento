import * as THREE from 'three';
import { heartShape } from '../scene/kit.js';

const COLORS = ['#ff8fbf', '#e2b955', '#ffffff', '#d63a7a', '#ffc1d9', '#f6d27a', '#ff5f9a', '#fff3c9'];
const rand = (a, b) => a + Math.random() * (b - a);
const _n = new THREE.Vector3();
const _origin = new THREE.Vector3();

// Confeti metalizado con física sencilla: gravedad y aire. Cada papelito frena mucho de cara y casi
// nada de canto, así que planea, se ladea y aletea al caer como uno de verdad.
// Hay tres formas (papelitos, corazones y lentejuelas redondas).
// `surfaceAt(x, z)` dice a qué altura cae en ese punto (una mesa) o null si cae al piso.
export class Confetti {
  constructor(scene, { count = 420, floorY = -7.5, surfaceAt = () => null } = {}) {
    this.floorY = floorY;
    this.surfaceAt = surfaceAt;
    // Papel metalizado: refleja las luces del cuarto y nunca queda del todo oscuro.
    const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.3, metalness: 0.5, envMapIntensity: 2.6 });
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;');
    };
    material.customProgramCacheKey = () => 'confetti-foil';
    const shapes = [
      { geo: new THREE.PlaneGeometry(0.07, 0.11), share: 0.56 },
      { geo: new THREE.ShapeGeometry(heartShape(0.13), 6), share: 0.24 },
      { geo: new THREE.CircleGeometry(0.045, 12), share: 0.2 },
    ];
    this.dummy = new THREE.Object3D();
    this.particles = [];
    this.meshes = shapes.map(({ geo, share }) => {
      const n = Math.round(count * share);
      const mesh = new THREE.InstancedMesh(geo, material, n);
      mesh.frustumCulled = false;
      for (let i = 0; i < n; i++) {
        mesh.setColorAt(i, new THREE.Color(COLORS[(this.particles.length + i * 3) % COLORS.length]));
        this.particles.push({ mesh, index: i, pos: new THREE.Vector3(), vel: new THREE.Vector3(), rot: new THREE.Euler(), spin: new THREE.Vector3(), life: 0, landed: false });
      }
      scene.add(mesh);
      return mesh;
    });
    // Se barajan: cada ráfaga lleva una mezcla de las tres formas.
    for (let i = this.particles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.particles[i], this.particles[j]] = [this.particles[j], this.particles[i]];
    }
    this.next = 0;
    this.rains = [];
    this.active = false;
    this.#hideAll();
  }

  #hideAll() {
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (const p of this.particles) p.mesh.setMatrixAt(p.index, this.dummy.matrix);
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
  }

  #take() {
    const p = this.particles[this.next];
    this.next = (this.next + 1) % this.particles.length;
    p.rot.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    p.spin.set(rand(-7, 7), rand(-7, 7), rand(-7, 7));
    p.life = rand(6, 8.5);
    p.landed = false;
    this.active = true;
    return p;
  }

  // Ráfaga hacia arriba desde un punto.
  burst(origin, { amount = 1, speed = 6, spread = 2.4 } = {}) {
    const n = Math.floor(this.particles.length * Math.min(1, amount));
    for (let i = 0; i < n; i++) {
      const p = this.#take();
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * spread;
      p.pos.copy(origin).add(_n.set(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3));
      p.vel.set(Math.cos(a) * r, speed * rand(0.55, 1.2), Math.sin(a) * r);
    }
  }

  // Cañón de confeti: sale disparado en una dirección.
  cannon(origin, direction, { amount = 0.3, speed = 8, spread = 0.35 } = {}) {
    const n = Math.floor(this.particles.length * Math.min(1, amount));
    for (let i = 0; i < n; i++) {
      const p = this.#take();
      p.pos.copy(origin);
      p.vel.copy(direction).normalize().add(_n.set(rand(-spread, spread), rand(-spread, spread), rand(-spread, spread))).multiplyScalar(speed * rand(0.45, 1.15));
    }
  }

  // Lluvia suave desde arriba durante unos segundos.
  rain(center, { radius = 4, height = 5, amount = 0.6, duration = 3 } = {}) {
    this.rains.push({ center: center.clone(), radius, height, rate: (this.particles.length * amount) / duration, left: duration, acc: 0 });
    this.active = true;
  }

  update(dt, t) {
    if (!this.active) return;
    this.rains = this.rains.filter((r) => {
      r.left -= dt;
      r.acc += r.rate * dt;
      while (r.acc >= 1) {
        r.acc -= 1;
        const p = this.#take();
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * r.radius;
        p.pos.copy(_origin.copy(r.center)).add(_n.set(Math.cos(a) * d, r.height + rand(-0.4, 0.4), Math.sin(a) * d));
        p.vel.set(rand(-0.4, 0.4), rand(-0.6, 0.2), rand(-0.4, 0.4));
      }
      return r.left > 0;
    });

    let alive = this.rains.length;
    const d = this.dummy;
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      d.rotation.copy(p.rot);
      if (!p.landed) {
        // El aire frena mucho de cara y casi nada de canto.
        _n.set(0, 0, 1).applyQuaternion(d.quaternion);
        p.vel.y -= 6.5 * dt;
        p.vel.addScaledVector(_n, -p.vel.dot(_n) * Math.min(1, 5.5 * dt));
        p.vel.multiplyScalar(1 - Math.min(1, 0.55 * dt));
        p.pos.addScaledVector(p.vel, dt);
        p.rot.x += p.spin.x * dt;
        p.rot.y += p.spin.y * dt;
        p.rot.z += p.spin.z * dt;
        const ground = (this.surfaceAt(p.pos.x, p.pos.z) ?? this.floorY) + 0.02 + (p.index % 7) * 0.0015;
        if (p.pos.y <= ground && p.vel.y < 0) {
          p.pos.y = ground;
          p.landed = true;
          p.rot.set(-Math.PI / 2, 0, p.rot.z);
        }
      }
      d.position.copy(p.pos);
      d.scale.setScalar(p.life > 0 ? Math.min(1, p.life / 0.6) : 0);
      d.updateMatrix();
      p.mesh.setMatrixAt(p.index, d.matrix);
      if (p.life > 0) alive++;
    }
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
    if (alive === 0) this.active = false;
  }
}
