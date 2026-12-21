// Exportar e importar tudo em um arquivo. Não há servidor: o backup é a única cópia de segurança.
import { TABELAS, VERSAO_ATUAL, type BoraDB, type NomeTabela } from '../db/db.ts';

export interface BackupArquivo {
  app: 'bora';
  versaoDados: number;
  exportadoEm: string;
  tabelas: Partial<Record<NomeTabela, unknown[]>>;
}

/** Chaves do kv que só fazem sentido neste aparelho e não vão para o backup. */
const KV_LOCAL = /^(dev\.|sw\.)/;

export async function montarBackup(db: BoraDB, agora: Date = new Date()): Promise<BackupArquivo> {
  const tabelas: BackupArquivo['tabelas'] = {};
  for (const nome of TABELAS) {
    const linhas = await db.table(nome).toArray();
    tabelas[nome] = nome === 'kv' ? linhas.filter((l: { k: string }) => !KV_LOCAL.test(l.k)) : linhas;
  }
  return { app: 'bora', versaoDados: VERSAO_ATUAL, exportadoEm: agora.toISOString(), tabelas };
}

export function nomeArquivoBackup(agora: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `bora-backup-${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}.json`;
}

export type ResultadoValidacao = { ok: true; arquivo: BackupArquivo } | { ok: false; erro: string };

const CHAVE_PRIMARIA: Record<NomeTabela, string> = {
  perfil: 'id', registros: 'id', agua: 'id', pesos: 'dia', favoritos: 'key', refeicoes: 'id',
  alimentosCustom: 'id', medidasUsuario: 'id', kv: 'k',
};

export function validarBackup(x: unknown): ResultadoValidacao {
  if (typeof x !== 'object' || x === null) return { ok: false, erro: 'O arquivo não parece um backup do Bora.' };
  const o = x as Record<string, unknown>;
  if (o.app !== 'bora') return { ok: false, erro: 'O arquivo não parece um backup do Bora.' };
  if (typeof o.versaoDados !== 'number') return { ok: false, erro: 'O backup está sem a versão dos dados.' };
  if (o.versaoDados > VERSAO_ATUAL) {
    return { ok: false, erro: 'Esse backup foi feito por uma versão mais nova do Bora. Atualize o app e tente de novo.' };
  }
  if (typeof o.tabelas !== 'object' || o.tabelas === null) return { ok: false, erro: 'O backup está vazio ou danificado.' };
  const tabelas = o.tabelas as Record<string, unknown>;
  for (const [nome, linhas] of Object.entries(tabelas)) {
    if (!(TABELAS as readonly string[]).includes(nome)) continue; // tabela desconhecida: ignorada
    if (!Array.isArray(linhas)) return { ok: false, erro: `A parte "${nome}" do backup está danificada.` };
    const pk = CHAVE_PRIMARIA[nome as NomeTabela];
    for (const l of linhas) {
      if (typeof l !== 'object' || l === null || !(pk in l)) {
        return { ok: false, erro: `Uma linha de "${nome}" no backup está danificada.` };
      }
    }
  }
  return { ok: true, arquivo: o as unknown as BackupArquivo };
}

export function resumoBackup(a: BackupArquivo): { registros: number; pesos: number; dias: number; exportadoEm: string } {
  const regs = (a.tabelas.registros ?? []) as { dia: string }[];
  return {
    registros: regs.length,
    pesos: (a.tabelas.pesos ?? []).length,
    dias: new Set(regs.map((r) => r.dia)).size,
    exportadoEm: a.exportadoEm,
  };
}

/** Troca TUDO pelo conteúdo do backup, de uma vez. Se algo falhar, nada muda. */
export async function importarSubstituindo(db: BoraDB, arq: BackupArquivo): Promise<void> {
  await db.transaction('rw', TABELAS.map((t) => db.table(t)), async () => {
    for (const nome of TABELAS) {
      await db.table(nome).clear();
      const linhas = arq.tabelas[nome] ?? [];
      if (linhas.length) await db.table(nome).bulkPut(linhas);
    }
  });
}

export async function apagarTudo(db: BoraDB): Promise<void> {
  await db.transaction('rw', TABELAS.map((t) => db.table(t)), async () => {
    for (const nome of TABELAS) await db.table(nome).clear();
  });
}
