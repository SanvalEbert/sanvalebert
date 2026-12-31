import { endereco } from './site';
import lista from './fotos-leves.json';

export type Foto = keyof typeof lista;

/** Atributos de uma foto com as versões leves: o navegador baixa só a do tamanho da tela. */
export function foto(nome: Foto, sizes: string) {
  const { largura, altura, larguras } = lista[nome];
  const url = (l: number) => endereco(`images/fotos/${nome}-${l}.webp`);
  return {
    src: url(larguras[larguras.length - 1]),
    srcset: larguras.length > 1 ? larguras.map((l) => `${url(l)} ${l}w`).join(', ') : undefined,
    sizes: larguras.length > 1 ? sizes : undefined,
    width: largura,
    height: altura,
  };
}
