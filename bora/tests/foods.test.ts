import { describe, expect, it } from 'vitest';
import { alimentoPorKey, buscar, distancia, faixa, norm, porcao, rotuloValor, todosAlimentos, valorDe } from '../src/domain/foods.ts';
import receitas from '../src/data/receitas.json';

const todos = todosAlimentos();
const get = (k: string) => alimentoPorKey(k)!;

describe('TACO embutida: amostra conferida contra o PDF oficial', () => {
  // [id, kcal, proteína, lipídeos, carboidrato] lidos do PDF da 4ª edição (ver data-src/FONTE.md)
  const amostra: [number, number, number, number, number][] = [
    [26, 377, 4.7, 0.7, 88.8], [28, 333, 4.8, 1.6, 86.1], [31, 363, 1.3, 0.3, 85.5], [33, 351, 7.2, 1.5, 79.1],
    [90, 543, 5.6, 36.6, 51.2], [96, 20, 1.2, 0.1, 4.4], [105, 24, 1.9, 0.3, 4.8], [115, 27, 2.9, 0.5, 4.3],
    [143, 28, 1.2, 0.4, 6.0], [204, 88, 1.4, 0.3, 22.5], [224, 196, 0.2, 0.1, 54.0], [229, 72, 0.4, 0.2, 19.4],
    [239, 30, 0.9, 0.3, 6.8], [251, 38, 0.8, 0.1, 9.6], [282, 116, 25.6, 0.7, 0], [430, 402, 30.2, 30.3, 0],
    [433, 176, 22.6, 8.8, 0], [518, 61, 3.3, 0.3, 11.6], [559, 88, 7.5, 0.5, 14.2], [575, 355, 21.2, 5.4, 57.9],
  ];
  it.each(amostra)('alimento %i', (id, k, p, l, c) => {
    const a = get(`t:${id}`);
    expect([a.per100.k, a.per100.p, a.per100.l, a.per100.c]).toEqual([k, p, l, c]);
  });
  it('tem 597 alimentos da TACO', () => {
    expect(todos.filter((a) => a.fonte === 'taco')).toHaveLength(597);
  });
});

describe('valores ausentes nunca viram zero escondido', () => {
  it('leite integral (em reavaliação na TACO) fica sem calorias, não zero', () => {
    const leite = get('t:458');
    expect(leite.per100.k).toBeNull();
    expect(leite.q.k).toBe('RV');
    const p = porcao(leite, 200);
    expect(p.k).toBeNull();
    expect(p.incompleto).toBe(true);
    expect(rotuloValor(leite, 'k', 'kcal')).toContain('reavaliação');
  });
  it('traço (Tr) e não aplicável (NA) não contribuem, mas aparecem como tal', () => {
    const oleo = get('t:272'); // Óleo de soja: proteína e carboidrato "NA"
    expect(oleo.per100.p).toBeNull();
    expect(oleo.q.p).toBe('NA');
    expect(valorDe(oleo, 'p')).toBe(0);
    expect(rotuloValor(oleo, 'p', 'g')).toContain('NA');
    const comTr = todos.find((a) => a.fonte === 'taco' && a.q.l === 'Tr')!;
    expect(valorDe(comTr, 'l')).toBe(0);
    expect(rotuloValor(comTr, 'l', 'g')).toContain('traço');
  });
  it('não analisado (ND) continua desconhecido', () => {
    const nd = todos.find((a) => a.fonte === 'taco' && a.q.p === 'ND')!;
    expect(valorDe(nd, 'p')).toBeNull();
  });
  it('calorias ausentes mas macros conhecidos: calcula por 4/9/4 e avisa', () => {
    const fake = { per100: { k: null, p: 10, l: 10, c: 10, f: null, s: null }, q: { k: 'ND' as const } };
    const p = porcao(fake, 100);
    expect(p.k).toBe(170);
    expect(p.kcalPorAtwater).toBe(true);
  });
});

describe('porções e faixa', () => {
  it('150 g de arroz branco cozido', () => {
    const p = porcao(get('t:3'), 150);
    expect(p.k).toBeCloseTo(192, 5);
    expect(p.p).toBeCloseTo(3.75, 5);
  });
  it('faixa de ±15%', () => {
    expect(faixa(620, 0.15)).toEqual([527, 713]);
  });
});

describe('receitas', () => {
  it('cada receita bate com a soma dos ingredientes da TACO', () => {
    for (const r of receitas as { id: string; porcaoG: number; k: number; p: number; ing: { i: number; g: number }[] }[]) {
      let k = 0, p = 0;
      for (const ing of r.ing) {
        const a = get(`t:${ing.i}`);
        k += (valorDe(a, 'k')! * ing.g) / 100;
        p += (valorDe(a, 'p')! * ing.g) / 100;
      }
      expect(Math.abs(r.k - Math.round((k * 100) / r.porcaoG))).toBeLessThanOrEqual(1);
      expect(Math.abs(r.p - (p * 100) / r.porcaoG)).toBeLessThanOrEqual(0.1);
    }
  });
  it('toda receita é marcada como estimativa e mostra os ingredientes', () => {
    for (const a of todos.filter((x) => x.fonte === 'receita')) {
      expect(a.inc).toBeGreaterThan(0.05);
      expect(a.ingredientes!.length).toBeGreaterThan(0);
      expect(a.nota).toBeTruthy();
    }
  });
  it('leite integral estimado fica perto do valor típico (60 a 65 kcal/100 g)', () => {
    const k = get('r:leite-integral-est').per100.k!;
    expect(k).toBeGreaterThanOrEqual(58);
    expect(k).toBeLessThanOrEqual(66);
  });
});

describe('medidas caseiras', () => {
  it('todas têm peso positivo', () => {
    for (const a of todos) for (const m of a.medidas) expect(m.g).toBeGreaterThan(0);
  });
  it('filé de frango P/M/G existe', () => {
    expect(get('t:410').medidas.map((m) => m.l)).toEqual(['filé P', 'filé M', 'filé G']);
  });
});

describe('busca', () => {
  const top = (q: string, n = 3) => buscar(q, todos, n).map((a) => a.nome);
  it('tira acento e maiúsculas', () => {
    expect(norm('Pão de Queijo, Açaí')).toBe('pao de queijo acai');
    expect(top('maca')[0]).toBe('Maçã');
    expect(top('MAÇÃ')[0]).toBe('Maçã');
  });
  it('arroz mostra primeiro o arroz branco cozido', () => {
    expect(top('arroz')[0]).toBe('Arroz branco cozido');
  });
  it('tolera erro de digitação', () => {
    expect(top('fejao')).toContain('Feijão carioca cozido');
    expect(top('bananna')[0]).toContain('Banana');
    expect(top('frnago').join('|')).toContain('frango');
    expect(top('pao de quejo')).toContain('Pão de queijo (assado)');
  });
  it('acha pelos apelidos', () => {
    expect(top('coca')).toContain('Refrigerante de cola');
    expect(top('pinga')).toContain('Cachaça');
    expect(top('marmita').join('|')).toContain('Marmita');
    expect(top('pizza')[0]).toContain('Pizza');
  });
  it('várias palavras: todas precisam combinar', () => {
    const r = buscar('frango grelhado', todos, 5).map((a) => a.nome);
    expect(r[0]).toBe('Peito de frango grelhado');
    expect(buscar('xyzabc', todos)).toEqual([]);
  });
  it('distância de edição com troca de letras', () => {
    expect(distancia('frnago', 'frango')).toBe(1);
    expect(distancia('casa', 'casa')).toBe(0);
  });
});
