// Funções comuns ao serviço "Planejamento e materiais da disciplina".
// Arquivos de api/ que começam com "_" não viram rotas na Vercel.
import mammoth from 'mammoth';

export const LIMITE_ARQUIVOS_BYTES = 3_500_000; // soma dos arquivos (o corpo da função tem limite de 4,5 MB)
export const TIPOS_DOCUMENTO = new Set(['plano', 'calendario', 'ppp', 'ppc', 'aulas', 'avaliacoes', 'regimento', 'outro']);
const MIMES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export function resposta(res, status, conteudo) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(conteudo));
}

export function origemPermitida(req) {
  const origem = req.headers.origin;
  if (!origem) return true;
  try {
    return new URL(origem).host === req.headers.host;
  } catch {
    return false;
  }
}

/** Limite simples por IP, em memória (vale por instância aquecida). */
export function limitador(janelaMs, limite) {
  const acessos = new Map();
  return function permitida(ip) {
    const agora = Date.now();
    if (acessos.size > 5000) {
      for (const [chave, valor] of acessos) if (agora - valor.inicio > janelaMs) acessos.delete(chave);
    }
    const atual = acessos.get(ip);
    if (!atual || agora - atual.inicio >= janelaMs) {
      acessos.set(ip, { inicio: agora, quantidade: 1 });
      return true;
    }
    if (atual.quantidade >= limite) return false;
    atual.quantidade++;
    return true;
  };
}

export function ipDe(req) {
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'desconhecido').split(',')[0].trim().slice(0, 100);
}

export function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

export function limpar(valor, max) {
  return typeof valor === 'string' ? valor.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
}

/** Contexto da turma: educação básica ou ensino superior. */
export function validarContexto(bruto) {
  const c = bruto && typeof bruto === 'object' ? bruto : {};
  const nivel = c.nivel === 'superior' ? 'superior' : c.nivel === 'basica' ? 'basica' : '';
  if (!nivel) return null;
  const contexto = nivel === 'basica'
    ? { nivel, etapa: limpar(c.etapa, 60), componente: limpar(c.componente, 80), rede: limpar(c.rede, 120), livro: limpar(c.livro, 200) }
    : { nivel, curso: limpar(c.curso, 120), disciplina: limpar(c.disciplina, 160), semestre: limpar(c.semestre, 20), cargaHoraria: limpar(c.cargaHoraria, 20) };
  if (nivel === 'basica' && (!contexto.etapa || !contexto.componente)) return null;
  if (nivel === 'superior' && (!contexto.curso || !contexto.disciplina)) return null;
  return contexto;
}

/** Documentos enviados em base64. Exige o plano de ensino; recusa tipos e tamanhos fora do permitido. */
export function validarDocumentos(lista) {
  if (!Array.isArray(lista) || lista.length === 0 || lista.length > 8) return null;
  let total = 0;
  const documentos = [];
  for (const d of lista) {
    const tipo = limpar(d?.tipo, 20);
    const nome = limpar(d?.nome, 160).replace(/[\\/]/g, '-') || 'documento';
    const mime = limpar(d?.mime, 120).toLowerCase();
    const dados = typeof d?.dados === 'string' ? d.dados : '';
    if (!TIPOS_DOCUMENTO.has(tipo) || !MIMES.has(mime) || !dados || !/^[A-Za-z0-9+/=]+$/.test(dados)) return null;
    const bytes = Math.floor(dados.length * 3 / 4);
    total += bytes;
    if (total > LIMITE_ARQUIVOS_BYTES) return null;
    documentos.push({ tipo, nome, mime, dados, bytes });
  }
  if (!documentos.some((d) => d.tipo === 'plano')) return null;
  return documentos;
}

/** Dados do professor: com login, nome e e-mail vêm da conta Google. */
export function pessoaDaConta(corpo, usuario) {
  return validarPessoa({ ...corpo, nome: limpar(corpo.nome, 160) || usuario.nome || usuario.email, email: usuario.email });
}

export function validarPessoa(corpo) {
  const nome = limpar(corpo.nome, 160);
  const email = limpar(corpo.email, 180).toLowerCase();
  const whatsapp = limpar(corpo.whatsapp, 30).replace(/\D/g, '');
  const instituicao = limpar(corpo.instituicao, 180);
  const consentimento = corpo.consentimento === true;
  const valido = nome.length >= 3 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    (whatsapp === '' || (whatsapp.length >= 10 && whatsapp.length <= 13)) && instituicao.length >= 2 && consentimento;
  return valido ? { nome, email, whatsapp: whatsapp || null, instituicao } : null;
}

// ---------- Supabase ----------

export function supabase() {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return null;
  const base = url.replace(/\/$/, '');
  const cabecalhos = (extra = {}) => {
    const h = { apikey: chave, ...extra };
    // Chaves legadas (service_role) são JWT e usam também Authorization; as novas sb_secret_* não.
    if (!chave.startsWith('sb_secret_')) h.Authorization = `Bearer ${chave}`;
    return h;
  };
  return {
    inserir(tabela, dados) {
      return fetch(`${base}/rest/v1/${tabela}`, {
        method: 'POST',
        headers: cabecalhos({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
        body: JSON.stringify(dados),
        signal: AbortSignal.timeout(8000),
      });
    },
    buscar(tabela, consulta) {
      return fetch(`${base}/rest/v1/${tabela}?${consulta}`, {
        headers: cabecalhos({ Accept: 'application/json' }),
        signal: AbortSignal.timeout(8000),
      });
    },
    atualizar(tabela, filtro, dados) {
      return fetch(`${base}/rest/v1/${tabela}?${filtro}`, {
        method: 'PATCH',
        headers: cabecalhos({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
        body: JSON.stringify(dados),
        signal: AbortSignal.timeout(8000),
      });
    },
    /** Usuário autenticado (login Google do Supabase) a partir do token enviado pelo navegador. */
    async usuario(req) {
      const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      if (!token || token.length > 4000) return null;
      try {
        const r = await fetch(`${base}/auth/v1/user`, { headers: { apikey: chave, Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(6000) });
        if (!r.ok) return null;
        const u = await r.json();
        if (!u?.id || !u?.email) return null;
        const meta = u.user_metadata || {};
        return { id: u.id, email: String(u.email).toLowerCase(), nome: limpar(meta.full_name || meta.name || '', 160) };
      } catch {
        return null;
      }
    },
    contar(tabela, filtro) {
      return fetch(`${base}/rest/v1/${tabela}?select=id&${filtro}`, {
        method: 'HEAD',
        headers: cabecalhos({ Prefer: 'count=exact' }),
        signal: AbortSignal.timeout(6000),
      });
    },
    enviarArquivo(bucket, caminho, mime, bytes) {
      return fetch(`${base}/storage/v1/object/${bucket}/${caminho.split('/').map(encodeURIComponent).join('/')}`, {
        method: 'POST',
        headers: cabecalhos({ 'Content-Type': mime, 'x-upsert': 'false' }),
        body: bytes,
        signal: AbortSignal.timeout(15000),
      });
    },
  };
}

// ---------- OpenAI ----------

export const MODELO = 'gpt-6-luna';

/** Converte os documentos em partes de entrada da API de respostas. */
export async function documentosParaEntrada(documentos) {
  const partes = [];
  for (const d of documentos) {
    const rotulo = `Documento (${d.tipo}): ${d.nome}`;
    if (d.mime === 'application/pdf') {
      partes.push({ type: 'input_text', text: rotulo });
      partes.push({ type: 'input_file', filename: d.nome.endsWith('.pdf') ? d.nome : `${d.nome}.pdf`, file_data: `data:application/pdf;base64,${d.dados}` });
    } else if (d.mime.startsWith('image/')) {
      partes.push({ type: 'input_text', text: rotulo });
      partes.push({ type: 'input_image', image_url: `data:${d.mime};base64,${d.dados}` });
    } else {
      let texto = '';
      try {
        texto = d.mime === 'text/plain'
          ? Buffer.from(d.dados, 'base64').toString('utf8')
          : (await mammoth.extractRawText({ buffer: Buffer.from(d.dados, 'base64') })).value;
      } catch {
        texto = '';
      }
      partes.push({ type: 'input_text', text: `${rotulo}\n<<<INICIO>>>\n${texto.slice(0, 60_000)}\n<<<FIM>>>` });
    }
  }
  return partes;
}

/** Chama o modelo com saída em JSON validada por esquema. */
/** Converte as partes no formato de entrada da API de mensagens da Anthropic. */
export function partesParaClaude(partes) {
  return partes.map((p) => {
    if (p.type === 'input_text') return { type: 'text', text: p.text };
    const url = p.type === 'input_file' ? p.file_data : p.image_url;
    const [, mime, dados] = String(url).match(/^data:([^;]+);base64,(.*)$/) || [];
    if (p.type === 'input_file') return { type: 'document', source: { type: 'base64', media_type: mime || 'application/pdf', data: dados || '' } };
    return { type: 'image', source: { type: 'base64', media_type: mime || 'image/png', data: dados || '' } };
  });
}

/** Chamada ao Claude com saída estruturada (output_config.format com o esquema JSON). */
async function gerarJsonClaude({ ia, instrucoes, partes, nome, esquema, maxTokens, sinal }) {
  const retorno = await fetch(ia.url, {
    method: 'POST',
    signal: sinal,
    headers: { 'x-api-key': ia.chave, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: ia.modelo,
      max_tokens: maxTokens,
      system: instrucoes,
      messages: [{ role: 'user', content: partesParaClaude(partes) }],
      output_config: { format: { type: 'json_schema', schema: esquema } },
    }),
  });
  if (!retorno.ok) {
    console.error('O provedor de IA recusou a geração:', ia.origem, ia.modelo, retorno.status, (await retorno.text()).slice(0, 300));
    return null;
  }
  const dados = await retorno.json();
  if (dados.stop_reason === 'max_tokens') console.error('Resposta do Claude cortada pelo limite de tokens:', ia.modelo, maxTokens);
  if (dados.stop_reason === 'max_tokens') return null;
  const texto = (dados.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('');
  try {
    return JSON.parse(texto);
  } catch {
    console.error('Resposta do Claude fora do formato JSON:', ia.modelo, texto.slice(0, 200));
    return null;
  }
}

export async function gerarJson({ ia, instrucoes, partes, nome, esquema, maxTokens, esforco = 'low', tempoMs = 110_000 }) {
  if (ia?.origem === 'anthropic') {
    const controle = new AbortController();
    const prazo = setTimeout(() => controle.abort(), tempoMs);
    try {
      return await gerarJsonClaude({ ia, instrucoes, partes, nome, esquema, maxTokens, sinal: controle.signal });
    } catch (erro) {
      console.error('Falha na geração:', ia.modelo, erro?.name || erro);
      return null;
    } finally {
      clearTimeout(prazo);
    }
  }
  const controlador = new AbortController();
  const tempo = setTimeout(() => controlador.abort(), tempoMs);
  if (!ia) return null;
  try {
    const retorno = await fetch(ia.url, {
      method: 'POST',
      signal: controlador.signal,
      headers: { Authorization: `Bearer ${ia.chave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ia.modelo,
        instructions: instrucoes,
        input: [{ role: 'user', content: partes }],
        reasoning: { effort: esforco },
        text: { format: { type: 'json_schema', name: nome, schema: esquema, strict: true } },
        max_output_tokens: maxTokens,
        store: false,
      }),
    });
    if (!retorno.ok) {
      console.error('O provedor de IA recusou a geração:', ia.origem, retorno.status, (await retorno.text()).slice(0, 300));
      return null;
    }
    const dados = await retorno.json();
    const texto = (dados.output || [])
      .filter((item) => item.type === 'message')
      .flatMap((item) => item.content || [])
      .filter((item) => item.type === 'output_text')
      .map((item) => item.text)
      .join('');
    return JSON.parse(texto);
  } catch (erro) {
    console.error('Falha na geração:', erro?.name || erro);
    return null;
  } finally {
    clearTimeout(tempo);
  }
}

// ---------- Base de diretrizes ----------

export function basesDoContexto(contexto) {
  if (contexto.nivel === 'basica') {
    return [
      'LDB (Lei 9.394/1996), em especial arts. 12, 13, 24 e 26.',
      'BNCC: competências gerais, competências específicas de área e habilidades com códigos (ex.: EF09MA05, EM13MAT306). No ensino médio, a BNCC não fixa as habilidades por série.',
      'Lei 14.945/2024 e Diretrizes Curriculares Nacionais para o Ensino Médio (Resolução CNE/CEB nº 2/2024), quando a etapa for o ensino médio.',
      `Currículo da rede informada pelo professor${contexto.rede ? ` (${contexto.rede})` : ''}, como o DCRB na Bahia.`,
      'Temas transversais obrigatórios: história e cultura afro-brasileira e indígena (arts. 26-A da LDB), educação ambiental, direitos humanos.',
    ];
  }
  return [
    'LDB (Lei 9.394/1996).',
    `Diretrizes Curriculares Nacionais do curso de ${contexto.curso}. Para cursos da área de Computação (Ciência da Computação, Sistemas de Informação, Engenharia de Computação, Engenharia de Software e licenciatura em Computação): Resolução CNE/CES nº 5/2016. Para engenharias: Resolução CNE/CES nº 2/2019.`,
    'Curricularização da extensão: Resolução CNE/CES nº 7/2018 (mínimo de 10% da carga horária do curso).',
    'SINAES e ENADE (Lei 10.861/2004).',
    'DCNs transversais: relações étnico-raciais (Res. CNE/CP 1/2004), direitos humanos (Res. CNE/CP 1/2012) e educação ambiental (Res. CNE/CP 2/2012).',
  ];
}

export function descreverContexto(contexto) {
  return contexto.nivel === 'basica'
    ? `Educação básica. Etapa/série: ${contexto.etapa}. Componente: ${contexto.componente}. Rede: ${contexto.rede || 'não informada'}. Livro adotado: ${contexto.livro || 'não informado'}.`
    : `Ensino superior. Curso: ${contexto.curso}. Disciplina: ${contexto.disciplina}. Semestre: ${contexto.semestre || 'não informado'}. Carga horária: ${contexto.cargaHoraria || 'não informada'}.`;
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const IDIOMAS = { pt: 'português do Brasil', en: 'English', es: 'español' };
