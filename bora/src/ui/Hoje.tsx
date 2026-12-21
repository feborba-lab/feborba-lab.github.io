import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { db, getKv, setKv } from '../db/db.ts';
import { adicionarAgua, desfazerAgua } from '../db/ops.ts';
import { dataLonga, diasEntre, NOME_REFEICAO } from '../domain/dates.ts';
import { dica } from '../domain/hints.ts';
import { porRefeicao, restante, totais } from '../domain/log.ts';
import { calcularMetas } from '../domain/nutrition.ts';
import type { Perfil } from '../domain/types.ts';
import { useApp } from './contexto.tsx';
import { Icone, fmt } from './ui.tsx';
import { textoRegistro } from './acoes.ts';

export function Hoje({ perfil }: { perfil: Perfil }) {
  const { dia, abrir, setAba, toast, vibrar } = useApp();
  const metas = useMemo(() => calcularMetas(perfil), [perfil]);
  const regs = useLiveQuery(() => db.registros.where('dia').equals(dia).toArray(), [dia]) ?? [];
  const aguas = useLiveQuery(() => db.agua.where('dia').equals(dia).toArray(), [dia]) ?? [];
  const ultimoBackup = useLiveQuery(() => getKv<number | null>('ultimoBackup', null), []);
  const adiado = useLiveQuery(() => getKv<number>('dev.lembreteAte', 0), []);
  const totalRegs = useLiveQuery(() => db.registros.count(), [], 0);
  const [agora] = useState(() => Date.now());

  const t = totais(regs);
  const rest = restante(metas, t);
  const aguaMl = aguas.reduce((s, a) => s + a.ml, 0);
  const copos = Math.min(14, Math.ceil(metas.aguaMl / 250));
  const grupos = [...porRefeicao(regs).entries()];
  const frase = dica({ perfil, metas, totais: t, rest, hora: new Date().getHours() });
  const precisaBackup = totalRegs > 0 && (adiado ?? 0) < agora && (ultimoBackup ? diasEntre(new Date(ultimoBackup).toISOString().slice(0, 10), new Date(agora).toISOString().slice(0, 10)) >= 30 : diasEntre(new Date(perfil.criadoEm).toISOString().slice(0, 10), new Date(agora).toISOString().slice(0, 10)) >= 7);

  const localTxt = perfil.local === 'academia' ? 'na academia' : perfil.local === 'halteres' ? 'com halteres em casa' : 'com o peso do corpo';

  return (
    <div className="tela">
      <header className="topo">
        <div>
          <h1>Bora</h1>
          <p className="data">{dataLonga(dia)}</p>
        </div>
        <button className="icone-btn" aria-label="Ajustes" onClick={() => abrir({ k: 'ajustes' })}><Icone n="gear" /></button>
      </header>

      <section className="hero" aria-label="Calorias de hoje">
        {metas.semCalorias || !rest ? (
          <>
            <p className="rotulo">Hoje</p>
            <p className="display l" style={{ marginTop: '0.4rem' }}>{regs.length === 0 ? 'Nada registrado ainda' : `${regs.length} ${regs.length === 1 ? 'registro' : 'registros'}`}</p>
            <p className="suave" style={{ marginTop: '0.5rem' }}>Modo sem calorias: o Bora só guarda o que você comeu, sem números.</p>
          </>
        ) : (
          <>
            <p className="rotulo">{rest.acimaK > 0 ? 'Acima da meta' : 'Ainda cabem'}</p>
            <div className="linha-num">
              <span className={`display xl ${rest.acimaK > 0 ? '' : 'acc'}`} data-testid="kcal-restantes">{fmt(rest.acimaK > 0 ? rest.acimaK : rest.k)}</span>
              <span className="un">kcal</span>
            </div>
            <div className="barra" role="progressbar" aria-label="Calorias consumidas" aria-valuemin={0} aria-valuemax={metas.kcal ?? 0} aria-valuenow={t.k}><i style={{ width: `${Math.round(rest.pctK * 100)}%` }} /></div>
            <p className="suave pequeno">
              {fmt(t.k)} de {fmt(metas.kcal ?? 0)} kcal
              {t.k > 0 && t.kMax - t.kMin > 40 && <> · estimativa entre {fmt(t.kMin)} e {fmt(t.kMax)}</>}
            </p>
            <div className="proteina" style={{ marginTop: '0.75rem' }}>
              <span className="display" data-testid="prot-restante">{rest.p}</span>
              <span><b>g</b> de proteína<br /><span className="suave pequeno">{rest.p === 0 ? 'meta batida' : 'ainda faltam'} · meta {metas.protG} g</span></span>
            </div>
            <div className="macros-sec">
              <span>Carboidrato <b>{rest.c} g</b> restantes</span>
              <span>Gordura <b>{rest.g} g</b> restantes</span>
            </div>
            {t.semDado > 0 && <p className="aviso">{t.semDado} {t.semDado === 1 ? 'item está' : 'itens estão'} sem calorias na fonte e {t.semDado === 1 ? 'ficou' : 'ficaram'} fora da soma.</p>}
          </>
        )}
      </section>

      <p className="dica" role="note">{frase}</p>

      <section className="secao">
        <p className="rotulo">Treino de hoje</p>
        <div className="linha" style={{ borderBottom: 0, paddingBottom: 0 }}>
          <div className="corpo">
            <p className="nome">Plano de {perfil.diasTreino} dias por semana</p>
            <p className="sub">{localTxt}. A tela de treino chega na Fase 2.</p>
          </div>
          <button className="btn fino" disabled aria-disabled="true" style={{ width: 'auto' }}>Começar</button>
        </div>
      </section>

      <section className="secao">
        <p className="rotulo">Água <span>{fmt(aguaMl / 1000, 2)} de {fmt(metas.aguaMl / 1000, 1)} L</span></p>
        <div className="agua">
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700 }}><span className="display m" data-testid="agua-copos">{Math.floor(aguaMl / 250)}</span> <span className="suave">de {copos} copos</span></p>
            <div className="barra" style={{ margin: '0.4rem 0 0' }} role="progressbar" aria-label="Água" aria-valuemin={0} aria-valuemax={metas.aguaMl} aria-valuenow={aguaMl}><i style={{ width: `${Math.min(100, Math.round((aguaMl / metas.aguaMl) * 100))}%` }} /></div>
          </div>
          {aguaMl > 0 && <button className="icone-btn" aria-label="Desfazer último copo" onClick={() => void desfazerAgua(dia)}><Icone n="menos" /></button>}
          <button className="btn fino" style={{ width: 'auto' }} onClick={async () => { await adicionarAgua(dia, 250); vibrar(10); }} aria-label="Beber um copo de 250 ml"><Icone n="agua" /> +250 ml</button>
        </div>
      </section>

      <section className="secao">
        <p className="rotulo">Refeições de hoje</p>
        {grupos.length === 0 ? (
          <p className="vazio">Ainda não tem nada aqui. Toque no <b>+</b> embaixo para registrar o que você comeu.</p>
        ) : (
          grupos.map(([r, itens]) => {
            const tr = totais(itens);
            return (
              <div key={r} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <h3 style={{ fontSize: '1.0625rem' }}>{NOME_REFEICAO[r]}</h3>
                  <span>
                    {!metas.semCalorias && <span className="valor" style={{ fontWeight: 700, marginRight: '0.5rem' }}>{fmt(tr.k)} kcal</span>}
                    <button className="btn-texto" onClick={() => abrir({ k: 'salvarRef', refeicao: r })}>Salvar</button>
                  </span>
                </div>
                {itens.map((it) => (
                  <button key={it.id} className="linha" onClick={() => abrir(it.rapido ? { k: 'rapido', editarId: it.id } : { k: 'qtd', key: it.key!, editarId: it.id })} aria-label={`Editar ${textoRegistro(it)}`}>
                    <span className="corpo">
                      <span className="nome">{it.nome}</span>
                      <span className="sub">
                        {it.medida ? `${fmt(it.medida.q, it.medida.q % 1 ? 1 : 0)} ${it.medida.l}` : it.gramas !== null ? `${fmt(it.gramas)} g` : 'sem peso'}
                        {it.estimado && ' · estimativa'}{it.k === null && !metas.semCalorias && ' · sem calorias na fonte'}
                      </span>
                    </span>
                    {!metas.semCalorias && it.k !== null && <span className="valor">{fmt(it.k)} kcal</span>}
                  </button>
                ))}
              </div>
            );
          })
        )}
      </section>

      {precisaBackup && (
        <div className="banner" role="note">
          <p className="texto">{ultimoBackup ? 'Faz mais de um mês do seu último backup.' : 'Você ainda não fez backup dos seus dados.'} Sem servidor, só o arquivo protege o que você registrou.</p>
          <button className="btn fino" onClick={() => abrir({ k: 'ajustes' })}>Fazer</button>
          <button className="icone-btn" aria-label="Lembrar depois" onClick={async () => { await setKv('dev.lembreteAte', Date.now() + 3 * 86_400_000); toast('Eu lembro de novo em 3 dias'); }}><Icone n="x" /></button>
        </div>
      )}
      <button className="sr" onClick={() => setAba('comida')}>Ir para comida</button>
    </div>
  );
}
