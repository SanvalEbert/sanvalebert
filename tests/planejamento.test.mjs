import { test, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import gerar from '../api/planejamento-gerar.js';
import pedido from '../api/planejamento-pedido.js';
import historico from '../api/planejamento-historico.js';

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
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SECRET_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  global.fetch = fetchAnterior;
});

let ipSeq = 1;
function simular(body) {
  const ip = `10.0.0.${ipSeq++}`;
  const req = { method: 'POST', headers: { host: 'portal.test', origin: 'https://portal.test', 'content-type': 'application/json', 'x-forwarded-for': ip }, body, socket: {} };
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
  const s = simular(base);
  await pedido(s.req, s.res);
  assert.equal(s.res.statusCode, 503);
});

test('pedido assistido guarda os arquivos no bucket privado e registra o pedido', async () => {
  process.env.SUPABASE_URL = 'https://banco.test';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_teste';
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
  process.env.SUPABASE_URL = 'https://banco.test';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_teste';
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
  process.env.SUPABASE_URL = 'https://banco.test';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_teste';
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
});
