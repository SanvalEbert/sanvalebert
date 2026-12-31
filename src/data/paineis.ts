import type { Foto } from './imagens';
import type { Pagina } from './site';

/** Foto da lista de `scripts/fotos.mjs`. `foco` é a posição do rosto (object-position). */
export interface FotoPainel { arquivo: Foto; foco: string }

const jaqueta: FotoPainel = { arquivo: 'conversa-jaqueta-jeans', foco: '46% 0' };
const sala: FotoPainel = { arquivo: 'sala-de-aula', foco: '66% 0' };
const aplausos: FotoPainel = { arquivo: 'painel-aplausos', foco: '50% 0' };
const microfone: FotoPainel = { arquivo: 'painel-microfone', foco: '52% 0' };
const retrato: FotoPainel = { arquivo: 'sanval-ebert', foco: '50% 0' };

/** Foto de cada área do portal, a mesma na abertura e em "Continue no portal". */
export const fotoArea: Record<string, FotoPainel> = {
  sobre: jaqueta,
  professores: sala,
  pesquisa: aplausos,
  servicos: microfone,
  dicas: retrato,
};

/** Fotos da capa das páginas internas: as duas inteiras e do mesmo tamanho. */
export const fotosCapa: Partial<Record<Pagina, [FotoPainel, FotoPainel]>> = {
  pesquisa: [aplausos, jaqueta],
  servicos: [microfone, sala],
  palestras: [microfone, aplausos],
  estudantes: [sala, aplausos],
  contratar: [jaqueta, microfone],
  dicas: [jaqueta, retrato],
};
