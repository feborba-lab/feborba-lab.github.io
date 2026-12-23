/** As peças dos atos 2 a 5. */
import { describe, expect, it } from 'vitest';
import { lerFase } from '../src/core/level.ts';
import { estadoInicial, passo } from '../src/core/step.ts';
import type { Acao, Estado, Fase, FaseJSON } from '../src/core/types.ts';
import { mundo } from '../src/core/world.ts';

const T = { pt: '', en: '' };
const sala = (linhas: string[], extra: Partial<FaseJSON>): Fase =>
  lerFase({ id: 1, nome: T, ideia: T, principal: [], luz: linhas, breu: linhas, nina: [0, 0], vaga: 'nenhuma', dicas: [T, T, T], ...extra });
const jogar = (f: Fase, ...a: Acao[]): Estado => a.reduce((e, x) => passo(f, e, x).estado, estadoInicial(f));
const dir: Acao = { t: 'andar', d: 1 };
const baixo: Acao = { t: 'andar', d: 2 };
const esperar: Acao = { t: 'esperar' };

describe('planta', () => {
  const f = sala(['.._.>', '.....'], { plantas: [[2, 0]] });
  it('faz ponte sobre o vão depois de duas passagens no escuro', () => {
    expect(jogar(f, esperar).plantas).toEqual([1]);
    expect(jogar(f, esperar, esperar, dir, dir).status).toBe('jogando');
  });
  it('sem esperar, o vão continua vão', () => {
    const e = jogar(f, dir);
    expect(mundo(f, { ...e, plantas: [0] }).terreno[2]).toBe('_');
  });
});

describe('maré', () => {
  const f = sala(['.._.>', '.....'], { poco: [[2, 0]], caixas: [[2, 0]], alavancas: [{ em: [0, 1], porta: 'mare' }], luz: ['....>', '.....'], breu: ['....>', '.....'] });
  it('cheia, a caixa boia e vira passagem; baixa, volta a ser obstáculo', () => {
    const cheia = jogar(f, baixo);
    expect([cheia.cheia, cheia.balsas, cheia.caixas]).toEqual([true, [2], []]);
    const seca = jogar(f, baixo, baixo);
    expect([seca.cheia, seca.balsas, seca.caixas]).toEqual([false, [], [2]]);
  });
});

describe('fósforo', () => {
  const f = sala(['....>'], { poder: 'fosforo', palitos: 1 });
  it('acende por três turnos além do riscar e não volta', () => {
    const aceso = jogar(f, { t: 'poder' });
    expect(mundo(f, aceso).lit[2]).toBe(true);
    const fim = jogar(f, { t: 'poder' }, esperar, esperar, esperar);
    expect([fim.chama, fim.palitos]).toEqual([0, 0]);
    expect(passo(f, fim, { t: 'poder' }).estado).toBe(fim);
  });
});

describe('sino', () => {
  const f = sala(['.....', '.....', '....>'], { sinos: [[0, 1]], quietos: [[3, 2]] });
  it('o quieto anda para o sino, não para Nina', () => {
    const e = jogar(f, baixo);
    expect(e.soando).toBe(5);
    expect(e.quietos[0]!.pos).not.toBe(13);
    expect(e.status).toBe('jogando');
  });
});

describe('Vaga no lampião', () => {
  const f = sala(['.....', '....>'], { vaga: 'junto', lanternas: [[1, 0]] });
  it('entra, é carregada ao empurrar e ilumina mais longe', () => {
    const dentro = jogar(f, { t: 'vaga', p: 1 });
    expect(dentro.vaga).toBe(1);
    expect(mundo(f, dentro).lit[4]).toBe(true);
    const e = jogar(f, { t: 'vaga', p: 1 }, dir);
    expect([e.nina, e.vaga, e.lanternas[0]]).toEqual([1, 2, 2]);
  });
});
