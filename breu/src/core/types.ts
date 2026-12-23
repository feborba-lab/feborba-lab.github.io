/** Terrenos de uma camada: parede, chão, vazio, saída, placa (a/b) e porta (A/B). */
export type Terreno = '#' | '.' | '_' | '>' | 'a' | 'b' | 'A' | 'B' | 'r';

export type Ponto = [number, number];

export interface Texto {
  pt: string;
  en: string;
}

export type Mecanica = 'vaga' | 'duplas' | 'caixa' | 'placa' | 'sombra' | 'quieto' | 'alavanca' | 'facho';

export interface FaseJSON {
  id: number;
  nome: Texto;
  ideia: Texto;
  principal: Mecanica[];
  respiro?: boolean;
  luz: string[];
  breu: string[];
  nina: Ponto;
  /** `junto` = na célula de Nina, acompanhando. */
  vaga: Ponto | 'junto';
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
  alavancas?: { em: Ponto; porta: 'a' | 'b' }[];
  lampioes?: { em: Ponto; raio: number }[];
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

export interface Estado {
  nina: number;
  /** -1 = junto de Nina. */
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
  /** Vazios preenchidos, um bit por célula, separado por versão. */
  cheioLuz: number[];
  cheioBreu: number[];
  portas: { a: boolean; b: boolean };
  status: Status;
  turno: number;
}

export type Direcao = 0 | 1 | 2 | 3; // cima, direita, baixo, esquerda

export type Acao =
  | { t: 'andar'; d: Direcao }
  | { t: 'vaga'; p: number }
  | { t: 'chamar' }
  | { t: 'esperar' };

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
}

export type Evento =
  | { t: 'andou' }
  | { t: 'empurrou' }
  | { t: 'voou'; de: number; para: number }
  | { t: 'caiu'; em: number }
  | { t: 'porta'; aberta: boolean }
  | { t: 'acordou'; em: number }
  | { t: 'morreu'; causa: 'parede' | 'vazio' | 'quieto' | 'olho' }
  | { t: 'alavanca'; em: number }
  | { t: 'quebrou'; em: number }
  | { t: 'venceu' };
