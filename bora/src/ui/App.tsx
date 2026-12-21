import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db, setKv } from '../db/db.ts';
import type { Perfil } from '../domain/types.ts';
import { AjustesFolha } from './Ajustes.tsx';
import { AppProvider, useApp, type Aba } from './contexto.tsx';
import { Comida } from './Comida.tsx';
import { CustomFolha, PlusFolha, RapidoFolha, RepetirFolha, SalvarRefFolha } from './Folhas.tsx';
import { Hoje } from './Hoje.tsx';
import { FORM_VAZIO, Onboarding } from './Onboarding.tsx';
import { QuantidadeFolha } from './Quantidade.tsx';
import { Treino, Progresso } from './TreinoProgresso.tsx';
import { Icone } from './ui.tsx';


const ABAS: { v: Aba; l: string; i: string }[] = [
  { v: 'hoje', l: 'Hoje', i: 'hoje' },
  { v: 'comida', l: 'Comida', i: 'comida' },
  { v: 'treino', l: 'Treino', i: 'treino' },
  { v: 'progresso', l: 'Progresso', i: 'progresso' },
];

async function concluirPerfil(f: Omit<Perfil, 'id' | 'criadoEm'>, atual?: Perfil) {
  await db.perfil.put({ ...f, id: 1, criadoEm: atual?.criadoEm ?? Date.now() });
  // Pede ao navegador para não apagar os dados quando faltar espaço.
  try { const ok = await navigator.storage?.persist?.(); await setKv('dev.persistido', !!ok); } catch { /* sem suporte */ }
}

function Casca({ perfil, onRefazer }: { perfil: Perfil; onRefazer: () => void }) {
  const { aba, setAba, folhas, abrir } = useApp();
  const atualizar = useAtualizacao();
  useEffect(() => { window.scrollTo(0, 0); }, [aba]);
  return (
    <div className="app">
      {atualizar && (
        <div className="banner" role="status" style={{ margin: '0.75rem 1.25rem 0' }}>
          <p className="texto">Tem uma versão nova do Bora. Seus dados continuam aí.</p>
          <button className="btn fino" onClick={atualizar}>Atualizar</button>
        </div>
      )}
      <main>
        {aba === 'hoje' && <Hoje perfil={perfil} />}
        {aba === 'comida' && <Comida />}
        {aba === 'treino' && <Treino perfil={perfil} />}
        {aba === 'progresso' && <Progresso perfil={perfil} />}
      </main>
      <nav className="tabbar" aria-label="Principal">
        <div className="in">
          {ABAS.slice(0, 2).map((a) => <Tab key={a.v} a={a} atual={aba} onClick={() => setAba(a.v)} />)}
          <button className="fab" aria-label="Registrar" onClick={() => abrir({ k: 'plus' })}><Icone n="mais" /></button>
          {ABAS.slice(2).map((a) => <Tab key={a.v} a={a} atual={aba} onClick={() => setAba(a.v)} />)}
        </div>
      </nav>
      {folhas.map((f, i) => {
        switch (f.k) {
          case 'plus': return <PlusFolha key={i} />;
          case 'qtd': return <QuantidadeFolha key={i} alimentoKey={f.key} refeicaoInicial={f.refeicao} editarId={f.editarId} />;
          case 'rapido': return <RapidoFolha key={i} refeicaoInicial={f.refeicao} editarId={f.editarId} />;
          case 'repetir': return <RepetirFolha key={i} refeicaoInicial={f.refeicao} />;
          case 'custom': return <CustomFolha key={i} nomeInicial={f.nome} />;
          case 'salvarRef': return <SalvarRefFolha key={i} refeicao={f.refeicao} />;
          case 'ajustes': return <AjustesFolha key={i} perfil={perfil} onRefazer={onRefazer} />;
        }
      })}
    </div>
  );
}

function Tab({ a, atual, onClick }: { a: (typeof ABAS)[number]; atual: Aba; onClick: () => void }) {
  return (
    <button className="tab" aria-current={atual === a.v ? 'page' : undefined} onClick={onClick}>
      <Icone n={a.i} />
      <span>{a.l}</span>
    </button>
  );
}

/** Avisa quando há versão nova do app instalada e esperando. Atualizar não mexe nos dados. */
function useAtualizacao(): (() => void) | null {
  const [espera, setEspera] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    let vivo = true;
    void navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg || !vivo) return;
      if (reg.waiting && navigator.serviceWorker.controller) setEspera(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const novo = reg.installing;
        novo?.addEventListener('statechange', () => {
          if (novo.state === 'installed' && navigator.serviceWorker.controller) setEspera(novo);
        });
      });
    });
    return () => { vivo = false; };
  }, []);
  if (!espera) return null;
  return () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    espera.postMessage('pular-espera');
  };
}

export function App() {
  const perfil = useLiveQuery(() => db.perfil.get(1).then((p) => p ?? null), []);
  const [refazendo, setRefazendo] = useState(false);

  if (perfil === undefined) return <div className="app" aria-busy="true" />;
  if (perfil === null) {
    return <Onboarding onConcluir={(f) => concluirPerfil(f)} />;
  }
  // Perfis salvos antes de existirem os hábitos ganham o valor padrão (sem perder nada).
  const completo: Perfil = { ...perfil, habitos: perfil.habitos ?? FORM_VAZIO.habitos };
  if (refazendo) {
    const { id: _i, criadoEm: _c, ...form } = completo;
    return <Onboarding inicial={form} onCancelar={() => setRefazendo(false)} onConcluir={async (f) => { await concluirPerfil({ ...f, metaKcalManual: null, metaProtManual: null }, completo); setRefazendo(false); }} />;
  }
  return (
    <AppProvider>
      <Casca perfil={completo} onRefazer={() => setRefazendo(true)} />
    </AppProvider>
  );
}
