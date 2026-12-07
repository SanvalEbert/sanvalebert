// Função Vercel: devolve um plano salvo pela chave privada (UUID aleatório), com os recursos já gerados
// para as aulas dele. Quem tem a chave tem o plano; nenhum dado pessoal do professor é devolvido.
import { ipDe, limitador, origemPermitida, resposta, supabase, UUID } from './_planejamento.js';

const permitida = limitador(10 * 60_000, 60);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return resposta(res, 405, { erro: 'method_not_allowed' });
  }
  if (!origemPermitida(req)) return resposta(res, 403, { erro: 'origin_not_allowed' });
  if (!permitida(ipDe(req))) return resposta(res, 429, { erro: 'too_many_requests' });
  const chave = String(new URL(req.url, 'http://local').searchParams.get('chave') || '');
  if (!UUID.test(chave)) return resposta(res, 400, { erro: 'invalid_fields' });
  const banco = supabase();
  if (!banco) return resposta(res, 503, { erro: 'requests_not_configured' });
  try {
    const r = await banco.buscar('geracoes_planejamento', `select=criado_em,idioma,contexto,resultado&chave=eq.${chave}&etapa=eq.plano&sucesso=is.true&limit=1`);
    if (!r.ok) return resposta(res, 502, { erro: 'storage_unavailable' });
    const [plano] = await r.json();
    if (!plano) return resposta(res, 404, { erro: 'not_found' });
    const m = await banco.buscar('geracoes_planejamento', `select=criado_em,resultado&plano_chave=eq.${chave}&etapa=eq.aula&sucesso=is.true&order=criado_em.desc&limit=60`);
    const linhas = m.ok ? await m.json() : [];
    const materiais = {};
    for (const l of linhas) {
      const n = l.resultado?.aula?.numero;
      if (Number.isInteger(n) && !materiais[n] && l.resultado?.material) materiais[n] = l.resultado.material;
    }
    return resposta(res, 200, { chave, criado_em: plano.criado_em, idioma: plano.idioma, contexto: plano.contexto, plano: plano.resultado, materiais });
  } catch (erro) {
    console.error('Falha ao ler o histórico:', erro?.name || erro);
    return resposta(res, 502, { erro: 'storage_unavailable' });
  }
}
