// Frase curta com a próxima ação útil. Regras simples, sem IA.
import { alimentoPorKey } from './foods.ts';
import type { Alimento, Perfil } from './types.ts';
import type { Metas } from './nutrition.ts';
import type { Restante, Totais } from './log.ts';

interface Candidato {
  key: string;
  /** Rótulo da medida na lista de medidas, ou null para usar gramas. */
  medida: string | null;
  qtd: number;
  gramas?: number;
  texto: (g: number, prot: number) => string;
  tags: ('carne' | 'ovo' | 'lacteo' | 'peixe')[];
}

const CANDIDATOS: Candidato[] = [
  { key: 't:410', medida: 'filé M', qtd: 1, texto: (g, p) => `Um filé de frango médio (${g} g) dá cerca de ${p} g.`, tags: ['carne'] },
  { key: 't:488', medida: 'unidade', qtd: 2, texto: (g, p) => `2 ovos cozidos (${g} g) dão cerca de ${p} g.`, tags: ['ovo'] },
  { key: 't:448', medida: 'pote', qtd: 1, texto: (g, p) => `Um pote de iogurte natural (${g} g) dá cerca de ${p} g.`, tags: ['lacteo'] },
  { key: 't:377', medida: 'filé M', qtd: 1, texto: (g, p) => `Um bife de patinho médio (${g} g) dá cerca de ${p} g.`, tags: ['carne'] },
  { key: 't:277', medida: 'lata (drenada)', qtd: 1, texto: (g, p) => `Uma lata de atum (${g} g) dá cerca de ${p} g.`, tags: ['peixe'] },
  { key: 't:584', medida: null, qtd: 1, gramas: 150, texto: (g, p) => `${g} g de tofu dão cerca de ${p} g.`, tags: [] },
  { key: 't:577', medida: 'concha média', qtd: 1, texto: (g, p) => `Uma concha de lentilha (${g} g) dá cerca de ${p} g.`, tags: [] },
];

function permitido(c: Candidato, restricoes: string[]): boolean {
  const veg = restricoes.includes('vegetariano');
  const vegano = restricoes.includes('vegano');
  if ((veg || vegano) && (c.tags.includes('carne') || c.tags.includes('peixe'))) return false;
  if (vegano && (c.tags.includes('ovo') || c.tags.includes('lacteo'))) return false;
  if (restricoes.includes('sem lactose') && c.tags.includes('lacteo')) return false;
  return true;
}

function proteinaDe(c: Candidato): { g: number; prot: number; a: Alimento } | null {
  const a = alimentoPorKey(c.key);
  if (!a || a.per100.p === null) return null;
  let g = c.gramas ?? 0;
  if (c.medida) {
    const m = a.medidas.find((x) => x.l === c.medida);
    if (!m) return null;
    g = m.g * c.qtd;
  }
  return { g, prot: Math.round((a.per100.p * g) / 100), a };
}

/** Escolhe a sugestão cuja proteína mais se aproxima do que falta (sem passar muito). */
export function sugestaoProteina(faltaG: number, restricoes: string[]): string | null {
  const opcoes = CANDIDATOS.filter((c) => permitido(c, restricoes))
    .map((c) => ({ c, v: proteinaDe(c) }))
    .filter((x): x is { c: Candidato; v: NonNullable<ReturnType<typeof proteinaDe>> } => x.v !== null);
  if (!opcoes.length) return null;
  const serve = opcoes.filter((o) => o.v.prot >= faltaG * 0.7 && o.v.prot <= faltaG * 1.5);
  const pool = serve.length ? serve : opcoes;
  pool.sort((a, b) => Math.abs(a.v.prot - faltaG) - Math.abs(b.v.prot - faltaG));
  const best = pool[0]!;
  return best.c.texto(best.v.g, best.v.prot);
}

export function dica(args: {
  perfil: Pick<Perfil, 'restricoes'>;
  metas: Metas;
  totais: Totais;
  rest: Restante | null;
  hora: number;
}): string {
  const { perfil, metas, totais: t, rest, hora } = args;
  if (metas.semCalorias || !rest) {
    return t.entradas === 0 ? 'Toque no + para registrar o que você comeu.' : 'Boa! Registre a próxima refeição quando comer.';
  }
  if (t.entradas === 0) {
    return hora < 11 ? 'Bom dia! Toque no + para registrar o café da manhã.' : 'Toque no + para registrar a primeira refeição de hoje.';
  }
  if (rest.acimaK > 0) return 'Passou um pouco da meta hoje. Sem problema: amanhã a conta recomeça do zero.';
  if (rest.p >= 15) {
    const s = sugestaoProteina(rest.p, perfil.restricoes);
    return s ? `Faltam ${rest.p} g de proteína. ${s}` : `Faltam ${rest.p} g de proteína.`;
  }
  if (rest.k < 150) return 'Meta do dia quase fechada. Beba água e descanse bem.';
  return `Você está dentro da meta. Ainda cabem ${rest.k.toLocaleString('pt-BR')} kcal hoje.`;
}
