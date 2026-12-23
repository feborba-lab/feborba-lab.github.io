/**
 * Terrenos de uma camada: parede, chão, vazio, saída, placa (a/b), porta (A/B),
 * chão rachado (r), cortina (c: passa gente, não passa luz), espinhos que sobem
 * nos turnos pares (s) ou ímpares (z) e pilar rachado (p: parede até levar uma investida).
 */
export type Terreno = '#' | '.' | '_' | '>' | 'a' | 'b' | 'A' | 'B' | 'r' | 'c' | 's' | 'z' | 'p';

/** Habilidade emprestada por uma ou poucas salas. */
export type Poder = 'pavio' | 'troca' | 'giz' | 'fio' | 'cantiga' | 'eco' | 'sombra' | 'fosforo';

export type Ponto = [number, number];

export interface Texto {
  pt: string;
  en: string;
}

export type Mecanica = 'vaga' | 'duplas' | 'caixa' | 'placa' | 'sombra' | 'quieto' | 'alavanca' | 'facho' | 'poder' | 'boi' | 'cera' | 'planta' | 'mare' | 'sino' | 'lanterna';

export interface FaseJSON {
  id: number;
  nome: Texto;
  ideia: Texto;
  principal: Mecanica[];
  respiro?: boolean;
  luz: string[];
  breu: string[];
  nina: Ponto;
  /**
   * `junto` = na célula de Nina; `nenhuma` = perdida (a sala se vence sem ela).
   * Havendo Vaga na sala, a escada só leva adiante com ela junto.
   */
  vaga: Ponto | 'junto' | 'nenhuma';
  /** Dois andares empilhados: a metade de cima é o de cima. O que cai nele aparece no de baixo. */
  andares?: 2;
  /** Pares ligados (escadas de volta): pisar numa ponta leva à outra. */
  passagens?: [Ponto, Ponto][];
  caixas?: Ponto[];
  quietos?: Ponto[];
  /** Parado; acordado só na luz, mata quem estiver na mesma linha ou coluna, sem nada no meio. */
  olhos?: Ponto[];
  /** Voa um passo por turno atrás da Vaga; é opaca e, pousada nela, apaga a luz. */
  mariposas?: Ponto[];
  /** Lampiões soltos: empurráveis, iluminam um passo ao redor. */
  lanternas?: Ponto[];
  /** Espelhos empurráveis que dobram o facho em 90°. */
  espelhos?: { em: Ponto; tipo: '/' | '\\' }[];
  /** Faróis presos na rocha que lançam um facho reto numa direção. */
  fachos?: { em: Ponto; d: Direcao }[];
  /** Esbarrar liga ou desliga; ligada, abre a porta da letra. */
  alavancas?: { em: Ponto; porta: 'a' | 'b' | 'mare' }[];
  /** Casas com semente: após dois turnos no breu a planta cresce (parede no chão, ponte no vão). A luz a seca. */
  plantas?: Ponto[];
  /**
   * Casas de poço: secas são chão; com a maré cheia são vão, e uma caixa ali boia
   * e vira passagem. A alavanca de porta `mare` sobe e desce a água.
   */
  poco?: Ponto[];
  /** Esbarrar toca: por três turnos os Quietos no breu andam para o sino. */
  sinos?: Ponto[];
  /** Quantos fósforos Nina leva (poder `fosforo`): cada um acende ao redor dela por três turnos. */
  palitos?: number;
  lampioes?: { em: Ponto; raio: number }[];
  /** Vê Nina em linha reta, abaixa a cabeça e no turno seguinte investe. */
  bois?: Ponto[];
  /** Só anda iluminada, atrás da Vaga; após três passos derrete e vira chão. */
  ceras?: Ponto[];
  poder?: Poder;
  dicas: [Texto, Texto, Texto];
}

export interface Fase {
  json: FaseJSON;
  w: number;
  h: number;
  luz: Terreno[];
  breu: Terreno[];
}

export type Status = 'jogando' | 'venceu' | 'morreu';

export interface Quieto {
  pos: number; // -1 = caiu no vazio
  estatua: boolean;
  /** Acabou de cair no breu: gasta um turno abrindo os olhos. */
  acordando: boolean;
}

export interface Boi {
  pos: number; // -1 = caiu
  /** Direção da investida preparada; -1 = nenhuma. */
  rumo: number;
  tonto: number;
}

export interface Cera {
  pos: number; // -1 = derreteu ou caiu
  gotas: number;
}

export interface Estado {
  nina: number;
  /** -1 = junto de Nina; -2 = não está na sala. */
  vaga: number;
  caixas: number[]; // -1 = caiu no vazio
  quietos: Quieto[];
  olhos: number[]; // -1 = caiu no vazio
  mariposas: number[];
  /** Chão rachado que já desabou. */
  quebrado: number[];
  lanternas: number[]; // -1 = caiu no vazio
  espelhos: number[];
  alavancas: boolean[];
  bois: Boi[];
  ceras: Cera[];
  /** Pavio curto: a Vaga ilumina um passo só. */
  pavio: boolean;
  /** Nina virada em sombra: para ela, tudo é breu. */
  sombra: boolean;
  /** Casa riscada com giz; fica sempre no breu. -1 = nenhuma. */
  giz: number;
  /** Cópia de cera de Nina: -1 = ainda não criada, -2 = perdida. */
  eco: number;
  /** Vazios preenchidos, um bit por célula, separado por versão. */
  cheioLuz: number[];
  cheioBreu: number[];
  portas: { a: boolean; b: boolean };
  /** Idade de cada planta: 0 semente, 1 broto, 2 crescida. */
  plantas: number[];
  cheia: boolean;
  /** Caixas boiando (casas do poço). */
  balsas: number[];
  palitos: number;
  /** Turnos que o fósforo ainda arde. */
  chama: number;
  /** Sino que está soando e por quantos turnos. */
  soando: number;
  eco_sino: number;
  status: Status;
  turno: number;
}

export type Direcao = 0 | 1 | 2 | 3; // cima, direita, baixo, esquerda

export type Acao =
  | { t: 'andar'; d: Direcao }
  | { t: 'vaga'; p: number }
  | { t: 'chamar' }
  | { t: 'esperar' }
  | { t: 'poder'; d?: Direcao; p?: number };

/** Regras desligadas pelo solucionador para detectar atalhos. */
export interface Regras {
  semVaga?: boolean;
  soCamada?: 'luz' | 'breu';
  semEmpurrar?: boolean;
  semPlaca?: boolean;
  semSombra?: boolean;
  semQuieto?: boolean;
  semAlavanca?: boolean;
  semFacho?: boolean;
  semPoder?: boolean;
  semBoi?: boolean;
  semCera?: boolean;
  semPlanta?: boolean;
  semMare?: boolean;
  semSino?: boolean;
  semLanterna?: boolean;
}

export type Evento =
  | { t: 'andou' }
  | { t: 'passou'; de: number; para: number }
  | { t: 'desceu'; de: number; para: number }
  | { t: 'empurrou' }
  | { t: 'voou'; de: number; para: number }
  | { t: 'caiu'; em: number }
  | { t: 'porta'; aberta: boolean }
  | { t: 'acordou'; em: number }
  | { t: 'morreu'; causa: 'parede' | 'vazio' | 'quieto' | 'olho' | 'boi' | 'cera' | 'espinho' }
  | { t: 'poder'; poder: Poder }
  | { t: 'investiu'; de: number; para: number }
  | { t: 'derreteu'; em: number }
  | { t: 'alavanca'; em: number }
  | { t: 'sino'; em: number }
  | { t: 'mare'; cheia: boolean }
  | { t: 'quebrou'; em: number }
  | { t: 'venceu' };
