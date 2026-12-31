import type { Idioma, Pagina } from './site';

/** Páginas com imagem própria ao compartilhar o link; as demais usam a da abertura. */
const proprias: Pagina[] = ['inicio', 'sobre', 'imersao', 'pesquisa', 'estudantes', 'palestras', 'servicos', 'dicas'];

/** Imagem de 1200 x 630 px, gerada por scripts/imagens-compartilhar.mjs (menos a da imersão). */
export const imagemCompartilhar = (pagina: Pagina, idioma: Idioma) =>
  `images/compartilhar-${proprias.includes(pagina) ? pagina : 'inicio'}-${idioma}.jpg`;
