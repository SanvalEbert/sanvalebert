// Gera as versões leves (WebP) das fotos do site em public/images/fotos/ e a lista usada pelas páginas.
// Uso: npm run fotos (depois de trocar ou acrescentar uma foto na lista abaixo).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const fotos = {
  'sanval-ebert': { origem: 'sanval-ebert.png', larguras: [322] },
  'conversa-jaqueta-jeans': { origem: 'conversa-jaqueta-jeans.jpg', larguras: [360, 480, 760] },
  'sala-de-aula': { origem: 'sala-de-aula.jpg', larguras: [360, 480, 760] },
  'palco-microfone': { origem: 'palco-cimatec-microfone.jpg', larguras: [360, 480, 760] },
  'palco-aplausos': { origem: 'palco-cimatec-aplausos.jpg', larguras: [360, 480, 760] },
  'painel-aplausos': { origem: 'painel-aplausos.webp', larguras: [360, 520] },
  'painel-microfone': { origem: 'painel-microfone.webp', larguras: [360, 480, 640] },
  'batv-tv-bahia-2026': { origem: 'batv-tv-bahia-2026.jpg', larguras: [480, 936] },
  'engage-agent-amsterdam-2026': { origem: 'engage-agent-amsterdam-2026.jpg', larguras: [480, 800, 1399] },
  'radar-fomento-tela': { origem: 'radar-fomento-tela.webp', larguras: [800, 1620] },
  'san-avatar-3d': { origem: 'san-avatar-3d.webp', larguras: [192] },
};

const pasta = 'public/images/fotos';
rmSync(pasta, { recursive: true, force: true });
mkdirSync(pasta, { recursive: true });
const lista = {};
for (const [nome, { origem, larguras }] of Object.entries(fotos)) {
  const { width, height } = await sharp(`public/images/${origem}`).metadata();
  lista[nome] = { largura: width, altura: height, larguras };
  for (const l of larguras) {
    await sharp(`public/images/${origem}`).resize({ width: l, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(`${pasta}/${nome}-${l}.webp`);
  }
}
writeFileSync('src/data/fotos-leves.json', JSON.stringify(lista, null, 2) + '\n');
console.log(`${Object.keys(lista).length} fotos geradas em ${pasta}.`);
