import { test, expect, type Page } from '@playwright/test';

// O San precisa conhecer o que está no portal: cada pergunta deve levar à página certa,
// com o texto da página, mesmo quando a IA não responde.
const casos: [string, string, string, string, RegExp, string][] = [
  // [idioma, entrada, botão do San, pergunta, resposta, página de origem]
  ['pt', '/', 'Pergunte ao San', 'Quando é a imersão?', /23, 24 e 25 de fevereiro de 2027/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'Como me inscrevo na imersão?', /Preencha o formulário/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'O que vou construir na imersão?', /Agentes de IA/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'A IA vai substituir o professor?', /o professor revisa, decide e ensina/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'Preciso de experiência para a imersão?', /Preciso ter experiência com IA\? Não/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'Como entro no grupo de WhatsApp?', /Entre no grupo de WhatsApp pelo convite/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'Qual é o programa das aulas?', /Terça, 23/, '/ia-para-professores/imersao/'],
  ['pt', '/', 'Pergunte ao San', 'O que é o Radar de Fomento?', /acompanha as chamadas de fomento/, '/pesquisa/'],
  ['pt', '/', 'Pergunte ao San', 'E o Radar de Startups?', /Em breve/, '/servicos/#radar-startups'],
  ['pt', '/', 'Pergunte ao San', 'O que é a Consultoria e Negócios?', /Radar de Startups/, '/servicos/'],
  ['pt', '/', 'Pergunte ao San', 'Que curso de graduação você recomenda?', /Ciência de Dados e Inteligência Artificial \(EAD e semipresencial, 4 anos\)/, '/dicas/'],
  ['pt', '/', 'Pergunte ao San', 'Tem treinamento gratuito em nuvem?', /AWS Skill Builder/, '/dicas/#plataformas'],
  ['pt', '/', 'Pergunte ao San', 'O que foi a entrevista no BATV?', /TV Bahia/, '/sobre/#destaques'],
  ['pt', '/', 'Pergunte ao San', 'Quem é Sanval Ebert?', /doutor em Difusão do Conhecimento/, '/sobre/'],
  ['pt', '/', 'Pergunte ao San', 'Quais são os resultados dos estudantes?', /2º lugar mundial/, '/estudantes/'],
  ['pt', '/', 'Pergunte ao San', 'Quais dados meus vocês guardam?', /./, '/privacidade/'],
  ['pt', '/', 'Pergunte ao San', 'Como apago meus dados?', /./, '/privacidade/'],
  ['pt', '/', 'Pergunte ao San', 'Quantas citações Sanval tem?', /62 citações no Google Scholar/, '/sobre/#pesquisa'],
  ['pt', '/', 'Pergunte ao San', 'Sanval faz palestras?', /palestras sobre IA/, '/palestras/'],
  ['en', '/en/', 'Ask San', 'When is the immersion?', /February 23, 24 and 25, 2027/, '/en/ai-for-teachers/immersion/'],
  ['en', '/en/', 'Ask San', 'What is Radar de Fomento?', /tracks research funding calls/, '/en/research/'],
  ['en', '/en/', 'Ask San', 'Which degree do you recommend?', /Computer Engineering/, '/en/tips/'],
  ['en', '/en/', 'Ask San', 'How do you use my data?', /./, '/en/privacy/'],
  ['es', '/es/', 'Pregunte a San', '¿Cuándo es la inmersión?', /23, 24 y 25 de febrero de 2027/, '/es/ia-para-docentes/'],
  ['es', '/es/', 'Pregunte a San', '¿Qué es el Radar de Fomento?', /convocatorias de financiación/, '/es/investigacion/'],
  ['es', '/es/', 'Pregunte a San', '¿Qué carrera recomienda?', /Ingeniería de Computación/, '/es/consejos/'],
  ['es', '/es/', 'Pregunte a San', '¿Cómo protegen mis datos?', /./, '/es/privacidad/'],
];

async function perguntar(page: Page, entrada: string, botao: string, pergunta: string) {
  await page.route(/vlibras\.gov\.br/, (r) => r.abort());
  await page.route('**/api/chat', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"erro":"ai_not_configured"}' }));
  await page.goto(entrada);
  await page.getByRole('button', { name: new RegExp(botao) }).click();
  await page.locator('[data-san-form] input').fill(pergunta);
  await page.locator('[data-san-form] input').press('Enter');
  const resposta = page.getByRole('log').locator('.san-mensagem').last();
  await expect(resposta.getByRole('link').first()).toBeVisible();
  return resposta;
}

for (const [idioma, entrada, botao, pergunta, texto, pagina] of casos) {
  test(`San (${idioma}): ${pergunta}`, async ({ page }) => {
    const resposta = await perguntar(page, entrada, botao, pergunta);
    await expect(resposta.locator('p')).toHaveText(texto);
    expect(await resposta.getByRole('link').first().getAttribute('href')).toContain(pagina);
  });
}

for (const [entrada, menu] of [['/', 'pt'], ['/en/', 'en'], ['/es/', 'es']]) {
  test(`San (${menu}) tem resposta para todas as páginas do menu, e os endereços existem`, async ({ page, request }) => {
    await page.route(/vlibras\.gov\.br/, (r) => r.abort());
    await page.goto(entrada);
    const urls: string[] = await page.locator('[data-san]').evaluate((e) => JSON.parse((e as HTMLElement).dataset.config!).entradas.map((x: { url: string }) => x.url));
    const internas = [...new Set(urls.filter((u) => u.startsWith('/')).map((u) => u.split('#')[0]))];
    for (const u of internas) expect((await request.get(u)).status(), u).toBe(200);
    const doMenu = await page.locator('main a').evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href)).filter((u) => u.origin === location.origin).map((u) => u.pathname));
    const cobertas = (u: string) => internas.some((i) => i === u || i.startsWith(u));
    expect(doMenu.length).toBeGreaterThan(0);
    expect(doMenu.filter((u) => !cobertas(u))).toEqual([]);
  });
}
