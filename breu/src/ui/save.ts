import type { Idioma } from './i18n.ts';

export interface Salvo {
  versao: 1;
  atual: number;
  vencidas: number[];
  /** Salas cujo aviso já apareceu. */
  avisos: number[];
  /** Cenas já vistas. */
  cenas: string[];
  som: boolean;
  vibracao: boolean;
  menosMovimento: boolean;
  idioma: Idioma;
}

// Mudou quando as 100 salas chegaram: quem tinha jogado as versões de teste começa do zero.
const CHAVE = 'breu-2';

export function carregar(): Salvo {
  const padrao: Salvo = {
    versao: 1,
    atual: 1,
    vencidas: [],
    avisos: [],
    cenas: [],
    som: true,
    vibracao: true,
    menosMovimento: matchMedia('(prefers-reduced-motion: reduce)').matches,
    idioma: navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en',
  };
  try {
    return { ...padrao, ...(JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Salvo>) };
  } catch {
    return padrao; // armazenamento bloqueado ou corrompido: joga sem salvar
  }
}

export function gravar(s: Salvo): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(s));
  } catch {
    // sem armazenamento disponível, o progresso vale só para esta sessão
  }
}
