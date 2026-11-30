const sharp = require('../node_modules/sharp');
const C = 'tools/capturas/', O = 'trailer/img/';
const games = ['d03-390x844-ola', 'd05-390x844-serenata', 'd06-390x844-revelada', 'd09-390x844-dorada', 'd07-390x844-farolitos', 'd12-390x844-mar', 'd11-390x844-empate', 'd02-390x844-bolas'];
(async () => {
  for (const [i, g] of games.entries()) {
    const m = await sharp(C + g + '.png').metadata();
    await sharp(C + g + '.png').extract({ left: 0, top: 108, width: m.width, height: m.height - 108 }).resize(720).webp({ quality: 90 }).toFile(O + `juego${i + 1}.webp`);
  }
  for (const f of ['d05-2021-te-lo-pedi', 'd05-2022', 'd05-2023', 'd05-2024', 'd05-2025', 'd05-2026', 'd06-polaroid', 'd03-rompecabezas'])
    await sharp('src/gifts/fotos/' + f + '.webp').resize(640).webp({ quality: 90 }).toFile(O + f.replace('d05-', 'foto-') + '.webp');
  for (const f of ['cuarto', 'caja']) await sharp('docs/img/' + f + '.webp').toFile(O + f + '.webp');
  console.log('ok');
})();
