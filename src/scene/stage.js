import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  Effect,
  BloomEffect,
  DepthOfFieldEffect,
  ChromaticAberrationEffect,
  ToneMappingEffect,
  ToneMappingMode,
  HueSaturationEffect,
  BrightnessContrastEffect,
  VignetteEffect,
  NoiseEffect,
  SMAAEffect,
  SMAAPreset,
} from 'postprocessing';
import gsap from 'gsap';
import { createEnvironment } from './environment.js';
import { detectTier, lowerTier, isMobile } from './quality.js';

export { isMobile };

// Calidad elegida al cargar (se puede bajar sola si el equipo no aguanta).
export const tier = detectTier();

// Gradación de color tipo película: exposición, sombras un poco lilas y luces cálidas.
class GradeEffect extends Effect {
  constructor() {
    super(
      'GradeEffect',
      /* glsl */ `
      uniform float exposure;
      uniform vec3 shadowTint;
      uniform vec3 highlightTint;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 c = inputColor.rgb * exposure;
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        vec3 tint = mix(shadowTint, highlightTint, smoothstep(0.02, 0.9, l));
        outputColor = vec4(c * tint, inputColor.a);
      }`,
      {
        uniforms: new Map([
          ['exposure', new THREE.Uniform(1.0)],
          ['shadowTint', new THREE.Uniform(new THREE.Vector3(0.96, 0.92, 1.08))],
          ['highlightTint', new THREE.Uniform(new THREE.Vector3(1.05, 1.0, 0.94))],
        ]),
      }
    );
  }
}

// Renderizador, cámara cinematográfica, controles y postprocesado.
export async function createStage(container) {
  // La oclusión ambiental (N8AO) pesa bastante: solo se descarga si la calidad la usa.
  const { N8AOPostPass } = tier.ao ? await import('n8ao') : {};
  const renderer = new THREE.WebGLRenderer({ antialias: false, stencil: false, depth: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, tier.dpr));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.NoToneMapping; // lo hace el postprocesado (AgX)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#12090f');
  scene.environment = createEnvironment(renderer);
  scene.environmentIntensity = 0.32;

  // Dos cámaras: `camera` la mueven los controles y las animaciones;
  // `viewCamera` es la que se ve, con un leve movimiento de mano y paralaje del mouse.
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 160);
  const viewCamera = camera.clone();

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 16;
  controls.minPolarAngle = 0.32;
  controls.maxPolarAngle = 1.45;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.7;

  // ---------- Lente (desenfoque de profundidad) ----------
  // near / far: zona nítida delante y detrás del punto de enfoque (lo que se tiene que ver sí o sí).
  // range: después de esa zona, qué tanto tarda en desenfocarse del todo.
  const lens = { range: 7, bokeh: 2.6, near: 2.4, far: 2.4 };
  const focusTarget = controls.target; // siempre enfoca hacia donde mira la cámara

  // ---------- Postprocesado ----------
  let current = { ...tier };
  const fx = {}; // referencias a los efectos (para ajustar en vivo)
  let composer;
  let dof;
  let ao;
  let grade;

  function buildComposer(q) {
    composer?.dispose();
    composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
    composer.addPass(new RenderPass(scene, viewCamera));

    ao = null;
    if (q.ao && N8AOPostPass) {
      ao = new N8AOPostPass(scene, viewCamera, innerWidth, innerHeight);
      ao.setQualityMode(q.ao);
      Object.assign(ao.configuration, {
        aoRadius: 0.85,
        distanceFalloff: 1.0,
        intensity: 2.4,
        halfRes: q.aoHalfRes,
        gammaCorrection: false,
        color: new THREE.Color('#2b0f1d'),
      });
      composer.addPass(ao);
    }

    const bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.9, luminanceSmoothing: 0.3, intensity: 0.85, radius: 0.78, levels: 8 });
    dof = null;
    if (q.dof) {
      dof = new DepthOfFieldEffect(viewCamera, { focusDistance: 10, focusRange: lens.range, bokehScale: lens.bokeh, resolutionScale: q.name === 'high' ? 0.75 : 0.5 });
      dof.target = focusTarget;
      addSharpZone(dof.cocMaterial);
      composer.addPass(new EffectPass(viewCamera, dof, bloom));
    } else {
      composer.addPass(new EffectPass(viewCamera, bloom));
    }

    if (q.chromatic) {
      composer.addPass(new EffectPass(viewCamera, new ChromaticAberrationEffect({ offset: new THREE.Vector2(0.0006, 0.0004), radialModulation: true, modulationOffset: 0.25 })));
    }

    grade = new GradeEffect();
    const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
    const saturation = new HueSaturationEffect({ saturation: 0.2 });
    const contrast = new BrightnessContrastEffect({ contrast: 0.12, brightness: 0.0 });
    const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.62 });
    composer.addPass(new EffectPass(viewCamera, grade, tone, saturation, contrast, vignette));
    Object.assign(fx, { ao, bloom, dof, grade, tone, saturation, contrast, vignette });

    const grain = new NoiseEffect({ premultiply: true });
    grain.blendMode.opacity.value = 0.2;
    composer.addPass(new EffectPass(viewCamera, new SMAAEffect({ preset: SMAAPreset[q.smaa] }), grain));
    fx.grain = grain;
    composer.setSize(innerWidth, innerHeight);
  }
  buildComposer(current);

  // El desenfoque de la librería empieza justo en el punto de enfoque: en una mesa ancha, el borde
  // delantero y el de atrás siempre quedaban borrosos. Aquí se le da una zona nítida (near / far)
  // y el desenfoque empieza después de ella.
  function addSharpZone(coc) {
    coc.uniforms.sharpNear = new THREE.Uniform(lens.near);
    coc.uniforms.sharpFar = new THREE.Uniform(lens.far);
    const from = 'float magnitude=smoothstep(0.0,focusRange,abs(signedDistance));';
    if (!coc.fragmentShader.includes(from)) {
      console.warn('[adviento] no se pudo ajustar la zona nítida del desenfoque');
      return;
    }
    coc.fragmentShader = coc.fragmentShader
      .replace('uniform float focusRange;', 'uniform float focusRange;uniform float sharpNear;uniform float sharpFar;')
      .replace(from, 'float sharp=signedDistance<0.0?sharpNear:sharpFar;float magnitude=smoothstep(sharp,sharp+focusRange,abs(signedDistance));');
    coc.needsUpdate = true;
  }

  function applyLens() {
    if (!dof) return;
    dof.cocMaterial.focusRange = lens.range;
    dof.bokehScale = lens.bokeh;
    const u = dof.cocMaterial.uniforms;
    if (u.sharpNear) {
      u.sharpNear.value = lens.near;
      u.sharpFar.value = lens.far;
    }
  }

  function setLens({ range = lens.range, bokeh = lens.bokeh, near = lens.near, far = lens.far } = {}, duration = 1.2) {
    gsap.to(lens, { range, bokeh, near, far, duration, ease: 'power2.inOut', overwrite: true, onUpdate: applyLens });
  }

  // ---------- Movimiento de mano + paralaje del mouse ----------
  const pointer = new THREE.Vector2();
  const pointerSmooth = new THREE.Vector2();
  if (!isMobile) {
    addEventListener('pointermove', (e) => pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1));
  }
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const look = new THREE.Vector3();
  let sway = 1;
  const kick = { shake: 0, exposure: 1 };

  function updateViewCamera(t, dt) {
    pointerSmooth.lerp(pointer, 1 - Math.exp(-dt * 3));
    const dist = camera.position.distanceTo(controls.target);
    const k = (dist / 12) * sway;
    camera.updateMatrixWorld();
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    // (kick.shake: temblor corto de la cámara cuando algo cae o estalla)
    const ox = (Math.sin(t * 0.21) * 0.6 + Math.sin(t * 0.53 + 1.3) * 0.25) * 0.05 + pointerSmooth.x * 0.16 + Math.sin(t * 61) * kick.shake;
    const oy = (Math.sin(t * 0.17 + 2.1) * 0.6 + Math.sin(t * 0.41) * 0.3) * 0.04 + pointerSmooth.y * 0.1 + Math.sin(t * 47 + 1) * kick.shake;
    viewCamera.position.copy(camera.position).addScaledVector(right, ox * k).addScaledVector(up, oy * k);
    look.copy(controls.target).addScaledVector(right, ox * k * 0.25).addScaledVector(up, oy * k * 0.25);
    viewCamera.lookAt(look);
    viewCamera.fov = camera.fov;
    viewCamera.aspect = camera.aspect;
    viewCamera.updateProjectionMatrix();
  }

  // ---------- Si el equipo va lento, baja la calidad sola ----------
  let frames = 0;
  let acc = 0;
  let slowFor = 0;
  const startedAt = performance.now();
  function watchPerformance(dt) {
    // Los primeros segundos siempre van lentos (se compilan los shaders): no cuentan.
    if (current.forced || performance.now() - startedAt < 9000 || document.hidden) return;
    frames++;
    acc += dt;
    if (acc < 1) return;
    const fps = frames / acc;
    frames = 0;
    acc = 0;
    slowFor = fps < 40 ? slowFor + 1 : 0;
    if (slowFor >= 3) {
      slowFor = 0;
      const next = lowerTier(current);
      if (!next) return;
      current = next;
      renderer.setPixelRatio(Math.min(devicePixelRatio, current.dpr));
      buildComposer(current);
      console.info(`[adviento] calidad → ${current.name}`);
    }
  }

  const listeners = [];
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    listeners.forEach((fn) => fn());
  });

  return {
    renderer,
    scene,
    camera,
    viewCamera,
    controls,
    tier,
    fx,
    setLens,
    setSway: (v) => (sway = v),
    // Temblor corto de la cámara (amount ≈ 0.02 es suave, 0.06 es fuerte).
    shake: (amount = 0.03, duration = 0.5) => gsap.fromTo(kick, { shake: amount }, { shake: 0, duration, ease: 'power2.out', overwrite: 'auto' }),
    // Un destello: la imagen se aclara un instante y vuelve (como el flash de una foto).
    pulse: (amount = 0.35, duration = 0.9) =>
      gsap.fromTo(kick, { exposure: 1 + amount }, { exposure: 1, duration, ease: 'power2.out', overwrite: 'auto', onUpdate: () => grade && (grade.uniforms.get('exposure').value = kick.exposure) }),
    setExposure: (v) => grade && (grade.uniforms.get('exposure').value = v),
    onResize: (fn) => listeners.push(fn),
    // calm: se está dibujando a 30 cuadros por segundo a propósito (ver main.js); eso no cuenta como lentitud.
    render(t, dt, calm = false) {
      updateViewCamera(t, dt);
      composer.render(dt);
      if (!calm) watchPerformance(dt);
      else frames = acc = 0;
    },
  };
}
