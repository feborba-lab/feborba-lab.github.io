import type { Estado, Fase, FaseJSON, Ponto, Terreno } from './types.ts';

const VALIDOS = '#._>abABrcszp';

export function lerFase(json: FaseJSON): Fase {
  const h = json.luz.length;
  const w = json.luz[0]?.length ?? 0;
  if (w < 1 || w > 7 || h < 1 || h > (json.andares === 2 ? 20 : 10) || (json.andares === 2 && h % 2)) throw new Error(`fase ${json.id}: tamanho ${w}x${h} inválido`);
  const camada = (linhas: string[], nome: string): Terreno[] => {
    if (linhas.length !== h || linhas.some((l) => l.length !== w))
      throw new Error(`fase ${json.id}: camada ${nome} com tamanho diferente`);
    return linhas.flatMap((l) =>
      [...l].map((c) => {
        if (!VALIDOS.includes(c)) throw new Error(`fase ${json.id}: terreno "${c}" desconhecido`);
        return c as Terreno;
      }),
    );
  };
  return { json, w, h, luz: camada(json.luz, 'luz'), breu: camada(json.breu, 'breu') };
}

export function indice(fase: Fase, [x, y]: Ponto): number {
  if (x < 0 || y < 0 || x >= fase.w || y >= fase.h) throw new Error(`fase ${fase.json.id}: ponto fora da sala`);
  return y * fase.w + x;
}

export function estadoBruto(fase: Fase): Estado {
  const j = fase.json;
  return {
    nina: indice(fase, j.nina),
    vaga: j.vaga === 'junto' ? -1 : j.vaga === 'nenhuma' ? -2 : indice(fase, j.vaga),
    caixas: (j.caixas ?? []).map((p) => indice(fase, p)),
    quietos: (j.quietos ?? []).map((p) => ({ pos: indice(fase, p), estatua: false, acordando: false })),
    olhos: (j.olhos ?? []).map((p) => indice(fase, p)),
    mariposas: (j.mariposas ?? []).map((p) => indice(fase, p)),
    quebrado: [],
    lanternas: (j.lanternas ?? []).map((p) => indice(fase, p)),
    espelhos: (j.espelhos ?? []).map((m) => indice(fase, m.em)),
    alavancas: (j.alavancas ?? []).map(() => false),
    bois: (j.bois ?? []).map((p) => ({ pos: indice(fase, p), rumo: -1, tonto: 0 })),
    ceras: (j.ceras ?? []).map((p) => ({ pos: indice(fase, p), gotas: 3 })),
    pavio: false,
    sombra: false,
    giz: -1,
    eco: -1,
    cheioLuz: [],
    cheioBreu: [],
    portas: { a: false, b: false },
    plantas: (j.plantas ?? []).map(() => 0),
    cheia: false,
    balsas: [],
    palitos: j.palitos ?? 0,
    chama: 0,
    soando: -1,
    eco_sino: 0,
    status: 'jogando',
    turno: 0,
  };
}
