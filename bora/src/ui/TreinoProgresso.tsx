import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db } from '../db/db.ts';
import { rotuloDia } from '../domain/dates.ts';
import { fmtKg } from '../domain/nutrition.ts';
import { AVISO_PARE_TREINO, avisosHabitos } from '../domain/safety.ts';
import type { Perfil } from '../domain/types.ts';
import { useApp } from './contexto.tsx';
import { Icone, lerNumero } from './ui.tsx';

export function Treino({ perfil }: { perfil: Perfil }) {
  const nivel = { iniciante: 'iniciante', intermediario: 'intermediário', avancado: 'avançado' }[perfil.experiencia];
  const local = { academia: 'academia', halteres: 'halteres em casa', corpo: 'peso do corpo' }[perfil.local];
  const habitos = perfil.habitos.fuma ? avisosHabitos({ alcool: 'nao', fuma: true }) : [];
  return (
    <div className="tela">
      <header className="topo"><h1>Treino</h1></header>
      <section className="hero">
        <p className="rotulo">Seu perfil de treino</p>
        <p className="display m" style={{ marginTop: '0.5rem' }}>{perfil.diasTreino} dias por semana</p>
        <p className="suave">Nível {nivel} · {local}{perfil.lesoes.length > 0 && ` · cuidado com: ${perfil.lesoes.join(', ')}`}</p>
      </section>
      <p className="dica">Os planos prontos, a tela do treino com descanso e a progressão de carga chegam na Fase 2. Seu perfil já está guardado para montar tudo certo.</p>
      {habitos.map((h) => <p key={h} className="aviso" style={{ marginTop: '1rem' }}>{h}</p>)}
      <p className="aviso" style={{ marginTop: '1rem' }}><b>Segurança:</b> {AVISO_PARE_TREINO}</p>
    </div>
  );
}

export function Progresso({ perfil }: { perfil: Perfil }) {
  const { dia, toast, abrir, vibrar } = useApp();
  const pesos = useLiveQuery(() => db.pesos.orderBy('dia').reverse().limit(30).toArray(), []) ?? [];
  const [txt, setTxt] = useState('');
  const n = lerNumero(txt);
  const ok = n !== null && n >= 30 && n <= 300;
  const atual = pesos[0]?.kg ?? perfil.pesoKg;
  return (
    <div className="tela">
      <header className="topo"><h1>Progresso</h1></header>
      <section className="hero">
        <p className="rotulo">Peso {pesos[0] ? `(${rotuloDia(pesos[0].dia, dia).toLowerCase()})` : '(do cadastro)'}</p>
        <p className="display xl" style={{ fontSize: 'clamp(3.5rem, 18vw, 5.5rem)' }}>{fmtKg(atual)}<span className="un" style={{ fontSize: '1.25rem', marginLeft: '0.4rem' }}>kg</span></p>
      </section>
      <section className="secao" style={{ marginTop: 0 }}>
        <label className="campo"><span>Registrar o peso de hoje (kg)</span>
          <input className="input" inputMode="decimal" placeholder="ex.: 72,4" value={txt} onChange={(e) => setTxt(e.target.value)} />
        </label>
        <button className="btn" style={{ marginTop: '0.75rem' }} disabled={!ok} onClick={async () => {
          const antes = await db.pesos.get(dia);
          await db.pesos.put({ dia, kg: Math.round(n! * 10) / 10, ts: Date.now() });
          setTxt(''); vibrar(15);
          toast(`Peso de hoje: ${fmtKg(n!)} kg`, async () => { if (antes) await db.pesos.put(antes); else await db.pesos.delete(dia); });
        }}>Salvar peso</button>
      </section>
      <section className="secao">
        <p className="rotulo">Histórico</p>
        {pesos.length === 0 ? <p className="vazio">Ainda sem pesos. Pese-se sempre no mesmo horário, de preferência de manhã. O gráfico com linha de tendência chega na Fase 4.</p> : pesos.map((p) => (
          <div key={p.dia} className="linha">
            <span className="corpo"><span className="nome">{rotuloDia(p.dia, dia)}</span></span>
            <span className="valor">{fmtKg(p.kg)} kg</span>
            <button className="icone-btn" aria-label={`Apagar peso de ${rotuloDia(p.dia, dia)}`} onClick={async () => { await db.pesos.delete(p.dia); toast('Peso removido', () => void db.pesos.put(p)); }}><Icone n="lixo" /></button>
          </div>
        ))}
      </section>
      <p className="dica" style={{ marginTop: '1.5rem' }}>Medidas, fotos de antes e depois, evolução de carga e o ajuste semanal da meta chegam na Fase 4.</p>
      <button className="btn sec" style={{ marginTop: '1rem' }} onClick={() => abrir({ k: 'ajustes' })}>Backup e ajustes</button>
    </div>
  );
}
