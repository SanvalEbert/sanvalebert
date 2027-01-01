// Gera as imagens exibidas quando um link do site é compartilhado (1200 x 630 px).
// Uso: npm run compartilhar. A da imersão tem arte própria e não passa por aqui.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const cartoes = {
  // A abertura apresenta Sanval, com o nome em destaque e as áreas no lugar do endereço.
  // Recorte: partes cortadas da foto (cima, direita, baixo, esquerda).
  portal: { foto: 'palco-cimatec-microfone', foco: '50% 0', recorte: '0 22.4% 33% 17.1%', pt: ['Sanval Ebert', 'Conheça meu trabalho', 'Educação, pesquisa e tecnologia'], en: ['Sanval Ebert', 'Get to know my work', 'Education, research and technology'], es: ['Sanval Ebert', 'Conozca mi trabajo', 'Educación, investigación y tecnología'] },
  sobre: { foto: 'conversa-jaqueta-jeans', foco: '46% 0', pt: ['Sobre mim', 'Trajetória, pesquisas e resultados'], en: ['About me', 'Path, research and results'], es: ['Sobre mí', 'Trayectoria, investigación y resultados'] },
  pesquisa: { foto: 'palco-cimatec-aplausos', foco: '50% 0', pt: ['Radar de Fomento', 'Para pesquisadores'], en: ['Radar de Fomento', 'For researchers'], es: ['Radar de Fomento', 'Para investigadores'] },
  estudantes: { foto: 'palco-cimatec-aplausos', foco: '50% 0', pt: ['Resultados', 'Educação, pesquisa e tecnologia'], en: ['Results', 'Education, research and technology'], es: ['Resultados', 'Educación, investigación y tecnología'] },
  palestras: { foto: 'palco-cimatec-microfone', foco: '52% 0', pt: ['Palestras e eventos', 'Leve a conversa sobre IA para o seu evento'], en: ['Talks and events', 'Bring the AI conversation to your event'], es: ['Charlas y eventos', 'Lleve la conversación sobre IA a su evento'] },
  servicos: { foto: 'palco-cimatec-microfone', foco: '52% 0', pt: ['Consultoria e Negócios', 'Experiências com a tecnologia'], en: ['Consulting and Business', 'Experiences with technology'], es: ['Consultoría y Negocios', 'Experiencias con la tecnología'] },
  dicas: { foto: 'conversa-jaqueta-jeans', foco: '46% 0', pt: ['Dicas e treinamentos', 'Cursos e plataformas que recomendo'], en: ['Tips and training', 'Courses and platforms I recommend'], es: ['Consejos y formación', 'Cursos y plataformas que recomiendo'] },
};

const dados = (arquivo, tipo) => `data:${tipo};base64,${readFileSync(arquivo).toString('base64')}`;
const letra = (nome) => dados(`node_modules/@fontsource-variable/${nome}/files/${nome}-latin-wght-normal.woff2`, 'font/woff2');
const estilo = `
  @font-face { font-family: Inter; src: url(${letra('inter')}); font-weight: 100 900; }
  @font-face { font-family: Caveat; src: url(${letra('caveat')}); font-weight: 400 700; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: linear-gradient(135deg, #0a1d31, #05121f); color: #fff; font-family: Inter; }
  .texto { position: absolute; left: 65px; top: 60px; bottom: 60px; width: 670px; display: flex; flex-direction: column; justify-content: space-between; }
  .marca { width: 285px; align-self: flex-start; }
  h1 { font-size: 70px; line-height: 1.1; letter-spacing: -.025em; font-weight: 750; text-wrap: balance; }
  .nome h1 { font-size: 100px; }
  .nome .marca { width: 110px; }
  p { text-wrap: balance; margin-top: 26px; font-family: Caveat; font-size: 45px; line-height: 1.1; font-weight: 600; color: #21c4ce; }
  .site { font-size: 23px; color: #b9c9d8; }
  .foto { position: absolute; top: 0; right: 0; width: 455px; height: 630px; object-fit: cover; clip-path: polygon(77px 0, 100% 0, 100% 100%, 0 100%); }
  .faixa { position: absolute; top: 0; right: 0; width: 467px; height: 630px; background: #21c4ce; clip-path: polygon(77px 0, 100% 0, 100% 100%, 0 100%); }`;

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM });
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
for (const [nome, { foto, foco, recorte = '0', ...textos }] of Object.entries(cartoes)) {
  for (const [idioma, [titulo, apoio, areas]] of Object.entries(textos)) {
    await pagina.setContent(`<html lang="${idioma}"><style>${estilo}</style><div class="faixa"></div><img class="foto" style="object-position:${foco};object-view-box:inset(${recorte})" src="${dados(`public/images/${foto}.jpg`, 'image/jpeg')}"><div class="texto${areas ? ' nome' : ''}"><img class="marca" src="${dados(`public/brand/${areas ? 'simbolo' : 'logo-horizontal-compacto'}-escuro.svg`, 'image/svg+xml')}"><div><h1>${titulo}</h1><p>${apoio}</p></div><div class="site">${areas ?? 'sanvalebert.com.br'}</div></div></html>`);
    await pagina.evaluate(() => document.fonts.ready);
    await pagina.screenshot({ path: `public/images/cartao-${nome}-${idioma}.jpg`, type: 'jpeg', quality: 82 });
  }
}
await navegador.close();
console.log('Imagens de compartilhamento geradas em public/images/.');
