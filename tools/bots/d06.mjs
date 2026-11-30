// Bot del día 6 (Polaroid al sol): aprieta el obturador, escoge el dedo, frota la foto hasta revelarla (con un
// frote muy rápido que tumba el coco secreto, y lo abre), voltea la foto y espera a que quede colgada del hilo.
// Si el juego cambia, este bot hay que actualizarlo junto con él.
export default async function (h) {
  const { page, sleep } = h;
  await h.waitSay(/Aprieta el botón/, 20000);
  await sleep(600);
  await h.shot('camara');
  const sh = await h.rect('.d06-cam .shutter');
  await page.tap(sh.cx, sh.cy);
  if (await h.waitFor('.g-sheet [data-a="no"]', 9000)) await h.click('.g-sheet [data-a="no"]');
  await h.waitSay(/Frota la foto|Agita/, 15000);
  await sleep(500);
  // un frote muy rápido: el coco secreto
  const r = await h.rect('.d06-pol');
  await h.line({ x: r.x + 20, y: r.cy }, { x: r.x + r.w - 20, y: r.cy }, { steps: 3, step: 16 });
  await sleep(1600);
  const coco = await page.eval(`(() => { const all = [...document.querySelectorAll('.d06-coco')]; const e = all[all.length - 1]; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
  if (coco) {
    await page.tap(coco.x, coco.y);
    await sleep(600);
    await h.shot('coco');
  }
  // frotar hasta que se revele (el pie de foto empieza a escribirse)
  let shotMid = false;
  for (let i = 0; i < 30; i++) {
    const cap = await page.eval(`document.querySelector('.d06-cap')?.textContent ?? ''`);
    if (cap.length > 0) break;
    const pr = await h.rect('.d06-pol');
    await h.zigzag({ x: pr.x, y: pr.y, w: pr.w, h: pr.w }, { rows: 5, cols: 6, pad: 0.15, step: 16 });
    if (!shotMid) {
      shotMid = true;
      await h.shot('revelando');
    }
    await sleep(150);
  }
  await sleep(1400);
  await h.shot('revelada');
  // la brisa la voltea: la nota de atrás
  await h.waitSay(/Voltéala/, 30000);
  await h.shot('nota');
  const b = await h.rect('.d06-pol');
  await h.line({ x: b.cx - 70, y: b.cy }, { x: b.cx + 90, y: b.cy }, { steps: 14, step: 18 });
  await h.waitSay(/hilo rojo/, 15000);
  await sleep(1800);
  await h.shot('colgada');
}
