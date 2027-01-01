import type { Idioma, Pagina } from './site';

/** Páginas com imagem própria ao compartilhar o link; as demais usam a do portal, que é a da abertura. */
const proprias: Pagina[] = ['sobre', 'pesquisa', 'estudantes', 'palestras', 'servicos', 'dicas'];

/**
 * Imagem de 1200 x 630 px, gerada por scripts/imagens-compartilhar.mjs (menos a da imersão).
 * Ao trocar uma arte, mude também o nome do arquivo: os aplicativos guardam a imagem antiga pelo endereço.
 */
export const imagemCompartilhar = (pagina: Pagina, idioma: Idioma) => pagina === 'imersao'
  ? `images/compartilhar-imersao-${idioma}.jpg`
  : `images/cartao-${proprias.includes(pagina) ? pagina : 'portal'}-${idioma}.jpg`;
