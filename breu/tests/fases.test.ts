import { describe, expect, it } from 'vitest';
import { estadoInicial, passo } from '../src/core/step.ts';
import { FASES } from '../src/levels/index.ts';
import { verificar } from '../src/solver/solve.ts';

describe('fases', () => {
  it('estão numeradas em sequência', () => {
    expect(FASES.map((f) => f.json.id)).toEqual(FASES.map((_, i) => i + 1));
  });

  it('nada despenca antes da primeira jogada', () => {
    for (const fase of FASES) {
      const e = estadoInicial(fase);
      expect([e.cheioLuz, e.cheioBreu], `fase ${fase.json.id}`).toEqual([[], []]);
    }
  });

  it('não repetem ideia nem sala', () => {
    expect(new Set(FASES.map((f) => f.json.ideia.pt)).size).toBe(FASES.length);
    expect(new Set(FASES.map((f) => `${f.json.luz}|${f.json.breu}|${f.json.caixas}`)).size).toBe(FASES.length);
  });

  it.each(FASES.map((f) => [f.json.id, f] as const))('fase %i passa no solucionador', (_, fase) => {
    expect(verificar(fase).problemas).toEqual([]);
  }, 60_000);

  it('jogando as soluções em sequência, todas são vencidas', () => {
    for (const fase of FASES) {
      const solucao = verificar(fase).principal.solucao!;
      const fim = solucao.reduce((e, a) => passo(fase, e, a).estado, estadoInicial(fase));
      expect(fim.status, `fase ${fase.json.id}`).toBe('venceu');
    }
  }, 600_000);
});
