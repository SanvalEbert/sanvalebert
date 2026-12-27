// Dados gerais do site: idiomas, menu, redes e contato.

export const idiomas = ['pt', 'en', 'es'] as const;
export type Idioma = (typeof idiomas)[number];

export const idiomaPadrao: Idioma = 'pt';

/** Código usado no atributo lang do HTML. */
export const codigoHtml: Record<Idioma, string> = { pt: 'pt-BR', en: 'en', es: 'es' };

/** Nome de cada idioma escrito nele mesmo, para o seletor de idioma. */
export const nomeIdioma: Record<Idioma, string> = { pt: 'Português', en: 'English', es: 'Español' };

/**
 * Páginas do site. `pronta: false` mantém o item no menu, mas sem link,
 * até a página ser implementada.
 */
export const paginas = {
  inicio: { rota: { pt: '', en: 'en/', es: 'es/' }, pronta: true },
  sobre: { rota: { pt: 'sobre/', en: 'en/about/', es: 'es/sobre-mi/' }, pronta: false },
  pesquisa: { rota: { pt: 'pesquisa/', en: 'en/research/', es: 'es/investigacion/' }, pronta: true },
  estudantes: { rota: { pt: 'estudantes/', en: 'en/students/', es: 'es/resultados/' }, pronta: true },
  palestras: { rota: { pt: 'palestras/', en: 'en/talks/', es: 'es/charlas/' }, pronta: true },
  servicos: { rota: { pt: 'servicos/', en: 'en/services/', es: 'es/servicios/' }, pronta: true },
  professores: { rota: { pt: 'ia-para-professores/', en: 'en/ai-for-teachers/', es: 'es/ia-para-docentes/' }, pronta: true },
  planejamento: { rota: { pt: 'ia-para-professores/planejamento/', en: 'en/ai-for-teachers/planning/', es: 'es/ia-para-docentes/planificacion/' }, pronta: true },
  planejamentoTeste: { rota: { pt: 'ia-para-professores/planejamento/teste/', en: 'en/ai-for-teachers/planning/pilot/', es: 'es/ia-para-docentes/planificacion/prueba/' }, pronta: true },
  imersao: { rota: { pt: 'ia-para-professores/imersao/', en: 'en/ai-for-teachers/immersion/', es: 'es/ia-para-docentes/inmersion/' }, pronta: true },
  privacidade: { rota: { pt: 'privacidade/', en: 'en/privacy/', es: 'es/privacidad/' }, pronta: true },
  cursos: { rota: { pt: 'cursos/', en: 'en/courses/', es: 'es/cursos/' }, pronta: false },
  dicas: { rota: { pt: 'dicas/', en: 'en/tips/', es: 'es/consejos/' }, pronta: false },
  radar: { rota: { pt: 'radar/', en: 'en/radar/', es: 'es/radar/' }, pronta: false },
  contratar: { rota: { pt: 'contratar/', en: 'en/hire/', es: 'es/contratar/' }, pronta: true },
} as const;

export type Pagina = keyof typeof paginas;

/** Ordem e numeração do menu, iguais em todos os canais. */
export const menu: Pagina[] = ['sobre', 'professores', 'pesquisa', 'servicos', 'dicas'];

/** Itens que ainda são seções da página inicial: enquanto não tiverem página própria, o link leva à seção. */
const secoes: Partial<Record<Pagina, string>> = { sobre: '#sobre', dicas: '#noticias' };

/** Páginas que pertencem a um item do menu (destacam o item quando estão abertas). */
export const grupos: Partial<Record<Pagina, Pagina[]>> = {
  sobre: ['estudantes'],
  professores: ['planejamento', 'planejamentoTeste', 'imersao'],
  servicos: ['palestras', 'contratar'],
};



/** WhatsApp para propostas de palestras, eventos e formações. */
export const contatoWhatsApp = 'https://wa.me/5571985558490';

export const registrosAmsterdam = {
  instagram: 'https://www.instagram.com/p/DfsskpaiBcC/?img_index=1',
  linkedin: 'https://www.linkedin.com/feed/update/urn:li:activity:7526970043797037056/',
} as const;

export const referencias = [
  { nome: 'LinkedIn', url: 'https://www.linkedin.com/in/sanval-ebert/' },
  { nome: 'Instagram', url: 'https://www.instagram.com/sanvalebert/' },
  { nome: 'YouTube', url: 'https://www.youtube.com/@SanvalEbert' },
  { nome: 'Lattes', url: 'https://lattes.cnpq.br/6700242085425421' },
  { nome: 'ORCID', url: 'https://orcid.org/0000-0003-3196-6468' },
  { nome: 'Google Scholar', url: 'https://scholar.google.com.br/citations?user=QT7zAOIAAAAJ' },
  { nome: 'ResearchGate', url: 'https://www.researchgate.net/profile/Sanval-Ebert-De-Santos' },
];

/** Monta o endereço de uma rota respeitando o caminho base da hospedagem. */
export function endereco(rota: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${rota}`;
}

/** Endereço de uma página em um idioma, ou o contato provisório se ela ainda não existe. */
export function link(pagina: Pagina, idioma: Idioma): string {
  const p = paginas[pagina];
  if (secoes[pagina] && !p.pronta) return endereco(paginas.inicio.rota[idioma]) + secoes[pagina];
  if (!p.pronta && pagina === 'contratar') return contatoWhatsApp;
  return endereco(p.rota[idioma]);
}
