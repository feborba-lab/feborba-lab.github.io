// Operações do dia a dia sobre o banco.
import { db, getKv, setKv } from './db.ts';
import { alimentoPorKey, deCustom } from '../domain/foods.ts';
import { novoId } from '../domain/log.ts';
import type { Alimento, AguaEntrada, Registro, RefeicaoSalva } from '../domain/types.ts';

export async function resolverAlimento(key: string): Promise<Alimento | undefined> {
  const base = alimentoPorKey(key);
  if (base) return base;
  const c = await db.alimentosCustom.get(key);
  return c ? deCustom(c) : undefined;
}

/** Aplica as correções de peso de medida que o usuário fez. */
export async function comMedidasDoUsuario(a: Alimento): Promise<Alimento> {
  const over = await db.medidasUsuario.where('id').startsWith(`${a.key}|`).toArray();
  if (!over.length) return a;
  const m = new Map(over.map((o) => [o.id.split('|')[1], o.g]));
  return { ...a, medidas: a.medidas.map((x) => (m.has(x.l) ? { ...x, g: m.get(x.l)! } : x)) };
}

export async function adicionarRegistro(r: Registro): Promise<void> {
  await db.registros.put(r);
}
export async function removerRegistro(id: string): Promise<Registro | undefined> {
  const r = await db.registros.get(id);
  await db.registros.delete(id);
  return r;
}

export async function adicionarAgua(dia: string, ml: number): Promise<void> {
  const e: AguaEntrada = { id: novoId(), dia, ts: Date.now(), ml };
  await db.agua.put(e);
}
export async function desfazerAgua(dia: string): Promise<void> {
  const todas = await db.agua.where('dia').equals(dia).sortBy('ts');
  const ultima = todas[todas.length - 1];
  if (ultima) await db.agua.delete(ultima.id);
}

export async function alternarFavorito(key: string): Promise<boolean> {
  const f = await db.favoritos.get(key);
  if (f) { await db.favoritos.delete(key); return false; }
  await db.favoritos.put({ key, ts: Date.now() });
  return true;
}

/** Último uso de um alimento: quantidade e unidade, para repetir em 1 toque. */
export async function ultimoUso(key: string): Promise<Registro | undefined> {
  const regs = await db.registros.orderBy('ts').reverse().filter((r) => r.key === key).limit(1).toArray();
  return regs[0];
}

/** Chaves dos alimentos mais recentes, sem repetição. */
export async function recentes(max = 20): Promise<Registro[]> {
  const vistos = new Set<string>();
  const out: Registro[] = [];
  await db.registros.orderBy('ts').reverse().until(() => out.length >= max).each((r) => {
    if (!r.key || vistos.has(r.key)) return;
    vistos.add(r.key);
    out.push(r);
  });
  return out;
}

export async function salvarRefeicao(nome: string, regs: Registro[]): Promise<void> {
  const itens = regs.map(({ id: _i, dia: _d, ts: _t, refeicao: _r, ...resto }) => resto);
  const r: RefeicaoSalva = { id: novoId(), nome: nome.trim() || 'Refeição', ts: Date.now(), itens };
  await db.refeicoes.put(r);
}

export async function registrarItens(
  itens: Omit<Registro, 'id' | 'dia' | 'ts' | 'refeicao'>[],
  ctx: { dia: string; refeicao: Registro['refeicao']; ts?: number },
): Promise<string[]> {
  const ids: string[] = [];
  const base = ctx.ts ?? Date.now();
  const novos = itens.map((it, i) => {
    const id = novoId();
    ids.push(id);
    return { ...it, id, dia: ctx.dia, refeicao: ctx.refeicao, ts: base + i } as Registro;
  });
  await db.registros.bulkPut(novos);
  return ids;
}

export { getKv, setKv };
