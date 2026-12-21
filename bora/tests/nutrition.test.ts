import { describe, expect, it } from 'vitest';
import { bmrMifflin, calcularMetas, PERDA_SEMANAL_MAX, KCAL_POR_KG } from '../src/domain/nutrition.ts';
import { avaliarSeguranca } from '../src/domain/safety.ts';
import type { Atividade, Objetivo, Perfil, Sexo } from '../src/domain/types.ts';

type E = Parameters<typeof calcularMetas>[0];
const base = (o: Partial<E> = {}): E => ({
  objetivo: 'perder', sexo: 'M', idade: 30, alturaCm: 180, pesoKg: 80, atividade: 'moderado',
  condicoes: { gestante: false, lactante: false, transtornoAlimentar: false, doencaDieta: false },
  ajustePct: null, metaKcalManual: null, metaProtManual: null, metaAguaMl: null, semCalorias: false, ...o,
});

describe('Mifflin-St Jeor', () => {
  it('homem de 80 kg, 180 cm, 30 anos = 1780 kcal', () => {
    expect(bmrMifflin({ sexo: 'M', pesoKg: 80, alturaCm: 180, idade: 30 })).toBe(1780);
  });
  it('mulher de 60 kg, 165 cm, 30 anos = 1320,25 kcal', () => {
    expect(bmrMifflin({ sexo: 'F', pesoKg: 60, alturaCm: 165, idade: 30 })).toBeCloseTo(1320.25, 5);
  });
});

describe('metas', () => {
  it('perder: 15% abaixo do gasto, proteína entre 1,6 e 2,2 g/kg', () => {
    const m = calcularMetas(base());
    expect(m.tdee).toBe(Math.round(1780 * 1.55));
    expect(m.kcal).toBe(Math.round((1780 * 1.55 * 0.85) / 10) * 10);
    expect(m.protG! / 80).toBeGreaterThanOrEqual(1.6);
    expect(m.protG! / 80).toBeLessThanOrEqual(2.2);
    expect(m.variacaoSemanalKg).toBeLessThan(0);
  });
  it('ganhar: superávit de 7,5% por padrão e dentro de 5 a 10%', () => {
    const m = calcularMetas(base({ objetivo: 'ganhar' }));
    expect(m.ajustePctAplicado).toBeGreaterThanOrEqual(0.049);
    expect(m.ajustePctAplicado).toBeLessThanOrEqual(0.101);
    const alto = calcularMetas(base({ objetivo: 'ganhar', ajustePct: 0.5 }));
    expect(alto.ajustePctAplicado).toBeLessThanOrEqual(0.101);
  });
  it('manter: igual ao gasto', () => {
    const m = calcularMetas(base({ objetivo: 'manter' }));
    expect(Math.abs(m.kcal! - m.tdee)).toBeLessThanOrEqual(5);
  });
  it('déficit pedido acima de 20% é cortado em 20%', () => {
    const m = calcularMetas(base({ ajustePct: 0.6 }));
    expect(m.ajustePctAplicado).toBeGreaterThanOrEqual(-0.2005);
  });
  it('nunca fica abaixo da taxa basal', () => {
    const m = calcularMetas(base({ sexo: 'F', idade: 40, alturaCm: 150, pesoKg: 50, atividade: 'sedentario', ajustePct: 0.2 }));
    expect(m.kcal!).toBeGreaterThanOrEqual(m.bmr);
    expect(m.limitada).toBe('bmr');
    const manual = calcularMetas(base({ metaKcalManual: 900 }));
    expect(manual.kcal!).toBeGreaterThanOrEqual(manual.bmr);
  });
  it('em qualquer perfil: meta >= basal e perda <= 1% do peso por semana', () => {
    const sexos: Sexo[] = ['F', 'M'];
    const ativ: Atividade[] = ['sedentario', 'leve', 'moderado', 'intenso', 'muito'];
    for (const sexo of sexos) for (const atividade of ativ) for (const idade of [18, 30, 45, 70])
      for (const pesoKg of [45, 70, 100, 160]) for (const alturaCm of [150, 170, 195]) for (const ajustePct of [0.1, 0.2, 0.9]) {
        const m = calcularMetas(base({ sexo, atividade, idade, pesoKg, alturaCm, ajustePct }));
        expect(m.kcal!).toBeGreaterThanOrEqual(m.bmr);
        const perdaSemana = ((m.tdee - m.kcal!) * 7) / KCAL_POR_KG;
        expect(perdaSemana).toBeLessThanOrEqual(PERDA_SEMANAL_MAX * pesoKg + 0.02);
      }
  });
  it('macros somam as calorias (com tolerância de arredondamento)', () => {
    const m = calcularMetas(base());
    expect(Math.abs(4 * m.protG! + 4 * m.carbG! + 9 * m.gordG! - m.kcal!)).toBeLessThanOrEqual(12);
  });
  it('água sugerida: 35 ml por kg, no mínimo 1,5 L', () => {
    expect(calcularMetas(base({ pesoKg: 80 })).aguaMl).toBe(2800);
    expect(calcularMetas(base({ pesoKg: 40 })).aguaMl).toBe(1500);
  });
});

describe('segurança', () => {
  const cond = { gestante: false, lactante: false, transtornoAlimentar: false, doencaDieta: false };
  it('menor de 18 anos: sem meta de calorias', () => {
    const m = calcularMetas(base({ idade: 17 }));
    expect(m.semCalorias).toBe(true);
    expect(m.kcal).toBeNull();
    expect(m.motivosSemCalorias.length).toBe(1);
  });
  it.each(['gestante', 'lactante', 'transtornoAlimentar', 'doencaDieta'] as const)('%s: sem meta de calorias', (c) => {
    const m = calcularMetas(base({ condicoes: { ...cond, [c]: true } }));
    expect(m.semCalorias).toBe(true);
    expect(m.kcal).toBeNull();
    expect(m.protG).toBeNull();
  });
  it('18 anos sem condições: normal', () => {
    expect(avaliarSeguranca({ idade: 18, condicoes: cond }).semCalorias).toBe(false);
  });
  it('quem escolhe o modo sem calorias não recebe meta', () => {
    expect(calcularMetas(base({ semCalorias: true })).kcal).toBeNull();
  });
  it('objetivo "perder" não vira déficit para quem tem restrição', () => {
    const o: Objetivo = 'perder';
    expect(calcularMetas(base({ objetivo: o, idade: 15 })).ajusteKcal).toBe(0);
  });
});

export type _Perfil = Perfil;
