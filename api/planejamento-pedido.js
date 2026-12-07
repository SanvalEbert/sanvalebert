// Função Vercel: pedido de produção assistida do serviço "Planejamento e materiais da disciplina".
// Guarda os documentos no bucket privado `planejamento-documentos` e o pedido na tabela
// `pedidos_planejamento` do Supabase. A chave secreta fica só no servidor.
import { randomUUID } from 'node:crypto';
import {
  ipDe, lerCorpo, limitador, limpar, origemPermitida, resposta, supabase,
  validarContexto, validarDocumentos, validarPessoa, pessoaDaConta,
} from './_planejamento.js';

const BUCKET = 'planejamento-documentos';
const permitida = limitador(10 * 60_000, 6);

export function validarPedido(corpo, usuario) {
  const pessoa = usuario ? pessoaDaConta(corpo, usuario) : validarPessoa(corpo);
  const contexto = validarContexto(corpo.contexto);
  const documentos = validarDocumentos(corpo.documentos);
  const horarios = limpar(corpo.horarios, 600);
  const observacoes = limpar(corpo.observacoes, 1500);
  const idioma = ['pt', 'en', 'es'].includes(corpo.idioma) ? corpo.idioma : 'pt';
  if (!pessoa || !contexto || !documentos || horarios.length < 3) return null;
  return { pessoa, contexto, documentos, horarios, observacoes, idioma };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return resposta(res, 405, { erro: 'method_not_allowed' });
  }
  if (!origemPermitida(req)) return resposta(res, 403, { erro: 'origin_not_allowed' });
  if (!String(req.headers['content-type'] || '').toLowerCase().includes('application/json')) {
    return resposta(res, 415, { erro: 'unsupported_media_type' });
  }
  if (!permitida(ipDe(req))) return resposta(res, 429, { erro: 'too_many_requests' });

  const corpo = lerCorpo(req);
  if (!corpo) return resposta(res, 400, { erro: 'invalid_body' });
  if (limpar(corpo.website, 120)) return resposta(res, 201, { ok: true }); // campo invisível contra robôs

  const banco = supabase();
  if (!banco) return resposta(res, 503, { erro: 'requests_not_configured' });
  const usuario = await banco.usuario(req);
  if (!usuario) return resposta(res, 401, { erro: 'login_required' });

  const pedido = validarPedido(corpo, usuario);
  if (!pedido) return resposta(res, 400, { erro: 'invalid_fields' });

  const id = randomUUID();
  try {
    const guardados = [];
    for (const [n, d] of pedido.documentos.entries()) {
      const caminho = `${id}/${String(n + 1).padStart(2, '0')}-${d.tipo}-${d.nome.replace(/[^\p{L}\p{N}._-]+/gu, '_').slice(0, 100)}`;
      const envio = await banco.enviarArquivo(BUCKET, caminho, d.mime, Buffer.from(d.dados, 'base64'));
      if (!envio.ok) {
        console.error('Supabase recusou o arquivo:', envio.status, (await envio.text()).slice(0, 300));
        return resposta(res, 502, { erro: 'storage_unavailable' });
      }
      guardados.push({ tipo: d.tipo, nome: d.nome, mime: d.mime, bytes: d.bytes, caminho });
    }
    const gravado = await banco.inserir('pedidos_planejamento', {
      id,
      nome: pedido.pessoa.nome,
      email: pedido.pessoa.email,
      whatsapp: pedido.pessoa.whatsapp,
      instituicao: pedido.pessoa.instituicao,
      idioma: pedido.idioma,
      modo: 'assistida',
      contexto: pedido.contexto,
      horarios: pedido.horarios,
      observacoes: pedido.observacoes || null,
      documentos: guardados,
      user_agent: limpar(req.headers['user-agent'], 500) || null,
      user_id: usuario.id,
    });
    if (!gravado.ok) {
      console.error('Supabase recusou o pedido:', gravado.status, (await gravado.text()).slice(0, 300));
      return resposta(res, 502, { erro: 'storage_unavailable' });
    }
    return resposta(res, 201, { ok: true, protocolo: id.slice(0, 8).toUpperCase() });
  } catch (erro) {
    console.error('Falha ao registrar o pedido:', erro?.name || erro);
    return resposta(res, 502, { erro: 'storage_unavailable' });
  }
}
