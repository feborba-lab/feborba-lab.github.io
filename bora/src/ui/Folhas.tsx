// Folhas (telas que sobem de baixo): menu +, só calorias, repetir refeição, cadastrar pelo rótulo, salvar refeição.
import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { db } from '../db/db.ts';
import { adicionarRegistro, registrarItens, removerRegistro, salvarRefeicao } from '../db/ops.ts';
import { addDias, NOME_REFEICAO, ORDEM_REFEICAO, refeicaoPorHora } from '../domain/dates.ts';
import { criarRegistroRapido, novoId, porRefeicao, totais } from '../domain/log.ts';
import type { Refeicao } from '../domain/types.ts';
import { desfazerIds, repetirRefeicao } from './acoes.ts';
import { useApp } from './contexto.tsx';
import { Chips, Folha, Icone, fmt, lerNumero } from './ui.tsx';

export function PlusFolha() {
  const { fechar, abrir, trocar, setAba, pedirFocoBusca, fecharTudo } = useApp();
  const item = (icone: string, titulo: string, sub: string, acao?: () => void) => (
    <button className="linha" style={{ opacity: acao ? 1 : 0.5 }} disabled={!acao} onClick={acao} aria-disabled={!acao}>
      <span className="mais" style={acao ? undefined : { background: 'var(--surface-2)', color: 'var(--muted)' }}><Icone n={icone} /></span>
      <span className="corpo"><span className="nome">{titulo}</span><span className="sub">{sub}</span></span>
    </button>
  );
  return (
    <Folha titulo="Registrar" onFechar={fechar}>
      {item('camera', 'Foto do prato', 'Chega na Fase 3')}
      {item('busca', 'Buscar alimento', 'Digite o nome', () => { fecharTudo(); setAba('comida'); pedirFocoBusca(); })}
      {item('repetir', 'Repetir refeição', 'De ontem ou salva por você', () => trocar({ k: 'repetir' }))}
      {item('barras', 'Código de barras', 'Chega na Fase 5')}
      {item('raio', 'Só calorias', 'Registro rápido, vale como estimativa', () => trocar({ k: 'rapido' }))}
      <button className="btn-texto" style={{ marginTop: '0.5rem' }} onClick={() => abrir({ k: 'custom' })}>Cadastrar alimento pelo rótulo</button>
    </Folha>
  );
}

export function RapidoFolha({ refeicaoInicial, editarId }: { refeicaoInicial?: Refeicao | undefined; editarId?: string | undefined }) {
  const { fechar, fecharTudo, dia, toast, vibrar } = useApp();
  const reg = useLiveQuery(() => (editarId ? db.registros.get(editarId) : undefined), [editarId]);
  const [kcal, setKcal] = useState('');
  const [nome, setNome] = useState('');
  const [refeicao, setRefeicao] = useState<Refeicao>(refeicaoInicial ?? refeicaoPorHora());
  const [carregado, setCarregado] = useState(false);
  if (reg && !carregado) { setCarregado(true); setKcal(String(reg.k ?? '')); setNome(reg.nome === 'Só calorias' ? '' : reg.nome); setRefeicao(reg.refeicao); }
  const k = lerNumero(kcal);
  const ok = k !== null && k > 0 && k <= 5000;
  const salvar = async () => {
    if (!ok) return;
    const novo = criarRegistroRapido(k, nome, { dia: reg?.dia ?? dia, ts: reg?.ts ?? Date.now(), refeicao });
    const final = reg ? { ...novo, id: reg.id } : novo;
    await adicionarRegistro(final);
    vibrar(18);
    fecharTudo();
    toast(`Adicionado: ${final.nome} · ${final.k} kcal`, async () => { if (reg) await adicionarRegistro(reg); else await removerRegistro(final.id); });
  };
  return (
    <Folha titulo="Só calorias" onFechar={fechar}>
      <p className="suave" style={{ marginBottom: '1rem' }}>Para quando você só sabe o número. Entra como estimativa, com margem de 25%.</p>
      <label className="campo"><span>Calorias (kcal)</span>
        <input className="input grande" inputMode="numeric" autoFocus aria-label="Calorias" value={kcal} onChange={(e) => setKcal(e.target.value)} />
      </label>
      <label className="campo" style={{ marginTop: '1rem' }}><span>Nome (opcional)</span>
        <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="ex.: pizza na casa da Ana" />
      </label>
      <p className="rotulo" style={{ margin: '1rem 0 0.5rem' }}>Refeição</p>
      <Chips rolagem valor={refeicao} onChange={setRefeicao} opcoes={ORDEM_REFEICAO.map((r) => ({ v: r, l: NOME_REFEICAO[r] }))} />
      <div style={{ display: 'grid', gap: '0.6rem', marginTop: '1.25rem' }}>
        <button className="btn" disabled={!ok} onClick={() => void salvar()}>{reg ? 'Salvar' : 'Adicionar'}</button>
        {reg && <button className="btn perigo" onClick={async () => { await removerRegistro(reg.id); fecharTudo(); toast(`Removido: ${reg.nome}`, () => void adicionarRegistro(reg)); }}><Icone n="lixo" /> Excluir</button>}
      </div>
    </Folha>
  );
}

export function RepetirFolha({ refeicaoInicial }: { refeicaoInicial?: Refeicao | undefined }) {
  const { fechar, fecharTudo, dia, toast, vibrar } = useApp();
  const ontem = addDias(dia, -1);
  const regsOntem = useLiveQuery(() => db.registros.where('dia').equals(ontem).toArray(), [ontem]);
  const salvas = useLiveQuery(() => db.refeicoes.orderBy('ts').reverse().toArray(), []);
  const grupos = regsOntem ? [...porRefeicao(regsOntem).entries()] : [];
  const alvo = refeicaoInicial ?? refeicaoPorHora();

  const repetirOntem = async (r: Refeicao) => {
    const ids = await repetirRefeicao(ontem, r, dia);
    vibrar(18); fecharTudo();
    toast(`${NOME_REFEICAO[r]} de ontem repetido`, () => void desfazerIds(ids));
  };
  const usarSalva = async (id: string) => {
    const s = await db.refeicoes.get(id);
    if (!s) return;
    const ids = await registrarItens(s.itens, { dia, refeicao: alvo });
    vibrar(18); fecharTudo();
    toast(`${s.nome} adicionado`, () => void desfazerIds(ids));
  };
  return (
    <Folha titulo="Repetir refeição" onFechar={fechar}>
      <p className="rotulo">De ontem</p>
      {grupos.length === 0 && <p className="vazio">Ontem não tem nada registrado.</p>}
      {grupos.map(([r, regs]) => {
        const t = totais(regs);
        return (
          <button key={r} className="linha" onClick={() => void repetirOntem(r)}>
            <span className="corpo"><span className="nome">{NOME_REFEICAO[r]}</span><span className="sub">{regs.length} {regs.length === 1 ? 'item' : 'itens'}: {regs.map((x) => x.nome).join(', ')}</span></span>
            <span className="valor">{fmt(t.k)} kcal</span>
          </button>
        );
      })}
      <p className="rotulo" style={{ marginTop: '1.25rem' }}>Refeições salvas</p>
      {salvas && salvas.length === 0 && <p className="vazio">Você ainda não salvou nenhuma. Na tela Hoje, toque em "Salvar" ao lado de uma refeição.</p>}
      {salvas?.map((s) => {
        const t = totais(s.itens);
        return (
          <div key={s.id} className="linha">
            <button className="corpo" style={{ textAlign: 'left' }} onClick={() => void usarSalva(s.id)}>
              <span className="nome" style={{ display: 'block', fontWeight: 600 }}>{s.nome}</span>
              <span className="sub">{s.itens.length} itens · {fmt(t.k)} kcal · entra como {NOME_REFEICAO[alvo].toLowerCase()}</span>
            </button>
            <button className="icone-btn" aria-label={`Apagar ${s.nome}`} onClick={async () => { await db.refeicoes.delete(s.id); toast(`Apagada: ${s.nome}`, () => void db.refeicoes.put(s)); }}><Icone n="lixo" /></button>
          </div>
        );
      })}
    </Folha>
  );
}

export function SalvarRefFolha({ refeicao }: { refeicao: Refeicao }) {
  const { fechar, dia, toast } = useApp();
  const [nome, setNome] = useState(NOME_REFEICAO[refeicao]);
  return (
    <Folha titulo="Salvar refeição" onFechar={fechar}>
      <p className="suave" style={{ marginBottom: '1rem' }}>Depois é só repetir com 1 toque.</p>
      <label className="campo"><span>Nome</span><input className="input" autoFocus value={nome} onChange={(e) => setNome(e.target.value)} /></label>
      <button className="btn" style={{ marginTop: '1.25rem' }} onClick={async () => {
        const regs = await db.registros.where('dia').equals(dia).filter((r) => r.refeicao === refeicao).sortBy('ts');
        await salvarRefeicao(nome, regs);
        fechar(); toast('Refeição salva');
      }}>Salvar</button>
    </Folha>
  );
}

export function CustomFolha({ nomeInicial }: { nomeInicial?: string | undefined }) {
  const { fechar, trocar } = useApp();
  const [nome, setNome] = useState(nomeInicial ?? '');
  const [unidade, setUnidade] = useState<'g' | 'ml'>('g');
  const [v, setV] = useState({ k: '', p: '', c: '', l: '', porcao: '' });
  const k = lerNumero(v.k);
  const n = (s: string) => (s.trim() === '' ? null : lerNumero(s));
  const invalido = (s: string) => s.trim() !== '' && lerNumero(s) === null;
  const ok = nome.trim().length > 1 && k !== null && k >= 0 && k <= 950 && !invalido(v.p) && !invalido(v.c) && !invalido(v.l) && !invalido(v.porcao);
  const campo = (rot: string, chave: keyof typeof v, obrig = false) => (
    <label className="campo"><span>{rot}{obrig ? '' : ' (opcional)'}</span>
      <input className="input" inputMode="decimal" value={v[chave]} onChange={(e) => setV({ ...v, [chave]: e.target.value })} />
    </label>
  );
  return (
    <Folha titulo="Cadastrar pelo rótulo" onFechar={fechar}>
      <p className="suave" style={{ marginBottom: '1rem' }}>Copie os valores da tabela nutricional, sempre por 100 {unidade}. Fica salvo só no seu celular.</p>
      <label className="campo"><span>Nome</span><input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="ex.: Granola da marca X" /></label>
      <div style={{ margin: '1rem 0' }}>
        <Chips valor={unidade} onChange={setUnidade} opcoes={[{ v: 'g', l: 'por 100 g' }, { v: 'ml', l: 'por 100 ml' }]} />
      </div>
      <div style={{ display: 'grid', gap: '0.75rem', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ gridColumn: '1 / -1' }}>{campo('Calorias (kcal)', 'k', true)}</div>
        {campo('Proteína (g)', 'p')}{campo('Carboidrato (g)', 'c')}{campo('Gordura (g)', 'l')}{campo(`Porção do rótulo (${unidade})`, 'porcao')}
      </div>
      <button className="btn" style={{ marginTop: '1.25rem' }} disabled={!ok} onClick={async () => {
        const id = `u:${novoId()}`;
        await db.alimentosCustom.put({ id, nome: nome.trim(), unidade, k: k!, p: n(v.p), l: n(v.l), c: n(v.c), porcaoG: n(v.porcao), fonte: 'rotulo', ts: Date.now() });
        trocar({ k: 'qtd', key: id });
      }}>Salvar e usar</button>
    </Folha>
  );
}
