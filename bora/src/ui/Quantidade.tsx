import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { db } from '../db/db.ts';
import { adicionarRegistro, alternarFavorito, comMedidasDoUsuario, removerRegistro, resolverAlimento, ultimoUso } from '../db/ops.ts';
import { NOME_REFEICAO, ORDEM_REFEICAO, refeicaoPorHora } from '../domain/dates.ts';
import { faixa, nomeFonte, porcao, rotuloValor } from '../domain/foods.ts';
import { criarRegistro, incerteza } from '../domain/log.ts';
import type { Alimento, Refeicao, Registro } from '../domain/types.ts';
import { useApp } from './contexto.tsx';
import { Chips, Folha, Icone, fmt, lerNumero } from './ui.tsx';

export function QuantidadeFolha({ alimentoKey, refeicaoInicial, editarId }: { alimentoKey: string; refeicaoInicial?: Refeicao | undefined; editarId?: string | undefined }) {
  const { fechar, fecharTudo, dia, toast, vibrar, trocar } = useApp();
  const [a, setA] = useState<Alimento | null>(null);
  const [reg, setReg] = useState<Registro | null>(null);
  const [unidade, setUnidade] = useState('g');
  const [qtd, setQtd] = useState('100');
  const [refeicao, setRefeicao] = useState<Refeicao>(refeicaoInicial ?? refeicaoPorHora());
  const [pronto, setPronto] = useState(false);
  const [editandoMedida, setEditandoMedida] = useState(false);
  const [pesoMedida, setPesoMedida] = useState('');
  const [detalhes, setDetalhes] = useState(false);
  const fav = useLiveQuery(() => db.favoritos.get(alimentoKey), [alimentoKey]);
  const corrigidas = useLiveQuery(() => db.medidasUsuario.where('id').startsWith(`${alimentoKey}|`).toArray(), [alimentoKey]);

  // Carrega o alimento (com os pesos corrigidos pelo usuário) e define a quantidade inicial.
  useEffect(() => {
    let vivo = true;
    (async () => {
      const base = await resolverAlimento(alimentoKey);
      if (!base || !vivo) return;
      const comMed = await comMedidasDoUsuario(base);
      const antes = editarId ? await db.registros.get(editarId) : await ultimoUso(alimentoKey);
      if (!vivo) return;
      setA(comMed);
      if (editarId && antes) { setReg(antes); setRefeicao(antes.refeicao); }
      const medidaAntes = antes?.medida && comMed.medidas.some((m) => m.l === antes.medida!.l) ? antes.medida : null;
      if (medidaAntes) { setUnidade(medidaAntes.l); setQtd(String(medidaAntes.q).replace('.', ',')); }
      else if (antes?.gramas) { setUnidade(comMed.unidade); setQtd(String(Math.round(antes.gramas)).replace('.', ',')); }
      else if (comMed.medidas.length) { const m = comMed.medidas[Math.floor(comMed.medidas.length / 2)]!; setUnidade(m.l); setQtd('1'); }
      else { setUnidade(comMed.unidade); setQtd('100'); }
      setPronto(true);
    })();
    return () => { vivo = false; };
  }, [alimentoKey, editarId]);

  // Quando o usuário corrige o peso de uma medida, só atualiza as medidas (não mexe na quantidade).
  useEffect(() => {
    if (!pronto) return;
    void (async () => {
      const b = await resolverAlimento(alimentoKey);
      if (b) setA(await comMedidasDoUsuario(b));
    })();
  }, [corrigidas, alimentoKey, pronto]);

  const medida = a?.medidas.find((m) => m.l === unidade) ?? null;
  const q = lerNumero(qtd);
  const gramas = a && q !== null && q > 0 ? (medida ? q * medida.g : q) : null;
  const corrigida = !!medida && !!corrigidas?.some((c) => c.id === `${alimentoKey}|${medida.l}`);
  const p = useMemo(() => (a && gramas !== null ? porcao(a, gramas) : null), [a, gramas]);
  const inc = a && gramas !== null ? incerteza(a, medida ? { gramas, medida: { l: medida.l, q: q!, g: medida.g, corrigida } } : { gramas }) : 0;
  const passo = medida ? (medida.g <= 40 ? 0.5 : 1) : gramas !== null && gramas < 50 ? 5 : 10;

  if (!a) return <Folha onFechar={fechar} titulo={pronto ? 'Alimento não encontrado' : ''}><p className="suave" style={{ padding: '1rem 0' }}>{pronto ? 'Esse alimento não existe mais.' : 'Carregando…'}</p></Folha>;

  const mexer = (d: number) => {
    const atual = q ?? 0;
    const novo = Math.max(0, Math.round((atual + d * passo) * 100) / 100);
    setQtd(String(novo).replace('.', ','));
  };

  const salvar = async () => {
    if (gramas === null || !a) return;
    const ctx = { dia: reg?.dia ?? dia, ts: reg?.ts ?? Date.now(), refeicao };
    const novo = criarRegistro(a, medida ? { gramas, medida: { l: medida.l, q: q!, g: medida.g, corrigida } } : { gramas }, ctx);
    const final = reg ? { ...novo, id: reg.id } : novo;
    await adicionarRegistro(final);
    vibrar(18);
    fecharTudo();
    toast(reg ? `Atualizado: ${final.nome}` : `Adicionado: ${final.nome}${final.k === null ? '' : ` · ${final.k} kcal`}`, async () => {
      if (reg) await adicionarRegistro(reg); else await removerRegistro(final.id);
    });
  };

  const excluir = async () => {
    if (!reg) return;
    await removerRegistro(reg.id);
    fecharTudo();
    toast(`Removido: ${reg.nome}`, () => void adicionarRegistro(reg));
  };

  const salvarPesoMedida = async () => {
    const g = lerNumero(pesoMedida);
    if (!medida || g === null || g <= 0 || g > 3000) return;
    await db.medidasUsuario.put({ id: `${alimentoKey}|${medida.l}`, g });
    setEditandoMedida(false);
  };

  const [kMin, kMax] = p?.k != null ? faixa(p.k, inc) : [0, 0];
  const semCal = p !== null && p.k === null;

  return (
    <Folha onFechar={fechar}>
      <div className="painel-topo">
        <div style={{ minWidth: 0 }}>
          <h2 style={{ marginBottom: '0.15rem' }}>{a.nome}</h2>
          <p className="suave pequeno">{nomeFonte(a.fonte)}</p>
        </div>
        <button className="icone-btn" aria-label={fav ? 'Tirar dos favoritos' : 'Favoritar'} aria-pressed={!!fav} onClick={() => void alternarFavorito(a.key)}>
          <svg className="i" viewBox="0 0 24 24" style={fav ? { fill: 'var(--accent)', stroke: 'var(--accent)' } : undefined}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>
        </button>
      </div>

      <div className="chips rolagem" role="radiogroup" aria-label="Unidade" style={{ margin: '0.75rem -1.25rem 1rem' }}>
        {[{ l: a.unidade, g: 1 }, ...a.medidas].map((m) => (
          <button key={m.l} className="chip" role="radio" aria-checked={unidade === m.l} onClick={() => {
            // Mantém o peso total ao trocar de unidade.
            const atual = medida ? (q ?? 0) * medida.g : (q ?? 0);
            setUnidade(m.l);
            const novo = m.l === a.unidade ? atual : atual / m.g;
            setQtd(String(Math.round(novo * 10) / 10 || 1).replace('.', ','));
            setEditandoMedida(false);
          }}>{m.l}{m.l !== a.unidade && <span className="suave">≈</span>}</button>
        ))}
      </div>

      <div className="stepper">
        <button onClick={() => mexer(-1)} aria-label="Diminuir"><Icone n="menos" /></button>
        <input inputMode="decimal" aria-label="Quantidade" value={qtd} onChange={(e) => setQtd(e.target.value)} onFocus={(e) => e.target.select()} />
        <button onClick={() => mexer(1)} aria-label="Aumentar"><Icone n="mais" /></button>
      </div>
      <p className="suave" style={{ textAlign: 'center', minHeight: '1.6rem', marginTop: '0.4rem' }}>
        {medida && gramas !== null && (
          <>
            = {fmt(gramas, gramas % 1 ? 1 : 0)} {a.unidade} · {corrigida ? 'peso corrigido por você' : 'peso aproximado'}{' '}
            <button className="btn-texto" onClick={() => { setPesoMedida(String(medida.g).replace('.', ',')); setEditandoMedida((v) => !v); }}>corrigir</button>
          </>
        )}
      </p>
      {editandoMedida && medida && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', margin: '0.25rem 0 0.75rem' }}>
          <span style={{ whiteSpace: 'nowrap' }}>1 {medida.l} =</span>
          <input className="input" inputMode="decimal" aria-label={`Peso de 1 ${medida.l} em gramas`} value={pesoMedida} onChange={(e) => setPesoMedida(e.target.value)} />
          <span>g</span>
          <button className="btn fino" style={{ width: 'auto' }} onClick={() => void salvarPesoMedida()}>Salvar</button>
        </div>
      )}

      <div style={{ padding: '0.9rem 0', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', margin: '0.5rem 0 1rem' }}>
        {semCal ? (
          <>
            <p style={{ fontWeight: 700 }}>Sem calorias na fonte para este alimento.</p>
            <p className="suave pequeno">{rotuloValor(a, 'k', 'kcal')}. Dá para registrar mesmo assim, e ele fica de fora da soma de calorias do dia.</p>
          </>
        ) : p?.k != null ? (
          <>
            <p><span className="display l">{fmt(p.k)}</span> <b>kcal</b>{inc >= 0.1 && <span className="selo" style={{ marginLeft: '0.5rem' }}>estimativa</span>}</p>
            {inc >= 0.08 && <p className="suave pequeno">cerca de {fmt(p.k)}, entre {fmt(kMin)} e {fmt(kMax)}</p>}
            <p className="pequeno" style={{ marginTop: '0.25rem' }}>
              <b>P</b> {p.p === null ? '—' : fmt(p.p, 1)} g · <b>C</b> {p.c === null ? '—' : fmt(p.c, 1)} g · <b>G</b> {p.l === null ? '—' : fmt(p.l, 1)} g
            </p>
            {p.kcalPorAtwater && <p className="suave pequeno">Calorias calculadas pelos macronutrientes (4, 4 e 9 kcal por grama).</p>}
          </>
        ) : <p className="suave">Digite uma quantidade.</p>}
      </div>

      <p className="rotulo" style={{ marginBottom: '0.5rem' }}>Refeição</p>
      <Chips rolagem valor={refeicao} onChange={setRefeicao} opcoes={ORDEM_REFEICAO.map((r) => ({ v: r, l: NOME_REFEICAO[r] }))} />

      <div style={{ display: 'grid', gap: '0.6rem', marginTop: '1.25rem' }}>
        <button className="btn" disabled={gramas === null} onClick={() => void salvar()}>{reg ? 'Salvar' : 'Adicionar'}</button>
        {reg && <button className="btn perigo" onClick={() => void excluir()}><Icone n="lixo" /> Excluir</button>}
        {a.per100.k === null && a.fonte === 'taco' && (
          <button className="btn sec" onClick={() => trocar({ k: 'custom', nome: a.nome })}>Cadastrar pelo rótulo</button>
        )}
        <button className="btn-texto" onClick={() => setDetalhes((v) => !v)} aria-expanded={detalhes}>{detalhes ? 'Esconder' : 'Ver'} composição e fonte</button>
      </div>

      {detalhes && (
        <div style={{ marginTop: '0.5rem' }}>
          <p className="rotulo">Por 100 {a.unidade}</p>
          <table className="tabela">
            <tbody>
              <tr><td>Energia</td><td>{rotuloValor(a, 'k', 'kcal', 0)}</td></tr>
              <tr><td>Proteína</td><td>{rotuloValor(a, 'p', 'g')}</td></tr>
              <tr><td>Carboidrato</td><td>{rotuloValor(a, 'c', 'g')}</td></tr>
              <tr><td>Gordura</td><td>{rotuloValor(a, 'l', 'g')}</td></tr>
              <tr><td>Fibra</td><td>{rotuloValor(a, 'f', 'g')}</td></tr>
              <tr><td>Sódio</td><td>{rotuloValor(a, 's', 'mg', 0)}</td></tr>
            </tbody>
          </table>
          {a.original && <p className="suave pequeno" style={{ marginTop: '0.5rem' }}>Nome na TACO: {a.original}</p>}
          {a.nota && <p className="aviso" style={{ marginTop: '0.75rem' }}>{a.nota}</p>}
          {a.ingredientes && (
            <>
              <p className="rotulo" style={{ margin: '0.75rem 0 0.25rem' }}>Ingredientes (ingredientes da TACO)</p>
              <table className="tabela"><tbody>{a.ingredientes.map((i) => <tr key={i.i}><td>{i.n}</td><td>{fmt(i.g, i.g % 1 ? 1 : 0)} g</td></tr>)}</tbody></table>
            </>
          )}
          <p className="suave pequeno" style={{ marginTop: '0.75rem' }}>Medidas caseiras são aproximadas. Corrija o peso se a sua colher ou concha for diferente.</p>
        </div>
      )}
    </Folha>
  );
}
