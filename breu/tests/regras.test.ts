import { describe, expect, it } from 'vitest';
import { lerFase } from '../src/core/level.ts';
import { estadoInicial, passo } from '../src/core/step.ts';
import type { Acao, Estado, FaseJSON } from '../src/core/types.ts';
import { mundo } from '../src/core/world.ts';

const T = { pt: '-', en: '-' };
const sala = (luz: string[], extra: Partial<FaseJSON> = {}, breu = luz) =>
  lerFase({ id: 99, nome: T, ideia: T, principal: [], luz, breu, nina: [0, 0], vaga: 'junto', dicas: [T, T, T], ...extra });
const jogar = (f: ReturnType<typeof sala>, ...acoes: Acao[]): Estado => acoes.reduce((e, a) => passo(f, e, a).estado, estadoInicial(f));
const cima: Acao = { t: 'andar', d: 0 };
const direita: Acao = { t: 'andar', d: 1 };

describe('escada e Vaga', () => {
  it('sem a Vaga junto, a escada espera', () => {
    const f = sala(['>...'], { nina: [1, 0], vaga: [3, 0] });
    const e = jogar(f, { t: 'andar', d: 3 });
    expect(e.status).toBe('jogando');
    expect(passo(f, e, { t: 'chamar' }).estado.status).toBe('venceu');
  });

  it('em sala sem Vaga, ela não pode ser chamada e a escada vale sozinha', () => {
    const f = sala(['.>'], { vaga: 'nenhuma' });
    expect(passo(f, estadoInicial(f), { t: 'vaga', p: 1 }).eventos).toEqual([]);
    expect(mundo(f, estadoInicial(f)).lit).toEqual([false, false]);
    expect(jogar(f, direita).status).toBe('venceu');
  });
});

describe('andares', () => {
  it('o que cai no vão de cima aparece na mesma casa de baixo', () => {
    const f = sala(['._', '..', '##', '..'], { andares: 2, nina: [0, 1], caixas: [[1, 1]] });
    const g = sala(['...', '..#', '###', '...'], { andares: 2 });
    expect(g.h).toBe(4);
    const f2 = sala(['.._', '###', '...', '###'], { andares: 2, caixas: [[1, 0]] });
    expect(jogar(f2, direita).caixas).toEqual([8]);
    expect(f.h).toBe(4);
  });

  it('a escada em espiral leva ao par', () => {
    const f = sala(['...', '###', '...', '###'], { andares: 2, passagens: [[[1, 0], [2, 2]]] });
    expect(jogar(f, direita).nina).toBe(8);
  });
});

describe('peças novas', () => {
  it('cortina deixa passar gente, não luz', () => {
    const f = sala(['.c.']);
    expect(mundo(f, estadoInicial(f)).lit).toEqual([true, true, false]);
    expect(jogar(f, direita).nina).toBe(1);
  });

  it('espinhos matam no turno em que sobem', () => {
    expect(jogar(sala(['.z']), direita).status).toBe('morreu'); // turno 1, ímpar
    expect(jogar(sala(['.s']), direita).status).toBe('jogando');
  });

  it('o boi prepara um turno e só então investe', () => {
    const f = sala(['....', '....'], { bois: [[3, 0]], vaga: 'nenhuma', lampioes: [{ em: [1, 1], raio: 9 }] });
    const um = jogar(f, { t: 'esperar' });
    expect(um.bois[0]!.rumo).toBe(3);
    expect(um.status).toBe('jogando');
    expect(passo(f, um, { t: 'esperar' }).estado.status).toBe('morreu');
    expect(passo(f, um, { t: 'andar', d: 2 }).estado.status).toBe('jogando');
  });

  it('a troca leva Nina para onde a Vaga está', () => {
    const f = sala(['._.'], { poder: 'troca' });
    const e = jogar(f, { t: 'vaga', p: 2 }, { t: 'poder' });
    expect([e.nina, e.vaga]).toEqual([2, 0]);
  });

  it('a cantiga move os vultos, mesmo de pedra', () => {
    const f = sala(['.....'], { poder: 'cantiga', quietos: [[2, 0]], lampioes: [{ em: [1, 0], raio: 9 }] });
    expect(jogar(f, { t: 'poder', d: 1 }).quietos[0]!.pos).toBe(3);
  });

  it('com o pavio curto a Vaga alcança um passo', () => {
    const f = sala(['...'], { poder: 'pavio' });
    expect(mundo(f, jogar(f, { t: 'poder' })).lit).toEqual([true, true, false]);
  });

  it('o passo para cima contra a parede não gasta turno', () => {
    expect(jogar(sala(['.']), cima).turno).toBe(0);
  });
});
