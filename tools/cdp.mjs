// Mini cliente de Chrome (protocolo DevTools) para probar las páginas sin instalar nada:
// abre Chrome sin ventana, navega, evalúa código, toca la pantalla y saca capturas.
// Lo usa tools/probar.mjs. Node 22 o más nuevo (trae WebSocket).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
export const chromePath = () => CANDIDATES.find((p) => existsSync(p));

// gpu: con la tarjeta de video real (sin ella, el 3D va a ~2 cuadros por segundo y las animaciones no avanzan)
export async function launch({ port = 9333, width = 390, height = 844, mobile = true, gpu = true, reducedMotion = false, cpuSlowdown = 1 } = {}) {
  const chrome = chromePath();
  if (!chrome) throw new Error('No encontré Chrome. Ponle la ruta en la variable CHROME.');
  const profile = path.join(os.tmpdir(), `adviento-cdp-${port}`);
  mkdirSync(profile, { recursive: true });
  const proc = spawn(
    chrome,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--autoplay-policy=no-user-gesture-required',
      gpu ? '--use-angle=d3d11' : '--use-angle=swiftshader',
      gpu ? '--enable-gpu' : '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );
  let ver;
  for (let i = 0; i < 60; i++) {
    try {
      ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      break;
    } catch {
      await sleep(200);
    }
  }
  if (!ver) {
    proc.kill();
    throw new Error('Chrome no arrancó');
  }
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) listeners.forEach((fn) => fn(msg));
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      pending.set(i, { resolve, reject });
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s('Page.enable');
  await s('Runtime.enable');
  await s('Log.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
  if (mobile) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  if (reducedMotion) await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (cpuSlowdown > 1) await s('Emulation.setCPUThrottlingRate', { rate: cpuSlowdown });
  const logs = [];
  listeners.push((msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      logs.push({ type: 'excepción', text: d.exception?.description || d.text });
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      logs.push({ type: msg.params.type, text: msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ') });
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      logs.push({ type: 'log', text: `${msg.params.entry.text} ${msg.params.entry.url ?? ''}` });
    }
  });
  const page = {
    logs,
    width,
    height,
    send: s,
    async goto(url, wait = 1500) {
      await s('Page.navigate', { url });
      await sleep(wait);
    },
    async eval(expr) {
      const r = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file) {
      mkdirSync(path.dirname(file), { recursive: true });
      const { data } = await s('Page.captureScreenshot', { format: 'png' });
      writeFileSync(file, Buffer.from(data, 'base64'));
    },
    touch(type, x, y) {
      return s('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    },
    async tap(x, y) {
      await page.touch('touchStart', x, y);
      await sleep(40);
      await page.touch('touchEnd');
    },
    async drag(pts, step = 16) {
      await page.touch('touchStart', pts[0][0], pts[0][1]);
      for (const [x, y] of pts.slice(1)) {
        await page.touch('touchMove', x, y);
        await sleep(step);
      }
      await page.touch('touchEnd');
    },
  };
  return {
    page,
    close: async () => {
      try {
        await send('Browser.close');
      } catch {
        // ya estaba cerrado
      }
      proc.kill();
    },
  };
}
