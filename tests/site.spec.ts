import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const paginas = [
  { rota: '/pesquisa/', idioma: 'pt-BR' },
  { rota: '/en/research/', idioma: 'en' },
  { rota: '/contratar/', idioma: 'pt-BR' },
  { rota: '/en/hire/', idioma: 'en' },
  { rota: '/', idioma: 'pt-BR' },
  { rota: '/palestras/', idioma: 'pt-BR' },
  { rota: '/servicos/', idioma: 'pt-BR' },
  { rota: '/en/services/', idioma: 'en' },
  { rota: '/privacidade/', idioma: 'pt-BR' },
  { rota: '/en/privacy/', idioma: 'en' },
  { rota: '/estudantes/', idioma: 'pt-BR' },
  { rota: '/en/', idioma: 'en' },
  { rota: '/en/talks/', idioma: 'en' },
  { rota: '/en/students/', idioma: 'en' },
  { rota: '/es/', idioma: 'es' },
  { rota: '/es/investigacion/', idioma: 'es' },
  { rota: '/sobre/', idioma: 'pt-BR' },
  { rota: '/en/about/', idioma: 'en' },
  { rota: '/es/sobre-mi/', idioma: 'es' },
  { rota: '/dicas/', idioma: 'pt-BR' },
  { rota: '/en/tips/', idioma: 'en' },
  { rota: '/es/consejos/', idioma: 'es' },
  { rota: '/es/resultados/', idioma: 'es' },
  { rota: '/es/charlas/', idioma: 'es' },
  { rota: '/es/servicios/', idioma: 'es' },
  { rota: '/es/privacidad/', idioma: 'es' },
  { rota: '/es/contratar/', idioma: 'es' },
  { rota: '/ia-para-professores/', idioma: 'pt-BR' },
  { rota: '/en/ai-for-teachers/', idioma: 'en' },
  { rota: '/es/ia-para-docentes/', idioma: 'es' },
  { rota: '/ia-para-professores/planejamento/', idioma: 'pt-BR' },
  { rota: '/en/ai-for-teachers/planning/', idioma: 'en' },
  { rota: '/es/ia-para-docentes/planificacion/', idioma: 'es' },
  { rota: '/ia-para-professores/imersao/', idioma: 'pt-BR' },
  { rota: '/en/ai-for-teachers/immersion/', idioma: 'en' },
  { rota: '/es/ia-para-docentes/inmersion/', idioma: 'es' },
  { rota: '/ia-para-professores/planejamento/teste/', idioma: 'pt-BR' },
  { rota: '/en/ai-for-teachers/planning/pilot/', idioma: 'en' },
  { rota: '/es/ia-para-docentes/planificacion/prueba/', idioma: 'es' },
];

// O widget do VLibras vem de um servidor externo; nos testes ele é bloqueado
// para que o resultado não dependa da internet.
async function abrir(page: Page, rota: string) {
  await page.route(/vlibras\.gov\.br/, (r) => r.abort());
  await page.goto(rota);
}

for (const { rota, idioma } of paginas) {
  test.describe(`página ${rota}`, () => {
    test('carrega com título, idioma e um único h1', async ({ page }) => {
      await abrir(page, rota);
      await expect(page).toHaveTitle(/Sanval Ebert/);
      await expect(page.locator('html')).toHaveAttribute('lang', idioma);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    });

    test('não tem rolagem lateral', async ({ page }) => {
      await abrir(page, rota);
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(sobra).toBeLessThanOrEqual(0);
    });

    test('passa nas regras de acessibilidade WCAG 2.1 A e AA', async ({ page }) => {
      await abrir(page, rota);
      const resultado = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .exclude('[vw]')
        .analyze();
      expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  });
}

test('o botão de idioma leva à mesma página no outro idioma e volta', async ({ page }) => {
  await abrir(page, '/palestras/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/talks\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('link', { name: 'Español' }).click();
  await expect(page).toHaveURL(/\/es\/charlas\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await page.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL(/\/palestras\/$/);
});

test('seletor de idioma mostra as siglas PT, EN e ES com o idioma atual marcado', async ({ page }) => {
  for (const [rota, atual, rotulo] of [['/', 'PT', 'Idioma'], ['/en/', 'EN', 'Language'], ['/es/', 'ES', 'Idioma']]) {
    await abrir(page, rota);
    const seletor = page.getByRole('navigation', { name: rotulo, exact: true });
    await expect(seletor).toContainText('PT');
    await expect(seletor).toContainText('EN');
    await expect(seletor).toContainText('ES');
    await expect(seletor.locator('[aria-current="true"]')).toContainText(atual);
    await expect(seletor.getByRole('link')).toHaveCount(2);
  }
});

test('a versão em espanhol traduz a abertura, Sobre mí, Consejos e o San', async ({ page }) => {
  await abrir(page, '/es/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Educación, investigación y tecnología');
  await expect(page.getByRole('button', { name: /^Para investigadores/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Pregunte a San/ })).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/Conheça|Pesquisa e publicações|Dicas e treinamentos/);
  await abrir(page, '/es/sobre-mi/');
  await expect(page.getByRole('heading', { level: 1, name: 'Sobre mí' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Destacados', exact: true })).toContainText('BATV');
  await abrir(page, '/es/consejos/');
  await expect(page.getByRole('heading', { level: 1, name: 'Consejos y formación' })).toBeVisible();
  await expect(page.getByRole('article', { name: /Grado en computación en la Universidad SENAI CIMATEC/ })).toBeVisible();
});

test('inscrição na própria página: valida, envia e mostra o link do grupo', async ({ page }) => {
  let enviado: Record<string, unknown> | null = null;
  await page.route('**/api/inscricoes', async (rota) => {
    enviado = rota.request().postDataJSON();
    await rota.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, grupo: 'https://chat.whatsapp.com/teste' }) });
  });
  await abrir(page, '/ia-para-professores/imersao/');
  const form = page.locator('[data-formulario]');
  await form.getByRole('button', { name: 'Confirmar minha inscrição' }).click();
  await expect(form.getByRole('alert')).toContainText('Revise os campos');
  expect(enviado).toBeNull();
  await form.getByLabel('Nome completo', { exact: true }).fill('Maria da Silva');
  await form.getByLabel('WhatsApp com DDD', { exact: true }).fill('(71) 99999-1234');
  await form.getByLabel('E-mail', { exact: true }).fill('maria@escola.edu.br');
  await form.getByLabel('Cidade', { exact: true }).fill('Salvador');
  await form.locator('select[name="estado"]').selectOption('BA');
  await form.getByLabel('Instituição onde ensina', { exact: true }).fill('Escola Estadual');
  await form.getByLabel('Iniciante', { exact: true }).check();
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Confirmar minha inscrição' }).click();
  const sucesso = page.locator('[data-sucesso]');
  await expect(sucesso).toBeVisible();
  await expect(sucesso).toContainText('Inscrição confirmada!');
  await expect(sucesso.getByRole('link')).toHaveCount(1);
  // Quem acabou de se inscrever precisa ver a confirmação inteira, sem rolar a página.
  await expect(sucesso).toBeInViewport({ ratio: 1 });
  await expect(sucesso.getByRole('link', { name: /Entrar no grupo de WhatsApp/ })).toHaveAttribute('href', 'https://chat.whatsapp.com/teste');
  expect(enviado).toMatchObject({ email: 'maria@escola.edu.br', estado: 'BA', experiencia_ia: 'Iniciante', consentimento_lgpd: true });
});

test('quem já está inscrito também recebe o convite do grupo', async ({ page }) => {
  await page.route('**/api/inscricoes', (rota) => rota.fulfill({ status: 409, contentType: 'application/json', body: '{"erro":"already_registered","grupo":"https://chat.whatsapp.com/teste"}' }));
  await abrir(page, '/es/ia-para-docentes/inmersion/');
  const form = page.locator('[data-formulario]');
  await form.getByLabel('Nombre completo').fill('María Pérez');
  await form.getByLabel('WhatsApp con código de área').fill('71999991234');
  await form.getByLabel('Correo electrónico', { exact: true }).fill('maria@escuela.edu');
  await form.getByLabel('Ciudad').fill('Salvador');
  await form.getByLabel('Estado (Brasil)').selectOption('BA');
  await form.getByLabel('Institución donde enseña').fill('Escuela');
  await form.getByLabel('Avanzada').check();
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Confirmar mi inscripción' }).click();
  const sucesso = page.locator('[data-sucesso]');
  await expect(sucesso).toContainText('ya está inscrito');
  await expect(sucesso.getByRole('link', { name: /Entrar al grupo de WhatsApp/ })).toHaveAttribute('href', 'https://chat.whatsapp.com/teste');
  await expect(sucesso.locator('[data-sem-grupo]').first()).toBeHidden();
});

async function preencher(page: Page) {
  await page.locator('#i-nome').fill('Maria da Silva');
  await page.locator('#i-whatsapp').fill('(71) 99999-1234');
  await page.locator('#i-email').fill('maria@escola.edu.br');
  await page.locator('#i-cidade').fill('Salvador');
  await page.locator('#i-estado').selectOption('BA');
  await page.locator('#i-instituicao').fill('Escola Estadual');
  await page.getByLabel('Iniciante', { exact: true }).check();
  await page.locator('[name="consentimento_lgpd"]').check();
}

test('inscrição aponta cada campo com erro e limpa o aviso quando é corrigido', async ({ page }) => {
  await abrir(page, '/ia-para-professores/imersao/');
  await page.getByRole('button', { name: 'Confirmar minha inscrição' }).click();
  await expect(page.locator('.erro-campo:visible')).toHaveCount(8);
  await expect(page.locator('#i-nome')).toBeFocused();
  await expect(page.locator('#i-nome')).toHaveAccessibleDescription('Informe seu nome completo.');
  const resultado = await new AxeBuilder({ page }).include('#inscricao').analyze();
  expect(resultado.violations.map((v) => v.id)).toEqual([]);
  await preencher(page);
  await expect(page.locator('.erro-campo:visible')).toHaveCount(0);
  await expect(page.locator('[data-erro]')).toBeHidden();
  // Formatos que o navegador aceita e o servidor recusa.
  await page.locator('#i-whatsapp').fill('((((----))))');
  await page.locator('#i-email').fill('maria@escola');
  await page.getByRole('button', { name: 'Confirmar minha inscrição' }).click();
  await expect(page.locator('.erro-campo:visible')).toHaveCount(2);
  await expect(page.locator('#i-whatsapp')).toBeFocused();
});

test('falha no envio mantém os dados preenchidos e permite tentar de novo', async ({ page }) => {
  let tentativas = 0;
  await page.route('**/api/inscricoes', (rota) => (++tentativas === 1
    ? rota.abort()
    : rota.fulfill({ status: 201, contentType: 'application/json', body: '{"ok":true,"grupo":null}' })));
  await abrir(page, '/ia-para-professores/imersao/');
  await preencher(page);
  const enviar = page.getByRole('button', { name: 'Confirmar minha inscrição' });
  await enviar.click();
  await expect(page.locator('[data-erro]')).toContainText('Não foi possível concluir');
  await expect(page.locator('#i-nome')).toHaveValue('Maria da Silva');
  await enviar.click();
  // Sem convite configurado, a página orienta a pedir o convite.
  await expect(page.getByRole('link', { name: /Pedir o convite pelo WhatsApp/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Entrar no grupo de WhatsApp/ })).toBeHidden();
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('inscrição orienta o contato e não envia dados pelo endereço', async ({ page }) => {
    await page.goto('/ia-para-professores/imersao/');
    await expect(page.locator('noscript p')).toBeVisible();
    await expect(page.locator('noscript p')).toContainText('ative o JavaScript do navegador');
    await expect(page.getByRole('button', { name: 'Confirmar minha inscrição' })).toBeDisabled();
    await expect(page.locator('[data-formulario]')).toHaveAttribute('method', 'post');
  });
});

test('página da imersão cabe em telas de 320 px, mesmo com os avisos de erro', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const rota of ['/ia-para-professores/imersao/', '/en/ai-for-teachers/immersion/', '/es/ia-para-docentes/inmersion/']) {
    await abrir(page, rota);
    await page.locator('.enviar').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

test('no celular, o botão flutuante não cobre o convite nem o formulário', async ({ page }, info) => {
  test.skip(info.project.name !== 'celular', 'comportamento só de tela estreita');
  await abrir(page, '/ia-para-professores/imersao/');
  await expect(page.locator('.san-abrir')).toBeHidden();
  await page.locator('#programacao').scrollIntoViewIfNeeded();
  await page.locator('.noites').scrollIntoViewIfNeeded();
  await expect(page.locator('.san-abrir')).toBeVisible();
  await page.locator('#i-cidade').scrollIntoViewIfNeeded();
  await expect(page.locator('.san-abrir')).toBeHidden();
});

test('página da imersão tem imagem de compartilhamento e dados do evento nos três idiomas', async ({ page }) => {
  for (const rota of ['/ia-para-professores/imersao/', '/en/ai-for-teachers/immersion/', '/es/ia-para-docentes/inmersion/']) {
    await abrir(page, rota);
    const imagem = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect((await page.request.get(new URL(imagem!).pathname)).headers()['content-type']).toContain('image/jpeg');
    const evento = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(evento).toMatchObject({ '@type': 'EducationEvent', startDate: '2027-02-23T20:00-03:00', isAccessibleForFree: true });
    expect(evento.subEvent).toHaveLength(3);
  }
});

// Em telas estreitas os itens ficam atrás do botão Menu.
async function abrirMenu(page: Page) {
  const botao = page.locator('[data-menu-botao]');
  if (await botao.isVisible()) await botao.click();
}

test('menu tem os cinco itens na ordem definida e leva a páginas existentes, nos três idiomas', async ({ page }) => {
  for (const [rota, menu, itens] of [
    ['/pesquisa/', 'Menu principal', [['Sobre mim', '/sobre/'], ['Para professores', '/ia-para-professores/imersao/'], ['Para pesquisadores', '/pesquisa/'], ['Dicas e Treinamentos', '/dicas/'], ['Consultoria e Negócios', '/servicos/']]],
    ['/en/research/', 'Main menu', [['About me', '/en/about/'], ['For teachers', '/en/ai-for-teachers/immersion/'], ['For researchers', '/en/research/'], ['Tips and Training', '/en/tips/'], ['Consulting and Business', '/en/services/']]],
    ['/es/investigacion/', 'Menú principal', [['Sobre mí', '/es/sobre-mi/'], ['Para docentes', '/es/ia-para-docentes/inmersion/'], ['Para investigadores', '/es/investigacion/'], ['Consejos y Formación', '/es/consejos/'], ['Consultoría y Negocios', '/es/servicios/']]],
  ] as [string, string, string[][]][]) {
    await abrir(page, rota);
    await abrirMenu(page);
    const links = page.getByRole('navigation', { name: menu }).getByRole('link');
    await expect(links).toHaveText(itens.map(([nome]) => nome));
    for (const [k, [, destino]] of itens.entries()) await expect(links.nth(k)).toHaveAttribute('href', destino);
  }
});

test('página da imersão não repete o menu do portal e oferece a volta ao início', async ({ page }) => {
  for (const [rota, nome, inicio] of [['/ia-para-professores/imersao/', 'Início', '/'], ['/en/ai-for-teachers/immersion/', 'Home', '/en/'], ['/es/ia-para-docentes/inmersion/', 'Inicio', '/es/']]) {
    await abrir(page, rota);
    await expect(page.locator('#menu-principal, [data-menu-botao]')).toHaveCount(0);
    await expect(page.locator('.portal-header').getByRole('link', { name: nome, exact: true })).toHaveAttribute('href', inicio);
  }
});

test('botão Menu abre, fecha com Esc e devolve o foco', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await abrir(page, '/pesquisa/');
  const botao = page.getByRole('button', { name: 'Menu', exact: true });
  const lista = page.locator('#menu-principal');
  await expect(lista).toBeHidden();
  await botao.click();
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await expect(lista).toBeVisible();
  const resultado = await new AxeBuilder({ page }).include('.portal-header').analyze();
  expect(resultado.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(lista).toBeHidden();
  await expect(botao).toBeFocused();
  await botao.click();
  await page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: 'Dicas e Treinamentos', exact: true }).click();
  await expect(page).toHaveURL(/\/dicas\/$/);
});

test('menu cabe em uma linha a partir de 1241 px, com a marca legível', async ({ page }) => {
  await page.setViewportSize({ width: 1241, height: 800 });
  for (const rota of ['/pesquisa/', '/en/research/', '/es/investigacion/']) {
    await abrir(page, rota);
    const marca = (await page.locator('.identidade').boundingBox())!;
    const menu = (await page.locator('.menu').boundingBox())!;
    expect(marca.width).toBeGreaterThan(150);
    expect(marca.x + marca.width).toBeLessThanOrEqual(menu.x);
    expect(menu.height).toBeLessThan(60);
  }
});

test('página da imersão traz o título aprovado, as datas, as três noites e a inscrição', async ({ page }) => {
  await abrir(page, '/ia-para-professores/imersao/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Crie com IA\.\s+Transforme ensinando\.\s+Cresça como professor\./);
  await expect(page.locator('main')).toContainText('23, 24 e 25 de fevereiro de 2027');
  await expect(page.locator('main')).toContainText('20h às 21h');
  await expect(page.locator('main')).not.toContainText(/novembro|17\/11|2026-11/);
  await expect(page.locator('.noites h3')).toHaveText(['Descubra', 'Crie', 'Multiplique']);
  for (const data of ['2027-02-23T20:00-03:00', '2027-02-24T20:00-03:00', '2027-02-25T20:00-03:00']) {
    await expect(page.locator(`time[datetime="${data}"]`)).toHaveCount(1);
  }
  await page.getByRole('link', { name: 'Quero participar' }).click();
  await expect(page.getByLabel('Nome completo', { exact: true })).toBeInViewport();
  await expect(page.locator('.partes dt')).toHaveText(['A aula completa', 'Voz e vídeo', 'Agentes de IA', 'Sua aula', 'Sua carreira']);
  // O convite do grupo só aparece depois da inscrição.
  expect(await page.content()).not.toContain('chat.whatsapp.com');
  await expect(page.locator('main')).not.toContainText(/mentoria/i);
  await expect(page.locator('main a[href*="professor-ia-eosin"]')).toHaveCount(0);
  await expect(page.locator('main')).toContainText('Prêmio Innpulse Bahia 2026');
  // A agenda é de quem já se inscreveu.
  await expect(page.getByRole('link', { name: 'Adicionar as três aulas à agenda' })).toHaveCount(0);
  await expect(page.locator('.duvidas')).not.toContainText('telefone');
  const ics = await (await page.request.get('/agenda/imersao-ia-fevereiro-2027.ics')).text();
  expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect(ics).toContain('DTSTART:20270223T230000Z');
  expect(ics).not.toContain('professor-ia-eosin');
});

test('painel para professores lista os serviços e filtra por contexto', async ({ page }) => {
  await abrir(page, '/ia-para-professores/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Serviços para');
  await expect(page.locator('.portal-header .menu a.chamada')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: /Conhecer o serviço/ })).toHaveAttribute('href', '/ia-para-professores/planejamento/');
  await expect(page.getByRole('link', { name: /Ver programação e inscrição/ })).toHaveAttribute('href', '/ia-para-professores/imersao/');
  const cartoes = page.locator('[data-servicos] > li');
  await expect(cartoes.filter({ visible: true })).toHaveCount(3);
  await page.getByRole('button', { name: 'Ensino superior' }).click();
  await expect(page.getByRole('button', { name: 'Ensino superior' })).toHaveAttribute('aria-pressed', 'true');
  await expect(cartoes.filter({ visible: true })).toHaveCount(2);
  await page.getByRole('button', { name: 'Educação profissional' }).click();
  await expect(page.getByRole('heading', { name: 'Imersão IA na Prática Docente' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Planejamento e materiais da disciplina' })).toBeHidden();
});

test('serviço de planejamento mostra os dois contextos e o convite para o teste', async ({ page }) => {
  await abrir(page, '/ia-para-professores/planejamento/');
  await expect(page.getByRole('heading', { level: 3, name: 'Educação básica' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3, name: 'Ensino superior' })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('PPC');
  await expect(page.locator('main')).toContainText('Projeto político-pedagógico (PPP)');
  const participar = page.getByRole('link', { name: /Quero participar do teste/ }).first();
  await expect(participar).toHaveAttribute('href', '/ia-para-professores/planejamento/teste/');
  await expect(page.getByRole('link', { name: /Prefiro conversar pelo WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\/5571985558490\?text=/);
  await expect(page.locator('.portal-header .menu a.chamada')).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: /Painel de serviços/ }).click();
  await expect(page).toHaveURL(/\/ia-para-professores\/$/);
});

async function simularConta(page: Page, logado = true) {
  const sessao = logado ? '{access_token:"token-teste",user:{email:"maria@escola.edu.br",user_metadata:{full_name:"Maria da Silva"}}}' : 'null';
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm', (rota) => rota.fulfill({
    status: 200, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' },
    body: `export function createClient(){let s=${sessao};return {auth:{getSession:async()=>({data:{session:s},error:null}),signInWithOAuth:async()=>{window.__oauth=true;return {error:null}},signOut:async()=>{s=null;return {error:null}}}}}`,
  }));
  await page.route('**/api/planejamento-meus', (rota) => rota.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
    usuario: { email: 'maria@escola.edu.br' },
    planos: [{ chave: '0f1e2d3c-4b5a-4968-8776-655443322110', criado_em: '2026-12-07T10:38:30Z', disciplina: 'Fundamentos de Computação na Nuvem', aulas: 16, livros: 3 }],
    pedidos: [{ protocolo: '30DDA896', criado_em: '2026-12-05T16:40:00Z', status: 'novo', disciplina: 'Redes' }],
  }) }));
}

async function preencherAteModo(page: Page) {
  await simularConta(page);
  await abrir(page, '/ia-para-professores/planejamento/teste/');
  await expect(page.locator('[data-conta-email]')).toHaveText('maria@escola.edu.br');
  const form = page.locator('[data-form]');
  await form.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('alert')).toContainText('Revise os campos');
  await expect(form.getByLabel('Nome completo')).toHaveValue('Maria da Silva');
  await expect(form.getByLabel('E-mail')).toHaveValue('maria@escola.edu.br');
  await form.getByLabel('Instituição onde ensina').fill('Universidade X');
  await form.getByText('Ensino superior').click();
  await form.getByLabel('Curso em que atua').fill('Engenharia de Computação');
  await form.getByLabel('Disciplina', { exact: true }).fill('Computação em Nuvem');
  await form.getByRole('button', { name: 'Continuar' }).click();
  await form.getByLabel('Plano de ensino da disciplina').setInputFiles({ name: 'plano.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 teste') });
  await form.getByLabel('Calendário escolar ou acadêmico').setInputFiles({ name: 'calendario.txt', mimeType: 'text/plain', buffer: Buffer.from('fevereiro a junho') });
  await form.getByLabel('Horários das aulas').fill('terças e quintas, 19h às 20h40');
  await expect(form.getByText('Projeto político-pedagógico da escola (PPP)')).toBeHidden();
  await form.getByRole('button', { name: 'Continuar' }).click();
  return form;
}

test('teste do serviço: produção assistida envia os documentos e mostra o protocolo', async ({ page }) => {
  let enviado: Record<string, any> | null = null;
  let autorizacao = '';
  await page.route('**/api/planejamento-pedido', async (rota) => {
    enviado = rota.request().postDataJSON();
    autorizacao = rota.request().headers()['authorization'] || '';
    await rota.fulfill({ status: 201, contentType: 'application/json', body: '{"ok":true,"protocolo":"AB12CD34"}' });
  });
  const form = await preencherAteModo(page);
  await form.getByText('Produção assistida', { exact: true }).click();
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Enviar para a equipe' }).click();
  await expect(page.getByRole('heading', { name: 'Pedido recebido' })).toBeVisible();
  await expect(page.locator('[data-form]')).toBeHidden();
  await expect(page.locator('main')).toContainText('AB12CD34');
  expect(enviado).toMatchObject({ email: 'maria@escola.edu.br', consentimento: true, contexto: { nivel: 'superior', disciplina: 'Computação em Nuvem' } });
  expect(enviado!.documentos.map((d: any) => d.tipo)).toEqual(['plano', 'calendario']);
  expect(autorizacao).toBe('Bearer token-teste');
});

test('teste do serviço: geração automática mostra cronograma e material interativo', async ({ page }) => {
  const plano = { disciplina: 'Computação em Nuvem', resumo_plano: 'Fundamentos de nuvem.', diretrizes_usadas: ['Resolução CNE/CES nº 5/2016'], avisos: ['Feriado em 21/04.'],
    cronograma: [{ numero: 1, data: '03/02/2027', unidade: 'U3', tema: 'Escalabilidade e elasticidade', objetivos: ['Diferenciar escalabilidade e elasticidade'], competencias: ['Projetar sistemas computacionais'], duracao_min: 100, tipo: 'aula', momentos: [{ nome: 'Abertura', minutos: 15, descricao: 'Problema de uma loja em promoção.', recurso: 'cenário de decisão' }, { nome: 'Prática', minutos: 85, descricao: 'Simular escalonamento.', recurso: 'simulador' }], avaliacao: 'Quiz final.', observacao: '' }, { numero: 2, data: '05/02/2027', unidade: 'U3', tema: 'Prova 1', objetivos: [], competencias: [], duracao_min: 100, tipo: 'avaliacao', momentos: [], avaliacao: '', observacao: '' }],
    alinhamento: [{ unidade: 'Unidade 1', referencias: ['Competência de projeto de sistemas'], situacao: 'alinhada', comentario: '' }] };
  const material = { titulo: 'Escalabilidade e elasticidade', resumo: 'Como sistemas crescem.', objetivos: ['Diferenciar conceitos'], referencias: ['Unidade 1'],
    leitura: { minutos: 15, cartoes: [{ titulo: 'Escalar', texto: 'Aumentar a capacidade.' }, { titulo: 'Elasticidade', texto: 'Ajustar à demanda.' }] },
    flashcards: { minutos: 10, cartoes: [{ frente: 'Escala vertical', verso: 'Máquina maior' }] },
    classificacao: { minutos: 10, instrucao: 'Classifique.', categorias: ['Vertical', 'Horizontal'], itens: [{ texto: 'Mais memória', categoria: 'Vertical' }, { texto: 'Mais instâncias', categoria: 'Horizontal' }] },
    cenario: { minutos: 10, situacao: 'Loja em promoção.', pergunta: 'O que fazer?', opcoes: [{ texto: 'Escalonamento automático', consequencia: 'Atende o pico.', adequada: true }, { texto: 'Nada', consequencia: 'Fica fora do ar.', adequada: false }] },
    quiz: { minutos: 10, questoes: [{ enunciado: 'Elasticidade é…', alternativas: ['Ajustar à demanda', 'Comprar servidor', 'Backup', 'DNS'], correta: 0, explicacao: 'Ajuste automático.' }] },
    aprofundamento: { minutos: 10, itens: [{ tipo: 'documentacao', titulo: 'Auto Scaling', fonte: 'AWS', dominio: 'docs.aws.amazon.com', busca: 'auto scaling', por_que: 'Referência oficial.' }] },
    sugestao_professor: 'Comece pelo cenário.' };
  await page.route('**/api/planejamento-gerar', async (rota) => {
    const corpo = rota.request().postDataJSON();
    await rota.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(corpo.etapa === 'plano' ? { plano, chave: '0f1e2d3c-4b5a-4968-8776-655443322110' } : { material }) });
  });
  const form = await preencherAteModo(page);
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Gerar plano das aulas' }).click();
  await expect(page.getByRole('heading', { name: 'Plano de aulas e alinhamento' })).toBeVisible();
  await expect(page.locator('[data-form]')).toBeHidden();
  await expect(page.locator('[data-cronograma] tr')).toHaveCount(2);
  await expect(page.locator('[data-cronograma] tr').first()).toContainText('Problema de uma loja em promoção.');
  await expect(page.locator('[data-cronograma] tr').first()).toContainText('Projetar sistemas computacionais');
  await expect(page.locator('[data-progresso-livros]')).toHaveText('0 de 1 livros digitais gerados');
  await expect(page.getByRole('button', { name: 'Gerar livro digital: Aula 1' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Aula 2$/ })).toHaveCount(0);
  await expect(page.locator('main')).toContainText('Feriado em 21/04.');
  await page.getByRole('button', { name: 'Gerar livro digital: Aula 1' }).click();
  await expect(page.locator('[data-material]')).toContainText('Roteiro da aula');
  await expect(page.getByRole('heading', { level: 2, name: 'Escalabilidade e elasticidade' })).toBeVisible();
  await expect(page.locator('.cartao-leitura')).toContainText('Aumentar a capacidade.');
  await page.getByRole('button', { name: /Próximo/ }).click();
  await expect(page.locator('.cartao-leitura')).toContainText('Ajustar à demanda.');
  await page.getByRole('button', { name: /^Classificar/ }).click();
  await page.getByLabel('Mais memória').selectOption('Vertical');
  await page.getByLabel('Mais instâncias').selectOption('Vertical');
  await page.getByRole('button', { name: 'Conferir' }).click();
  await expect(page.locator('.placar')).toContainText('1 de 2 corretos');
  await page.getByRole('button', { name: /^Quiz/ }).click();
  await page.getByLabel('Ajustar à demanda').check();
  await expect(page.locator('.retorno')).toContainText('Correto');
  await page.getByRole('button', { name: /^Aprofundar/ }).click();
  await expect(page.getByRole('link', { name: /Buscar em docs.aws.amazon.com/ })).toHaveAttribute('href', /site%3Adocs\.aws\.amazon\.com/);
  const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('[vw]').analyze();
  expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('teste do serviço: plano salvo abre pelo link privado com os recursos já gerados, sem nova análise', async ({ page }) => {
  const chave = '0f1e2d3c-4b5a-4968-8776-655443322110';
  let geracoes = 0;
  await simularConta(page, false);
  await page.route('**/api/planejamento-gerar', (rota) => { geracoes++; return rota.fulfill({ status: 500, body: '{}' }); });
  await page.route('**/api/planejamento-historico?chave=*', (rota) => rota.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
    chave, contexto: { nivel: 'superior', curso: 'Engenharia de Computação', disciplina: 'Nuvem' },
    plano: { disciplina: 'Fundamentos de Computação na Nuvem', resumo_plano: 'Resumo.', diretrizes_usadas: [], avisos: [], alinhamento: [],
      cronograma: [{ numero: 1, data: '03/03/2027', unidade: 'U1', tema: 'Modelos de serviço', objetivos: [], competencias: [], duracao_min: 200, tipo: 'aula', momentos: [], avaliacao: '', observacao: '' }] },
    materiais: { 1: { titulo: 'Modelos de serviço na nuvem', resumo: 'r', objetivos: [], referencias: [], leitura: { minutos: 10, cartoes: [{ titulo: 'IaaS', texto: 'Infraestrutura como serviço.' }] }, sugestao_professor: '' } },
  }) }));
  await abrir(page, `/ia-para-professores/planejamento/teste/?plano=${chave}`);
  await expect(page.getByRole('heading', { name: 'Plano de aulas e alinhamento' })).toBeVisible();
  await expect(page.locator('[data-form]')).toBeHidden();
  await expect(page.locator('[data-link-plano]')).toContainText(`?plano=${chave}`);
  await page.getByRole('button', { name: 'Abrir livro digital: Aula 1' }).click();
  await expect(page.locator('.cartao-leitura')).toContainText('Infraestrutura como serviço.');
  expect(geracoes).toBe(0);
  await abrir(page, '/ia-para-professores/planejamento/teste/');
  await expect(page.locator('[data-salvos]')).toContainText('Fundamentos de Computação na Nuvem');
});

test('teste do serviço: sem login pede a conta Google; com login mostra o painel Meus planos', async ({ page }) => {
  await simularConta(page, false);
  await abrir(page, '/ia-para-professores/planejamento/teste/');
  await expect(page.getByRole('heading', { name: 'Entre com a sua conta Google' })).toBeVisible();
  await expect(page.locator('[data-form]')).toBeHidden();
  await page.getByRole('button', { name: 'Entrar com Google' }).click();
  expect(await page.evaluate(() => (window as any).__oauth)).toBe(true);
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await simularConta(page, true);
  await abrir(page, '/ia-para-professores/planejamento/teste/');
  await expect(page.getByRole('heading', { name: 'Meus planos' })).toBeVisible();
  await expect(page.locator('[data-meus-planos] a')).toHaveAttribute('href', '?plano=0f1e2d3c-4b5a-4968-8776-655443322110');
  await expect(page.locator('[data-meus-planos]')).toContainText('3 de 16 livros digitais gerados');
  await expect(page.locator('[data-meus-pedidos]')).toContainText('30DDA896');
  await expect(page.locator('[data-meus-pedidos]')).toContainText('recebido');
  await expect(page.locator('[data-form]')).toBeVisible();
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.locator('[data-form]')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Entre com a sua conta Google' })).toBeVisible();
});

test('cabeçalho mostra a conta conectada e leva ao painel', async ({ page }) => {
  await abrir(page, '/');
  await expect(page.locator('[data-conta-chip]')).toBeHidden();
  await page.evaluate(() => localStorage.setItem('planejar:auth:v1', JSON.stringify({ refresh_token: 'r', user: { email: 'sanvalebert@gmail.com', user_metadata: { full_name: 'Sanval Ebert' } } })));
  await abrir(page, '/');
  const chip = page.locator('[data-conta-chip]');
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute('href', '/ia-para-professores/planejamento/teste/');
  await expect(chip).toHaveAttribute('aria-label', 'Meu painel — conectado como Sanval Ebert');
  await expect(page.locator('[data-conta-iniciais]')).toHaveText('SE');
});

test('o botão de voltar ao topo aparece ao rolar e leva ao início', async ({ page }) => {
  await abrir(page, '/sobre/');
  const botao = page.getByRole('link', { name: 'Voltar ao topo' });
  await expect(botao).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(botao).toBeVisible();
  await botao.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('o VLibras está nas páginas em português e fora das páginas em inglês', async ({ page }) => {
  await abrir(page, '/');
  await expect(page.locator('[vw-access-button]')).toHaveCount(1);
  await abrir(page, '/en/');
  await expect(page.locator('[vw-access-button]')).toHaveCount(0);
});

test('links externos abrem em nova aba com rel seguro; links internos ficam na mesma aba', async ({ page }) => {
  for (const rota of ['/sobre/', '/dicas/', '/pesquisa/', '/estudantes/', '/es/sobre-mi/']) {
    await abrir(page, rota);
    const externos = page.locator('a[href^="http"]:not([href^="http://localhost"])');
    expect(await externos.count()).toBeGreaterThan(3);
    for (const a of await externos.all()) {
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('rel', /noopener/);
    }
    for (const a of await page.locator('a[href^="/"], a[href^="#"]').all()) await expect(a).not.toHaveAttribute('target', '_blank');
  }
});

test('abertura: cinco botões abrem os produtos, um submenu por vez, sem campo de busca', async ({ page }) => {
  for (const [rota, nav, nomes] of [
    ['/', 'Caminhos do portal', ['Sobre mim', 'Para professores', 'Para pesquisadores', 'Dicas e Treinamentos', 'Consultoria e Negócios']],
    ['/en/', 'Portal sections', ['About me', 'For teachers', 'For researchers', 'Tips and Training', 'Consulting and Business']],
    ['/es/', 'Caminos del portal', ['Sobre mí', 'Para docentes', 'Para investigadores', 'Consejos y Formación', 'Consultoría y Negocios']],
  ] as [string, string, string[]][]) {
    await abrir(page, rota);
    await expect(page.locator('main input')).toHaveCount(0);
    // Os botões são a primeira coisa visível da página.
    expect((await page.locator('[data-caminhos]').boundingBox())!.y).toBeLessThan(140);
    await expect(page.locator('#menu-principal')).toHaveCount(0);
    const caminhos = page.getByRole('navigation', { name: nav });
    await expect(caminhos.getByRole('button')).toHaveCount(5);
    // No computador, a imersão já aparece aberta; no celular, tudo começa fechado.
    const largo = page.viewportSize()!.width >= 1200;
    await expect(caminhos.locator('.produtos:visible')).toHaveCount(largo ? 1 : 0);
    if (largo) await expect(caminhos.getByRole('button').nth(1)).toHaveAttribute('aria-expanded', 'true');
    for (const nome of nomes) {
      const botao = caminhos.getByRole('button', { name: new RegExp('^' + nome) });
      await botao.click();
      await expect(botao).toHaveAttribute('aria-expanded', 'true');
      await expect(caminhos.locator('[aria-expanded="true"]')).toHaveCount(1);
      await expect(caminhos.locator('.produtos:visible')).toHaveCount(1);
      const largura = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(largura).toBeLessThanOrEqual(0);
      // Nenhum título de painel fica cortado.
      await expect.poll(() => caminhos.locator('.caminho strong').evaluateAll((e) => e.every((x) => x.scrollWidth <= x.clientWidth + 1))).toBe(true);
    }
    const resultado = await new AxeBuilder({ page }).include('main').analyze();
    expect(resultado.violations.map((v) => v.id)).toEqual([]);
    if (!largo) {
      await page.keyboard.press('Escape');
      await expect(caminhos.locator('.produtos:visible')).toHaveCount(0);
      await expect(caminhos.getByRole('button').last()).toBeFocused();
    }
  }
});

test('abertura: os submenus levam à imersão, ao Radar de Fomento e às seções certas', async ({ page }) => {
  await abrir(page, '/');
  const caminhos = page.getByRole('navigation', { name: 'Caminhos do portal' });
  await caminhos.getByRole('button', { name: /^Para professores/ }).click();
  const imersao = caminhos.getByRole('link', { name: /Imersão gratuita/ });
  await expect(imersao).toContainText('23, 24 e 25 de fevereiro');
  // Mesmo desenho de link em todas as áreas.
  const estilo = (e: Element) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.padding].join(); };
  const cor = await imersao.evaluate(estilo);
  expect(cor).toBe(await caminhos.locator('[data-painel="pesquisa"] a.produto').evaluate(estilo));
  await expect(imersao).toHaveAttribute('href', '/ia-para-professores/imersao/');
  await expect(caminhos.getByRole('link')).toHaveCount(1);
  await caminhos.getByRole('button', { name: /^Para pesquisadores/ }).click();
  await expect(caminhos.getByRole('link')).toHaveCount(1);
  await expect(caminhos.getByRole('link')).toContainText('Radar de Fomento');
  await caminhos.getByRole('button', { name: /^Consultoria e Negócios/ }).click();
  await expect(caminhos.getByRole('link')).toHaveCount(0);
  await expect(caminhos.locator('.produto:visible')).toHaveCount(1);
  await expect(caminhos.locator('.reservado:visible')).toHaveText(/Radar de Startups\s*Editais de investimento\. Em breve/);
  // Toda âncora dos submenus existe na página de destino.
  const destinos = await page.locator('.produtos a[href*="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(destinos.length).toBe(3);
  for (const destino of destinos) {
    const [rota, ancora] = destino.split('#');
    const html = await (await page.request.get(rota)).text();
    expect(html, destino).toContain(`id="${ancora}"`);
  }
});

test('páginas internas têm caminho de volta, atalhos que funcionam e saída para as outras áreas', async ({ page }) => {
  for (const [rota, area] of [['/sobre/', ''], ['/pesquisa/', ''], ['/servicos/', ''], ['/dicas/', ''], ['/palestras/', '/servicos/'], ['/contratar/', '/servicos/'], ['/estudantes/', '/sobre/']]) {
    await abrir(page, rota);
    const trilha = page.getByRole('navigation', { name: 'Você está aqui' });
    await expect(trilha.getByRole('link', { name: 'Início' })).toHaveAttribute('href', '/');
    if (area) await expect(trilha.getByRole('link').last()).toHaveAttribute('href', area);
    for (const href of await page.locator('.atalhos a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
      await expect(page.locator(href), `${rota}${href}`).toHaveCount(1);
    }
    await expect(page.getByRole('navigation', { name: 'Continue no portal' }).getByRole('listitem')).toHaveCount(4);
  }
});

test('toda página interna termina com o menu de opções, nos três idiomas', async ({ page }) => {
  for (const { rota } of paginas.filter((r) => !['/', '/en/', '/es/'].includes(r.rota))) {
    await abrir(page, rota);
    const continuar = page.locator('main nav.continue');
    await expect(continuar, rota).toHaveCount(1);
    await expect(continuar.locator('.todas'), rota).toHaveAttribute('href', rota.startsWith('/en/') ? '/en/' : rota.startsWith('/es/') ? '/es/' : '/');
    await expect(continuar.locator('.todas'), rota).toHaveText(rota.startsWith('/en/') ? 'Back to the options menu' : rota.startsWith('/es/') ? 'Volver al menú de opciones' : 'Voltar ao menu de opções');
    expect(await continuar.getByRole('listitem').count(), rota).toBeGreaterThanOrEqual(4);
  }
});

test('abertura sem JavaScript mostra todos os produtos', async ({ browser }) => {
  const contexto = await browser.newContext({ javaScriptEnabled: false });
  const page = await contexto.newPage();
  await page.goto('/');
  await expect(page.locator('.produtos:visible')).toHaveCount(5);
  await contexto.close();
});

test('abertura: no computador, passar o mouse abre o painel e sempre há um aberto', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await abrir(page, '/');
  const caminhos = page.locator('[data-caminhos]');
  await expect(caminhos.locator('.foto')).toHaveCount(5);
  await caminhos.locator('[data-painel="servicos"]').hover();
  const botao = caminhos.locator('[data-painel="servicos"] [data-caminho]');
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await botao.click();
  await expect(botao).toHaveAttribute('aria-expanded', 'true');
  await expect(caminhos.locator('[aria-expanded="true"]')).toHaveCount(1);
  // O foco em um link não rola o painel por dentro.
  await caminhos.locator('[data-painel="sobre"]').hover();
  await caminhos.getByRole('link', { name: /Resultados dos estudantes/ }).focus();
  expect(await caminhos.locator('[data-painel="sobre"]').evaluate((e) => e.scrollLeft + e.scrollTop)).toBe(0);
});

test('Para pesquisadores abre com só o Radar de Fomento', async ({ page }) => {
  for (const rota of ['/pesquisa/', '/en/research/', '/es/investigacion/']) {
    await abrir(page, rota);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Radar de Fomento');
    await expect(page.locator('main > section').first()).toHaveAttribute('id', 'radar');
    await expect(page.locator('#radar .radar-etapas > li')).toHaveCount(5);
    await expect(page.locator('#radar a.botao')).toHaveAttribute('href', 'https://fomento.sanvalebert.com.br/');
    await expect(page.locator('main > section')).toHaveCount(1);
    await expect(page.locator('[data-publicacao]')).toHaveCount(0);
  }
});

test('destaques ficam em carrossel com links para as redes', async ({ page }) => {
  await abrir(page, '/sobre/');
  const carrossel = page.getByRole('region', { name: 'Destaques' });
  const slides = carrossel.locator('.faixa > li');
  await expect(slides).toHaveCount(2);
  await expect(slides.nth(0)).toContainText('BATV');
  await expect(slides.nth(1)).toContainText('Engage-Agent');
  for (const img of await carrossel.locator('img').all()) await expect(img).toHaveAttribute('alt', /.+/);
  await expect(carrossel.getByRole('link', { name: /Ver no Instagram/ }).first()).toHaveAttribute('href', /instagram\.com/);
  await expect(carrossel.getByRole('link', { name: /Ler no LinkedIn/ }).first()).toHaveAttribute('href', /linkedin\.com/);
  if ((page.viewportSize()?.width ?? 0) > 540) {
    const pausa = carrossel.getByRole('button', { name: 'Pausar a passagem automática' });
    await pausa.click();
    await expect(carrossel.getByRole('button', { name: 'Retomar a passagem automática' })).toHaveAttribute('aria-pressed', 'true');
    await carrossel.getByRole('button', { name: 'Próximo' }).click();
    await expect(carrossel.locator('[data-atual]')).toHaveText('2');
    // Em ciclo, o próximo do último volta ao primeiro.
    await carrossel.getByRole('button', { name: 'Próximo' }).click();
    await expect(carrossel.locator('[data-atual]')).toHaveText('1');
  }
});

test('carrossel de destaques passa sozinho e respeita quem pede menos movimento', async ({ page }) => {
  await page.clock.install();
  await abrir(page, '/sobre/');
  const carrossel = page.getByRole('region', { name: 'Destaques' });
  await page.mouse.move(0, 0);
  await expect(carrossel.locator('[data-atual]')).toHaveText('1');
  await page.clock.runFor(7500);
  await expect(carrossel.locator('[data-atual]')).toHaveText('2');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, '/sobre/');
  await page.clock.runFor(15000);
  await expect(page.getByRole('region', { name: 'Destaques' }).locator('[data-atual]')).toHaveText('1');
  await expect(page.getByRole('region', { name: 'Destaques' }).getByRole('button', { name: 'Pausar a passagem automática' })).toBeHidden();
});

test('dicas e treinamentos passam sozinhas em carrossel, com setas para voltar', async ({ page }) => {
  await page.clock.install();
  await abrir(page, '/dicas/');
  const carrossel = page.getByRole('region', { name: 'Dicas e treinamentos' });
  await page.mouse.move(0, 0);
  await expect(carrossel.locator('[data-atual]')).toHaveText('1');
  await page.clock.runFor(6500);
  await expect(carrossel.locator('[data-atual]')).toHaveText('2');
  await carrossel.getByRole('button', { name: 'Anterior' }).click();
  await expect(carrossel.locator('[data-atual]')).toHaveText('1');
  await expect(carrossel.getByRole('button', { name: 'Pausar a passagem automática' })).toBeVisible();
});

test('certificações ficam resumidas e abrem o painel lateral com os links oficiais', async ({ page }) => {
  for (const [rota, titulo, regra, fechar] of [['/dicas/', 'Certificações Claude que eu recomendo', /rede de parceiros|quem pode fazer/i, 'Fechar'], ['/en/tips/', 'Claude certifications I recommend', /partner network|who can take/i, 'Close'], ['/es/consejos/', 'Certificaciones Claude que yo recomiendo', /red de socios|quién puede hacer/i, 'Cerrar']] as [string, string, RegExp, string][]) {
    await abrir(page, rota);
    const secao = page.getByRole('region', { name: titulo });
    await expect(secao.locator('.cert-topo')).not.toContainText(regra);
    for (const nome of ['Claude Certified Associate', 'Claude Certified Developer', 'Claude Certified Architect']) {
      const botao = secao.getByRole('button', { name: nome });
      const painel = page.getByRole('dialog', { name: nome });
      await expect(painel).toBeHidden();
      await botao.click();
      await expect(painel).toBeVisible();
      await expect(painel).not.toContainText(regra);
      for (const elo of await painel.getByRole('link').all()) await expect(elo).toHaveAttribute('href', /^https:\/\/(academy\.claude\.com|anthropic-partners\.skilljar\.com)\//);
      if (nome.endsWith('Associate')) await page.keyboard.press('Escape');
      else await painel.getByRole('button', { name: fechar }).click();
      await expect(painel).toBeHidden();
      await expect(botao).toBeFocused();
    }
  }
});

test('dicas e treinamentos mostram as quatro notas de curadoria com link de acesso', async ({ page }) => {
  for (const [rota, titulo, botao] of [['/dicas/', 'Dicas e treinamentos', 'Acessar'], ['/en/tips/', 'Tips and training', 'Visit']]) {
    await abrir(page, rota);
    const secao = page.locator('section', { has: page.getByRole('heading', { level: 1, name: titulo }) });
    const cartoes = secao.locator('[data-carrossel] .nota-curadoria');
    await expect(cartoes).toHaveCount(4);
    for (const cartao of await cartoes.all()) {
      await expect(cartao.getByRole('heading', { level: 3 })).not.toBeEmpty();
      await expect(cartao.locator('blockquote')).not.toBeEmpty();
      const link = cartao.getByRole('link', { name: new RegExp(botao) });
      await expect(link).toHaveAttribute('href', /^https:\/\//);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  }
  await abrir(page, '/dicas/');
  for (const url of ['https://www.microsoft.com/pt-br/microsoft-learn', 'https://skillbuilder.aws/', 'https://training.fortinet.com/', 'https://aws.amazon.com/pt/startups/']) {
    await expect(page.locator(`a[href="${url}"]`)).toHaveCount(1);
  }
});

test('cartão da Universidade SENAI CIMATEC destaca os cursos de computação', async ({ page }) => {
  await abrir(page, '/dicas/');
  const uni = page.getByRole('article', { name: /Graduação em computação na Universidade SENAI CIMATEC/ });
  await expect(uni).toBeVisible();
  await expect(uni).toContainText('Eu recomendo!');
  await expect(uni).toContainText('IGC 5');
  await expect(uni).toContainText('CPC 5');
  const cursos = uni.getByRole('link', { name: /Conhecer o curso/ });
  await expect(cursos).toHaveCount(2);
  await expect(cursos.nth(0)).toContainText('Engenharia de Computação');
  await expect(cursos.nth(1)).toContainText('Ciência de Dados e Inteligência Artificial');
  await expect(cursos.nth(1)).toContainText('EAD e semipresencial');
  for (const nome of ['Todos os cursos', 'Pós-graduação', 'Extensão']) {
    await expect(uni.getByRole('link', { name: new RegExp(nome) })).toHaveAttribute('href', /^https:\/\/universidadesenaicimatec\.edu\.br\//);
  }
  for (const link of await uni.getByRole('link').all()) await expect(link).toHaveAttribute('target', '_blank');
});

test('assistente San e atalhos ficam nos corredores laterais, sem cobrir o texto', async ({ page }) => {
  await abrir(page, '/');
  const sobrepoe = await page.evaluate(() => {
    const caixas = [...document.querySelectorAll('.san-abrir, .navegacao-pagina .ao-topo.visivel')].map((e) => e.getBoundingClientRect());
    const textos = [...document.querySelectorAll('main p, main h1, main h2, main h3')].map((e) => e.getBoundingClientRect());
    return caixas.some((c) => textos.some((t) => c.left < t.right && c.right > t.left && c.top < t.bottom && c.bottom > t.top));
  });
  if ((page.viewportSize()?.width ?? 0) > 540) expect(sobrepoe).toBe(false);
});

test('navega até o rodapé e retorna ao topo', async ({ page }) => {
  await abrir(page, '/');
  const fim = page.getByRole('link', { name: 'Ir ao fim da página', exact: true });
  // No celular o atalho "Fim" fica oculto para não cobrir o texto; rola-se com o dedo.
  if (await fim.isVisible()) await fim.click();
  else await page.locator('footer').scrollIntoViewIfNeeded();
  await expect(page.locator('footer')).toBeInViewport();
  await page.getByRole('link', { name: 'Voltar ao topo', exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('fotos da abertura se alternam, sem moldura, com controles acessíveis', async ({ page }) => {
  await page.clock.install();
  await abrir(page, '/sobre/');
  const fotos = page.getByRole('region', { name: 'Fotos de Sanval Ebert' });
  await expect(fotos.locator('img')).toHaveCount(5);
  for (const img of await fotos.locator('img').all()) await expect(img).toHaveAttribute('alt', /Sanval Ebert/);
  await expect(fotos.locator('img.ativa')).toHaveCount(1);
  await page.mouse.move(0, 0);
  await page.clock.runFor(6000);
  await expect(fotos.locator('img').nth(1)).toHaveClass(/ativa/);
  await fotos.getByRole('button', { name: 'Mostrar foto 4' }).click();
  await expect(fotos.locator('img').nth(3)).toHaveClass(/ativa/);
  await expect(fotos.getByRole('button', { name: 'Pausar a troca de fotos' })).toBeVisible();
});

test('apresentação leva aos perfis', async ({ page }) => {
  await abrir(page, '/pesquisa/');
  await abrirMenu(page);
  await page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: 'Sobre mim' }).click();
  await expect(page).toHaveURL(/\/sobre\/$/);
  await expect(page.locator('#sobre')).not.toContainText('CPC 5');
  await expect(page.locator('#sobre')).not.toContainText('IGC 5');
  await expect(page.locator('#pesquisa')).toHaveCount(1);
  await expect(page.locator('#sobre').getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute('href', 'https://www.linkedin.com/in/sanval-ebert/');
});

test('Pesquisa permite encontrar publicações por assunto e área', async ({ page }) => {
 await abrir(page, '/sobre/');
 await expect(page.locator('[data-publicacao]:visible')).toHaveCount(5);
 await page.getByRole('button', { name: 'Ver as 14 publicações' }).click();
 await expect(page.locator('[data-publicacao]:visible')).toHaveCount(14);
 await page.getByRole('searchbox').fill('Parkinson');
 await expect(page.locator('[data-publicacao]:visible')).toHaveCount(1);
 await expect(page.locator('[data-publicacao]:visible').getByRole('link', { name: /Publicação e DOI/ })).toHaveAttribute('href','https://doi.org/10.1038/s41598-025-94252-2');
 await page.getByLabel('Área',{exact:true}).selectOption('ia');
 await expect(page.locator('[data-vazio]')).toBeVisible();
 await page.getByRole('searchbox').fill('');
 await page.getByLabel('Área',{exact:true}).selectOption('');
 await expect(page.locator('[data-publicacao]:visible')).toHaveCount(14);
});

test('Pesquisa mantém o contexto ao trocar de idioma e identifica a fonte da métrica', async ({ page }) => {
 await abrir(page, '/sobre/');
 await expect(page.locator('.alcance')).toContainText('34');
 await expect(page.locator('.alcance')).toContainText('ResearchGate');
 await page.getByRole('link',{name:'English',exact:true}).click();
 await expect(page).toHaveURL(/\/en\/about\/$/);
 await expect(page.locator('[data-publicacao]')).toHaveCount(14);
});

test('Resultados apresenta conquistas sem oferta comercial no conteúdo e rodapé', async ({ page }) => {
 await abrir(page, '/estudantes/');
 await expect(page.getByRole('heading',{level:1})).toContainText('educação, pesquisa e tecnologia.');
 await abrirMenu(page);
 await expect(page.getByRole('navigation', { name: 'Menu principal' }).getByRole('link', { name: 'Sobre mim', exact: true })).toHaveAttribute('aria-current', 'page');
 await expect(page.locator('main')).toContainText('CPC 5');
 await expect(page.locator('main')).not.toContainText('IGC');
 await expect(page.getByRole('heading',{name:'Resultados como coordenador'})).toBeVisible();
 await expect(page.locator('main')).toContainText('4º do Brasil');
 await expect(page.locator('main a[href="/contratar/"], footer a[href="/contratar/"]')).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Três equipes da universidade na final'})).toBeVisible();
});

test('Analytics é carregado de forma privada, sem contador público', async ({ page }) => {
  await page.route('**/_vercel/insights/script.js', route => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await abrir(page, '/');
  await expect(page.locator('script[src="/_vercel/insights/script.js"]')).toHaveCount(1);
  await expect(page.locator('[data-contador-publico], .visitantes-publicos')).toHaveCount(0);
});

test('cabeçalho exibe a marca oficial (arquivos de produção) com nome e descritor', async ({ page }) => {
  await abrir(page, '/');
  const identidade = page.locator('.portal-header .identidade');
  const marca = identidade.locator('img');
  await expect(marca).toBeVisible();
  await expect(marca).toHaveAttribute('src', '/brand/logo-horizontal-escuro.svg');
  await expect(marca).toHaveAttribute('alt', 'Sanval Ebert — Educação, pesquisa, tecnologia e negócios');
  await expect(identidade).toHaveAttribute('href', '/');
  const altura = await marca.evaluate(el => el.getBoundingClientRect().height);
  expect(altura).toBeGreaterThanOrEqual(30);
  const proporcao = await marca.evaluate(el => { const r = el.getBoundingClientRect(); return r.width / r.height; });
  expect(proporcao).toBeGreaterThan(4);
  const resposta = await page.request.get('/brand/logo-horizontal-escuro.svg');
  expect(resposta.ok()).toBe(true);
});

test('cabeçalho preserva identidade e idioma em inglês', async ({ page }) => {
  await abrir(page, '/en/');
  const marca = page.locator('.portal-header .identidade img');
  await expect(marca).toHaveAttribute('alt', 'Sanval Ebert — Education, research, technology and business');
});

test('ícones da marca estão publicados', async ({ page }) => {
  await abrir(page, '/');
  for (const href of ['/brand/favicon.svg', '/brand/favicon.ico', '/brand/icone-180.png', '/brand/site.webmanifest']) {
    await expect(page.locator(`link[href="${href}"]`)).toHaveCount(1);
    expect((await page.request.get(href)).ok()).toBe(true);
  }
});

test('Consultoria e Negócios apresenta só o Radar de Startups, sem proposta nem contato comercial', async ({ page }) => {
  await abrir(page, '/servicos/');
  const main = page.locator('main');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('a tecnologia.');
  await expect(main.locator('.frente h2')).toHaveText(['Radar de Startups']);
  await expect(main.locator('#radar-startups')).toContainText('Em breve');
  await expect(main).not.toContainText(/proposta/i);
  await expect(main.locator('a[href*="wa.me"], a[href="/contratar/"]')).toHaveCount(0);
  await expect(page.locator('input[type="email"], input[type="password"]')).toHaveCount(0);
});

test('Consultoria e Negócios mantém só o radar em inglês', async ({ page }) => {
  await abrir(page, '/servicos/');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/services\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('technology.');
  await expect(page.locator('.frente h2')).toHaveText(['Radar for Startups']);
});
test('política de privacidade está acessível pelo rodapé nas duas línguas', async ({ page }) => {
  await abrir(page, '/servicos/');
  await page.locator('footer').getByRole('link', { name: 'Privacidade e Segurança' }).click();
  await expect(page).toHaveURL(/\/privacidade\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Seus dados');
  await expect(page.locator('main')).toContainText('sem login e sem cadastro');
  await expect(page.locator('main')).toContainText('Quais são os seus direitos');
  await expect(page.locator('main')).not.toContainText(/Vercel|Supabase|OpenAI|Radar de Fomento/);
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en\/privacy\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your data');
  await expect(page.locator('footer').getByRole('link', { name: 'Privacy and Security' })).toBeVisible();
});

test('a captação Google é restrita ao piloto e informa dados mínimos antes do login', async ({ page }) => {
  let chamados = 0;
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm', route => {
    chamados++;
    return route.fulfill({
      status:200,contentType:'application/javascript',
      headers:{'access-control-allow-origin':'*'},
      body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:null},error:null}),getUser:async()=>({data:{user:null},error:null}),signInWithOAuth:async()=>({error:null})}}}',
    });
  });
  await abrir(page, '/servicos/');
  await expect(page.locator('[data-techedu-piloto]')).toBeHidden();
  await expect(page.locator('button[data-cadastro-modalidade-link]:visible')).toHaveCount(0);
  expect(chamados).toBe(0);
  await abrir(page, '/servicos/?cadastro=teste');
  await expect(page.locator('[data-techedu-piloto]')).toBeVisible();
  await expect(page.locator('button[data-cadastro-modalidade-link]:visible')).toHaveCount(4);
  await page.locator('button[data-cadastro-modalidade-link="minicursos"]').click();
  const dialogo = page.locator('[data-cadastro-dialogo]');
  await expect(dialogo).toBeVisible();
  await expect(dialogo).toContainText('Minicursos');
  await expect(dialogo).toContainText('nome, e-mail');
  await expect(dialogo.getByRole('link', { name:'Leia a Política de Privacidade e Segurança' })).toHaveAttribute('href','/privacidade/');
  await dialogo.getByRole('button', { name:'Cancelar' }).click();
  await expect(dialogo).toBeHidden();
});

test('piloto inclui e exclui interesse de usuário autenticado simulado', async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm', route => route.fulfill({
    status:200,contentType:'application/javascript',
    headers:{'access-control-allow-origin':'*'},
    body:'export function createClient(){let entries=[];const user={id:"11111111-1111-4111-8111-111111111111",email:"teste@example.com",user_metadata:{full_name:"Participante de teste"}};return {auth:{getSession:async()=>({data:{session:{access_token:"test"}},error:null}),getUser:async()=>({data:{user},error:null}),signOut:async()=>({error:null})},from(table){if(table!=="interests")throw Error("Wrong table");return {select:()=>({order:async()=>({data:entries,error:null})}),insert:async input=>{entries.push({id:"22222222-2222-4222-8222-222222222222",service_key:input.service_key,created_at:"2026-11-15T18:00:00Z"});return {error:null}},delete:()=>({eq:async (_column,value)=>{entries=entries.filter(e=>e.id!==value);return {error:null}}})}}}}',
  }));
  await abrir(page, '/servicos/?cadastro=teste');
  await expect(page.locator('[data-cadastro-email]')).toContainText('teste@example.com');
  await page.locator('button[data-cadastro-modalidade-link="workshops"]').click();
  const dialogo = page.locator('[data-cadastro-dialogo]');
  await expect(dialogo.getByRole('button', { name:'Confirmar interesse' })).toBeVisible();
  await dialogo.getByRole('button', { name:'Confirmar interesse' }).click();
  await expect(page.locator('[data-cadastro-status]')).toContainText('sucesso');
  await expect(page.locator('[data-cadastro-lista]')).toContainText('Workshops');
  page.once('dialog', d=>d.accept());
  await page.getByRole('button', { name:'Excluir este interesse' }).click();
  await expect(page.locator('[data-cadastro-status]')).toContainText('excluído');
  await expect(page.locator('[data-cadastro-lista]')).toContainText('ainda não registrou');
  await page.getByRole('button', { name:'Sair da conta' }).click();
  await expect(page.locator('[data-cadastro-painel]')).toBeHidden();
});

test('Endereço não encontrado: texto no idioma do endereço, fora dos buscadores e com saída', async ({ page }) => {
  for (const [rota, lang, titulo, inicio] of [['/nao-existe/', 'pt-BR', 'Página não encontrada', '/'], ['/en/missing/', 'en', 'Page not found', '/en/'], ['/es/no-existe/', 'es', 'Página no encontrada', '/es/']]) {
    const resposta = await page.goto(rota);
    expect(resposta?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText(titulo);
    await expect(page.locator('[data-idioma]')).toHaveCount(1);
    await expect(page.locator('[data-idioma]')).toHaveAttribute('lang', lang);
    await expect(page.locator('.ir-inicio')).toHaveAttribute('href', inicio);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  }
});

test('Abertura no celular: a foto do painel aberto passa a usar a versão grande', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const painel = page.locator('[data-painel="sobre"]');
  await expect(painel.locator('.foto')).toHaveAttribute('sizes', /50vw/);
  await painel.locator('[data-caminho]').click();
  await expect(painel.locator('.foto')).toHaveAttribute('sizes', '100vw');
});
