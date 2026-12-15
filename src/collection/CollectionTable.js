import * as THREE from 'three';
import gsap from 'gsap';
import { COLLECTION, NOVIOS } from '../data/collection.js';
import { buildPiece, modelsOf } from './pieces.js';
import { hasPieceModel } from './pieceModels.js';
import { mesh } from '../scene/kit.js';
import { cachedNumberTag, questionTexture, ginghamTexture } from '../scene/textures.js';
import { FLOOR_Y } from '../scene/room.js';
import { tier } from '../scene/stage.js';
import { drapedCloth } from '../scene/geom.js';
import { fabric, goldMaterial, glassMaterial } from '../scene/pbr.js';
import { YarnThread, withAlong, resample, makePoints } from './yarnThread.js';

// Mesa redonda junto a la ventana, con una base giratoria tipo caja de música.
export const COLLECTION_CENTER = new THREE.Vector3(12.5, 0, -6);
const PLATFORM_TOP = 0.25;
// Las piezas y pedestales se ven un poco más grandes que su tamaño de modelo.
const SLOT_SCALE = 1.25;
// Hacia dónde mira la colección (hacia la cámara que llega desde la mesa principal).
const FACING = -0.58;

// ---------- El hilo rojo entre los muñecos ----------
// Desde el día 1 el hilo sale de la mano del muñeco rojo (ella) y se pierde en la cúpula vacía
// donde llegará el morado (él). El 24 lo encuentra y se le amarra.
const THREAD_R = 0.021;
const Y_TOP = PLATFORM_TOP + 0.105 * SLOT_SCALE + THREAD_R; // el hilo acostado sobre los pedestales
const DOLL_LAT = 0.64; // qué tan lejos del centro está cada muñeco
const MEET_LAT = 0.3; // dónde se encuentran en el final
const MEET_FWD = 0.06;
const HEART_TIP = 2.45; // altura de la punta del corazón de hilo (encima de las cabezas)
const HEART_SIZE = 1.0; // ancho del corazón
const HOLD = 'Jalar el hilo';

// ---------- Los novios ----------
// Comparten un pedestal en el anillo de afuera, entre la matera (día 4) y la casa del balcón (día 5), y el anillo
// está girado para que ese pedestal quede justo al frente, mirando a la cámara (las piezas miran hacia afuera, así
// que a los lados de la mesa se verían de perfil y la casa los taparía). Cada uno tiene su
// cúpula pequeña: él (día 5) a la derecha y ella (día 22) a la izquierda, para que se tomen de la mano.
const PAIR_X = 0.26; // qué tan lejos del centro del pedestal está cada uno
const PAIR_DOME = 0.55; // tamaño de su cúpula comparada con la normal
const OUTER_R = 3.22; // radio del anillo de afuera (15 pedestales contando el de los novios)
const NOVIO_WAITING = { look: 1, lean: 0.5, hold: 0 }; // él solo, mirando hacia la cúpula de ella
const NOVIOS_TOGETHER = { look: 0.25, lean: 1, hold: 1 }; // juntos, de la mano

let domeGeo;
let qTex;
const localRay = new THREE.Ray();
const toLocal = new THREE.Matrix4();
const touchAt = new THREE.Vector3();

let pedestalGeo;
let pedestalMatCache;
const pedestalMat = () => (pedestalMatCache ??= new THREE.MeshPhysicalMaterial({ color: '#fbf1ec', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }));

class Slot {
  // x: corrido a un lado del pedestal · pedestal: si dibuja su pedestal (los novios comparten uno)
  // size: tamaño de la cúpula, el signo de pregunta, el aro de luz y la zona para tocar
  constructor(def, position, rotationY, { x = 0, pedestal = true, size = 1 } = {}) {
    this.def = def;
    this.day = def.day;
    this.state = 'locked';
    this.glow = 0; // brillo extra de la cúpula cerrada (cuando el hilo la "llama")
    this.qHop = 0; // saltito del signo de pregunta
    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = rotationY;

    // Pedestal torneado (con bisel) y filete dorado
    pedestalGeo ??= new THREE.LatheGeometry(
      [[0, 0], [0.53, 0], [0.56, 0.02], [0.56, 0.075], [0.53, 0.1], [0.5, 0.105], [0, 0.105]].map(([r, y]) => new THREE.Vector2(r, y)),
      64
    );
    if (pedestal) {
      this.group.add(mesh(pedestalGeo, pedestalMat(), { receive: true }));
      this.group.add(mesh(new THREE.TorusGeometry(0.53, 0.016, 8, 64), goldMaterial(), { pos: [0, 0.1, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    }
    // Moneda con el número, al frente del pedestal (o al frente de su mitad, si lo comparte)
    const coinFace = new THREE.MeshPhysicalMaterial({ map: cachedNumberTag(def.day), roughness: 0.45, clearcoat: 0.6 });
    const coin = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.016, 40), [goldMaterial(), coinFace, goldMaterial()], { pos: [x * 0.8, 0.112, x ? 0.37 : 0.4], cast: false });
    coin.rotation.y = Math.PI / 2;
    this.group.add(coin);

    // Cúpula de vidrio (con refracción en calidad alta) y su perilla dorada
    domeGeo ??= new THREE.SphereGeometry(0.46, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    this.domeMat = glassMaterial({ thickness: 0.06, roughness: 0.03, opacity: 0.26 });
    this.domeMat.emissive = new THREE.Color('#ff6fae');
    this.domeMat.emissiveIntensity = 0;
    this.dome = new THREE.Group();
    this.dome.position.set(x, 0.1, 0);
    this.dome.scale.setScalar(size);
    this.size = size;
    this.qY = 0.1 + 0.4 * size; // altura del signo de pregunta
    this.qS = 0.38 * size;
    const glassDome = mesh(domeGeo, this.domeMat, { scale: [1, 1.7, 1], cast: false });
    const knob = mesh(new THREE.SphereGeometry(0.05, 16, 12), goldMaterial(), { pos: [0, 0.8, 0], cast: false });
    const rim = mesh(new THREE.TorusGeometry(0.46, 0.014, 8, 64), goldMaterial(), { rot: [Math.PI / 2, 0, 0], cast: false });
    this.dome.add(glassDome, knob, rim);
    this.group.add(this.dome);
    qTex ??= questionTexture();
    // Plano sólido (con recorte) para que se vea a través del vidrio con refracción.
    this.question = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: qTex, color: new THREE.Color(1.3, 1.1, 1.2), alphaTest: 0.35, side: THREE.DoubleSide })
    );
    this.question.scale.setScalar(this.qS);
    this.question.position.set(x, this.qY, 0);
    this.group.add(this.question);

    // La pieza
    this.pieceRoot = new THREE.Group();
    this.pieceRoot.position.set(x, 0.1, 0);
    this.#mountPiece();
    this.group.add(this.pieceRoot);

    // Aro de luz para la animación final
    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.56 * size, 0.035, 8, 40),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.85, 1.3), transparent: true, opacity: 0, depthWrite: false })
    );
    this.ring.rotation.x = Math.PI / 2;
    this.ring.position.set(x, 0.11, 0);
    this.group.add(this.ring);

    // Zona invisible para tocar
    this.hit = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * size, 0.55 * size, 1.6, 12), new THREE.MeshBasicMaterial());
    this.hit.position.set(x, 0.8, 0);
    this.hit.visible = false;
    this.hit.userData.slot = this;
    this.group.add(this.hit);
  }

  // A qué distancia toca el rayo a la pieza de verdad (a la caja que envuelve cada una de sus partes). Infinity si no la toca.
  rayDistance(ray) {
    let best = Infinity;
    this.piece.group.traverseVisible((o) => {
      if (!o.isMesh) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      localRay.copy(ray).applyMatrix4(toLocal.copy(o.matrixWorld).invert());
      if (localRay.intersectBox(o.geometry.boundingBox, touchAt)) best = Math.min(best, touchAt.applyMatrix4(o.matrixWorld).distanceTo(ray.origin));
    });
    return best;
  }

  #mountPiece() {
    this.piece = buildPiece(this.def);
    this.piece.group.traverse((o) => {
      if (o.isMesh && !o.userData.noShadow) o.castShadow = true;
    });
    this.pieceRoot.add(this.piece.group);
  }

  // Cambia la pieza de repuesto por la de verdad (su modelo 3D bajó después de armar la mesa).
  // El estado (escondida, revelándose o a la vista) vive en pieceRoot, así que no se toca.
  rebuildPiece() {
    const old = this.piece.group;
    gsap.killTweensOf(old.scale);
    this.pieceRoot.remove(old); // sin dispose: la de repuesto puede compartir geometrías con otras piezas
    this.#mountPiece();
  }

  // locked = día no abierto · pending = abierto pero aún sin ver · shown = ya revelada
  setState(state) {
    this.state = state;
    const shown = state === 'shown';
    this.dome.visible = !shown;
    this.question.visible = !shown;
    this.dome.position.y = 0.1;
    this.dome.scale.setScalar(this.size);
    this.question.scale.setScalar(this.qS);
    this.pieceRoot.visible = shown;
    this.pieceRoot.scale.setScalar(shown ? 1 : 0.001);
  }

  update(t, speed) {
    if (this.state === 'pending') {
      this.domeMat.emissiveIntensity = 0.35 + 0.35 * Math.sin(t * 4 + this.day) + this.glow;
      this.question.position.y = this.qY + Math.sin(t * 3 + this.day) * 0.05 + this.qHop;
    } else if (this.state === 'locked') {
      this.domeMat.emissiveIntensity = this.glow;
      this.question.position.y = this.qY + Math.sin(t * 1.5 + this.day) * 0.03 + this.qHop;
    }
    if (this.pieceRoot.visible) {
      for (const m of this.piece.lights) m.emissiveIntensity = m.userData.base;
      this.piece.update?.(t, speed);
    }
  }

  reveal() {
    this.state = 'shown';
    this.pieceRoot.visible = true;
    const tl = gsap.timeline();
    tl.to(this.dome.position, { y: 1.5, duration: 0.7, ease: 'power2.in' }, 0)
      .to(this.dome.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: 'power2.in' }, 0.3)
      .to(this.question.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, ease: 'back.in(2)' }, 0)
      .fromTo(this.ring.material, { opacity: 1 }, { opacity: 0, duration: 1.1 }, 0.35)
      .to(this.pieceRoot.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'back.out(2.2)' }, 0.35)
      .fromTo(this.pieceRoot.rotation, { y: -Math.PI }, { y: 0, duration: 0.9, ease: 'power3.out' }, 0.35)
      .set(this.dome, { visible: false })
      .set(this.question, { visible: false });
    return tl;
  }
}

export class CollectionTable {
  constructor(scene, { confetti, fireworks, room, lightFx = null }) {
    this.confetti = confetti;
    this.fireworks = fireworks;
    this.lightFx = lightFx;
    this.room = room;
    this.speed = { value: 1 };
    this.finalePlaying = false;
    this.onCue = null; // (nombre, datos) → para los sonidos

    this.group = new THREE.Group();
    this.group.position.copy(COLLECTION_CENTER);
    scene.add(this.group);
    this.#buildTable();

    // Base giratoria (caja de música)
    this.platform = new THREE.Group();
    this.platform.position.y = 0.0;
    this.group.add(this.platform);
    // Base lacada como una caja de música, con molduras doradas
    const lacquer = new THREE.MeshPhysicalMaterial({ color: '#f3c3d3', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
    const baseGeo = new THREE.LatheGeometry(
      [[0, 0], [4.05, 0], [4.1, 0.04], [4.1, PLATFORM_TOP - 0.05], [4.0, PLATFORM_TOP], [0, PLATFORM_TOP]].map(([r, y]) => new THREE.Vector2(r, y)),
      128
    );
    this.platformMesh = mesh(baseGeo, lacquer, { receive: true });
    this.platform.add(this.platformMesh);
    this.platform.add(mesh(new THREE.TorusGeometry(4.07, 0.045, 10, 160), goldMaterial(), { pos: [0, PLATFORM_TOP - 0.02, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    this.platform.add(mesh(new THREE.TorusGeometry(4.1, 0.03, 8, 160), goldMaterial(), { pos: [0, 0.03, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
    this.platform.add(mesh(new THREE.TorusGeometry(2.52, 0.02, 6, 120), goldMaterial(), { pos: [0, PLATFORM_TOP + 0.004, 0], rot: [Math.PI / 2, 0, 0], cast: false }));

    // Posiciones: los dos muñecos al centro, 14 piezas y el pedestal de los novios en el anillo de afuera
    // y 8 piezas en el de adentro.
    const forward = new THREE.Vector3(Math.sin(FACING), 0, Math.cos(FACING));
    const right = new THREE.Vector3(Math.cos(FACING), 0, -Math.sin(FACING));
    this.F = forward;
    this.R = right;
    const outer = COLLECTION.filter((d) => d.day >= 2 && d.day <= 15);
    const inner = COLLECTION.filter((d) => d.day >= 16 && d.day <= 23);
    // El pesebre (16) y los regalitos (23) cambian de puesto: en el suyo, el pesebre quedaba tapado por la casa del balcón
    [inner[0], inner[7]] = [inner[7], inner[0]];
    this.slots = [];
    const place = (def, pos, rot, options) => {
      const slot = new Slot(def, pos.setY(PLATFORM_TOP), rot, options);
      slot.group.scale.setScalar(SLOT_SCALE);
      this.platform.add(slot.group);
      this.slots.push(slot);
      return slot;
    };
    const PAIR = 'novios';
    const front = outer.findIndex((d) => d.day === 5);
    outer.splice(front, 0, PAIR);
    outer.forEach((def, i) => {
      const a = FACING + ((i - front) / outer.length) * Math.PI * 2;
      const pos = new THREE.Vector3(Math.sin(a) * OUTER_R, 0, Math.cos(a) * OUTER_R);
      if (def !== PAIR) place(def, pos, a);
      // [0] = el novio (a la derecha, con el pedestal) · [1] = la novia (a la izquierda)
      else this.novios = NOVIOS.map((d, k) => place(d, pos.clone(), a, { x: k ? -PAIR_X : PAIR_X, pedestal: !k, size: PAIR_DOME }));
    });
    inner.forEach((def, i) => {
      const a = FACING + Math.PI / inner.length + (i / inner.length) * Math.PI * 2;
      place(def, new THREE.Vector3(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9), a);
    });
    const center = COLLECTION.filter((d) => d.day === 1 || d.day === 24);
    // [0] = rojo (día 1, a la izquierda) · [1] = morado (día 24, a la derecha)
    this.dolls = center.map((def, i) => place(def, right.clone().multiplyScalar(i === 0 ? -DOLL_LAT : DOLL_LAT), FACING));
    // Que puedan inclinarse hacia el otro aunque estén girados.
    this.dolls.forEach((d) => (d.pieceRoot.rotation.order = 'YXZ'));
    this.ringSlots = this.slots.filter((s) => !this.dolls.includes(s)).sort((a, b) => a.day - b.day);
    this.hitTargets = this.slots.map((s) => s.hit);

    this.#buildThread();
  }

  #buildTable() {
    // Columna torneada y pie redondo
    const wood = new THREE.MeshPhysicalMaterial({ color: '#5a3324', roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
    const column = new THREE.LatheGeometry(
      [[0, 0], [2.2, 0], [2.25, 0.12], [1.9, 0.35], [0.7, 0.55], [0.45, 1.2], [0.6, 1.6], [0.38, 2.2], [0.42, 5.4], [0.62, 6.0], [0.5, 6.6], [0.75, 7.0], [0, 7.0]].map(([r, y]) => new THREE.Vector2(r, y)),
      48
    );
    this.group.add(mesh(column, wood, { pos: [0, FLOOR_Y, 0] }));
    // Mantel redondo que cae con pliegues
    const clothMat = fabric('#ffffff', { map: ginghamTexture([1, 1]), sheen: '#ffe3ec', roughness: 0.9, normalScale: 0.5, repeat: 3 });
    clothMat.side = THREE.DoubleSide;
    const cloth = drapedCloth({ width: 9.8, depth: 9.8, radius: 4.9, drop: 1.8, foldSize: 0.9, foldDepth: 0.09, seed: 5 });
    this.group.add(mesh(cloth.top, clothMat, { cast: false, receive: true }));
    this.group.add(mesh(cloth.skirt, clothMat, { receive: true }));

    // Luz de vitrina sobre la colección
    const spot = new THREE.SpotLight('#ffe0c4', 55, 0, 0.6, 0.7, 2);
    spot.position.set(-2, 11, 3);
    spot.target.position.set(0, 0, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.setScalar(tier.shadowSize);
    spot.shadow.radius = 5;
    spot.shadow.bias = -0.0002;
    spot.shadow.normalBias = 0.025;
    this.group.add(spot, spot.target);
    this.shadowLight = spot;
  }

  // ---------- El hilo ----------
  #buildThread() {
    const [red, purple] = this.dolls;
    // Cada uno sostiene el hilo con la mano que da hacia el otro: el rojo con la izquierda, el morado con la derecha.
    red.piece.threadSide = 1;
    purple.piece.threadSide = -1;

    this.thread = new YarnThread({ radius: THREAD_R, samples: 200, color: '#d3242b', sheen: '#ff9c8c', glowColor: '#ff3d6e' });
    this.platform.add(this.thread.group);
    // grow: cuánto ha salido · tie: amarrado a él · heart / bow: formas del final · ripple: ola · knot*: nudos en las muñecas
    this.threadFx = { grow: 0, tie: 0, heart: 0, bow: 0, ripple: 0, rippleAmp: 0, knotA: 0, knotB: 0, bowParts: 0 };
    this.together = false;

    // Nudos en las muñecas
    this.knots = [red, purple].map((slot, i) => {
      const knot = new THREE.Mesh(withAlong(new THREE.TorusGeometry(0.026, 0.0105, 8, 24), i), this.thread.material);
      knot.rotation.x = Math.PI / 2;
      knot.scale.setScalar(0.001);
      knot.castShadow = true;
      slot.piece.hand().add(knot);
      return knot;
    });

    // Moñito del final: el nudo del centro y dos colitas (los lazos los dibuja el mismo hilo)
    this.bowGroup = new THREE.Group();
    this.bowGroup.rotation.y = FACING;
    this.bowGroup.visible = false;
    this.bowGroup.add(new THREE.Mesh(withAlong(new THREE.SphereGeometry(THREAD_R * 2.1, 14, 10), 0.5), this.thread.material));
    for (const s of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0.008),
        new THREE.Vector3(s * 0.045, -0.08, 0.028),
        new THREE.Vector3(s * 0.068, -0.16, 0.014),
        new THREE.Vector3(s * 0.055, -0.23, 0.028),
      ]);
      const tail = new THREE.Mesh(withAlong(new THREE.TubeGeometry(curve, 20, THREAD_R * 0.95, 8), 0.5), this.thread.material);
      tail.castShadow = true;
      this.bowGroup.add(tail);
    }
    this.platform.add(this.bowGroup);

    const n = this.thread.n;
    this.ctrl = { wait: makePoints(14), tied: makePoints(14), mix: makePoints(14), heart: makePoints(81), bow: makePoints(37) };
    this.paths = { rest: makePoints(n), heart: makePoints(n), bow: makePoints(n) };
    this.handA = new THREE.Vector3();
    this.handB = new THREE.Vector3();
    this.knotPos = new THREE.Vector3();
    this.tmp = new THREE.Vector3();
    this.tmp2 = new THREE.Vector3();
  }

  #cue(name, data) {
    this.onCue?.(name, data ?? {});
  }

  // Punto en el espacio de la base: lateral (positivo = hacia el morado), adelante (hacia la cámara) y altura.
  #at(out, lat, fwd, y) {
    return out.set(0, y, 0).addScaledVector(this.R, lat).addScaledVector(this.F, fwd);
  }

  #handLocal(slot, out) {
    slot.piece.hand().getWorldPosition(out);
    return this.platform.worldToLocal(out);
  }

  // En reposo: cae de la mano de ella, se acuesta sobre los pedestales y termina enrollado
  // dentro de la cúpula vacía (tie = 0) o sube a la mano de él (tie = 1).
  #restControls(a, b, tie) {
    const { wait, tied, mix } = this.ctrl;
    const lerp = THREE.MathUtils.lerp;
    const la = a.dot(this.R);
    const fa = a.dot(this.F);
    const head = (C, lb, fb) => {
      const d = Math.sign(lb - la) || 1;
      const front = Math.max(fa, fb) + 0.13;
      C[0].copy(a);
      this.#at(C[1], la + 0.03 * d, fa + 0.03, lerp(a.y, Y_TOP, 0.5));
      this.#at(C[2], la + 0.07 * d, fa + 0.09, Y_TOP + 0.004);
      this.#at(C[3], lerp(la, lb, 0.3), front, Y_TOP);
      this.#at(C[4], lerp(la, lb, 0.52), front + 0.06, Y_TOP);
      return { d, front };
    };
    if (tie < 1 || !b) {
      // El rollito dentro de la cúpula vacía
      const cl = DOLL_LAT - 0.28;
      const cf = 0.1;
      head(wait, cl, cf);
      this.#at(wait[5], DOLL_LAT - 0.54, 0.18, Y_TOP + 0.012); // pasa sobre el borde dorado
      this.#at(wait[6], DOLL_LAT - 0.42, 0.15, Y_TOP);
      for (let k = 0; k < 7; k++) {
        const f = k / 6;
        const ang = 2.8 + f * Math.PI * 2.6;
        const r = lerp(0.1, 0.034, f);
        this.#at(wait[7 + k], cl + Math.cos(ang) * r, cf + Math.sin(ang) * r, Y_TOP);
      }
      if (tie <= 0 || !b) return wait;
    }
    const lb = b.dot(this.R);
    const fb = b.dot(this.F);
    const { d, front } = head(tied, lb, fb);
    this.#at(tied[5], lerp(la, lb, 0.72), front, Y_TOP);
    this.#at(tied[6], lb - 0.07 * d, fb + 0.09, Y_TOP + 0.004);
    const e = [0.12, 0.3, 0.5, 0.68, 0.84, 0.95];
    for (let k = 0; k < 6; k++) this.#at(tied[7 + k], lerp(lb - 0.07 * d, lb - 0.015 * d, e[k]), lerp(fb + 0.09, fb + 0.02, e[k]), lerp(Y_TOP, b.y, e[k]));
    tied[13].copy(b);
    if (tie >= 1) return tied;
    // Buscándolo: la punta se levanta, viaja y llega a su mano
    for (let i = 0; i < 14; i++) {
      mix[i].lerpVectors(wait[i], tied[i], tie);
      if (i >= 5) mix[i].y += Math.sin(Math.PI * tie) * 0.34 * ((i - 4) / 9);
    }
    return mix;
  }

  // El corazón en el aire: sube desde la mano de ella hasta la punta, da toda la vuelta y baja a la mano de él.
  #heartControls(a, b) {
    const H = this.ctrl.heart;
    const s = HEART_SIZE / 32;
    // A la misma profundidad que sus manos: los hilos suben derechito, como el de un globo.
    const fwd = (a.dot(this.F) + b.dot(this.F)) / 2 + 0.04;
    const tip = this.#at(this.tmp, 0, fwd, HEART_TIP);
    const below = this.tmp2;
    let k = 0;
    H[k++].copy(a);
    this.#at(below, -0.035, fwd, HEART_TIP - 0.3);
    for (const f of [0.35, 0.7]) H[k++].lerpVectors(a, below, f).addScaledVector(this.R, -0.1 * Math.sin(Math.PI * f));
    H[k++].copy(below);
    H[k++].copy(tip);
    for (let i = 1; i <= 72; i++) {
      const t = Math.PI + (i / 72) * Math.PI * 2; // lóbulo izquierdo, hendidura, lóbulo derecho, punta
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      this.#at(H[k++], x * s, fwd, HEART_TIP + (y + 17) * s);
    }
    this.#at(below, 0.035, fwd, HEART_TIP - 0.3);
    H[k++].copy(below);
    for (const f of [0.3, 0.65]) H[k++].lerpVectors(below, b, f).addScaledVector(this.R, 0.1 * Math.sin(Math.PI * f));
    H[k++].copy(b);
    return H;
  }

  // El moñito entre los dos: de su mano al nudo, lazo izquierdo, lazo derecho y a la mano de él.
  #bowControls(a, b, K) {
    const C = this.ctrl.bow;
    const w = 0.17;
    const h = 0.13;
    let k = 0;
    C[k++].copy(a);
    C[k].lerpVectors(a, K, 0.5);
    C[k++].y -= 0.03;
    C[k++].copy(K);
    for (const side of [-1, 1]) {
      for (let i = 1; i < 16; i++) {
        const ph = (i / 16) * Math.PI * 2;
        const open = (1 - Math.cos(ph)) / 2;
        C[k++]
          .copy(K)
          .addScaledVector(this.R, side * w * open)
          .addScaledVector(this.F, 0.025 * Math.sin(ph))
          .setY(K.y + h * (Math.sin(ph) * 0.5 + 0.14 * open));
      }
      C[k++].copy(K);
    }
    C[k].lerpVectors(K, b, 0.5);
    C[k++].y -= 0.03;
    C[k++].copy(b);
    return C;
  }

  #knotPoint(a, b, out) {
    return this.#at(out, (a.dot(this.R) + b.dot(this.R)) / 2, Math.max(a.dot(this.F), b.dot(this.F)) + 0.17, Math.max(a.y, b.y) + 0.08);
  }

  #updateThread() {
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    const on = red.state === 'shown';
    this.thread.group.visible = on;
    this.knots[0].scale.setScalar(on ? Math.max(0.001, fx.knotA) : 0.001);
    this.knots[1].scale.setScalar(on && purple.state === 'shown' ? Math.max(0.001, fx.knotB) : 0.001);
    this.bowGroup.visible = on && fx.bowParts > 0.01;
    if (!on) return;

    red.group.updateMatrixWorld(true);
    purple.group.updateMatrixWorld(true);
    const a = this.#handLocal(red, this.handA);
    const hasB = purple.state === 'shown';
    const b = hasB ? this.#handLocal(purple, this.handB) : null;
    const out = this.thread.points;
    const n = out.length;

    let src = resample(this.#restControls(a, b, hasB ? fx.tie : 0), this.paths.rest);
    if (hasB && fx.heart > 0) {
      const heart = resample(this.#heartControls(a, b), this.paths.heart);
      // Sube primero el medio del hilo y después el resto
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const m = THREE.MathUtils.smoothstep(fx.heart * 1.7 - 0.7 * Math.abs(f - 0.5) * 2, 0, 1);
        out[i].lerpVectors(src[i], heart[i], m);
      }
      src = out;
    }
    if (hasB && (fx.bow > 0 || fx.bowParts > 0)) {
      this.#knotPoint(a, b, this.knotPos);
      if (fx.bow > 0) {
        const bow = resample(this.#bowControls(a, b, this.knotPos), this.paths.bow);
        for (let i = 0; i < n; i++) out[i].lerpVectors(src[i], bow[i], fx.bow);
        src = out;
      }
      this.bowGroup.position.copy(this.knotPos);
      this.bowGroup.scale.setScalar(Math.max(0.001, fx.bowParts));
    }
    if (src !== out) for (let i = 0; i < n; i++) out[i].copy(src[i]);

    // La ola que recorre el hilo cuando uno de los dos lo jala
    if (fx.rippleAmp > 0) {
      for (let i = 1; i < n - 1; i++) {
        const f = i / (n - 1);
        const d = (f - fx.ripple) / 0.075;
        const g = Math.exp(-d * d) * Math.min(1, f / 0.05, (1 - f) / 0.05) * fx.rippleAmp;
        if (g < 0.002) continue;
        out[i].y += 0.13 * g;
        out[i].addScaledVector(this.F, 0.04 * g * Math.sin(d * 2.4));
      }
    }
    this.thread.build();
    this.thread.setVisibleFraction(fx.grow);
  }

  #sparkle(worldPos, color, count = 24, speed = 0.9) {
    this.fireworks.sparkle(worldPos, new THREE.Color(color), count, speed);
  }

  #platformWorld(local) {
    return this.platform.localToWorld(local.clone());
  }

  // La cúpula vacía responde (alguien va a llegar): brilla y el signo de pregunta salta.
  #domeHope(slot, k = 1) {
    gsap.fromTo(slot, { glow: 0.55 * k }, { glow: 0, duration: 1.9, ease: 'power2.out', overwrite: 'auto' });
    gsap.fromTo(slot, { qHop: 0.16 * k }, { qHop: 0, duration: 0.9, ease: 'bounce.out', overwrite: 'auto' });
    this.#sparkle(slot.group.localToWorld(new THREE.Vector3(0, 0.45, 0)), '#ff9ec4', Math.round(18 * k), 0.6);
    this.#cue('hope', { slot });
  }

  #updateLabels() {
    const on = this.dolls[0].state === 'shown';
    for (const d of this.dolls) d.piece.label = on ? HOLD : 'Saludar';
  }

  #meetX() {
    return (DOLL_LAT - MEET_LAT) / SLOT_SCALE;
  }

  // Dónde están parados: en su pedestal, o juntos (después del gran final).
  #placeDolls(together) {
    const [red, purple] = this.dolls;
    const x = together ? this.#meetX() : 0;
    const z = together ? MEET_FWD / SLOT_SCALE : 0;
    red.pieceRoot.position.set(x, 0.1, z);
    purple.pieceRoot.position.set(-x, 0.1, z);
    for (const d of this.dolls) {
      d.pieceRoot.rotation.z = 0;
      d.piece.facing.rotation.y = 0;
    }
  }

  // Día 1: el hilo sale de su mano y se pierde en la cúpula vacía.
  #growThread() {
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    this.growTl?.kill();
    fx.grow = 0;
    fx.knotA = 0;
    this.growTl = gsap
      .timeline({ delay: 0.85 })
      .to(fx, { knotA: 1, duration: 0.35, ease: 'back.out(3)' })
      .call(() => this.#cue('unspool', { slot: red }))
      .to(fx, { grow: 1, duration: 1.9, ease: 'power1.inOut' }, '<0.1')
      .call(() => {
        if (purple.state !== 'shown') this.#domeHope(purple, 0.8);
        this.#updateLabels();
      });
  }

  // Día 24: el hilo lo encuentra y se le amarra; se saludan.
  #tieThread() {
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    if (red.state !== 'shown') {
      fx.tie = 1;
      return;
    }
    this.tieTl?.kill();
    fx.tie = 0;
    fx.knotB = 0;
    this.tieTl = gsap
      .timeline({ delay: 1.25 })
      .call(() => this.#cue('find', { slot: purple }))
      .to(fx, { tie: 1, duration: 1.6, ease: 'power2.inOut' })
      .to(fx, { knotB: 1, duration: 0.4, ease: 'back.out(3)' })
      .call(() => {
        this.#sparkle(this.#platformWorld(this.handB), '#ffd27a', 26, 0.8);
        this.#cue('tie', { slot: purple });
      })
      .call(() => (red.piece.turn(1.05, 0.45), purple.piece.turn(-1.05, 0.45)), null, '+=0.3')
      .call(
        () => {
          red.piece.wave();
          purple.piece.wave();
          this.#cue('hello', { slot: purple });
        },
        null,
        '+=0.35'
      )
      .call(() => (red.piece.turn(0, 0.6), purple.piece.turn(0, 0.6)), null, '+=1.8');
  }

  // ---------- Los novios ----------
  // Cómo se paran según quién ha llegado: él solo mira hacia la cúpula de ella; juntos, se toman de la mano.
  #poseNovios() {
    const [groom, bride] = this.novios;
    const gp = groom.piece.pose;
    const bp = bride.piece.pose;
    if (!gp || !bp) return;
    gsap.killTweensOf([gp, bp]);
    const both = groom.state === 'shown' && bride.state === 'shown';
    const rest = { look: 0, hold: 0, lean: 0 };
    Object.assign(gp, both ? NOVIOS_TOGETHER : groom.state === 'shown' ? NOVIO_WAITING : rest);
    Object.assign(bp, both ? NOVIOS_TOGETHER : rest);
  }

  // Al aparecer uno de los dos (después de que sube su cúpula)
  #noviosArrive(slot) {
    const [groom, bride] = this.novios;
    const gp = groom.piece.pose;
    const bp = bride.piece.pose;
    if (!gp || !bp) return;
    const other = slot === groom ? bride : groom;
    if (other.state !== 'shown') {
      // Él llega solo y se queda mirando la cúpula de ella: alguien va a llegar
      if (slot === groom) {
        gsap.to(gp, { ...NOVIO_WAITING, duration: 0.9, delay: 1.3, ease: 'power2.inOut' });
        gsap.delayedCall(2.1, () => bride.state !== 'shown' && this.#domeHope(bride, 0.7));
      }
      return;
    }
    // Llega el que faltaba: se voltean a mirarse, se toman de la mano y ladean la cabeza
    gsap
      .timeline({ delay: 1.3 })
      .to([gp, bp], { look: 1, lean: 0.4, hold: 0, duration: 0.6, ease: 'power2.inOut' })
      .call(() => this.#cue('hello', { slot: bride }))
      .to([gp, bp], { hold: 1, duration: 0.7, ease: 'power2.inOut' }, '+=0.25')
      .call(() => {
        this.#sparkle(groom.group.localToWorld(new THREE.Vector3(0, 0.45, 0.12)), '#ffd27a', 22, 0.6);
        this.#cue('tie', { slot: bride });
      })
      .to([gp, bp], { look: NOVIOS_TOGETHER.look, lean: 1, duration: 0.9, ease: 'power2.inOut' }, '+=0.3');
  }

  // Al tocar a uno de los novios: su pareja reacciona (o, si ella aún no llega, su cúpula brilla).
  #noviosTap(slot) {
    const [groom, bride] = this.novios;
    const other = slot === groom ? bride : groom;
    const op = other.piece.pose;
    if (other.state !== 'shown') {
      if (slot === groom) gsap.delayedCall(0.5, () => this.#domeHope(bride, 0.8));
      return;
    }
    if (!op) return;
    gsap.killTweensOf(op, 'lean,bounce');
    gsap
      .timeline({ delay: 0.45 })
      .to(op, { lean: 1.6, bounce: 0.05, duration: 0.25, ease: 'power2.out' })
      .to(op, { bounce: 0, duration: 0.3, ease: 'bounce.out' })
      .to(op, { lean: 1, duration: 0.7, ease: 'power2.inOut' }, '+=0.5');
  }

  // Al tocar a uno de los muñecos: jala el hilo, una ola lo recorre y el otro se voltea a saludar.
  // Devuelve true si el toque era de un muñeco (los novios hacen su gesto normal: devuelve false).
  tapSlot(slot) {
    if (this.novios.includes(slot)) {
      if (!this.finalePlaying) this.#noviosTap(slot);
      return false;
    }
    if (!this.dolls.includes(slot)) return false;
    if (this.finalePlaying) return true;
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    if (red.state !== 'shown' || fx.grow < 1 || this.dollBusy) {
      slot.piece.wave();
      slot.piece.hop(0.1);
      this.#cue('hello', { slot });
      return true;
    }
    const other = slot === red ? purple : red;
    const fromRed = slot === red;
    const travel = 1.05;
    this.dollBusy = true;
    slot.piece.pull();
    this.#cue('tug', { slot });
    gsap
      .timeline({ onComplete: () => (this.dollBusy = false) })
      .set(fx, { rippleAmp: 1, ripple: fromRed ? -0.05 : 1.05 }, 0.16)
      .call(() => this.#cue('ripple', { from: slot, to: other, duration: travel }), null, 0.16)
      .to(fx, { ripple: fromRed ? 1.05 : -0.05, duration: travel, ease: 'sine.inOut' }, 0.16)
      .set(fx, { rippleAmp: 0 })
      .call(() => this.#answer(other, slot), null, 0.16 + travel - 0.15)
      .to({}, { duration: 1.6 });
    return true;
  }

  #answer(other, from) {
    if (other.state !== 'shown') {
      this.#domeHope(other);
      return;
    }
    // Se voltea hacia el que jaló y lo saluda
    const toward = other === this.dolls[1] ? -1.05 : 1.05;
    other.piece.turn(toward, 0.4);
    gsap.delayedCall(0.25, () => {
      other.piece.wave();
      this.#cue('hello', { slot: other });
    });
    gsap.delayedCall(0.7, () => from.piece.hop(0.08));
    gsap.delayedCall(1.95, () => other.piece.turn(0, 0.6));
  }

  // Pose de cámara para ver la colección completa.
  cameraPose(camera) {
    const target = COLLECTION_CENTER.clone().add(new THREE.Vector3(0, 0.9, 0));
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = THREE.MathUtils.clamp(10.4 / 2 / Math.tan(hfov / 2), 9.5, 18);
    // En celular vertical se mira más desde arriba para que quepa el círculo completo.
    const elev = camera.aspect < 0.8 ? 0.85 : 0.56;
    const dir = new THREE.Vector3(Math.sin(FACING) * Math.cos(elev), Math.sin(elev), Math.cos(FACING) * Math.cos(elev));
    return { position: target.clone().addScaledVector(dir, dist), target };
  }

  slotWorld(slot) {
    return slot.group.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.8, 0));
  }

  // Estados según los días abiertos y las piezas ya vistas.
  // together: después del gran final los muñecos se quedan juntos, amarrados con el moñito.
  sync(opened, seen, { together = false } = {}) {
    this.opened = opened;
    for (const s of this.slots) {
      s.setState(!opened.has(s.day) ? 'locked' : seen.has(s.day) ? 'shown' : 'pending');
      s.piece.sync?.(opened); // (al pesebre le llega el Niño el 24)
    }
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    const redHere = red.state === 'shown';
    const both = redHere && purple.state === 'shown';
    this.growTl?.kill();
    this.tieTl?.kill();
    fx.grow = fx.knotA = redHere ? 1 : 0;
    fx.tie = fx.knotB = purple.state === 'shown' ? 1 : 0;
    fx.heart = 0;
    this.together = together && both;
    fx.bow = fx.bowParts = this.together ? 1 : 0;
    this.thread.uniforms.uGlow.value = this.together ? 0.14 : 0.08;
    this.#placeDolls(this.together);
    this.#updateLabels();
    this.#poseNovios();
  }

  // Las piezas que se armaron de repuesto porque su modelo no había bajado (un día que se abrió después de cargar
  // la página, como con el menú de prueba) se cambian por la de verdad si su modelo ya está.
  // Los muñecos no entran: se cargan siempre al empezar y tienen el hilo amarrado a la mano.
  refreshPieces() {
    const ready = this.slots.filter((s) => s.piece.fallback && !this.dolls.includes(s) && modelsOf(s.def).every(hasPieceModel));
    for (const s of ready) {
      s.rebuildPiece();
      if (this.opened) s.piece.sync?.(this.opened);
    }
    if (ready.some((s) => this.novios.includes(s))) this.#poseNovios();
    return ready.length;
  }

  get pendingDays() {
    return this.slots.filter((s) => s.state === 'pending').map((s) => s.day);
  }

  get isComplete() {
    return this.slots.every((s) => s.state === 'shown');
  }

  // Revela una por una las piezas nuevas. Devuelve los días revelados.
  async revealPending(onEach) {
    const pending = this.slots.filter((s) => s.state === 'pending').sort((a, b) => a.day - b.day);
    // Si hay muchas (por ejemplo, días atrasados), se encadenan más rápido.
    const quick = pending.length > 3;
    let last;
    for (const slot of pending) {
      last = slot.reveal();
      if (slot === this.dolls[0]) this.#growThread();
      else if (slot === this.dolls[1]) this.#tieThread();
      else if (this.novios.includes(slot)) this.#noviosArrive(slot);
      setTimeout(() => {
        this.confetti.burst(this.slotWorld(slot), { amount: quick ? 0.08 : 0.25, speed: 3.2, spread: 1.0 });
        // La pieza aparece dentro de un remolino de chispas, con una onda de luz en la base.
        const base = slot.group.getWorldPosition(new THREE.Vector3());
        this.fireworks.spiral(base.clone().add(new THREE.Vector3(0, 0.15, 0)), { radius: 0.6, height: 1.5, duration: 0.9, rate: quick ? 50 : 110, color: new THREE.Color('#ffc9dc') });
        this.lightFx?.ring(base.clone().add(new THREE.Vector3(0, 0.03, 0)), { radius: 1.5, duration: 0.9, color: '#ffb8d2' });
      }, 400);
      onEach?.(slot);
      if (quick) await new Promise((r) => setTimeout(r, 420));
      else {
        await last;
        await new Promise((r) => setTimeout(r, 250));
      }
    }
    if (last) await last;
    // Si el hilo está saliendo o amarrándose (días 1 y 24), se espera a que termine
    // antes de seguir (por ejemplo, antes del gran final).
    const finished = (tl) =>
      tl && tl.progress() < 1
        ? new Promise((resolve) => {
            tl.eventCallback('onComplete', resolve);
            setTimeout(resolve, (tl.delay() + tl.totalDuration()) * 1000 + 400); // por si se cancela
          })
        : null;
    await Promise.all([finished(this.growTl), finished(this.tieTl)]);
    return pending.map((s) => s.day);
  }

  // Qué pieza está debajo del dedo. Las zonas para tocar son cilindros altos: mirando la mesa de lado, las de adelante
  // tapan a las del anillo de adentro. Si el dedo cruza varias, gana la pieza que de verdad toca (o la primera, si ninguna).
  pickSlot(raycaster) {
    const hits = raycaster.intersectObjects(this.hitTargets, false);
    if (hits.length < 2) return hits[0]?.object.userData.slot ?? null;
    let best = null;
    let bestD = Infinity;
    for (const h of hits) {
      const slot = h.object.userData.slot;
      // (las que siguen cerradas son una cúpula, y los muñecos se mueven con huesos: para ellos vale su cilindro)
      const d = slot.state === 'locked' || this.dolls.includes(slot) ? h.distance : slot.rayDistance(raycaster.ray);
      if (d < bestD) {
        bestD = d;
        best = slot;
      }
    }
    return best ?? hits[0].object.userData.slot;
  }

  // Cámara cercana para el reencuentro: los muñecos de cuerpo entero y el corazón de hilo encima.
  closeUpPose(camera) {
    const target = COLLECTION_CENTER.clone().add(new THREE.Vector3(0, 1.95, 0));
    const dist = camera.aspect < 0.8 ? 7.8 : 5.2;
    const elev = 0.42;
    const yaw = FACING + 0.3; // un poco de lado para que se vea con profundidad
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev));
    return { position: target.clone().addScaledVector(dir, dist), target };
  }

  // Al tocar la base: da una vuelta completa como caja de música (y todo se acelera un rato).
  spinPlatform() {
    if (this.finalePlaying || this.platformSpinning) return;
    this.platformSpinning = true;
    gsap.to(this.platform.rotation, { y: `+=${Math.PI * 2}`, duration: 3.4, ease: 'power2.inOut', onComplete: () => (this.platformSpinning = false) });
    gsap.fromTo(this.speed, { value: 3 }, { value: 1, duration: 3.4, ease: 'power2.out' });
  }

  // La gran animación final: todas las piezas juntas y el reencuentro de los muñecos.
  // onCloseUp / onWide: para que la cámara se acerque a los muñecos y luego vuelva.
  // onCue(nombre, datos): avisa cada momento clave (para el sonido).
  playFinale({ onCloseUp, onWide, onCue } = {}) {
    if (this.finalePlaying) return Promise.resolve();
    this.finalePlaying = true;
    const cue = (name, data) => (onCue ?? this.onCue)?.(name, data ?? {});
    const [red, purple] = this.dolls;
    const fx = this.threadFx;
    const glow = this.thread.uniforms.uGlow;
    // Lo que estuviera a medias (el hilo saliendo o amarrándose) se termina de una vez.
    this.growTl?.progress(1, true);
    this.tieTl?.progress(1, true);
    fx.grow = fx.knotA = fx.tie = fx.knotB = 1;
    fx.heart = 0;
    // Si la base estaba girando, se deja derecha antes de empezar (el encuadre del final depende de eso).
    gsap.killTweensOf(this.platform.rotation);
    this.platformSpinning = false;
    this.platform.rotation.y = Math.round(this.platform.rotation.y / (Math.PI * 2)) * Math.PI * 2;
    const tl = (this.finaleTl = gsap.timeline());
    const level = { k: this.room.lightLevel };
    const setLevel = () => this.room.setLightLevel(level.k);

    // 1. Se apagan las luces del cuarto y la base empieza a girar.
    tl.to(level, { k: 0.22, duration: 1.6, ease: 'power2.inOut', onUpdate: setLevel }, 0);
    tl.to(this.speed, { value: 4, duration: 2 }, 1);
    // (Si ya estaban juntos de una vez anterior, se desamarran y vuelven a su lugar.)
    if (this.together) {
      this.together = false;
      tl.to(fx, { bowParts: 0, duration: 0.3 }, 0);
      tl.to(fx, { bow: 0, duration: 1.2, ease: 'power2.inOut' }, 0.1);
      tl.call(() => (red.piece.turn(-Math.PI / 2, 0.35), purple.piece.turn(Math.PI / 2, 0.35), red.piece.walk(true), purple.piece.walk(true)), null, 0.1);
      tl.to([red.pieceRoot.position, purple.pieceRoot.position], { x: 0, z: 0, duration: 1.2, ease: 'sine.inOut' }, 0.3);
      tl.call(() => (red.piece.walk(false), purple.piece.walk(false), red.piece.turn(0, 0.4), purple.piece.turn(0, 0.4)), null, 1.45);
      tl.to(glow, { value: 0.08, duration: 1 }, 0);
    }

    // 2. Ola: cada pieza salta, se enciende y se queda brillando.
    this.ringSlots.forEach((s, i) => {
      const at = 1.6 + i * 0.24;
      tl.call(() => cue('wave', { index: i, slot: s }), null, at);
      tl.to(s.pieceRoot.position, { y: 0.55, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1 }, at);
      tl.to(s.pieceRoot.rotation, { y: `+=${Math.PI * 2}`, duration: 0.6, ease: 'power2.inOut' }, at);
      tl.fromTo(s.ring.material, { opacity: 0 }, { opacity: 1, duration: 0.2 }, at);
      for (const m of s.piece.lights) tl.to(m.userData, { base: Math.max(2.5, m.userData.base * 3), duration: 0.4 }, at);
    });

    // 3. Los muñecos se voltean el uno hacia el otro y caminan hasta encontrarse.
    const meet = 1.6 + this.ringSlots.length * 0.24 + 0.4;
    // La base da una vuelta completa y se detiene justo antes del encuentro.
    tl.to(this.platform.rotation, { y: `+=${Math.PI * 2}`, duration: meet - 1.3, ease: 'sine.inOut' }, 0.6);
    if (onCloseUp) tl.call(onCloseUp, null, meet - 0.6);
    const walkTime = 1.6;
    const mx = this.#meetX();
    const mz = MEET_FWD / SLOT_SCALE;
    tl.call(() => (red.piece.turn(Math.PI / 2, 0.45), purple.piece.turn(-Math.PI / 2, 0.45)), null, meet);
    tl.call(
      () => {
        red.piece.walk(true);
        purple.piece.walk(true);
        cue('walk', { duration: walkTime });
      },
      null,
      meet + 0.3
    );
    tl.to(red.pieceRoot.position, { x: mx, z: mz, duration: walkTime, ease: 'sine.inOut' }, meet + 0.3);
    tl.to(purple.pieceRoot.position, { x: -mx, z: mz, duration: walkTime, ease: 'sine.inOut' }, meet + 0.3);
    tl.call(() => (red.piece.walk(false), purple.piece.walk(false)), null, meet + 0.3 + walkTime - 0.25);
    // Se saludan, felices de verse
    const hello = meet + 2.1;
    tl.call(
      () => {
        red.piece.wave();
        purple.piece.wave();
        cue('hello', { slot: purple });
      },
      null,
      hello
    );
    tl.fromTo([red.ring.material, purple.ring.material], { opacity: 0 }, { opacity: 1, duration: 0.3 }, hello);

    // 4. El hilo se levanta y forma un corazón brillante en el aire.
    const rise = hello + 1.1;
    tl.call(() => cue('rise'), null, rise);
    tl.to(fx, { heart: 1, duration: 2.4, ease: 'power2.inOut' }, rise);
    tl.to(glow, { value: 1.15, duration: 2.4, ease: 'power1.in' }, rise);
    tl.call(
      () => {
        this.#sparkle(this.#platformWorld(this.#at(new THREE.Vector3(), 0, -0.08, HEART_TIP + 0.5)), '#ff7aa8', 46, 1.1);
        cue('heart');
      },
      null,
      rise + 2.3
    );

    // 5. Un pulso de luz viaja por el hilo, de ella hacia él.
    const pulse = rise + 2.8;
    const pulseTime = 2.1;
    tl.to(glow, { value: 0.4, duration: 0.5, ease: 'power1.inOut' }, pulse - 0.45);
    tl.call(() => cue('pulse', { from: red, to: purple, duration: pulseTime }), null, pulse);
    tl.fromTo(this.thread.uniforms.uPulse, { value: -0.08 }, { value: 1.08, duration: pulseTime, ease: 'sine.inOut' }, pulse);
    tl.call(() => this.#sparkle(this.#platformWorld(this.handB), '#ffd27a', 28, 0.9), null, pulse + pulseTime - 0.15);

    // 6. El corazón baja y se amarra en un moñito entre los dos.
    const tie = pulse + pulseTime + 0.3;
    tl.call(() => (red.piece.turn(0, 0.8), purple.piece.turn(0, 0.8)), null, tie);
    tl.to(fx, { bow: 1, duration: 2, ease: 'power3.inOut' }, tie);
    tl.to(glow, { value: 0.3, duration: 2 }, tie);
    tl.to(fx, { bowParts: 1, duration: 0.5, ease: 'back.out(2.5)' }, tie + 1.75);
    tl.call(
      () => {
        this.#sparkle(this.#platformWorld(this.knotPos), '#ffd27a', 32, 0.8);
        cue('bow');
      },
      null,
      tie + 1.8
    );
    // Juntan las cabecitas
    tl.to(red.pieceRoot.rotation, { z: -0.075, duration: 0.6, ease: 'power2.inOut' }, tie + 2.4);
    tl.to(purple.pieceRoot.rotation, { z: 0.075, duration: 0.6, ease: 'power2.inOut' }, tie + 2.4);
    tl.call(() => cue('touch'), null, tie + 2.75);

    // 7. Fuegos artificiales alrededor de la mesa y confeti.
    for (let k = 0; k < 10; k++) {
      tl.call(
        () => {
          const a2 = Math.random() * Math.PI * 2;
          const from = COLLECTION_CENTER.clone().add(new THREE.Vector3(Math.sin(a2) * 3.4, 0.4, Math.cos(a2) * 3.4));
          // Cada cohete estalla distinto; dos de ellos abren un corazón en el cielo.
          const type = ['peony', 'ring', 'willow', 'heart', 'chrys', 'double', 'ring', 'heart', 'willow', 'peony'][k];
          const fuse = this.fireworks.launch(from, 3 + Math.random() * 2, { type });
          cue('launch', { from, fuse });
        },
        null,
        tie + 2.3 + k * 0.42
      );
    }
    tl.call(
      () => {
        const c = COLLECTION_CENTER;
        this.confetti.burst(c.clone().add(new THREE.Vector3(0, 1.2, 0)), { amount: 0.5, speed: 6, spread: 3 });
        // Dos cañones de confeti desde los lados y una lluvia suave que sigue cayendo.
        for (const s of [-1, 1]) this.confetti.cannon(c.clone().add(new THREE.Vector3(s * 4.2, 0.4, 2.5)), new THREE.Vector3(-s * 0.55, 1, -0.3), { amount: 0.2, speed: 9 });
        this.confetti.rain(c, { radius: 4, height: 6, amount: 0.5, duration: 3 });
        this.lightFx?.ring(c.clone().add(new THREE.Vector3(0, 0.28, 0)), { radius: 5, duration: 1.6, color: '#ffc0d8' });
      },
      null,
      tie + 4.6
    );
    tl.call(() => cue('confetti'), null, tie + 4.6);

    // 8. Todo vuelve a la calma; ellos se quedan juntos, amarrados.
    const end = tie + 5.8;
    if (onWide) tl.call(onWide, null, end - 1.6);
    tl.to([red.pieceRoot.rotation, purple.pieceRoot.rotation], { z: 0, duration: 0.8, ease: 'power2.inOut' }, end - 1);
    tl.call(() => cue('end'), null, end);
    tl.to(this.speed, { value: 1, duration: 2 }, end);
    tl.to(this.slots.map((s) => s.ring.material), { opacity: 0, duration: 1.5 }, end);
    for (const s of this.slots) for (const m of s.piece.lights) tl.to(m.userData, { base: m.userData.base, duration: 1.5 }, end);
    tl.to(level, { k: 1, duration: 2.2, ease: 'power2.inOut', onUpdate: setLevel }, end);
    tl.to(glow, { value: 0.14, duration: 1.5 }, end);

    return tl.then(() => {
      this.finalePlaying = false;
      this.together = true;
    });
  }

  update(t) {
    for (const s of this.slots) s.update(t, this.speed.value);
    this.#updateThread();
  }
}
