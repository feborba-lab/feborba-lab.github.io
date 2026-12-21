// Estado compartilhado da interface: aba, pilha de folhas (com o botão Voltar do Android), avisos e dia atual.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { diaKey, msAteViradaDoDia } from '../domain/dates.ts';
import type { Refeicao } from '../domain/types.ts';

export type Aba = 'hoje' | 'comida' | 'treino' | 'progresso';

export type Folha =
  | { k: 'plus' }
  | { k: 'qtd'; key: string; refeicao?: Refeicao; editarId?: string }
  | { k: 'rapido'; refeicao?: Refeicao; editarId?: string }
  | { k: 'repetir'; refeicao?: Refeicao }
  | { k: 'custom'; nome?: string }
  | { k: 'salvarRef'; refeicao: Refeicao }
  | { k: 'ajustes' };

interface Toast { id: number; msg: string; desfazer?: () => void }

interface Ctx {
  aba: Aba;
  setAba: (a: Aba) => void;
  dia: string;
  folhas: Folha[];
  abrir: (f: Folha) => void;
  trocar: (f: Folha) => void;
  fechar: () => void;
  fecharTudo: () => void;
  toast: (msg: string, desfazer?: () => void) => void;
  focoBusca: number;
  pedirFocoBusca: () => void;
  vibrar: (ms?: number) => void;
}

const C = createContext<Ctx | null>(null);
export const useApp = (): Ctx => {
  const c = useContext(C);
  if (!c) throw new Error('useApp fora do provider');
  return c;
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [aba, setAba] = useState<Aba>('hoje');
  const [folhas, setFolhas] = useState<Folha[]>([]);
  const [dia, setDia] = useState(() => diaKey());
  const [toastAtual, setToast] = useState<Toast | null>(null);
  const [focoBusca, setFocoBusca] = useState(0);
  const folhasRef = useRef(folhas);
  folhasRef.current = folhas;

  // Virada do dia: um relógio na meia-noite e uma checagem sempre que o app volta à tela.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const agendar = () => {
      t = setTimeout(() => { setDia(diaKey()); agendar(); }, msAteViradaDoDia() + 500);
    };
    agendar();
    const volta = () => { if (document.visibilityState === 'visible') setDia(diaKey()); };
    document.addEventListener('visibilitychange', volta);
    window.addEventListener('focus', volta);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', volta); window.removeEventListener('focus', volta); };
  }, []);

  // Pilha de folhas ligada ao histórico: o botão Voltar do Android fecha a folha de cima.
  useEffect(() => {
    history.replaceState({ bora: 0 }, '');
    const aoVoltar = (e: PopStateEvent) => {
      const profundidade = (e.state as { bora?: number } | null)?.bora ?? 0;
      setFolhas((f) => f.slice(0, profundidade));
    };
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, []);

  const abrir = useCallback((f: Folha) => {
    const prof = folhasRef.current.length + 1;
    history.pushState({ bora: prof }, '');
    setFolhas((fs) => [...fs, f]);
    setToast(null);
  }, []);
  /** Troca a folha de cima por outra, sem mexer no histórico. */
  const trocar = useCallback((f: Folha) => setFolhas((fs) => [...fs.slice(0, -1), f]), []);
  const fechar = useCallback(() => { if (folhasRef.current.length) history.back(); }, []);
  const fecharTudo = useCallback(() => { const n = folhasRef.current.length; if (n) history.go(-n); }, []);

  const toast = useCallback((msg: string, desfazer?: () => void) => {
    const id = Date.now();
    setToast({ id, msg, ...(desfazer ? { desfazer } : {}) });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 6000);
  }, []);

  const vibrar = useCallback((ms = 15) => { try { navigator.vibrate?.(ms); } catch { /* sem suporte */ } }, []);
  const pedirFocoBusca = useCallback(() => setFocoBusca((n) => n + 1), []);

  const v = useMemo<Ctx>(
    () => ({ aba, setAba, dia, folhas, abrir, trocar, fechar, fecharTudo, toast, focoBusca, pedirFocoBusca, vibrar }),
    [aba, dia, folhas, abrir, trocar, fechar, fecharTudo, toast, focoBusca, pedirFocoBusca, vibrar],
  );

  return (
    <C.Provider value={v}>
      {children}
      {toastAtual && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toastAtual.msg}</span>
          {toastAtual.desfazer && (
            <button onClick={() => { toastAtual.desfazer?.(); setToast(null); }}>Desfazer</button>
          )}
        </div>
      )}
    </C.Provider>
  );
}
