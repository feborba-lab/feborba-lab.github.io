// Tipos centrais do Bora. Tudo que é salvo no aparelho está descrito aqui.

export type Sexo = 'F' | 'M';
export type Objetivo = 'perder' | 'manter' | 'ganhar';
export type Atividade = 'sedentario' | 'leve' | 'moderado' | 'intenso' | 'muito';
export type Experiencia = 'iniciante' | 'intermediario' | 'avancado';
export type LocalTreino = 'academia' | 'halteres' | 'corpo';
export type Refeicao = 'cafe' | 'almoco' | 'lanche' | 'jantar' | 'ceia';

export interface Condicoes {
  gestante: boolean;
  lactante: boolean;
  transtornoAlimentar: boolean;
  doencaDieta: boolean;
}

export type Alcool = 'nao' | 'social' | 'frequente';

export interface Habitos {
  alcool: Alcool;
  fuma: boolean;
}

export interface Perfil {
  id: 1;
  objetivo: Objetivo;
  sexo: Sexo;
  idade: number;
  alturaCm: number;
  pesoKg: number;
  atividade: Atividade;
  experiencia: Experiencia;
  diasTreino: number;
  local: LocalTreino;
  restricoes: string[];
  naoGosto: string;
  lesoes: string[];
  condicoes: Condicoes;
  habitos: Habitos;
  /** Ajuste escolhido dentro da faixa segura (ex.: 0.15 = 15% abaixo do gasto). */
  ajustePct: number | null;
  /** Metas escolhidas pelo usuário (sobrepõem o cálculo). null = usar o cálculo. */
  metaKcalManual: number | null;
  metaProtManual: number | null;
  metaAguaMl: number | null;
  /** Modo sem calorias escolhido (ou imposto por segurança). */
  semCalorias: boolean;
  criadoEm: number;
}

export type Motivo = 'Tr' | 'NA' | 'ND' | 'RV';
export type Campo = 'k' | 'p' | 'l' | 'c' | 'f' | 's';

export interface Nutri100 {
  k: number | null;
  p: number | null;
  l: number | null;
  c: number | null;
  f: number | null;
  s: number | null;
}

export type FonteTipo = 'taco' | 'receita' | 'rotulo' | 'estimativa';

export interface Medida {
  l: string;
  g: number;
}

export interface Alimento {
  /** t:123 (TACO), r:slug (receita), u:uuid (cadastrado pelo usuário). */
  key: string;
  /** Nome para mostrar. */
  nome: string;
  /** Descrição original da TACO, quando o nome de uso for diferente. */
  original: string | null;
  grupo: string;
  per100: Nutri100;
  /** Motivo de cada valor ausente. */
  q: Partial<Record<Campo, Motivo>>;
  fonte: FonteTipo;
  /** Incerteza relativa (0.05 = ±5%). */
  inc: number;
  nota: string | null;
  ingredientes: { i: number; n: string; g: number }[] | null;
  medidas: Medida[];
  comum: boolean;
  /** Texto normalizado para a busca. */
  busca: string;
  /** Unidade base: g ou ml (bebidas cadastradas). */
  unidade: 'g' | 'ml';
}

export interface Registro {
  id: string;
  dia: string; // AAAA-MM-DD local
  ts: number;
  refeicao: Refeicao;
  nome: string;
  key: string | null;
  gramas: number | null;
  medida: { l: string; q: number; g: number } | null;
  k: number | null;
  p: number | null;
  l: number | null;
  c: number | null;
  /** Incerteza relativa desta entrada. */
  inc: number;
  fonte: FonteTipo;
  /** Valor calculado por estimativa (ex.: Atwater, receita, só calorias). */
  estimado: boolean;
  /** Algum macronutriente sem dado na fonte. */
  incompleto: boolean;
  rapido: boolean;
}

export interface AguaEntrada {
  id: string;
  dia: string;
  ts: number;
  ml: number;
}

export interface PesoEntrada {
  dia: string;
  kg: number;
  ts: number;
}

export interface Favorito {
  key: string;
  ts: number;
}

export interface RefeicaoSalva {
  id: string;
  nome: string;
  ts: number;
  itens: Omit<Registro, 'id' | 'dia' | 'ts' | 'refeicao'>[];
}

export interface AlimentoCustom {
  id: string; // u:...
  nome: string;
  unidade: 'g' | 'ml';
  k: number;
  p: number | null;
  l: number | null;
  c: number | null;
  porcaoG: number | null;
  fonte: 'rotulo' | 'estimativa';
  ts: number;
}

export interface MedidaUsuario {
  /** `${alimentoKey}|${rotulo}` */
  id: string;
  g: number;
}

export interface Kv {
  k: string;
  v: unknown;
}
