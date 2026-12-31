// Catálogo que o servidor usa para responder pelo assistente San (api/_catalogo-san.js).
// Os textos saem das páginas geradas em dist, que vêm de src/data/san.ts: assim, o que o San lê é sempre o do site,
// e o navegador só diz quais entradas consultar.
//   node scripts/catalogo-san.mjs             grava o catálogo (rode depois de npm run build)
//   node scripts/catalogo-san.mjs --conferir  falha se o catálogo gravado estiver diferente do site
import { readFileSync, writeFileSync } from 'node:fs';

const arquivo = 'api/_catalogo-san.js';
const paginas = { pt: 'dist/index.html', en: 'dist/en/index.html', es: 'dist/es/index.html' };

function entradas(pagina) {
  const atributo = readFileSync(pagina, 'utf8').match(/<[^>]*\bdata-san\b[^>]*\bdata-config="([^"]*)"/);
  if (!atributo) throw new Error(`${pagina}: não achei o catálogo do San.`);
  const texto = atributo[1].replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#38;|&amp;/g, '&');
  return JSON.parse(texto).entradas.map(({ titulo, url, resumo }) => ({ titulo, url, resumo }));
}

const catalogo = Object.fromEntries(Object.entries(paginas).map(([idioma, pagina]) => [idioma, entradas(pagina)]));
const conteudo = `// Gerado por scripts/catalogo-san.mjs a partir das páginas do site. Não edite à mão.\nexport default ${JSON.stringify(catalogo, null, 1)};\n`;

if (process.argv.includes('--conferir')) {
  let atual = '';
  try { atual = readFileSync(arquivo, 'utf8'); } catch { /* ainda não existe */ }
  if (atual !== conteudo) {
    console.error('O catálogo do San está desatualizado. Rode: npm run build && npm run catalogo:san');
    process.exit(1);
  }
  console.log('Catálogo do San: igual ao site.');
} else {
  writeFileSync(arquivo, conteudo);
  console.log(`Catálogo do San gravado em ${arquivo}.`);
}
