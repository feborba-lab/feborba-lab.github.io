import { beforeEach, describe, expect, it } from 'vitest';
import { BoraDB } from '../src/db/db.ts';
import { apagarTudo, importarSubstituindo, montarBackup, nomeArquivoBackup, validarBackup } from '../src/domain/backup.ts';
import { criarRegistroRapido } from '../src/domain/log.ts';

let db: BoraDB;
let n = 0;
beforeEach(async () => {
  db = new BoraDB(`teste-backup-${n++}`);
  await db.registros.put(criarRegistroRapido(300, 'Pão', { dia: '2026-12-21', ts: 5, refeicao: 'cafe' }));
  await db.pesos.put({ dia: '2026-12-21', kg: 80.4, ts: 5 });
  await db.agua.put({ id: 'a1', dia: '2026-12-21', ts: 6, ml: 250 });
  await db.kv.put({ k: 'tema', v: 'escuro' });
  await db.kv.put({ k: 'dev.persistido', v: true });
});

describe('backup', () => {
  it('exporta e importa sem perder nada', async () => {
    const arq = await montarBackup(db, new Date(2026, 11, 21, 10));
    expect(arq.app).toBe('bora');
    const json = JSON.parse(JSON.stringify(arq));
    const v = validarBackup(json);
    expect(v.ok).toBe(true);
    await apagarTudo(db);
    expect(await db.registros.count()).toBe(0);
    if (v.ok) await importarSubstituindo(db, v.arquivo);
    expect((await db.registros.toArray())[0]?.nome).toBe('Pão');
    expect((await db.pesos.get('2026-12-21'))?.kg).toBe(80.4);
    expect(await db.agua.count()).toBe(1);
  });
  it('não leva chaves que só valem para este aparelho', async () => {
    const arq = await montarBackup(db);
    const chaves = (arq.tabelas.kv as { k: string }[]).map((x) => x.k);
    expect(chaves).toEqual(['tema']);
  });
  it('importar substitui tudo (não mistura)', async () => {
    const arq = await montarBackup(db);
    await db.registros.put(criarRegistroRapido(999, 'Extra', { dia: '2026-12-22', ts: 9, refeicao: 'lanche' }));
    await importarSubstituindo(db, arq);
    expect(await db.registros.count()).toBe(1);
  });
  it('recusa arquivos que não são do Bora ou estão danificados', () => {
    expect(validarBackup(null).ok).toBe(false);
    expect(validarBackup({ app: 'outro' }).ok).toBe(false);
    expect(validarBackup({ app: 'bora', versaoDados: 1, tabelas: { registros: 'x' } }).ok).toBe(false);
    expect(validarBackup({ app: 'bora', versaoDados: 1, tabelas: { registros: [{ semId: 1 }] } }).ok).toBe(false);
  });
  it('recusa backup de versão mais nova', () => {
    const r = validarBackup({ app: 'bora', versaoDados: 999, tabelas: {} });
    expect(r.ok).toBe(false);
  });
  it('arquivo recusado não altera o banco', async () => {
    const antes = await db.registros.count();
    expect(validarBackup({ app: 'bora', versaoDados: 1, tabelas: { registros: [{ x: 1 }] } }).ok).toBe(false);
    expect(await db.registros.count()).toBe(antes);
  });
  it('apagar tudo limpa todas as tabelas', async () => {
    await apagarTudo(db);
    for (const t of db.tables) expect(await t.count()).toBe(0);
  });
  it('nome do arquivo tem a data', () => {
    expect(nomeArquivoBackup(new Date(2026, 0, 5))).toBe('bora-backup-2026-01-05.json');
  });
});
