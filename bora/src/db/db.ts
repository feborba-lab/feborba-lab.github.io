// Banco no aparelho (IndexedDB via Dexie).
// REGRA: nunca apagar tabela nem coluna numa versão nova. Mudou o formato? Crie uma versão nova
// com .upgrade() que converte os dados existentes. O teste tests/migracao.test.ts vigia isso.
import Dexie, { type Table } from 'dexie';
import type {
  AguaEntrada, AlimentoCustom, Favorito, Kv, MedidaUsuario, Perfil, PesoEntrada, RefeicaoSalva, Registro,
} from '../domain/types.ts';

export const NOME_BANCO = 'bora';

/** Descrição de cada versão do banco. Só acrescente no fim. */
export const VERSOES: { n: number; stores: Record<string, string> }[] = [
  {
    n: 1,
    stores: {
      perfil: 'id',
      registros: 'id, dia, ts',
      agua: 'id, dia',
      pesos: 'dia',
      favoritos: 'key, ts',
      refeicoes: 'id, ts',
      alimentosCustom: 'id, ts',
      medidasUsuario: 'id',
      kv: 'k',
    },
  },
];

export const VERSAO_ATUAL = VERSOES[VERSOES.length - 1]!.n;

export class BoraDB extends Dexie {
  perfil!: Table<Perfil, number>;
  registros!: Table<Registro, string>;
  agua!: Table<AguaEntrada, string>;
  pesos!: Table<PesoEntrada, string>;
  favoritos!: Table<Favorito, string>;
  refeicoes!: Table<RefeicaoSalva, string>;
  alimentosCustom!: Table<AlimentoCustom, string>;
  medidasUsuario!: Table<MedidaUsuario, string>;
  kv!: Table<Kv, string>;

  constructor(nome: string = NOME_BANCO) {
    super(nome);
    for (const v of VERSOES) this.version(v.n).stores(v.stores);
  }
}

export const TABELAS = [
  'perfil', 'registros', 'agua', 'pesos', 'favoritos', 'refeicoes', 'alimentosCustom', 'medidasUsuario', 'kv',
] as const;
export type NomeTabela = (typeof TABELAS)[number];

export const db = new BoraDB();

export async function getKv<T>(k: string, padrao: T): Promise<T> {
  const r = await db.kv.get(k);
  return (r ? (r.v as T) : padrao);
}
export async function setKv(k: string, v: unknown): Promise<void> {
  await db.kv.put({ k, v });
}
