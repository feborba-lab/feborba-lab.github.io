// Ações compostas usadas por várias telas.
import { db } from '../db/db.ts';
import { comMedidasDoUsuario, registrarItens, removerRegistro, resolverAlimento, ultimoUso, adicionarRegistro } from '../db/ops.ts';
import { NOME_REFEICAO, refeicaoPorHora } from '../domain/dates.ts';
import { criarRegistro } from '../domain/log.ts';
import type { Refeicao, Registro } from '../domain/types.ts';

/** Registra o alimento com a mesma quantidade da última vez (1 toque). Devolve o registro criado. */
export async function registrarComoAntes(key: string, dia: string, refeicao?: Refeicao): Promise<Registro | null> {
  const a0 = await resolverAlimento(key);
  if (!a0) return null;
  const a = await comMedidasDoUsuario(a0);
  const antes = await ultimoUso(key);
  let q;
  if (antes?.medida) {
    const m = a.medidas.find((x) => x.l === antes.medida!.l);
    q = m ? { gramas: m.g * antes.medida.q, medida: { l: m.l, q: antes.medida.q, g: m.g } } : { gramas: antes.gramas ?? 100 };
  } else if (antes?.gramas) {
    q = { gramas: antes.gramas };
  } else {
    const m = a.medidas[0];
    q = m ? { gramas: m.g, medida: { l: m.l, q: 1, g: m.g } } : { gramas: 100 };
  }
  const reg = criarRegistro(a, q, { dia, ts: Date.now(), refeicao: refeicao ?? refeicaoPorHora() });
  await adicionarRegistro(reg);
  return reg;
}

export const textoRegistro = (r: Pick<Registro, 'nome' | 'k'>) => `${r.nome}${r.k === null ? '' : ` · ${r.k} kcal`}`;

/** Copia os itens de uma refeição de outro dia para hoje. */
export async function repetirRefeicao(origemDia: string, refeicao: Refeicao, destinoDia: string): Promise<string[]> {
  const regs = await db.registros.where('dia').equals(origemDia).filter((r) => r.refeicao === refeicao).sortBy('ts');
  const itens = regs.map(({ id: _i, dia: _d, ts: _t, refeicao: _r, ...resto }) => resto);
  return registrarItens(itens, { dia: destinoDia, refeicao });
}

export const desfazerIds = async (ids: string[]) => { for (const id of ids) await removerRegistro(id); };
export const nomeRefeicao = (r: Refeicao) => NOME_REFEICAO[r];
