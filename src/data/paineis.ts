import type { Pagina } from './site';

/** Foto em `public/images/`. `foco` é a posição do rosto (object-position). */
export interface FotoPainel { arquivo: string; foco: string }

const jaqueta: FotoPainel = { arquivo: 'conversa-jaqueta-jeans-760.webp', foco: '46% 0' };
const sala: FotoPainel = { arquivo: 'sala-de-aula-760.webp', foco: '66% 0' };
const aplausos: FotoPainel = { arquivo: 'painel-aplausos.webp', foco: '50% 0' };
const microfone: FotoPainel = { arquivo: 'painel-microfone.webp', foco: '52% 0' };
const retrato: FotoPainel = { arquivo: 'sanval-ebert.png', foco: '50% 0' };

/** Foto de cada área do portal, a mesma na abertura e em "Continue pelo portal". */
export const fotoArea: Record<string, FotoPainel> = {
  sobre: jaqueta,
  professores: sala,
  pesquisa: aplausos,
  servicos: microfone,
  dicas: retrato,
};

/** Fotos da capa das páginas internas: a principal, colorida, e a segunda, em azul. */
export const fotosCapa: Partial<Record<Pagina, [FotoPainel, FotoPainel]>> = {
  pesquisa: [aplausos, jaqueta],
  servicos: [microfone, sala],
  palestras: [microfone, aplausos],
  estudantes: [sala, aplausos],
  contratar: [jaqueta, microfone],
  dicas: [jaqueta, retrato],
};
