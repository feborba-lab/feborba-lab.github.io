// Atualizar o app nunca pode apagar os dados. Estes testes vigiam isso.
import Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { BoraDB, VERSOES } from '../src/db/db.ts';

/** Cópia CONGELADA do formato da versão 1. Nunca edite: ela representa o app que já está no celular. */
const SCHEMA_V1 = {
  perfil: 'id', registros: 'id, dia, ts', agua: 'id, dia', pesos: 'dia', favoritos: 'key, ts',
  refeicoes: 'id, ts', alimentosCustom: 'id, ts', medidasUsuario: 'id', kv: 'k',
};

describe('migração do banco', () => {
  it('dados gravados pela versão 1 continuam lá quando a versão atual abre o banco', async () => {
    const nome = 'migracao-v1';
    const antigo = new Dexie(nome);
    antigo.version(1).stores(SCHEMA_V1);
    await antigo.table('registros').put({ id: 'x', dia: '2026-12-20', ts: 1, nome: 'Arroz', k: 192 });
    await antigo.table('pesos').put({ dia: '2026-12-20', kg: 81.2, ts: 1 });
    await antigo.table('perfil').put({ id: 1, objetivo: 'perder', pesoKg: 82 });
    antigo.close();

    const novo = new BoraDB(nome);
    await novo.open();
    expect((await novo.registros.get('x'))?.k).toBe(192);
    expect((await novo.pesos.get('2026-12-20'))?.kg).toBe(81.2);
    expect((await novo.perfil.get(1))?.pesoKg).toBe(82);
    novo.close();
  });

  it('uma versão futura com .upgrade() converte os dados sem perder linhas', async () => {
    const nome = 'migracao-futura';
    const v1 = new BoraDB(nome);
    await v1.registros.bulkPut([
      { id: 'a', dia: '2026-12-20', ts: 1, nome: 'A', k: 100 },
      { id: 'b', dia: '2026-12-21', ts: 2, nome: 'B', k: 200 },
    ] as never);
    v1.close();

    class V2 extends Dexie {
      constructor() {
        super(nome);
        for (const v of VERSOES) this.version(v.n).stores(v.stores);
        this.version(VERSOES.length + 1)
          .stores({ ...VERSOES[VERSOES.length - 1]!.stores, novaTabela: 'id' })
          .upgrade((tx) => tx.table('registros').toCollection().modify((r: { versao?: number }) => { r.versao = 2; }));
      }
    }
    const v2 = new V2();
    const todos = await v2.table('registros').toArray();
    expect(todos).toHaveLength(2);
    expect(todos.every((r: { versao?: number }) => r.versao === 2)).toBe(true);
    v2.close();
  });

  it('nenhuma versão remove tabelas ou índices da anterior', () => {
    for (let i = 1; i < VERSOES.length; i++) {
      const antes = VERSOES[i - 1]!.stores;
      const depois = VERSOES[i]!.stores;
      for (const tabela of Object.keys(antes)) {
        expect(depois, `tabela ${tabela} sumiu na versão ${VERSOES[i]!.n}`).toHaveProperty(tabela);
        const idxAntes = antes[tabela]!.split(',').map((s) => s.trim());
        const idxDepois = depois[tabela]!.split(',').map((s) => s.trim());
        for (const idx of idxAntes) expect(idxDepois).toContain(idx);
      }
    }
  });

  it('as versões estão em ordem crescente e a primeira é o formato congelado', () => {
    expect(VERSOES.map((v) => v.n)).toEqual([...VERSOES.map((v) => v.n)].sort((a, b) => a - b));
    expect(VERSOES[0]!.stores).toEqual(SCHEMA_V1);
  });
});
