import { describe, expect, it } from 'vitest';
import { lerFase } from '../src/core/level.ts';
import { estadoInicial, passo, vooValido } from '../src/core/step.ts';
import type { Acao, Estado, Fase, FaseJSON } from '../src/core/types.ts';
import { calcularLuz, versao } from '../src/core/world.ts';

const t = { pt: 't', en: 't' };

/** Monta uma sala mínima. `breu` igual a `luz` quando omitido. */
function sala(extra: Partial<FaseJSON> & { luz: string[] }): Fase {
  return lerFase({
    id: 0,
    nome: t,
    ideia: t,
    principal: ['vaga'],
    breu: extra.luz,
    nina: [0, 0],
    vaga: 'junto',
    dicas: [t, t, t],
    ...extra,
  });
}

const em = (f: Fase, x: number, y: number): number => y * f.w + x;
const rodar = (f: Fase, ...a: Acao[]): Estado => a.reduce((e, x) => passo(f, e, x).estado, estadoInicial(f));
const andar = (d: 0 | 1 | 2 | 3): Acao => ({ t: 'andar', d });
const [CIMA, DIR, BAIXO, ESQ] = [andar(0), andar(1), andar(2), andar(3)];

describe('luz', () => {
  it('alcança distância Manhattan 2', () => {
    const f = sala({ luz: ['.....', '.....', '.....', '.....', '.....'], nina: [2, 2] });
    const lit = calcularLuz(f, estadoInicial(f));
    expect(lit.filter(Boolean)).toHaveLength(13);
    expect(lit[em(f, 3, 3)]).toBe(true);
    expect(lit[em(f, 4, 3)]).toBe(false);
  });

  it('parede da luz segura a luz e aparece; parede só do breu não segura', () => {
    const comParede = sala({ luz: ['.#...'] });
    expect(calcularLuz(comParede, estadoInicial(comParede)).slice(0, 3)).toEqual([true, true, false]);
    const soBreu = sala({ luz: ['.....'], breu: ['.#...'] });
    expect(calcularLuz(soBreu, estadoInicial(soBreu))[2]).toBe(true);
  });

  it('diagonal passa se um dos cantos for transparente', () => {
    const um = sala({ luz: ['.#', '..'] });
    expect(calcularLuz(um, estadoInicial(um))[3]).toBe(true);
    const dois = sala({ luz: ['.#', '#.'] });
    expect(calcularLuz(dois, estadoInicial(dois))[3]).toBe(false);
  });

  it('caixa faz sombra', () => {
    const f = sala({ luz: ['.....'], caixas: [[1, 0]] });
    expect(calcularLuz(f, estadoInicial(f))[2]).toBe(false);
  });

  it('lampião fixo ilumina com o próprio raio', () => {
    const f = sala({ luz: ['.......'], lampioes: [{ em: [6, 0], raio: 1 }] });
    const lit = calcularLuz(f, estadoInicial(f));
    expect([lit[4], lit[5], lit[6]]).toEqual([false, true, true]);
  });
});

describe('Vaga', () => {
  const f = sala({ luz: ['.._..', '..#..', '.....'], nina: [0, 0] });

  it('voa em linha reta sobre o vazio', () => {
    expect(vooValido(f, estadoInicial(f), em(f, 4, 0))).toBe(true);
  });
  it('não voa na diagonal nem através de parede', () => {
    expect(vooValido(f, estadoInicial(f), em(f, 1, 1))).toBe(false);
    const g = sala({ luz: ['.#...'], nina: [0, 0] });
    expect(vooValido(g, estadoInicial(g), 3)).toBe(false);
  });
  it('não pousa onde a parede surgiria ao ser iluminada', () => {
    const g = sala({ luz: ['....#'], breu: ['.....'] });
    expect(vooValido(g, estadoInicial(g), 4)).toBe(false);
  });
  it('volta a acompanhar Nina quando ela chega à célula', () => {
    const e = rodar(f, { t: 'vaga', p: em(f, 1, 0) }, DIR);
    expect(e.vaga).toBe(-1);
  });
  it('ação inválida não gasta turno', () => {
    const inicio = estadoInicial(f);
    expect(passo(f, inicio, { t: 'chamar' }).estado).toBe(inicio);
    expect(passo(f, inicio, CIMA).estado).toBe(inicio);
  });
});

describe('transição e morte', () => {
  it('parede que surge sobre Nina mata', () => {
    const f = sala({ luz: ['#....'], breu: ['.....'], vaga: [4, 0] });
    const e = rodar(f, { t: 'chamar' });
    expect(e.status).toBe('morreu');
  });
  it('chão que some sob Nina mata', () => {
    const f = sala({ luz: ['.....'], breu: ['_....'], vaga: [1, 0] });
    expect(rodar(f, { t: 'vaga', p: 4 }).status).toBe('morreu');
  });
  it('Nina não anda para o vazio nem para a parede', () => {
    const f = sala({ luz: ['._'] });
    const inicio = estadoInicial(f);
    expect(passo(f, inicio, DIR).estado).toBe(inicio);
  });
});

describe('caixas', () => {
  it('cai no vazio e preenche só aquela versão', () => {
    const f = sala({ luz: ['.._'], caixas: [[1, 0]] });
    const e = rodar(f, DIR);
    expect(e.caixas).toEqual([-1]);
    expect(versao(f, e, 2, true)).toBe('.');
    expect(versao(f, e, 2, false)).toBe('_');
  });
  it('fica guardada na parede que surge e volta quando a parede some', () => {
    const f = sala({ luz: ['....#..'], breu: ['.......'], caixas: [[4, 0]], vaga: [6, 0] });
    let e = passo(f, estadoInicial(f), { t: 'vaga', p: 1 }).estado;
    expect(e.status).toBe('jogando');
    expect(e.caixas).toEqual([4]);
    e = passo(f, e, { t: 'vaga', p: 0 }).estado;
    expect(e.caixas).toEqual([4]);
  });
  it('não empurra duas, nem para dentro de parede', () => {
    const f = sala({ luz: ['...#'], caixas: [[1, 0], [2, 0]] });
    const inicio = estadoInicial(f);
    expect(passo(f, inicio, DIR).estado).toBe(inicio);
  });
});

describe('placas e vitória', () => {
  const f = sala({ luz: ['.a.', 'A..', '>..'], caixas: [] });
  it('a porta abre com peso e fecha sem ele', () => {
    const e = rodar(f, DIR);
    expect(e.portas.a).toBe(true);
    expect(passo(f, e, DIR).estado.portas.a).toBe(false);
  });
  it('chegar à saída vence e encerra a fase', () => {
    const g = sala({ luz: ['.>'] });
    const e = rodar(g, DIR);
    expect(e.status).toBe('venceu');
    expect(passo(g, e, ESQ).estado).toBe(e);
  });
});

describe('Quietos', () => {
  it('andam um passo por turno no breu, na direção de Nina', () => {
    const f = sala({ luz: ['.......'], quietos: [[6, 0]] });
    expect(rodar(f, { t: 'esperar' }).quietos[0]!.pos).toBe(5);
  });
  it('não entram na luz', () => {
    const f = sala({ luz: ['.......'], quietos: [[3, 0]] });
    expect(rodar(f, { t: 'esperar' }).quietos[0]!.pos).toBe(3);
  });
  it('na luz viram estátua e podem ser empurrados', () => {
    const f = sala({ luz: ['.....'], quietos: [[1, 0]] });
    expect(estadoInicial(f).quietos[0]!.estatua).toBe(true);
    expect(rodar(f, DIR).quietos[0]!.pos).toBe(2);
  });
  it('gastam um turno acordando ao cair no breu', () => {
    const f = sala({ luz: ['.......'], quietos: [[2, 0]], vaga: [1, 0] });
    let e = passo(f, estadoInicial(f), { t: 'vaga', p: 0 }).estado;
    expect(e.quietos[0]!.estatua).toBe(true);
    e = passo(f, { ...e, vaga: -1, nina: 6 }, { t: 'esperar' }).estado;
    expect(e.quietos[0]!.pos).toBe(2);
    expect(passo(f, e, { t: 'esperar' }).estado.quietos[0]!.pos).toBe(3);
  });
  it('matam ao alcançar Nina no escuro', () => {
    const f = sala({ luz: ['......'], vaga: [5, 0], quietos: [[2, 0]] });
    expect(rodar(f, DIR).status).toBe('morreu');
  });
});

describe('determinismo', () => {
  it('o mesmo estado e ação dão o mesmo resultado sem alterar a entrada', () => {
    const f = sala({ luz: ['...', '...'], caixas: [[1, 0]] });
    const inicio = estadoInicial(f);
    const copia = structuredClone(inicio);
    expect(passo(f, inicio, DIR)).toEqual(passo(f, inicio, DIR));
    expect(inicio).toEqual(copia);
  });
});

describe('BAIXO', () => {
  it('anda para baixo', () => {
    const f = sala({ luz: ['.', '.'] });
    expect(rodar(f, BAIXO).nina).toBe(1);
  });
});
