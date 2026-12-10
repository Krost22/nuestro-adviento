import './style.css';
import * as THREE from 'three';
import gsap from 'gsap';
import { createStage } from './scene/stage.js';
import { isMobile } from './scene/quality.js';
import { createRoom, FLOOR_Y, ROOM } from './scene/room.js';
import { GiftBox } from './box/GiftBox.js';
import { Confetti } from './fx/confetti.js';
import { Fireworks } from './fx/fireworks.js';
import { LightFx } from './fx/lightfx.js';
import { fxTime } from './fx/atlas.js';
import { CollectionTable, COLLECTION_CENTER } from './collection/CollectionTable.js';
import { createCalendar } from './calendar/calendar.js';
import { dayData } from './data/days.js';
import { COLLECTION, NOVIOS } from './data/collection.js';
import { createHud } from './ui/hud.js';
import { createDebug } from './ui/debug.js';
import { createPlayer } from './ui/player.js';
import { Interactions } from './scene/interactions.js';
import { createKeepsakes, KEEPSAKE_MODELS } from './scene/keepsakes.js';
import { AudioEngine } from './audio/engine.js';
import { preloadDolls } from './collection/dolls.js';
import { preloadPieceModels } from './collection/pieceModels.js';
import { modelsOf } from './collection/pieces.js';

// Sonido de cada pieza de la colección al tocarla (nombres de audio/engine.js)
const PIECE_SOUNDS = {
  yarnDoll: 'boop',
  house: 'windowsOn',
  cat: 'meow',
  dog: 'bark',
  lamp: 'flicker',
  palm: 'gust',
  candles: 'flare',
  clockTower: 'dong',
  arcade: 'chiptune',
  boat: 'waves',
  bench: 'heartbeat',
  lighthouse: 'foghorn',
  ferrisWheel: 'carnival',
  nativity: 'angelic',
  gingerHouse: 'crunch',
  miniTree: 'sparkleUp',
  carousel: 'carousel',
  heart: 'chord',
  gifts: 'rattle',
  candyCottage: 'crunch',
  mintTree: 'sparkleUp',
  giftPile: 'rattle',
  loveBottle: 'bottle',
  flowerBear: 'bloom',
  nameBaubles: 'baubles',
  smileCactus: 'giggle',
  initialsCactus: 'blossom',
  coupleWatches: 'heartSend',
  knitKirby: 'inflate',
  groguPlush: 'levitate',
  groom: 'dance',
  bride: 'blossom',
};
// Las manillas suenan distinto según su gesto.
const soundOf = (def) => (def.type === 'bracelets' ? (def.options?.gesture === 'spin' ? 'charm' : 'heartbeat') : PIECE_SOUNDS[def.type] ?? 'boop');

// Lentes de cada vista. near / far: zona que siempre se ve nítida delante y detrás del punto de enfoque;
// range: qué tanto tarda en desenfocarse después; bokeh: tamaño del desenfoque.
const LENS = {
  boxClosed: { range: 6.5, bokeh: 2.6, near: 2.6, far: 2.4 }, // la caja cerrada y la decoración de la mesa
  boxOpen: { range: 5.5, bokeh: 2.4, near: 3.2, far: 3.0 }, // todas las cajitas (y la tapa atrás)
  gift: { range: 2.0, bokeh: 3.4, near: 0.5, far: 0.5 }, // de cerca a un regalo
  collection: { range: 4.5, bokeh: 3.2, near: 6.0, far: 5.0 }, // la mesa redonda completa, de borde a borde
  closeUp: { range: 1.8, bokeh: 3.8, near: 1.3, far: 1.1 }, // los muñecos y el corazón de hilo
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Las texturas con texto necesitan las fuentes cargadas antes de dibujarse.
async function loadFonts() {
  if (!document.fonts) return;
  await Promise.race([
    Promise.all([
      document.fonts.load('400 120px "Instrument Serif"'),
      document.fonts.load('italic 400 120px "Instrument Serif"'),
      document.fonts.load('700 40px Manrope'),
      document.fonts.load('400 20px "DM Mono"'),
    ]),
    wait(2500),
  ]).catch(() => {});
}

// Altura donde cae el confeti: la mesa principal, la base de la colección o la mesa redonda.
function surfaceAt(x, z) {
  if (Math.abs(x) < 6.6 && Math.abs(z) < 4.6) return 0;
  const r = Math.hypot(x - COLLECTION_CENTER.x, z - COLLECTION_CENTER.z);
  if (r < 4.0) return 0.25;
  if (r < 4.85) return 0;
  return null;
}

async function main() {
  const hud = createHud();
  const audio = new AudioEngine();
  hud.setMuted(audio.muted);
  const toggleMute = () => {
    if (!audio.ready) audio.unlock(true);
    else audio.setMuted(!audio.muted);
    hud.setMuted(audio.muted);
    if (!audio.muted) audio.play('soundOn', { delay: 0.1 });
  };
  const player = createPlayer({ audio, toggleMute });
  let pauseScene = () => {}; // se define cuando arranca el dibujo del cuarto
  const dollsReady = preloadDolls();
  // Entre paso y paso se deja pintar la pantalla de carga.
  const step = async (p, text) => {
    hud.setProgress(p, text);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  };
  await step(0.06, 'Buscando la fecha');
  const [calendar] = await Promise.all([createCalendar(), loadFonts()]);
  // Modelos 3D de las piezas que pueden aparecer hoy (los de días que no han llegado no se descargan).
  const loadPieceModels = () => preloadPieceModels([...COLLECTION, ...NOVIOS].filter((d) => d.day <= calendar.currentDay || calendar.opened.has(d.day)).flatMap(modelsOf));
  const piecesReady = loadPieceModels();
  const keepsakesReady = preloadPieceModels(KEEPSAKE_MODELS); // el frasco, la radio y las medias

  await step(0.18, 'Encendiendo las luces');
  const stage = await createStage(document.getElementById('app'));
  const { scene, camera, viewCamera, controls, renderer } = stage;
  await step(0.32, 'Arreglando el cuarto');
  const room = createRoom(scene);
  await step(0.62, 'Envolviendo la caja');
  const confetti = new Confetti(scene, { floorY: FLOOR_Y, surfaceAt, count: stage.tier.name === 'low' ? 260 : 420 });
  const fireworks = new Fireworks(scene, { camera: viewCamera });
  const lightFx = new LightFx(scene, { lights: stage.tier.name === 'low' ? 0 : 2 });
  // Cada estallido ilumina el cuarto con su color.
  fireworks.onFlash = (pos, color, k) => {
    lightFx.flash(pos, color, 110 * k, 1.2);
    stage.pulse(0.12 * k, 0.7);
  };
  const boxTop = new THREE.Vector3(0, 1.3, 0);
  const tableTop = new THREE.Vector3(0, 0.07, 0);
  const box = new GiftBox({
    // Salen los cajoncitos: confeti, un remolino dorado y una onda de luz sobre la mesa.
    onBurst: () => {
      confetti.burst(new THREE.Vector3(0, 0.8, 0));
      fireworks.spiral(new THREE.Vector3(0, 0.3, 0), { radius: 2.4, height: 2.6, turns: 2, duration: 1.3, rate: 110 });
      lightFx.ring(tableTop, { radius: 6.5, duration: 1.5, color: '#ffc9dc' });
      lightFx.flash(boxTop, '#ffd9b0', 30, 1.4);
      stage.pulse(0.12, 1.2);
    },
    onCue: (name) => {
      if (name === 'pop') {
        // La tapa salta: sale luz de adentro y una fuente de chispas.
        lightFx.beam(new THREE.Vector3(0, 0.4, 0), { radius: 1.9, height: 5, strength: 0.22, hold: 1.1 });
        fireworks.fountain(boxTop, { rate: 90, duration: 0.7, speed: 3.4, spread: 0.5 });
        lightFx.flash(boxTop, '#ffe2bd', 28, 1);
      } else if (name === 'land') stage.shake(0.025, 0.45);
    },
  });
  scene.add(box.group);
  await step(0.7, 'Tejiendo los muñequitos');
  await Promise.all([dollsReady, piecesReady, keepsakesReady]);
  await step(0.8, 'Acomodando la colección');
  const collection = new CollectionTable(scene, { confetti, fireworks, room, lightFx });
  collection.onCue = collectionCue;
  // Todo lo que se puede tocar en el cuarto (cada cosa con su animación)
  const interactions = new Interactions(scene);
  const keepsakes = createKeepsakes(scene, {
    audio,
    calendar,
    setBusy: (b) => setBusy(b),
    sparkle: (pos, color, count, speed) => fireworks.sparkle(pos, new THREE.Color(color), count, speed),
  });
  for (const p of [...room.props, ...keepsakes.props]) interactions.add(p.target, p);

  const panTmp = new THREE.Vector3();
  const panAt = (p) => (p ? THREE.MathUtils.clamp(panTmp.copy(p).project(viewCamera).x * 0.8, -0.8, 0.8) : 0);
  const panOf = (obj) => panAt(obj.getWorldPosition(panTmp));

  let mode = 'calendar'; // 'calendar' | 'collection'
  let busy = false;

  // ---------- Medianoche: el regalo nuevo se desbloquea aunque la página siga abierta ----------
  // A las 00:00 de Colombia (y cada vez que se vuelve a la pestaña o pasa un minuto) se revisa si cambió el día;
  // si cambió, se recarga en cuanto no haya un regalo abierto ni una animación en curso.
  let waitingNewDay = false;
  const checkNewDay = () => {
    if (waitingNewDay || !calendar.dayChanged()) return;
    if (busy || player.open) {
      waitingNewDay = true;
      setTimeout(() => ((waitingNewDay = false), checkNewDay()), 3000);
      return;
    }
    location.reload();
  };
  setTimeout(checkNewDay, calendar.msToMidnight() + 1500);

  // Cuenta regresiva hasta el próximo regalo (cada teléfono la calcula con la hora del servidor)
  const cd = document.getElementById('countdown');
  const cdLabel = cd.querySelector('.cd-label'), cdTime = cd.querySelector('.cd-time');
  const two = (n) => String(n).padStart(2, '0');
  const tickCountdown = () => {
    const next = calendar.nextUnlock();
    cd.hidden = !next;
    if (!next) return;
    const left = next.at - calendar.nowMs();
    cdLabel.textContent = left > 0 ? `El regalo ${next.day} se abre en` : `El regalo ${next.day}`;
    cd.classList.toggle('ya', left <= 0);
    if (left <= 0) {
      cdTime.textContent = '¡ya llegó!';
      checkNewDay();
      return;
    }
    const sec = Math.ceil(left / 1000), d = Math.floor(sec / 86400);
    const hms = `${two(Math.floor((sec % 86400) / 3600))}:${two(Math.floor((sec % 3600) / 60))}:${two(sec % 60)}`;
    cdTime.textContent = d ? `${d} ${d === 1 ? 'día' : 'días'} · ${hms}` : hms;
  };
  tickCountdown();
  setInterval(tickCountdown, 1000);
  setInterval(checkNewDay, 60e3);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && checkNewDay());

  // ---------- Sombras: solo se recalculan las de la mesa que se está mirando ----------
  // (La otra queda congelada: nada se mueve allá mientras no se mira, y así cada cuadro dibuja la mitad.)
  const shadowLights = { calendar: room.shadowLight, collection: collection.shadowLight };
  // La de la mesa que se mira se recalcula un cuadro sí y otro no (30 veces por segundo: no se nota).
  let shadowFocus = 'calendar';
  let shadowTick = 0;
  function focusShadows(m) {
    shadowFocus = m;
    for (const l of Object.values(shadowLights)) {
      l.shadow.autoUpdate = false;
      l.shadow.needsUpdate = true; // una última vez, para que quede al día
    }
  }
  focusShadows('calendar');
  // Las sombras se rehacen 30 veces por segundo: un cuadro sí y uno no (o todos, cuando ya se dibuja a 30).
  const tickShadows = (everyFrame = false) => {
    if (everyFrame || ++shadowTick % 2 === 0) shadowLights[shadowFocus].shadow.needsUpdate = true;
  };
  const setBusy = (b) => {
    busy = b;
    hud.setBusy(b);
  };

  // ---------- Textos ----------
  function statusText() {
    const { currentDay, opened, daysToStart } = calendar;
    if (currentDay === 0) return daysToStart === 1 ? 'Mañana se abre el primer regalo' : `Faltan ${daysToStart} días para el primer regalo`;
    if (currentDay > 24) return '¡Feliz Navidad!';
    if (currentDay === 24 && opened.has(24)) return '24 de diciembre · ¡Feliz Nochebuena!';
    // (Los días anteriores ya cuentan como abiertos: solo queda pendiente, a lo sumo, el de hoy.)
    return opened.has(currentDay)
      ? `${calendar.todayLabel()} · mañana hay otro`
      : `${calendar.todayLabel()} · el regalo ${currentDay} te espera`;
  }

  function hintText() {
    if (mode === 'collection') {
      if (collection.isComplete) return null;
      return calendar.opened.size ? 'Toca una pieza para ver su historia' : 'Cada regalo que abras suma una pieza aquí';
    }
    if (!box.isOpen) return 'Toca la caja para abrirla';
    const { currentDay, opened } = calendar;
    if (currentDay === 0) return 'Los regalos se abren desde el 1 de diciembre';
    if (currentDay <= 24 && !opened.has(currentDay)) return `Busca el número ${currentDay}`;
    return null;
  }

  function updateSwitch() {
    hud.setSwitch({ mode, count: calendar.opened.size, hasNew: collection.pendingDays.length > 0 });
    hud.showFinaleButton(mode === 'collection' && collection.isComplete && !busy);
  }

  function refresh() {
    for (const c of box.compartments) c.setStatus(calendar.status(c.day));
    room.tree.setOrnaments(calendar.opened.size, calendar.opened.has(24));
    collection.sync(calendar.opened, calendar.seen, { together: calendar.finaleSeen });
    hud.setStatus(statusText());
    updateSwitch();
    piecesUpToDate(); // por si se abrió un día que todavía no tocaba (menú de prueba): baja su modelo
  }

  // Baja los modelos de los días abiertos que faltan y cambia sus piezas de repuesto (corazones) por las de verdad.
  const piecesUpToDate = () => loadPieceModels().then(() => collection.refreshPieces());

  // ---------- Cámara ----------
  function calendarPose(kind) {
    const portrait = camera.aspect < 0.8;
    // yaw: la cámara un poco a la derecha, en tres cuartos, para que el árbol iluminado quede al fondo.
    const conf =
      kind === 'open'
        ? // En celular vertical se acerca más para que los cajoncitos se puedan tocar con el dedo.
          { width: portrait ? 4.4 : 8.6, elev: portrait ? 1.18 : 0.92, yaw: portrait ? 0 : 0.26, target: new THREE.Vector3(0, 0.4, portrait ? 0.05 : 0.25), min: portrait ? 8 : 9 }
        : { width: 9.4, elev: 0.46, yaw: 0.42, target: new THREE.Vector3(0, 0.8, 0.3), min: 11.5 };
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    const dist = THREE.MathUtils.clamp(conf.width / 2 / Math.tan(hfov / 2), conf.min, 15.5);
    const dir = new THREE.Vector3(Math.sin(conf.yaw) * Math.cos(conf.elev), Math.sin(conf.elev), Math.cos(conf.yaw) * Math.cos(conf.elev));
    const position = conf.target.clone().addScaledVector(dir, dist);
    return { position, target: conf.target };
  }

  const currentPose = () => (mode === 'collection' ? collection.cameraPose(camera) : calendarPose(box.isOpen ? 'open' : 'closed'));

  function flyTo({ position, target }, duration = 1.6) {
    controls.enabled = false;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);
    gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration, ease: 'power2.inOut' });
    return new Promise((resolve) => {
      gsap.to(camera.position, {
        x: position.x,
        y: position.y,
        z: position.z,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          controls.enabled = true;
          resolve();
        },
      });
    });
  }

  // ---------- Caja y regalos ----------
  async function openBox() {
    if (busy || box.isOpen) return;
    setBusy(true);
    hud.setHint(null);
    audio.boxOpen();
    setTimeout(() => {
      flyTo(calendarPose('open'), 2.4);
      stage.setLens(LENS.boxOpen, 2.4);
    }, 1100);
    await box.open();
    hud.setBoxOpen(true);
    setBusy(false);
    hud.setHint(hintText());
  }

  async function closeBox() {
    if (busy || !box.isOpen) return;
    setBusy(true);
    hud.setHint(null);
    flyTo(calendarPose('closed'), 2);
    stage.setLens(LENS.boxClosed, 2);
    audio.boxClose();
    await box.close();
    hud.setBoxOpen(false);
    setBusy(false);
    hud.setHint(hintText());
  }

  async function onCompartment(c, { force = false } = {}) {
    const status = calendar.status(c.day);
    if (status === 'locked' && !force) {
      c.shake();
      audio.play('locked', { pan: panOf(c.group) });
      const n = calendar.daysUntil(c.day);
      const isNext = c.day === Math.max(1, calendar.currentDay + 1);
      hud.toast(
        `Se abre el ${calendar.unlockLabel(c.day)}`,
        isNext ? `Pista: ${dayData(c.day).hint}` : `Faltan ${n} ${n === 1 ? 'día' : 'días'}… todavía es un secreto`
      );
      return;
    }

    setBusy(true);
    hud.setHint(null);
    const top = c.worldTop();
    const near = camera.aspect < 0.8 ? 1.7 : 1;
    stage.setLens(LENS.gift, 1.1);
    await flyTo({ position: top.clone().add(new THREE.Vector3(0, 2.3, 2.7).multiplyScalar(near)), target: top }, 1.1);
    c.openLid();
    audio.play('giftOpen', { pan: panAt(top) });
    // Al abrirse la tapita: un rayo de luz dorada sale del regalo, con su remolino de chispas.
    const size = Math.max(c.cell.width, c.cell.depth);
    const stopBeam = lightFx.beam(top, { radius: size * 0.42, height: 2.6, strength: 0.55 });
    setTimeout(() => {
      confetti.burst(top, { amount: 0.3, speed: 3.5, spread: 1.2 });
      fireworks.spiral(top, { radius: size * 0.6, height: 1.5, duration: 1.0 });
      lightFx.flash(top.clone().add(new THREE.Vector3(0, 0.5, 0)), '#ffd9a0', 22, 1.2);
      lightFx.ring(new THREE.Vector3(top.x, 0.13, top.z), { radius: 1.8, duration: 1, color: '#ffe2b0' });
    }, 300);
    await wait(850);
    audio.play('cardIn');

    const isToday = c.day === calendar.currentDay;
    const wasNew = !calendar.opened.has(c.day);
    const next = isToday && c.day < 24 ? dayData(c.day + 1).hint : null;
    // El minijuego del día, en su capa. Cuenta como abierto cuando sale la tarjeta final.
    audio.giftMode(true);
    const { failed } = await player.play(c.day, {
      nextHint: next ?? '',
      onFinished: () => calendar.markOpened(c.day),
      onShown: () => pauseScene(true),
    });
    pauseScene(false);
    audio.giftMode(false);
    if (failed) {
      // No bajó el regalo (por ejemplo, sin internet): queda la tarjeta de siempre.
      hud.toast('No se pudo abrir el juego', 'Revisa la conexión y vuelve a tocar la cajita');
      calendar.markOpened(c.day);
      await hud.showGift(dayData(c.day), next);
    }
    const opened = calendar.opened.has(c.day);
    if (opened) audio.play('save');
    stopBeam(1);

    await (opened ? c.settleLid() : c.closeLid());
    c.opening = false;
    refresh();
    stage.setLens(LENS.boxOpen, 1.3);
    await flyTo(calendarPose('open'), 1.3);
    setBusy(false);
    hud.setHint(hintText());
    if (wasNew && opened) hud.toast('Desbloqueaste una pieza', 'Toca «Colección» a la derecha para verla');
  }

  // ---------- Colección ----------
  // Sonido de cada momento de la colección: piezas, muñecos, el hilo y el gran final.
  function collectionCue(cue, data = {}) {
    const pan = data.slot ? panOf(data.slot.group) : 0;
    switch (cue) {
      case 'wave':
        return audio.waveNote(data.index, { pan });
      case 'walk':
        return audio.steps({ count: 4, interval: data.duration / 4.3 });
      case 'ripple':
      case 'pulse':
        return audio.travel({ from: panOf(data.from.group), to: panOf(data.to.group), duration: data.duration, glow: cue === 'pulse' });
      case 'hello':
      case 'tug':
      case 'hope':
      case 'unspool':
      case 'find':
      case 'tie':
        return audio.play(cue, { pan });
      case 'rise':
      case 'heart':
      case 'bow':
        return audio.play(cue);
      case 'touch':
        return audio.play('kiss');
      case 'launch': {
        const p = panAt(data.from);
        audio.play('rocket', { pan: p, gain: 0.8 });
        return audio.play('boom', { pan: p, delay: data.fuse, gain: 0.85 });
      }
      case 'confetti':
        return audio.play('confetti');
      case 'end':
        return audio.play('chord');
    }
  }

  async function runFinale() {
    hud.showFinaleButton(false);
    hud.setHint(null);
    await flyTo(collection.cameraPose(camera), 1);
    audio.duckMusic(0.12, 1.6);
    await collection.playFinale({
      onCloseUp: () => {
        stage.setLens(LENS.closeUp, 1.6);
        flyTo(collection.closeUpPose(camera), 1.6);
      },
      onWide: () => {
        stage.setLens(LENS.collection, 2);
        flyTo(collection.cameraPose(camera), 2);
      },
    });
    calendar.markFinaleSeen();
    audio.duckMusic(1, 3);
    hud.toast('¡Feliz Navidad!', 'La colección está completa');
  }

  async function switchMode() {
    if (busy) return;
    setBusy(true);
    hud.setHint(null);
    audio.play('travel');
    if (mode === 'calendar') {
      mode = 'collection';
      focusShadows(mode);
      controls.maxDistance = 18;
      updateSwitch();
      stage.setLens(LENS.collection, 2.2);
      await flyTo(collection.cameraPose(camera), 2.2);
      await Promise.race([piecesUpToDate(), wait(4000)]); // con internet lento no se queda esperando: cambia cuando llegue
      const revealed = await collection.revealPending((slot) => {
        hud.toast(slot.def.name, 'Nueva pieza en la colección');
        audio.play('reveal', { pan: panOf(slot.group) });
      });
      if (revealed.length) calendar.markSeen(revealed);
      if (collection.isComplete && !calendar.finaleSeen) await runFinale();
    } else {
      mode = 'calendar';
      focusShadows(mode);
      controls.maxDistance = 16;
      updateSwitch();
      stage.setLens(box.isOpen ? LENS.boxOpen : LENS.boxClosed, 2.2);
      await flyTo(calendarPose(box.isOpen ? 'open' : 'closed'), 2.2);
    }
    setBusy(false);
    updateSwitch();
    hud.setHint(hintText());
  }

  function onSlot(slot) {
    if (slot.state === 'locked') {
      hud.toast(`Pieza del día ${slot.day}`, 'Aparece cuando abras ese regalo');
      audio.play('locked', { pan: panOf(slot.group) });
    } else {
      if (!collection.tapSlot(slot)) {
        audio.play(soundOf(slot.def), { pan: panOf(slot.group) });
        // La pieza hace su gesto; `at(altura, adelante)` le dice dónde está en el cuarto para soltar sus chispas.
        if (slot.piece.tap) slot.piece.tap({ ...ctx, at: (y = 0.6, z = 0) => slot.pieceRoot.localToWorld(new THREE.Vector3(0, y, z)) });
        else gsap.fromTo(slot.pieceRoot.position, { y: 0.1 }, { y: 0.3, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
      }
      hud.toast(`${slot.def.name} · día ${slot.day}`, slot.def.message);
    }
  }

  hud.onToggle(() => (box.isOpen ? closeBox() : openBox()));
  hud.onView(() => !busy && flyTo(currentPose(), 1.2));
  hud.onSwitch(switchMode);
  hud.onFinale(async () => {
    if (busy) return;
    setBusy(true);
    await runFinale();
    setBusy(false);
    updateSwitch();
  });

  // ---------- Toques en la escena ----------
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const canvas = renderer.domElement;
  let down = null;
  let lastInput = performance.now();

  // Lo que se le pasa a cada prop al tocarlo
  const ctx = {
    camera: viewCamera,
    toast: (title, body) => hud.toast(title, body),
    sparkle: (pos, color = '#ffd27a', count = 24, speed = 1.2) => fireworks.sparkle(pos, new THREE.Color(color), count, speed),
    hearts: (pos, color = '#ff5f9a', count = 8, spread = 0.35) => fireworks.hearts(pos, new THREE.Color(color), count, spread),
    flash: (pos, color, intensity, duration) => lightFx.flash(pos, color, intensity, duration),
    ring: (pos, options) => lightFx.ring(pos, options),
    sound: (name, { at, delay } = {}) => audio.play(name, { pan: panAt(at), delay }),
  };
  interactions.add(collection.platformMesh, { label: 'Girar', onTap: () => collection.spinPlatform(), priority: 0, pad: 0.05, when: () => mode === 'collection', sound: 'windup' });

  // Imán: si el dedo cae cerca de un regalo (no justo encima), se elige el más cercano.
  const giftPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6);
  const planeHit = new THREE.Vector3();
  function pickCompartment() {
    const hit = raycaster.intersectObjects(box.compartmentPickables, false)[0];
    if (hit) return hit.object.userData.compartment;
    if (!raycaster.ray.intersectPlane(giftPlane, planeHit)) return null;
    let best = null;
    let bestD = 0.28; // qué tan lejos (en unidades) todavía cuenta
    for (const c of box.compartments) {
      const d = Math.max(Math.abs(planeHit.x - c.cell.x) - c.cell.width / 2, Math.abs(planeHit.z - c.cell.z) - c.cell.depth / 2);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  // Qué hay debajo del dedo (o del mouse), en orden de importancia.
  function resolve(e) {
    if (busy || box.isAnimating) return null;
    ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, viewCamera);
    if (mode === 'collection') {
      const h = raycaster.intersectObjects(collection.hitTargets, false)[0];
      if (h) {
        const slot = h.object.userData.slot;
        const locked = slot.state === 'locked';
        return { kind: 'slot', slot, label: locked ? 'Pronto' : slot.piece.label ?? 'Ver', locked };
      }
    }
    const p = interactions.pick(raycaster);
    const asProp = () => ({ kind: 'prop', item: p.item, point: p.point, label: interactions.labelOf(p.item) });
    // Lo que está delante de la caja (el frasco) gana si de verdad queda más cerca que ella.
    const inFront = (hit) => p?.item.front && (!hit || p.distance < hit.distance);
    if (mode === 'calendar' && !box.isOpen) {
      const hit = raycaster.intersectObjects(box.shellPickables, false)[0];
      if (inFront(hit)) return asProp();
      if (hit) return { kind: 'box', label: 'Abrir' };
    } else if (mode === 'calendar') {
      if (inFront(raycaster.intersectObjects(box.compartmentPickables, false)[0])) return asProp();
      const c = pickCompartment();
      if (c) {
        const status = calendar.status(c.day);
        return { kind: 'compartment', compartment: c, label: status === 'locked' ? 'Pronto' : status === 'opened' ? 'Ver' : 'Abrir', locked: status === 'locked' };
      }
    }
    return p ? asProp() : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    lastInput = performance.now();
    hud.setCursor(null);
  });
  canvas.addEventListener('wheel', () => (lastInput = performance.now()), { passive: true });
  canvas.addEventListener('pointerup', (e) => {
    if (!down) return;
    const isTap = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 10 && performance.now() - down.t < 550;
    down = null;
    if (!isTap) return;
    const target = resolve(e);
    if (!target) return;
    if (target.kind === 'slot') onSlot(target.slot);
    else if (target.kind === 'box') openBox();
    else if (target.kind === 'compartment') onCompartment(target.compartment);
    else if (interactions.tap(target.item, ctx) && target.item.sound) audio.play(target.item.sound, { pan: panAt(target.point) });
  });
  let hoverKey = null;
  let hoverAt = 0;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || down) return;
    const target = resolve(e);
    const key = target ? target.item ?? target.compartment ?? target.slot ?? target.kind : null;
    if (key && key !== hoverKey && performance.now() - hoverAt > 90) {
      hoverAt = performance.now();
      audio.play('hover', { pan: (e.clientX / innerWidth) * 1.2 - 0.6 });
    }
    hoverKey = key;
    hud.setCursor(target?.label ?? null, target?.locked);
  });
  canvas.addEventListener('pointerleave', () => {
    hoverKey = null;
    hud.setCursor(null);
  });

  // ---------- Arranque ----------
  refresh();
  hud.setBoxOpen(false);
  camera.position.set(-7, 8, 17);
  controls.target.set(0, 0.9, 0);
  await step(0.88, 'Afinando los detalles');
  // Las cosas diminutas (gotas de cera, ojitos, bayas, candaditos…) no proyectan una sombra que se note,
  // pero cada una cuesta lo mismo que un objeto grande: se les quita.
  // (Las cajitas y las piezas que todavía no aparecen están encogidas: se miden en su tamaño real.)
  const shrunk = [...box.compartments.map((c) => c.group), ...collection.slots.map((s) => s.pieceRoot)].map((o) => [o, o.scale.clone()]);
  shrunk.forEach(([o]) => o.scale.setScalar(1));
  const sphere = new THREE.Sphere();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    if (!o.isMesh || !o.castShadow || o.isSkinnedMesh || o.isInstancedMesh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    if (sphere.radius < 0.09) o.castShadow = false;
  });
  shrunk.forEach(([o, s]) => o.scale.copy(s));
  scene.updateMatrixWorld(true);
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    // Si el navegador no lo soporta, los shaders se compilan al primer cuadro.
  }

  const { clamp } = THREE.MathUtils;
  // En el celular, cuando nadie toca la pantalla y nada se está moviendo, se dibuja a 30 cuadros por segundo
  // en vez de 60: la mitad del trabajo (menos batería y menos calor). Con cualquier toque vuelve a 60.
  // (Lo que se mueve solo —velas, muñecos, el vaivén de la cámara— va lento: a 30 se ve igual.)
  let awakeUntil = 0;
  const wake = () => (awakeUntil = performance.now() + 2500);
  if (isMobile) for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown']) addEventListener(type, wake, { capture: true, passive: true });
  const lastView = new THREE.Vector3();
  const lastTarget = new THREE.Vector3();
  let drawnAt = 0;
  let last = performance.now() / 1000;
  const frame = (time) => {
    const calm = isMobile && performance.now() > awakeUntil && !busy && !box.isAnimating && !confetti.active && !fireworks.active;
    if (calm && time - drawnAt < 28) return;
    drawnAt = time;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - last);
    last = now;
    controls.autoRotate = mode === 'calendar' && !busy && !box.isAnimating && performance.now() - lastInput > 25000;
    controls.autoRotateSpeed = 0.35;
    fxTime.value = now;
    room.update(now);
    keepsakes.update(now);
    box.update(now);
    collection.update(now);
    confetti.update(dt, now);
    fireworks.update(dt);
    controls.update(dt);
    // La cámara nunca sale del cuarto.
    camera.position.x = clamp(camera.position.x, ROOM.minX + 0.8, ROOM.maxX - 0.8);
    camera.position.z = clamp(camera.position.z, ROOM.minZ + 0.8, ROOM.maxZ - 0.8);
    camera.position.y = clamp(camera.position.y, FLOOR_Y + 1, FLOOR_Y + ROOM.height - 1);
    // Si la cámara se mueve sola (un viaje hacia una pieza, una animación), se vuelve a 60 enseguida.
    // (El giro lento de cuando nadie toca nada no cuenta.)
    if (!controls.autoRotate && (camera.position.distanceToSquared(lastView) > 1e-8 || controls.target.distanceToSquared(lastTarget) > 1e-8)) wake();
    lastView.copy(camera.position);
    lastTarget.copy(controls.target);
    tickShadows(calm);
    stage.render(now, dt, calm);
  };
  renderer.setAnimationLoop(frame);
  // Mientras hay un regalo abierto el cuarto no se dibuja (ahorra batería; en iPhone la memoria es justa).
  pauseScene = (paused) => {
    if (!paused) last = performance.now() / 1000;
    renderer.setAnimationLoop(paused ? null : frame);
  };

  await step(1, 'Listo');
  // Entrar con o sin sonido (el audio se enciende dentro del mismo toque)
  await hud.waitForEnter((sound) => {
    audio.unlock(sound);
    hud.setMuted(audio.muted);
    audio.play('enter');
  });
  hud.hideLoader();

  hud.onMute(toggleMute);
  addEventListener('keydown', (e) => {
    // (Dentro de un regalo la M es una letra: el día 19 se juega con el teclado.)
    if (player.open) return;
    if (e.key?.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggleMute();
  });
  // Un clic suave en los botones (guardar el regalo y el del sonido ya tienen el suyo; los juegos, los suyos)
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('.gl, .play-sound')) return;
    if (e.target.closest?.('button:not(#btn-sound):not(.gift-close)')) audio.play('click');
  });
  // El regalo de hoy se baja de una vez, para que abra al instante.
  if (calendar.currentDay <= 24 && !calendar.opened.has(calendar.currentDay)) setTimeout(() => player.prefetch(calendar.currentDay), 1500);
  setBusy(true);
  stage.setLens(LENS.boxClosed, 3);
  await flyTo(calendarPose('closed'), 3.2);
  setBusy(false);
  updateSwitch();
  hud.setHint(hintText());
  try {
    if (!localStorage.getItem('adviento-2026:consejo-props')) {
      setTimeout(() => hud.toast('Todo se puede tocar', 'Prueba con las velas, los mochis o la lámpara'), 1400);
      localStorage.setItem('adviento-2026:consejo-props', '1');
    }
  } catch {
    // Navegación privada: no pasa nada
  }

  // Abre el regalo de un día (el menú de prueba puede abrir uno que todavía no toca: force)
  const openDay = async (d, opts) => {
    if (busy || player.open) return;
    if (!box.isOpen) await openBox();
    return onCompartment(box.compartments.find((c) => c.day === d), opts);
  };
  createDebug({ calendar, openDay, isBusy: () => busy || player.open });

  if (import.meta.env.DEV) {
    window.__adviento = { keepsakes, box, calendar, camera, controls, scene, collection, stage, room, interactions, audio, fireworks, confetti, lightFx, player, openDay };
  }
}

main();
