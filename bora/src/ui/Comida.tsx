import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { db } from '../db/db.ts';
import { recentes } from '../db/ops.ts';
import { addDias } from '../domain/dates.ts';
import { alimentoPorKey, buscar, comuns, deCustom, todosAlimentos } from '../domain/foods.ts';
import { porRefeicao, totais } from '../domain/log.ts';
import type { Alimento } from '../domain/types.ts';
import { desfazerIds, registrarComoAntes, repetirRefeicao } from './acoes.ts';
import { useApp } from './contexto.tsx';
import { Icone, fmt } from './ui.tsx';
import { NOME_REFEICAO } from '../domain/dates.ts';

export function Comida() {
  const { dia, abrir, toast, vibrar, focoBusca } = useApp();
  const [q, setQ] = useState('');
  const campo = useRef<HTMLInputElement>(null);
  const custom = useLiveQuery(() => db.alimentosCustom.toArray(), []) ?? [];
  const lista = useMemo(() => todosAlimentos(custom), [custom]);
  const favs = useLiveQuery(() => db.favoritos.orderBy('ts').reverse().toArray(), []) ?? [];
  const regsRecentes = useLiveQuery(() => recentes(12), []) ?? [];
  const ontem = addDias(dia, -1);
  const regsOntem = useLiveQuery(() => db.registros.where('dia').equals(ontem).toArray(), [ontem]) ?? [];

  useEffect(() => { if (focoBusca > 0) campo.current?.focus(); }, [focoBusca]);

  const resultados = useMemo(() => (q.trim() ? buscar(q, lista) : []), [q, lista]);
  const favAlim = favs.map((f) => alimentoPorKey(f.key) ?? custom.filter((c) => c.id === f.key).map(deCustom)[0]).filter((a): a is Alimento => !!a);
  const grupos = [...porRefeicao(regsOntem).entries()];

  const umToque = async (a: Alimento) => {
    const reg = await registrarComoAntes(a.key, dia);
    if (!reg) return;
    vibrar(18);
    toast(`Adicionado: ${reg.nome}${reg.k === null ? '' : ` · ${reg.k} kcal`}`, () => void db.registros.delete(reg.id));
  };

  const linha = (a: Alimento, plus = true) => (
    <div key={a.key} className="linha">
      <button className="corpo" style={{ textAlign: 'left', minWidth: 0 }} onClick={() => abrir({ k: 'qtd', key: a.key })}>
        <span className="nome" style={{ display: '-webkit-box' }}>{a.nome}</span>
        <span className="sub">
          {a.per100.k !== null ? `${fmt(a.per100.k)} kcal por 100 ${a.unidade}` : 'sem calorias na fonte'}
          {a.fonte === 'receita' && ' · receita (estimativa)'}
        </span>
      </button>
      {plus && <button className="mais" aria-label={`Adicionar ${a.nome} com a última quantidade`} onClick={() => void umToque(a)}><Icone n="mais" /></button>}
    </div>
  );

  const recAlim = regsRecentes.map((r) => (r.key ? alimentoPorKey(r.key) ?? custom.filter((c) => c.id === r.key).map(deCustom)[0] : undefined)).filter((a): a is Alimento => !!a);

  return (
    <div className="tela">
      <header className="topo"><h1>Comida</h1></header>
      <label className="sr" htmlFor="busca">Buscar alimento</label>
      <input
        id="busca" ref={campo} className="input" type="search" enterKeyHint="search" autoComplete="off" autoCorrect="off"
        placeholder="Buscar: arroz, frango, pão de queijo…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginTop: '0.5rem' }}
      />

      {q.trim() ? (
        <section className="secao">
          {resultados.length === 0 ? (
            <div className="vazio">
              <p>Nada com "{q}". Tente outra palavra, ou cadastre pelo rótulo.</p>
              <button className="btn sec" style={{ marginTop: '0.75rem' }} onClick={() => abrir({ k: 'custom', nome: q })}>Cadastrar pelo rótulo</button>
            </div>
          ) : resultados.map((a) => linha(a))}
        </section>
      ) : (
        <>
          <section className="secao">
            <p className="rotulo">Repetir de ontem</p>
            {grupos.length === 0 ? <p className="vazio">Ontem não tem registros.</p> : grupos.map(([r, regs]) => (
              <button key={r} className="linha" onClick={async () => { const ids = await repetirRefeicao(ontem, r, dia); vibrar(18); toast(`${NOME_REFEICAO[r]} de ontem repetido`, () => void desfazerIds(ids)); }}>
                <span className="corpo"><span className="nome">{NOME_REFEICAO[r]}</span><span className="sub">{regs.length} {regs.length === 1 ? 'item' : 'itens'} · {fmt(totais(regs).k)} kcal</span></span>
                <span className="mais"><Icone n="repetir" /></span>
              </button>
            ))}
            <button className="btn-texto" onClick={() => abrir({ k: 'repetir' })}>Ver refeições salvas</button>
          </section>
          {recAlim.length > 0 && <section className="secao"><p className="rotulo">Recentes</p>{recAlim.map((a) => linha(a))}</section>}
          {favAlim.length > 0 && <section className="secao"><p className="rotulo">Favoritos</p>{favAlim.map((a) => linha(a))}</section>}
          <section className="secao">
            <p className="rotulo">Mais comuns</p>
            {comuns(lista).map((a) => linha(a))}
          </section>
          <section className="secao" style={{ display: 'grid', gap: '0.5rem' }}>
            <button className="btn sec" onClick={() => abrir({ k: 'rapido' })}><Icone n="raio" /> Só calorias</button>
            <button className="btn sec" onClick={() => abrir({ k: 'custom' })}>Cadastrar pelo rótulo</button>
          </section>
        </>
      )}
    </div>
  );
}
