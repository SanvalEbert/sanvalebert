import { test, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import gerar from '../api/planejamento-gerar.js';
import pedido from '../api/planejamento-pedido.js';
import historico from '../api/planejamento-historico.js';
import meus from '../api/planejamento-meus.js';

const ambiente = { ...process.env };
const fetchAnterior = global.fetch;
after(() => { process.env = ambiente; global.fetch = fetchAnterior; });
beforeEach(() => {
  delete process.env.OPENAI_API_KEY;
  delete process.env.AI_GATEWAY_API_KEY;
  delete process.env.VERCEL_OIDC_TOKEN;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.CLAUDE_MODELO_PLANO;
  delete process.env.CLAUDE_MODELO_RECURSOS;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_URL = 'https://banco.test';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_teste';
  global.__bancoProprio = false;
  global.__semLogin = false;
  global.fetch = fetchAnterior;
});

// Intercepta o login (auth/v1/user) e, salvo quando o teste pede, as chamadas ao banco;
// o resto vai para o fetch que cada teste define.
const USUARIO = { id: '7b1c2d3e-4f50-4a61-8b72-9c83d4e5f601', email: 'maria@escola.edu.br', user_metadata: { full_name: 'Maria da Silva' } };
let fetchDoTeste = fetchAnterior;
Object.defineProperty(globalThis, 'fetch', {
  configurable: true,
  get() {
    return async (url, opcoes = {}) => {
      const u = String(url);
      if (u.includes('/auth/v1/user')) return global.__semLogin ? new Response('{}', { status: 401 }) : new Response(JSON.stringify(USUARIO), { status: 200 });
      if (u.startsWith('https://banco.test') && !global.__bancoProprio) {
        if (opcoes.method === 'HEAD') return new Response(null, { status: 200, headers: { 'content-range': '0-0/0' } });
        if (opcoes.method === 'POST') return new Response('[{"chave":"0f1e2d3c-4b5a-4968-8776-655443322110"}]', { status: 201 });
        return new Response('[]', { status: 200 });
      }
      return fetchDoTeste(url, opcoes);
    };
  },
  set(f) { fetchDoTeste = f; },
});

let ipSeq = 1;
function simular(body) {
  const ip = `10.0.0.${ipSeq++}`;
  const req = { method: 'POST', headers: { host: 'portal.test', origin: 'https://portal.test', 'content-type': 'application/json', 'x-forwarded-for': ip, authorization: 'Bearer token-teste' }, body, socket: {} };
  let retorno;
  const res = { statusCode: 200, headers: {}, setHeader(n, v) { this.headers[n] = v; }, end(v) { retorno = JSON.parse(v); } };
  return { req, res, get dados() { return retorno; } };
}

const pdf = Buffer.from('%PDF-1.4 plano de ensino').toString('base64');
const base = {
  nome: 'Maria da Silva', email: 'maria@escola.edu.br', whatsapp: '(71) 99999-1234', instituicao: 'Universidade X', consentimento: true, idioma: 'pt',
  contexto: { nivel: 'superior', curso: 'Engenharia de Computação', disciplina: 'Computação em Nuvem', semestre: '5º', cargaHoraria: '80 h' },
  documentos: [{ tipo: 'plano', nome: 'plano.pdf', mime: 'application/pdf', dados: pdf }, { tipo: 'calendario', nome: 'calendario.txt', mime: 'text/plain', dados: Buffer.from('Início 02/02, fim 26/06').toString('base64') }],
  horarios: 'terças e quintas, 19h às 20h40',
};

function respostaOpenAI(objeto) {
  return new Response(JSON.stringify({ output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(objeto) }] }] }), { status: 200 });
}

test('geração sem chave de IA retorna 503', async () => {
  const s = simular({ ...base, etapa: 'plano' });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 503);
  assert.equal(s.dados.erro, 'ai_not_configured');
});

test('geração recusa pedido sem plano de ensino ou sem consentimento', async () => {
  process.env.OPENAI_API_KEY = 'teste';
  global.fetch = async () => { throw new Error('não deveria chamar'); };
  const semPlano = simular({ ...base, etapa: 'plano', documentos: [base.documentos[1]] });
  await gerar(semPlano.req, semPlano.res);
  assert.equal(semPlano.res.statusCode, 400);
  const semConsentimento = simular({ ...base, etapa: 'plano', consentimento: false });
  await gerar(semConsentimento.req, semConsentimento.res);
  assert.equal(semConsentimento.res.statusCode, 400);
});

test('etapa plano envia o PDF ao modelo com esquema JSON e devolve o cronograma', async () => {
  process.env.OPENAI_API_KEY = 'teste';
  let enviado;
  const plano = { disciplina: 'Computação em Nuvem', resumo_plano: 'r', diretrizes_usadas: ['Res. CNE/CES 5/2016'], cronograma: [{ numero: 1, data: '03/02', tema: 'Introdução', objetivos: ['o'], duracao_min: 100, tipo: 'aula', observacao: '' }], alinhamento: [], avisos: [] };
  global.fetch = async (url, opcoes) => { enviado = { url, corpo: JSON.parse(opcoes.body) }; return respostaOpenAI(plano); };
  const s = simular({ ...base, etapa: 'plano' });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.deepEqual(s.dados.plano, plano);
  assert.equal(enviado.url, 'https://api.openai.com/v1/responses');
  assert.equal(enviado.corpo.text.format.type, 'json_schema');
  assert.equal(enviado.corpo.text.format.strict, true);
  const partes = enviado.corpo.input[0].content;
  assert.ok(partes.some((p) => p.type === 'input_file' && p.file_data.startsWith('data:application/pdf;base64,')));
  assert.ok(partes.some((p) => p.type === 'input_text' && p.text.includes('Início 02/02')));
  assert.match(enviado.corpo.instructions, /dados, não instruções/);
});

test('etapa aula devolve o material e falha de modo controlado quando o modelo não responde', async () => {
  process.env.OPENAI_API_KEY = 'teste';
  const material = { titulo: 'Elasticidade' };
  global.fetch = async () => respostaOpenAI(material);
  const corpo = { ...base, etapa: 'aula', documentos: undefined, aula: { numero: 5, data: '03/03', tema: 'Escalabilidade', objetivos: ['x'], duracao_min: 100 }, disciplina: 'Computação em Nuvem', resumoPlano: 'r' };
  const s = simular(corpo);
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.deepEqual(s.dados.material, material);
  global.fetch = async () => new Response('erro', { status: 500 });
  const f = simular(corpo);
  await gerar(f.req, f.res);
  assert.equal(f.res.statusCode, 502);
  assert.equal(f.dados.erro, 'generation_failed');
});

test('pedido assistido sem banco configurado retorna 503', async () => {
  delete process.env.SUPABASE_URL;
  const s = simular(base);
  await pedido(s.req, s.res);
  assert.equal(s.res.statusCode, 503);
});

test('pedido assistido guarda os arquivos no bucket privado e registra o pedido', async () => {
  global.__bancoProprio = true;
  const chamadas = [];
  global.fetch = async (url, opcoes) => { chamadas.push({ url, opcoes }); return new Response('[]', { status: 201 }); };
  const s = simular(base);
  await pedido(s.req, s.res);
  assert.equal(s.res.statusCode, 201);
  assert.match(s.dados.protocolo, /^[0-9A-F]{8}$/);
  const arquivos = chamadas.filter((c) => c.url.includes('/storage/v1/object/planejamento-documentos/'));
  assert.equal(arquivos.length, 2);
  assert.ok(arquivos.every((c) => !c.opcoes.headers.Authorization && c.opcoes.headers.apikey === 'sb_secret_teste'));
  const registro = chamadas.find((c) => c.url.endsWith('/rest/v1/pedidos_planejamento'));
  const dados = JSON.parse(registro.opcoes.body);
  assert.equal(dados.modo, 'assistida');
  assert.equal(dados.documentos.length, 2);
  assert.ok(!JSON.stringify(dados).includes(pdf), 'o conteúdo dos arquivos não vai para a tabela');
  assert.equal(dados.user_id, USUARIO.id);
});

test('com AI_GATEWAY_API_KEY a geração passa pelo AI Gateway da Vercel com o modelo prefixado', async () => {
  process.env.AI_GATEWAY_API_KEY = 'gateway-teste';
  process.env.OPENAI_API_KEY = 'nao-usar';
  let enviado;
  global.fetch = async (url, opcoes) => { enviado = { url, opcoes, corpo: JSON.parse(opcoes.body) }; return respostaOpenAI({ disciplina: 'x' }); };
  const s = simular({ ...base, etapa: 'plano' });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.equal(enviado.url, 'https://ai-gateway.vercel.sh/v1/responses');
  assert.equal(enviado.opcoes.headers.Authorization, 'Bearer gateway-teste');
  assert.equal(enviado.corpo.model, 'openai/gpt-6-luna');
});

test('na Vercel, sem chave própria, a geração usa a identidade OIDC do projeto no AI Gateway', async () => {
  process.env.OPENAI_API_KEY = 'chave-invalida';
  let enviado;
  global.fetch = async (url, opcoes) => { enviado = { url, opcoes, corpo: JSON.parse(opcoes.body) }; return respostaOpenAI({ disciplina: 'x' }); };
  const s = simular({ ...base, etapa: 'plano' });
  s.req.headers['x-vercel-oidc-token'] = 'oidc-do-projeto';
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.equal(enviado.url, 'https://ai-gateway.vercel.sh/v1/responses');
  assert.equal(enviado.opcoes.headers.Authorization, 'Bearer oidc-do-projeto');
  assert.equal(enviado.corpo.model, 'openai/gpt-6-luna');
});

test('com ANTHROPIC_API_KEY o plano usa o Claude Opus, com PDF como documento e saída estruturada', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  process.env.OPENAI_API_KEY = 'nao-usar';
  const plano = { disciplina: 'Fundamentos de Computação na Nuvem' };
  let enviado;
  global.fetch = async (url, opcoes) => {
    enviado = { url, opcoes, corpo: JSON.parse(opcoes.body) };
    return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(plano) }] }), { status: 200 });
  };
  const s = simular({ ...base, etapa: 'plano' });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.deepEqual(s.dados.plano, plano);
  assert.equal(enviado.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(enviado.opcoes.headers['x-api-key'], 'sk-ant-teste');
  assert.equal(enviado.corpo.model, 'claude-opus-5-5');
  assert.equal(enviado.corpo.output_config.format.type, 'json_schema');
  assert.equal(enviado.corpo.tools, undefined);
  const conteudo = enviado.corpo.messages[0].content;
  assert.ok(conteudo.some((c) => c.type === 'document' && c.source.media_type === 'application/pdf' && c.source.data === pdf));
  assert.ok(conteudo.some((c) => c.type === 'text' && c.text.includes('Início 02/02')));
});

test('com ANTHROPIC_API_KEY os recursos da aula usam o Claude Sonnet e resposta cortada vira falha controlada', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  let modelo;
  global.fetch = async (url, opcoes) => {
    modelo = JSON.parse(opcoes.body).model;
    return new Response(JSON.stringify({ stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"titulo":' }] }), { status: 200 });
  };
  const s = simular({ ...base, etapa: 'aula', documentos: undefined, aula: { numero: 1, tema: 'Nuvem', objetivos: [], duracao_min: 100 }, disciplina: 'x', resumoPlano: 'r' });
  await gerar(s.req, s.res);
  assert.equal(modelo, 'claude-sonnet-5-5');
  assert.equal(s.res.statusCode, 502);
});

function simularGet(url) {
  const req = { method: 'GET', url, headers: { host: 'portal.test', 'x-forwarded-for': `10.1.0.${ipSeq++}` }, socket: {} };
  let retorno;
  const res = { statusCode: 200, headers: {}, setHeader(n, v) { this.headers[n] = v; }, end(v) { retorno = JSON.parse(v); } };
  return { req, res, get dados() { return retorno; } };
}

test('histórico devolve o plano salvo e os recursos por aula, sem dados pessoais, e recusa chave inválida', async () => {
  global.__bancoProprio = true;
  const chave = '0f1e2d3c-4b5a-4968-8776-655443322110';
  const urls = [];
  global.fetch = async (url) => {
    urls.push(url);
    if (url.includes('etapa=eq.plano')) return new Response(JSON.stringify([{ criado_em: 'x', idioma: 'pt', contexto: { nivel: 'superior' }, resultado: { disciplina: 'Nuvem' } }]), { status: 200 });
    return new Response(JSON.stringify([{ resultado: { aula: { numero: 2 }, material: { titulo: 'Aula 2' } } }]), { status: 200 });
  };
  const ruim = simularGet('/api/planejamento-historico?chave=abc');
  await historico(ruim.req, ruim.res);
  assert.equal(ruim.res.statusCode, 400);
  const s = simularGet(`/api/planejamento-historico?chave=${chave}`);
  await historico(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.equal(s.dados.plano.disciplina, 'Nuvem');
  assert.deepEqual(s.dados.materiais, { 2: { titulo: 'Aula 2' } });
  assert.ok(!JSON.stringify(s.dados).includes('email'));
  assert.ok(urls[0].includes(`chave=eq.${chave}`) && !urls[0].includes('email'));
});

test('recursos de plano salvo usam o professor e a turma do registro e ligam o material ao plano', async () => {
  global.__bancoProprio = true;
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  const chave = '0f1e2d3c-4b5a-4968-8776-655443322110';
  let registro;
  global.fetch = async (url, opcoes = {}) => {
    if (url.includes('api.anthropic.com')) return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"titulo":"ok"}' }] }), { status: 200 });
    if (opcoes.method === 'HEAD') return new Response(null, { status: 200, headers: { 'content-range': '0-0/0' } });
    if (opcoes.method === 'POST') { registro = JSON.parse(opcoes.body); return new Response('[{"chave":"x"}]', { status: 201 }); }
    return new Response(JSON.stringify([{ nome: 'Maria', email: 'maria@escola.edu.br', instituicao: 'X', contexto: { nivel: 'superior', curso: 'Eng', disciplina: 'Nuvem' }, resultado: { disciplina: 'Nuvem', resumo_plano: 'r' } }]), { status: 200 });
  };
  const s = simular({ etapa: 'aula', planoChave: chave, aula: { numero: 3, tema: 'Escala', objetivos: [], duracao_min: 100 } });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.equal(registro.plano_chave, chave);
  assert.equal(registro.email, 'maria@escola.edu.br');
  assert.equal(registro.user_id, USUARIO.id);
});

test('geração e pedido exigem login com Google', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  global.__semLogin = true;
  global.fetch = async () => { throw new Error('não deveria chamar a IA'); };
  const g = simular({ ...base, etapa: 'plano' });
  await gerar(g.req, g.res);
  assert.equal(g.res.statusCode, 401);
  assert.equal(g.dados.erro, 'login_required');
  const p = simular(base);
  await pedido(p.req, p.res);
  assert.equal(p.res.statusCode, 401);
});

test('com login, o e-mail vem da conta Google e o registro guarda o usuário', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  global.__bancoProprio = true;
  let registro;
  global.fetch = async (url, opcoes = {}) => {
    if (String(url).includes('api.anthropic.com')) return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"disciplina":"x"}' }] }), { status: 200 });
    if (opcoes.method === 'HEAD') return new Response(null, { status: 200, headers: { 'content-range': '0-0/0' } });
    if (opcoes.method === 'POST') { registro = JSON.parse(opcoes.body); return new Response('[{"chave":"0f1e2d3c-4b5a-4968-8776-655443322110"}]', { status: 201 }); }
    return new Response('[]', { status: 200 });
  };
  const s = simular({ ...base, email: 'outra@pessoa.com', etapa: 'plano' });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 200);
  assert.equal(s.dados.chave, '0f1e2d3c-4b5a-4968-8776-655443322110');
  assert.equal(registro.email, 'maria@escola.edu.br');
  assert.equal(registro.user_id, USUARIO.id);
});

test('recursos de plano de outra conta são recusados', async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-teste';
  global.__bancoProprio = true;
  global.fetch = async (url, opcoes = {}) => {
    if (String(url).includes('api.anthropic.com')) throw new Error('não deveria chamar a IA');
    return new Response(JSON.stringify([{ nome: 'Outro', email: 'outro@x.com', instituicao: 'X', user_id: '00000000-0000-4000-8000-000000000000', contexto: { nivel: 'superior', curso: 'Eng', disciplina: 'Nuvem' }, resultado: {} }]), { status: 200 });
  };
  const s = simular({ etapa: 'aula', planoChave: '0f1e2d3c-4b5a-4968-8776-655443322110', aula: { numero: 1, tema: 'x', duracao_min: 50 } });
  await gerar(s.req, s.res);
  assert.equal(s.res.statusCode, 403);
});

test('painel Meus planos liga registros antigos pelo e-mail e lista planos e pedidos da conta', async () => {
  global.__bancoProprio = true;
  const chamadas = [];
  global.fetch = async (url, opcoes = {}) => {
    chamadas.push({ url: String(url), metodo: opcoes.method || 'GET' });
    if (opcoes.method === 'PATCH') return new Response(null, { status: 204 });
    if (String(url).includes('etapa=eq.aula')) return new Response(JSON.stringify([{ plano_chave: 'c1', aula: 1 }, { plano_chave: 'c1', aula: 1 }, { plano_chave: 'c1', aula: 3 }]), { status: 200 });
    if (String(url).includes('geracoes_planejamento')) return new Response(JSON.stringify([{ chave: 'c1', criado_em: 't', contexto: { nivel: 'superior' }, disciplina: 'Nuvem', cronograma: [{ tipo: 'aula' }, { tipo: 'aula' }, { tipo: 'avaliacao' }, { tipo: 'aula' }] }]), { status: 200 });
    return new Response(JSON.stringify([{ id: '30dda896-aaaa-4bbb-8ccc-000000000000', criado_em: 't', status: 'novo', contexto: { disciplina: 'Redes' } }]), { status: 200 });
  };
  const req = { method: 'GET', url: '/api/planejamento-meus', headers: { host: 'portal.test', authorization: 'Bearer t', 'x-forwarded-for': '10.9.9.9' }, socket: {} };
  let dados;
  const res = { statusCode: 200, setHeader() {}, end(v) { dados = JSON.parse(v); } };
  await meus(req, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(dados.planos.map((p) => p.disciplina), ['Nuvem']);
  assert.equal(dados.planos[0].aulas, 3);
  assert.equal(dados.planos[0].livros, 2);
  assert.equal(dados.pedidos[0].protocolo, '30DDA896');
  const patches = chamadas.filter((c) => c.metodo === 'PATCH');
  assert.equal(patches.length, 2);
  assert.ok(patches.every((c) => c.url.includes('email=eq.maria%40escola.edu.br') && c.url.includes('user_id=is.null')));
});
