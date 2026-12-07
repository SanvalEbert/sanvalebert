// Função Vercel: painel "Meus planos" do professor autenticado com Google.
// Liga à conta os planos e pedidos feitos antes do login com o mesmo e-mail (verificado pelo Google)
// e devolve a lista de planos e de pedidos de produção assistida.
import { ipDe, limitador, origemPermitida, resposta, supabase } from './_planejamento.js';

const permitida = limitador(10 * 60_000, 60);

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return resposta(res, 405, { erro: 'method_not_allowed' });
  }
  if (!origemPermitida(req)) return resposta(res, 403, { erro: 'origin_not_allowed' });
  if (!permitida(ipDe(req))) return resposta(res, 429, { erro: 'too_many_requests' });
  const banco = supabase();
  if (!banco) return resposta(res, 503, { erro: 'requests_not_configured' });
  const usuario = await banco.usuario(req);
  if (!usuario) return resposta(res, 401, { erro: 'login_required' });
  try {
    const email = encodeURIComponent(usuario.email);
    await Promise.all([
      banco.atualizar('geracoes_planejamento', `email=eq.${email}&user_id=is.null`, { user_id: usuario.id }),
      banco.atualizar('pedidos_planejamento', `email=eq.${email}&user_id=is.null`, { user_id: usuario.id }),
    ]);
    const [p, q, l] = await Promise.all([
      banco.buscar('geracoes_planejamento', `select=chave,criado_em,contexto,disciplina:resultado->>disciplina,cronograma:resultado->cronograma&user_id=eq.${usuario.id}&etapa=eq.plano&sucesso=is.true&order=criado_em.desc&limit=50`),
      banco.buscar('pedidos_planejamento', `select=id,criado_em,status,contexto&user_id=eq.${usuario.id}&order=criado_em.desc&limit=50`),
      banco.buscar('geracoes_planejamento', `select=plano_chave,aula:resultado->aula->numero&user_id=eq.${usuario.id}&etapa=eq.aula&sucesso=is.true&plano_chave=not.is.null&limit=2000`),
    ]);
    if (!p.ok || !q.ok) return resposta(res, 502, { erro: 'storage_unavailable' });
    // Livros digitais já gerados por plano (aulas distintas).
    const livros = new Map();
    for (const x of l.ok ? await l.json() : []) {
      if (!livros.has(x.plano_chave)) livros.set(x.plano_chave, new Set());
      livros.get(x.plano_chave).add(x.aula);
    }
    const planos = (await p.json()).map((x) => ({
      chave: x.chave, criado_em: x.criado_em, nivel: x.contexto?.nivel || '',
      disciplina: x.disciplina || x.contexto?.disciplina || x.contexto?.componente || '',
      aulas: Array.isArray(x.cronograma) ? x.cronograma.filter((a) => a?.tipo !== 'avaliacao').length : 0,
      livros: livros.get(x.chave)?.size || 0,
    }));
    const pedidos = (await q.json()).map((x) => ({ protocolo: String(x.id).slice(0, 8).toUpperCase(), criado_em: x.criado_em, status: x.status, disciplina: x.contexto?.disciplina || x.contexto?.componente || '' }));
    return resposta(res, 200, { usuario: { email: usuario.email, nome: usuario.nome }, planos, pedidos });
  } catch (erro) {
    console.error('Falha ao montar o painel:', erro?.name || erro);
    return resposta(res, 502, { erro: 'storage_unavailable' });
  }
}
