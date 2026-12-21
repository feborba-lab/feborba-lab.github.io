import { useEffect, useRef, type ReactNode } from 'react';

const P: Record<string, string> = {
  hoje: 'M3 11l9-8 9 8M5 10v10h14V10',
  comida: 'M7 3v8a2 2 0 0 0 2 2v8M5 3v6M9 3v6M17 3c-2 2-3 5-3 8h3v10',
  treino: 'M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11',
  progresso: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  agua: 'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z',
  estrela: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  repetir: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  barras: 'M4 5v14M8 5v14M12 5v14M16 5v14M20 5v14',
  check: 'M5 12l5 5L20 7',
  lixo: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  x: 'M6 6l12 12M18 6L6 18',
  voltar: 'M15 5l-7 7 7 7',
  raio: 'M13 2L4 14h7l-1 8 9-12h-7z',
  baixar: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  subir: 'M12 21V9M7 14l5-5 5 5M4 4h16',
  lapis: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3',
};

export function Icone({ n }: { n: keyof typeof P | string }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={P[n] ?? ''} />
    </svg>
  );
}

export function Folha({ titulo, children, onFechar }: { titulo?: string; children: ReactNode; onFechar: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const anterior = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => anterior?.focus?.();
  }, []);
  return (
    <div className="fundo" onClick={(e) => { if (e.target === e.currentTarget) onFechar(); }}>
      <div className="painel" role="dialog" aria-modal="true" aria-label={titulo} ref={ref} tabIndex={-1}>
        <div className="alca" aria-hidden="true" />
        {titulo && (
          <div className="painel-topo">
            <h2>{titulo}</h2>
            <button className="icone-btn" onClick={onFechar} aria-label="Fechar"><Icone n="x" /></button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Chips<T extends string>({ valor, opcoes, onChange, rolagem }: {
  valor: T; opcoes: { v: T; l: string }[]; onChange: (v: T) => void; rolagem?: boolean;
}) {
  return (
    <div className={`chips${rolagem ? ' rolagem' : ''}`} role="radiogroup">
      {opcoes.map((o) => (
        <button
          key={o.v} className="chip" role="radio" aria-checked={o.v === valor} onClick={() => onChange(o.v)}
          ref={(el) => { if (el && o.v === valor && rolagem) el.scrollIntoView({ inline: 'center', block: 'nearest' }); }}
        >{o.l}</button>
      ))}
    </div>
  );
}

/** "81,4" ou "81.4" vira 81.4. Vazio ou inválido vira null. */
export function lerNumero(s: string): number | null {
  const t = s.trim().replace(/\s/g, '').replace(',', '.');
  if (!t || !/^-?\d*\.?\d+$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export const fmt = (n: number, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
