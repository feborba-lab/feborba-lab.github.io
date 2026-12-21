import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { db, getKv, setKv } from '../db/db.ts';
import { apagarTudo, importarSubstituindo, montarBackup, nomeArquivoBackup, resumoBackup, validarBackup, type BackupArquivo } from '../domain/backup.ts';
import { AJUSTE_FAIXA, calcularMetas } from '../domain/nutrition.ts';
import { AVISO_PARE_TREINO, AVISO_PROFISSIONAL, avaliarSeguranca, ORIENTACAO_SEM_CALORIAS } from '../domain/safety.ts';
import { FONTE_TACO } from '../domain/foods.ts';
import type { Perfil } from '../domain/types.ts';
import { useApp } from './contexto.tsx';
import { Chips, Folha, fmt, lerNumero } from './ui.tsx';

export const VERSAO_APP = '0.1.0 (Fase 1)';
type Tema = 'auto' | 'claro' | 'escuro';

export function aplicarTema(t: Tema) {
  const el = document.documentElement;
  try { if (t === 'auto') localStorage.removeItem('bora.tema'); else localStorage.setItem('bora.tema', t); } catch { /* sem armazenamento local */ }
  if (t === 'auto') el.removeAttribute('data-tema'); else el.setAttribute('data-tema', t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#FF5B1F');
}

export function AjustesFolha({ perfil, onRefazer }: { perfil: Perfil; onRefazer: () => void }) {
  const { fechar, toast } = useApp();
  const metas = calcularMetas(perfil);
  const seg = avaliarSeguranca(perfil);
  const [kcal, setKcal] = useState(metas.kcal !== null ? String(metas.kcal) : '');
  const [prot, setProt] = useState(metas.protG !== null ? String(metas.protG) : '');
  const [agua, setAgua] = useState(String(metas.aguaMl));
  const [tema, setTema] = useState<Tema>(() => {
    try { const t = localStorage.getItem('bora.tema'); return t === 'claro' || t === 'escuro' ? t : 'auto'; } catch { return 'auto'; }
  });
  const [persistido, setPersistido] = useState<boolean | null>(null);
  const [ultimo, setUltimo] = useState<number | null>(null);
  const [importando, setImportando] = useState<BackupArquivo | null>(null);
  const [erro, setErro] = useState('');
  const [apagando, setApagando] = useState(false);
  const [confirma, setConfirma] = useState('');
  const arquivo = useRef<HTMLInputElement>(null);
  const nRegs = useLiveQuery(() => db.registros.count(), [], 0);

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersistido);
    void getKv<number | null>('ultimoBackup', null).then(setUltimo);
  }, []);

  const salvarPerfil = async (p: Partial<Perfil>) => { await db.perfil.put({ ...perfil, ...p }); };

  const aplicarMetas = async () => {
    const k = lerNumero(kcal), pr = lerNumero(prot), ag = lerNumero(agua);
    const piso = Math.ceil(metas.bmr / 10) * 10;
    const p: Partial<Perfil> = {};
    if (!metas.semCalorias) {
      if (k !== null && k > 0) p.metaKcalManual = Math.round(k);
      if (pr !== null && pr > 0) p.metaProtManual = Math.round(pr);
    }
    if (ag !== null && ag >= 500 && ag <= 8000) p.metaAguaMl = Math.round(ag);
    await salvarPerfil(p);
    toast(k !== null && k < piso && !metas.semCalorias ? `A meta não pode ficar abaixo de ${fmt(piso)} kcal (seu gasto em repouso).` : 'Metas salvas');
    setTimeout(() => { const n = calcularMetas({ ...perfil, ...p }); setKcal(String(n.kcal ?? '')); setProt(String(n.protG ?? '')); }, 0);
  };

  const exportar = async (compartilhar: boolean) => {
    const arq = await montarBackup(db);
    const texto = JSON.stringify(arq);
    const nome = nomeArquivoBackup();
    const file = new File([texto], nome, { type: 'application/json' });
    if (compartilhar && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Backup do Bora' }); } catch { return; }
    } else {
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    const agora = Date.now();
    await setKv('ultimoBackup', agora);
    setUltimo(agora);
    toast('Backup gerado. Guarde o arquivo em um lugar seguro (Drive, e-mail).');
  };

  const lerArquivo = async (f: File | undefined) => {
    setErro('');
    if (!f) return;
    try {
      const json: unknown = JSON.parse(await f.text());
      const v = validarBackup(json);
      if (!v.ok) { setErro(v.erro); return; }
      setImportando(v.arquivo);
    } catch { setErro('Não consegui ler esse arquivo. Ele precisa ser um backup do Bora (.json).'); }
  };

  const proteger = async () => { const ok = (await navigator.storage?.persist?.()) ?? false; setPersistido(ok); toast(ok ? 'Armazenamento protegido' : 'O navegador não aceitou agora. Instalar o app na tela inicial ajuda.'); };

  const faixa = AJUSTE_FAIXA[perfil.objetivo];

  return (
    <Folha titulo="Ajustes" onFechar={fechar}>
      <section className="secao" style={{ marginTop: 0 }}>
        <p className="rotulo">Suas metas</p>
        {metas.semCalorias ? (
          <p className="aviso" style={{ marginTop: '0.5rem' }}>
            Modo sem calorias ativo. {seg.motivos.length > 0 ? seg.motivos.join(' ') : 'Você escolheu usar assim.'} {ORIENTACAO_SEM_CALORIAS}
          </p>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '0.5rem 0' }}>
              <label className="campo"><span>Calorias por dia</span><input className="input" inputMode="numeric" value={kcal} onChange={(e) => setKcal(e.target.value)} /></label>
              <label className="campo"><span>Proteína (g)</span><input className="input" inputMode="numeric" value={prot} onChange={(e) => setProt(e.target.value)} /></label>
            </div>
            <p className="suave pequeno">Gasto estimado: {fmt(metas.tdee)} kcal. Gasto em repouso: {fmt(metas.bmr)} kcal. O Bora não aceita meta abaixo do gasto em repouso.</p>
          </>
        )}
        <label className="campo" style={{ margin: '0.75rem 0' }}><span>Água por dia (ml)</span><input className="input" inputMode="numeric" value={agua} onChange={(e) => setAgua(e.target.value)} /></label>
        {perfil.objetivo !== 'manter' && !metas.semCalorias && (
          <div style={{ margin: '0.5rem 0' }}>
            <p className="rotulo" style={{ marginBottom: '0.4rem' }}>{perfil.objetivo === 'perder' ? 'Tamanho do déficit' : 'Tamanho do superávit'}</p>
            <Chips
              valor={String(perfil.ajustePct ?? (faixa[0] + faixa[1]) / 2)}
              onChange={(v) => void salvarPerfil({ ajustePct: Number(v), metaKcalManual: null }).then(() => setTimeout(() => { setKcal(String(calcularMetas({ ...perfil, ajustePct: Number(v), metaKcalManual: null }).kcal ?? '')); }, 0))}
              opcoes={(perfil.objetivo === 'perder' ? [0.1, 0.15, 0.2] : [0.05, 0.075, 0.1]).map((n) => ({ v: String(n), l: `${(n * 100).toLocaleString('pt-BR')}%` }))}
            />
          </div>
        )}
        <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button className="btn" onClick={() => void aplicarMetas()}>Salvar metas</button>
          {(perfil.metaKcalManual !== null || perfil.metaProtManual !== null) && (
            <button className="btn sec" onClick={async () => { await salvarPerfil({ metaKcalManual: null, metaProtManual: null }); toast('Voltou ao cálculo do Bora'); fechar(); }}>Voltar ao cálculo do Bora</button>
          )}
          <button className="btn sec" onClick={() => { fechar(); setTimeout(onRefazer, 50); }}>Refazer perguntas do perfil</button>
          {!seg.semCalorias && (
            <button className="btn sec" onClick={async () => { await salvarPerfil({ semCalorias: !perfil.semCalorias }); toast(perfil.semCalorias ? 'Metas de calorias ligadas' : 'Modo sem calorias ligado'); }}>
              {perfil.semCalorias ? 'Voltar a contar calorias' : 'Usar modo sem calorias'}
            </button>
          )}
        </div>
      </section>

      <section className="secao">
        <p className="rotulo">Aparência</p>
        <div style={{ marginTop: '0.5rem' }}>
          <Chips valor={tema} onChange={(t) => { setTema(t); aplicarTema(t); void setKv('tema', t); }} opcoes={[{ v: 'auto', l: 'Automático' }, { v: 'claro', l: 'Claro' }, { v: 'escuro', l: 'Escuro' }]} />
        </div>
      </section>

      <section className="secao">
        <p className="rotulo">Backup</p>
        <p className="suave pequeno" style={{ margin: '0.4rem 0 0.75rem' }}>
          Seus dados ficam só neste celular. Se você perder o aparelho ou limpar o navegador, só o arquivo de backup salva tudo.{' '}
          {ultimo ? `Último backup: ${new Date(ultimo).toLocaleDateString('pt-BR')}.` : 'Você ainda não fez backup.'}
        </p>
        <div style={{ display: 'grid', gap: '0.5rem' }}>
          <button className="btn" onClick={() => void exportar(false)}>Baixar backup</button>
          {typeof navigator.canShare === 'function' && <button className="btn sec" onClick={() => void exportar(true)}>Compartilhar backup (Drive, WhatsApp…)</button>}
          <button className="btn sec" onClick={() => arquivo.current?.click()}>Importar backup</button>
          <input ref={arquivo} type="file" accept="application/json,.json" className="sr" aria-label="Escolher arquivo de backup" onChange={(e) => { void lerArquivo(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        {erro && <p className="aviso" role="alert" style={{ marginTop: '0.75rem' }}>{erro}</p>}
        {importando && (() => {
          const r = resumoBackup(importando);
          return (
            <div className="aviso" style={{ marginTop: '0.75rem' }}>
              <p><b>Substituir tudo?</b> Esse backup tem {r.registros} registros de comida em {r.dias} dias e {r.pesos} pesos, de {new Date(r.exportadoEm).toLocaleDateString('pt-BR')}. Os dados que estão no app agora ({nRegs} registros) serão trocados.</p>
              <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.75rem' }}>
                <button className="btn" onClick={async () => { await importarSubstituindo(db, importando); setImportando(null); toast('Backup importado'); fechar(); }}>Sim, importar</button>
                <button className="btn sec" onClick={() => setImportando(null)}>Cancelar</button>
              </div>
            </div>
          );
        })()}
      </section>

      <section className="secao">
        <p className="rotulo">Armazenamento</p>
        <p className="suave pequeno" style={{ margin: '0.4rem 0 0.75rem' }}>
          {persistido ? 'Protegido: o navegador não apaga os dados do Bora quando faltar espaço.' : 'Não protegido: se o celular ficar sem espaço, o navegador pode apagar os dados. Peça a proteção e faça backups.'}
        </p>
        {!persistido && <button className="btn sec" onClick={() => void proteger()}>Proteger armazenamento</button>}
      </section>

      <section className="secao">
        <p className="rotulo">Apagar tudo</p>
        {!apagando ? (
          <button className="btn perigo" style={{ marginTop: '0.5rem' }} onClick={() => setApagando(true)}>Apagar todos os meus dados</button>
        ) : (
          <div className="aviso" style={{ marginTop: '0.5rem' }}>
            <p><b>Isso apaga tudo e não dá para desfazer.</b> Faça um backup antes se quiser guardar algo. Digite APAGAR para confirmar.</p>
            <input className="input" style={{ margin: '0.75rem 0' }} aria-label="Digite APAGAR" value={confirma} onChange={(e) => setConfirma(e.target.value)} autoCapitalize="characters" />
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <button className="btn" disabled={confirma.trim().toUpperCase() !== 'APAGAR'} onClick={async () => { await apagarTudo(db); try { localStorage.removeItem('bora.tema'); } catch { /* ok */ } location.reload(); }}>Apagar tudo agora</button>
              <button className="btn sec" onClick={() => { setApagando(false); setConfirma(''); }}>Cancelar</button>
            </div>
          </div>
        )}
      </section>

      <section className="secao">
        <p className="rotulo">Sobre</p>
        <p className="pequeno" style={{ marginTop: '0.4rem' }}>{AVISO_PROFISSIONAL}</p>
        <p className="pequeno" style={{ marginTop: '0.5rem' }}>{AVISO_PARE_TREINO}</p>
        <p className="suave pequeno" style={{ marginTop: '0.75rem' }}>Alimentos: {FONTE_TACO}. Reprodução permitida citando a fonte. Receitas e leites estimados são calculados com ingredientes da TACO e aparecem marcados como estimativa.</p>
        <p className="suave pequeno" style={{ marginTop: '0.5rem' }}>Bora {VERSAO_APP}. Sem login, sem servidor, sem IA externa.</p>
      </section>
    </Folha>
  );
}
