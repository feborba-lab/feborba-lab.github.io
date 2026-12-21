import { describe, expect, it } from 'vitest';
import { alimentoPorKey } from '../src/domain/foods.ts';
import { criarRegistro, criarRegistroRapido, porRefeicao, restante, totais } from '../src/domain/log.ts';
import { calcularMetas } from '../src/domain/nutrition.ts';
import { dica, sugestaoProteina } from '../src/domain/hints.ts';

const ctx = { dia: '2026-12-21', ts: 1, refeicao: 'almoco' as const };
const arroz = alimentoPorKey('t:3')!;
const metasBase = calcularMetas({
  objetivo: 'perder', sexo: 'M', idade: 30, alturaCm: 180, pesoKg: 80, atividade: 'moderado',
  condicoes: { gestante: false, lactante: false, transtornoAlimentar: false, doencaDieta: false },
  ajustePct: null, metaKcalManual: null, metaProtManual: null, metaAguaMl: null, semCalorias: false,
});

describe('registros', () => {
  it('guarda os valores da porção no momento do registro', () => {
    const r = criarRegistro(arroz, { gramas: 150 }, ctx);
    expect(r.k).toBe(192);
    expect(r.nome).toBe('Arroz branco cozido');
    expect(r.estimado).toBe(false);
    expect(r.inc).toBe(0.05);
  });
  it('medida caseira aumenta a incerteza; corrigir o peso diminui', () => {
    const m = criarRegistro(arroz, { gramas: 90, medida: { l: 'escumadeira', q: 1, g: 90 } }, ctx);
    expect(m.inc).toBe(0.15);
    const c = criarRegistro(arroz, { gramas: 90, medida: { l: 'escumadeira', q: 1, g: 90, corrigida: true } }, ctx);
    expect(c.inc).toBe(0.1);
  });
  it('receita é sempre estimativa', () => {
    const r = criarRegistro(alimentoPorKey('r:pizza-mussarela')!, { gramas: 100 }, ctx);
    expect(r.estimado).toBe(true);
    expect(r.inc).toBeGreaterThanOrEqual(0.2);
  });
  it('só calorias: estimativa com ±25%', () => {
    const r = criarRegistroRapido(300, '', ctx);
    expect(r.estimado && r.rapido && r.incompleto).toBe(true);
    expect(r.inc).toBe(0.25);
    expect(r.nome).toBe('Só calorias');
  });
  it('alimento sem dado de calorias é registrado sem calorias (não zero)', () => {
    const r = criarRegistro(alimentoPorKey('t:458')!, { gramas: 200 }, ctx);
    expect(r.k).toBeNull();
    expect(totais([r]).semDado).toBe(1);
  });
});

describe('totais do dia', () => {
  it('soma kcal e macros e calcula a faixa', () => {
    const a = criarRegistro(arroz, { gramas: 150 }, ctx);
    const b = criarRegistroRapido(400, 'Pizza', ctx);
    const t = totais([a, b]);
    expect(t.k).toBe(592);
    expect(t.kMin).toBeLessThan(592);
    expect(t.kMax).toBeGreaterThan(592);
    expect(t.kMin).toBe(Math.round(192 * 0.95 + 400 * 0.75));
    expect(t.estimadas).toBe(1);
  });
  it('dia vazio', () => {
    expect(totais([])).toMatchObject({ k: 0, entradas: 0, semDado: 0 });
  });
  it('restante e passou da meta (sem número negativo)', () => {
    const t = { k: 1000, p: 50, c: 100, l: 30 };
    const r = restante(metasBase, t)!;
    expect(r.k).toBe(metasBase.kcal! - 1000);
    expect(r.acimaK).toBe(0);
    const passou = restante(metasBase, { ...t, k: metasBase.kcal! + 200 })!;
    expect(passou.k).toBe(0);
    expect(passou.acimaK).toBe(200);
  });
  it('sem meta de calorias não há restante', () => {
    expect(restante({ kcal: null, protG: null, carbG: null, gordG: null }, { k: 1, p: 1, c: 1, l: 1 })).toBeNull();
  });
  it('agrupa por refeição na ordem do dia', () => {
    const regs = [
      criarRegistro(arroz, { gramas: 100 }, { ...ctx, refeicao: 'jantar', ts: 3 }),
      criarRegistro(arroz, { gramas: 100 }, { ...ctx, refeicao: 'cafe', ts: 9 }),
    ];
    expect([...porRefeicao(regs).keys()]).toEqual(['cafe', 'jantar']);
  });
});

describe('dica do dia', () => {
  it('sugestão de proteína usa dados da TACO', () => {
    const s = sugestaoProteina(35, [])!;
    expect(s).toMatch(/\d+ g/);
  });
  it('respeita restrições', () => {
    const s = sugestaoProteina(35, ['vegano'])!;
    expect(s).not.toMatch(/frango|ovo|iogurte|patinho|atum/i);
    expect(sugestaoProteina(30, ['sem lactose'])).not.toMatch(/iogurte/i);
  });
  it('passou da meta: tom gentil, sem culpa', () => {
    const t = totais([criarRegistroRapido(metasBase.kcal! + 300, 'x', ctx)]);
    const d = dica({ perfil: { restricoes: [] }, metas: metasBase, totais: t, rest: restante(metasBase, t), hora: 20 });
    expect(d).toContain('Sem problema');
    expect(d).not.toMatch(/errou|proibido|falhou|lixo/i);
  });
  it('dia vazio convida a registrar', () => {
    const t = totais([]);
    expect(dica({ perfil: { restricoes: [] }, metas: metasBase, totais: t, rest: restante(metasBase, t), hora: 8 })).toContain('café da manhã');
  });
});
