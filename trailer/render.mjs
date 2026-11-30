// Render del tráiler (versión Node de motion.py): abre film.html en Chrome sin ventana, llama window.seek(t)
// cuadro a cuadro y lo pasa a ffmpeg.
//   node render.mjs stills 0.5 2 4.2        → out/stills.png (hoja de contacto)
//   node render.mjs strip 2.6 [n] [paso]   → out/strip.png (cuadros seguidos)
//   node render.mjs draft                   → out/draft.mp4 (30 fps, media resolución, sin blur)
//   node render.mjs master [--from s --to s] → out/video.mp4 (30 fps con motion blur: 4 subcuadros, obturador 180°)
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { launch, sleep } from '../tools/cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
mkdirSync(OUT, { recursive: true });
const sharp = createRequire(import.meta.url)('../node_modules/sharp');
const [cmd, ...rest] = process.argv.slice(2);
const flag = (n, d) => {
  const i = rest.indexOf('--' + n);
  return i >= 0 ? Number(rest[i + 1]) : d;
};

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png', '.m4a': 'audio/mp4' };
const srv = http.createServer((req, res) => {
  const p = path.join(HERE, decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }).end(readFileSync(p));
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL = `http://127.0.0.1:${srv.address().port}/film.html?render=1`;

const W = 1080, H = 1920;
const { page, close } = await launch({ port: 9400 + Math.floor(Math.random() * 50), width: W, height: H, mobile: false });
async function open(scale = 1) {
  if (scale !== 1) await page.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: scale, mobile: false });
  await page.goto(URL, 500);
  for (let i = 0; i < 200 && !(await page.eval('window.ready === true || !!window.bootError')); i++) await sleep(100);
  const err = await page.eval('window.bootError || ""');
  if (err) throw new Error(err);
  return page.eval('JSON.parse(JSON.stringify(window.FILM))');
}
async function grab(t, format = 'jpeg') {
  await page.eval(`Promise.resolve(window.seek(${t})).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))`);
  const { data } = await page.send('Page.captureScreenshot', format === 'png' ? { format: 'png' } : { format: 'jpeg', quality: 93, optimizeForSpeed: true });
  return Buffer.from(data, 'base64');
}
async function sheet(times, file, cols) {
  const tw = 270, th = 480;
  const tiles = [];
  for (const t of times) {
    const img = await sharp(await grab(t, 'png')).resize(tw, th).png().toBuffer();
    const label = Buffer.from(`<svg width="${tw}" height="30"><rect width="70" height="26" fill="#000"/><text x="6" y="19" font-family="monospace" font-size="16" fill="#fff">${t.toFixed(2)}s</text></svg>`);
    tiles.push(await sharp(img).composite([{ input: label, left: 0, top: 0 }]).png().toBuffer());
  }
  const rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * (tw + 6) + 6, height: rows * (th + 6) + 6, channels: 3, background: '#fff' } })
    .composite(tiles.map((b, i) => ({ input: b, left: 6 + (i % cols) * (tw + 6), top: 6 + Math.floor(i / cols) * (th + 6) })))
    .png()
    .toFile(path.join(OUT, file));
  console.log('OK', file);
}
function ffmpeg(args) {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  return { p, done: new Promise((r, j) => p.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r()))) };
}
const enc = ['-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'];

try {
  if (cmd === 'stills') {
    await open();
    const ts = rest.map(Number);
    await sheet(ts, 'stills.png', Math.min(6, ts.length));
  } else if (cmd === 'strip') {
    await open();
    const T = Number(rest[0]), n = Number(rest[1] || 12), st = Number(rest[2] || 1 / 30);
    await sheet(Array.from({ length: n }, (_, k) => Math.max(0, T + (k - (n >> 1)) * st)), 'strip.png', 6);
  } else if (cmd === 'draft' || cmd === 'master') {
    const draft = cmd === 'draft';
    const F = await open(draft ? 0.5 : 1);
    const fps = 30, sub = draft ? 1 : 4; // master: 120 muestras por segundo, se promedian de a 2 (obturador 180°)
    const t0 = flag('from', 0), t1 = flag('to', F.duration);
    const rate = fps * sub;
    const n = Math.round((t1 - t0) * rate);
    const file = path.join(OUT, rest.includes('--from') ? `clip_${cmd}.mp4` : `${cmd === 'draft' ? 'draft' : 'video'}.mp4`);
    const vf = draft ? 'scale=540:960' : 'tmix=frames=2,fps=30';
    const { p, done } = ffmpeg(['-f', 'image2pipe', '-framerate', String(rate), '-c:v', 'mjpeg', '-i', '-', '-vf', vf, '-r', '30', ...enc, file]);
    const start = Date.now();
    for (let i = 0; i < n; i++) {
      const t = Math.min(F.duration - 1e-4, t0 + i / rate);
      const buf = await grab(t);
      if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r));
      if (i % 120 === 0) console.log(`${cmd} ${i}/${n}  ${((i / (Date.now() - start)) * 1000).toFixed(1)} f/s`);
    }
    p.stdin.end();
    await done;
    console.log('OK', file, `${((Date.now() - start) / 1000).toFixed(0)} s`);
  }
  const logs = page.logs.filter((l) => !/favicon/.test(l.text));
  if (logs.length) console.log('AVISOS:', logs.map((l) => l.text).slice(0, 8).join('\n'));
} finally {
  await close();
  srv.close();
}
