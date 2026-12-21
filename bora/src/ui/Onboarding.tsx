import { useMemo, useState } from 'react';
import { calcularMetas, fmtKg, type Metas } from '../domain/nutrition.ts';
import { AVISO_PROFISSIONAL, avaliarSeguranca, avisosHabitos, ORIENTACAO_SEM_CALORIAS } from '../domain/safety.ts';
import type { Alcool, Atividade, Experiencia, LocalTreino, Objetivo, Perfil, Sexo } from '../domain/types.ts';
import { Icone, fmt, lerNumero } from './ui.tsx';

type Form = Omit<Perfil, 'id' | 'criadoEm'>;

export const FORM_VAZIO: Form = {
  objetivo: 'perder', sexo: 'F', idade: 30, alturaCm: 165, pesoKg: 70, atividade: 'leve', experiencia: 'iniciante',
  diasTreino: 3, local: 'academia', restricoes: [], naoGosto: '', lesoes: [],
  condicoes: { gestante: false, lactante: false, transtornoAlimentar: false, doencaDieta: false },
  habitos: { alcool: 'nao', fuma: false },
  ajustePct: null, metaKcalManual: null, metaProtManual: null, metaAguaMl: null, semCalorias: false,
};

const OBJ: { v: Objetivo; l: string; d: string }[] = [
  { v: 'perder', l: 'Perder gordura', d: 'Comer um pouco menos do que gasto, sem exagero' },
  { v: 'manter', l: 'Manter o peso', d: 'Ficar bem e ganhar condicionamento' },
  { v: 'ganhar', l: 'Ganhar massa', d: 'Comer um pouco mais do que gasto' },
];
const ATIV: { v: Atividade; l: string; d: string }[] = [
  { v: 'sedentario', l: 'Quase parado', d: 'Trabalho sentado, pouco exercício' },
  { v: 'leve', l: 'Leve', d: 'Me mexo um pouco, 1 a 3 dias de exercício' },
  { v: 'moderado', l: 'Moderado', d: '3 a 5 dias de exercício na semana' },
  { v: 'intenso', l: 'Intenso', d: '6 a 7 dias de exercício' },
  { v: 'muito', l: 'Muito intenso', d: 'Trabalho braçal e treino pesado' },
];
const EXP: { v: Experiencia; l: string; d: string }[] = [
  { v: 'iniciante', l: 'Iniciante', d: 'Nunca treinei ou parei há muito tempo' },
  { v: 'intermediario', l: 'Intermediário', d: 'Treino há mais de 6 meses' },
  { v: 'avancado', l: 'Avançado', d: 'Treino firme há mais de 2 anos' },
];
const LOCAL: { v: LocalTreino; l: string }[] = [
  { v: 'academia', l: 'Academia' },
  { v: 'halteres', l: 'Halteres em casa' },
  { v: 'corpo', l: 'Peso do corpo' },
];
const RESTR = ['vegetariano', 'vegano', 'sem lactose', 'sem glúten', 'sem porco', 'sem frutos do mar'];
const LESOES = ['joelho', 'ombro', 'lombar', 'punho', 'tornozelo', 'quadril', 'pescoço'];
const ALCOOL: { v: Alcool; l: string; d: string }[] = [
  { v: 'nao', l: 'Não bebo', d: '' },
  { v: 'social', l: 'De vez em quando', d: 'Fim de semana ou ocasiões' },
  { v: 'frequente', l: 'Com frequência', d: 'Vários dias por semana' },
];

type Passo =
  | 'boas-vindas' | 'objetivo' | 'sexo' | 'idade' | 'altura' | 'peso' | 'atividade' | 'experiencia' | 'dias' | 'local'
  | 'restricoes' | 'lesoes' | 'alcool' | 'fumo' | 'saude' | 'plano';

export function Onboarding({ inicial, onConcluir, onCancelar }: {
  inicial?: Form;
  onConcluir: (f: Form) => void | Promise<void>;
  onCancelar?: () => void;
}) {
  const [f, setF] = useState<Form>(inicial ?? FORM_VAZIO);
  const [i, setI] = useState(inicial ? 1 : 0);
  const [txt, setTxt] = useState({ idade: String(f.idade), altura: String(f.alturaCm), peso: fmt(f.pesoKg, 1) });
  const passos: Passo[] = useMemo(
    () => ['boas-vindas', 'objetivo', 'sexo', 'idade', 'altura', 'peso', 'atividade', 'experiencia', 'dias', 'local', 'restricoes', 'lesoes', 'alcool', 'fumo', 'saude', 'plano'],
    [],
  );
  const passo = passos[i]!;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const prox = () => setI((n) => Math.min(passos.length - 1, n + 1));
  const volta = () => (i > 0 ? setI(i - 1) : onCancelar?.());

  const idadeN = lerNumero(txt.idade);
  const alturaN = lerNumero(txt.altura);
  const pesoN = lerNumero(txt.peso);
  const valido: Record<string, boolean> = {
    idade: idadeN !== null && idadeN >= 10 && idadeN <= 100,
    altura: alturaN !== null && alturaN >= 120 && alturaN <= 230,
    peso: pesoN !== null && pesoN >= 30 && pesoN <= 300,
  };

  const metas = useMemo(() => calcularMetas(f), [f]);
  const seg = useMemo(() => avaliarSeguranca(f), [f]);

  const escolher = <T,>(campo: keyof Form, v: T) => { setF((x) => ({ ...x, [campo]: v })); setTimeout(prox, 120); };

  const toggle = (campo: 'restricoes' | 'lesoes', v: string) =>
    setF((x) => ({ ...x, [campo]: x[campo].includes(v) ? x[campo].filter((y) => y !== v) : [...x[campo], v] }));

  const progresso = (i / (passos.length - 1)) * 100;

  return (
    <div className="onb">
      {passo !== 'boas-vindas' && (
        <div className="cab">
          <button className="icone-btn" onClick={volta} aria-label="Voltar"><Icone n="voltar" /></button>
          <div className="prog" role="progressbar" aria-valuenow={Math.round(progresso)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso"><i style={{ width: `${progresso}%` }} /></div>
        </div>
      )}
      <div className="corpo">
        {passo === 'boas-vindas' && (
          <div style={{ paddingTop: '18dvh' }}>
            <p className="display xl acc" style={{ fontSize: '5.5rem' }}>Bora.</p>
            <h1 style={{ marginTop: '1.5rem' }}>Treino e comida num lugar só.</h1>
            <p className="suave">São 2 minutos de perguntas. Tudo fica guardado só no seu celular. Sem login, sem internet, sem mensalidade.</p>
          </div>
        )}
        {passo === 'objetivo' && (
          <>
            <h1>Qual é o seu objetivo?</h1>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {OBJ.map((o) => (
                <button key={o.v} className="opcao" aria-pressed={f.objetivo === o.v} onClick={() => escolher('objetivo', o.v)}>{o.l}<small>{o.d}</small></button>
              ))}
            </div>
          </>
        )}
        {passo === 'sexo' && (
          <>
            <h1>Qual sexo usar no cálculo?</h1>
            <p className="suave">Só entra na fórmula do gasto de energia do corpo.</p>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {([['F', 'Feminino'], ['M', 'Masculino']] as [Sexo, string][]).map(([v, l]) => (
                <button key={v} className="opcao" aria-pressed={f.sexo === v} onClick={() => escolher('sexo', v)}>{l}</button>
              ))}
            </div>
          </>
        )}
        {passo === 'idade' && (
          <>
            <h1>Quantos anos você tem?</h1>
            <input className="input grande" inputMode="numeric" aria-label="Idade em anos" value={txt.idade} onChange={(e) => setTxt({ ...txt, idade: e.target.value })} />
            {idadeN !== null && idadeN < 18 && <p className="aviso" style={{ marginTop: '1rem' }}>Para menores de 18 anos o Bora não calcula meta de calorias. Você vai usar o modo sem calorias.</p>}
          </>
        )}
        {passo === 'altura' && (
          <>
            <h1>Qual é a sua altura?</h1>
            <input className="input grande" inputMode="numeric" aria-label="Altura em centímetros" value={txt.altura} onChange={(e) => setTxt({ ...txt, altura: e.target.value })} />
            <p className="suave" style={{ textAlign: 'center', marginTop: '0.5rem' }}>em centímetros (ex.: 168)</p>
          </>
        )}
        {passo === 'peso' && (
          <>
            <h1>Quanto você pesa hoje?</h1>
            <input className="input grande" inputMode="decimal" aria-label="Peso em quilos" value={txt.peso} onChange={(e) => setTxt({ ...txt, peso: e.target.value })} />
            <p className="suave" style={{ textAlign: 'center', marginTop: '0.5rem' }}>em kg, pode usar vírgula (ex.: 72,5)</p>
          </>
        )}
        {passo === 'atividade' && (
          <>
            <h1>Como é o seu dia a dia?</h1>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {ATIV.map((o) => <button key={o.v} className="opcao" aria-pressed={f.atividade === o.v} onClick={() => escolher('atividade', o.v)}>{o.l}<small>{o.d}</small></button>)}
            </div>
          </>
        )}
        {passo === 'experiencia' && (
          <>
            <h1>Qual a sua experiência com treino?</h1>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {EXP.map((o) => <button key={o.v} className="opcao" aria-pressed={f.experiencia === o.v} onClick={() => escolher('experiencia', o.v)}>{o.l}<small>{o.d}</small></button>)}
            </div>
          </>
        )}
        {passo === 'dias' && (
          <>
            <h1>Quantos dias por semana você treina?</h1>
            <div className="chips" style={{ marginTop: '1.25rem' }}>
              {[2, 3, 4, 5, 6].map((n) => (
                <button key={n} className="chip" style={{ minWidth: '4rem', justifyContent: 'center', fontSize: '1.5rem', minHeight: '4rem' }} aria-pressed={f.diasTreino === n} onClick={() => escolher('diasTreino', n)}>{n}</button>
              ))}
            </div>
          </>
        )}
        {passo === 'local' && (
          <>
            <h1>Onde você vai treinar?</h1>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {LOCAL.map((o) => <button key={o.v} className="opcao" aria-pressed={f.local === o.v} onClick={() => escolher('local', o.v)}>{o.l}</button>)}
            </div>
          </>
        )}
        {passo === 'restricoes' && (
          <>
            <h1>Alguma restrição na comida?</h1>
            <p className="suave">Marque o que valer. Pode não marcar nada.</p>
            <div className="chips" style={{ margin: '1.25rem 0' }}>
              {RESTR.map((r) => <button key={r} className="chip" aria-pressed={f.restricoes.includes(r)} onClick={() => toggle('restricoes', r)}>{r}</button>)}
            </div>
            <label className="campo"><span>O que você não gosta de comer? (opcional)</span>
              <input className="input" value={f.naoGosto} onChange={(e) => set('naoGosto', e.target.value)} placeholder="ex.: fígado, jiló" />
            </label>
          </>
        )}
        {passo === 'lesoes' && (
          <>
            <h1>Alguma lesão ou dor?</h1>
            <p className="suave">Vamos evitar exercícios que forcem essas partes.</p>
            <div className="chips" style={{ margin: '1.25rem 0' }}>
              {LESOES.map((r) => <button key={r} className="chip" aria-pressed={f.lesoes.includes(r)} onClick={() => toggle('lesoes', r)}>{r}</button>)}
            </div>
          </>
        )}
        {passo === 'alcool' && (
          <>
            <h1>Você bebe álcool?</h1>
            <p className="suave">Isso não muda a sua meta. Serve para as dicas e avisos de saúde.</p>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {ALCOOL.map((o) => (
                <button key={o.v} className="opcao" aria-pressed={f.habitos.alcool === o.v} onClick={() => { setF((x) => ({ ...x, habitos: { ...x.habitos, alcool: o.v } })); setTimeout(prox, 120); }}>{o.l}{o.d && <small>{o.d}</small>}</button>
              ))}
            </div>
          </>
        )}
        {passo === 'fumo' && (
          <>
            <h1>Você fuma?</h1>
            <p className="suave">Cigarro comum, eletrônico ou outro. Isso não muda a sua meta de calorias.</p>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {([[false, 'Não fumo'], [true, 'Fumo']] as [boolean, string][]).map(([v, l]) => (
                <button key={l} className="opcao" aria-pressed={f.habitos.fuma === v} onClick={() => { setF((x) => ({ ...x, habitos: { ...x.habitos, fuma: v } })); setTimeout(prox, 120); }}>{l}</button>
              ))}
            </div>
          </>
        )}
        {passo === 'saude' && (
          <>
            <h1>Algum destes casos vale para você?</h1>
            <p className="suave">Para cuidar de você com segurança. Nada disso sai do seu celular.</p>
            <div className="opcoes" style={{ marginTop: '1.25rem' }}>
              {f.sexo === 'F' && (
                <>
                  <button className="opcao" aria-pressed={f.condicoes.gestante} onClick={() => setF((x) => ({ ...x, condicoes: { ...x.condicoes, gestante: !x.condicoes.gestante } }))}>Estou grávida</button>
                  <button className="opcao" aria-pressed={f.condicoes.lactante} onClick={() => setF((x) => ({ ...x, condicoes: { ...x.condicoes, lactante: !x.condicoes.lactante } }))}>Estou amamentando</button>
                </>
              )}
              <button className="opcao" aria-pressed={f.condicoes.transtornoAlimentar} onClick={() => setF((x) => ({ ...x, condicoes: { ...x.condicoes, transtornoAlimentar: !x.condicoes.transtornoAlimentar } }))}>Tenho ou já tive transtorno alimentar</button>
              <button className="opcao" aria-pressed={f.condicoes.doencaDieta} onClick={() => setF((x) => ({ ...x, condicoes: { ...x.condicoes, doencaDieta: !x.condicoes.doencaDieta } }))}>Tenho doença que afeta a dieta<small>Por exemplo diabetes ou doença renal</small></button>
            </div>
            <p className="suave" style={{ marginTop: '1rem' }}>Se nenhum se aplica, é só continuar.</p>
          </>
        )}
        {passo === 'plano' && <Plano f={f} metas={metas} motivos={seg.motivos} />}
      </div>
      <div className="rodape">
        {passo === 'boas-vindas' && <button className="btn" onClick={prox}>Começar</button>}
        {(passo === 'idade' || passo === 'altura' || passo === 'peso') && (
          <button
            className="btn"
            disabled={!valido[passo]}
            onClick={() => {
              if (passo === 'idade') set('idade', Math.round(idadeN!));
              if (passo === 'altura') set('alturaCm', Math.round(alturaN!));
              if (passo === 'peso') set('pesoKg', Math.round(pesoN! * 10) / 10);
              prox();
            }}
          >
            Continuar
          </button>
        )}
        {(passo === 'restricoes' || passo === 'lesoes' || passo === 'saude') && <button className="btn" onClick={prox}>Continuar</button>}
        {passo === 'plano' && <button className="btn" onClick={() => void onConcluir(f)}>Começar a usar</button>}
      </div>
    </div>
  );
}

function Plano({ f, metas, motivos }: { f: Form; metas: Metas; motivos: string[] }) {
  const habitos = avisosHabitos(f.habitos);
  if (metas.semCalorias) {
    return (
      <>
        <h1>Seu plano: sem contar calorias</h1>
        <div className="aviso" style={{ margin: '1rem 0' }}>
          {motivos.map((m) => <p key={m}>{m}</p>)}
        </div>
        <p>{ORIENTACAO_SEM_CALORIAS}</p>
        <p className="suave" style={{ marginTop: '1rem' }}>Treino: {f.diasTreino} dias por semana, {f.local === 'academia' ? 'na academia' : f.local === 'halteres' ? 'com halteres em casa' : 'com o peso do corpo'}.</p>
        {habitos.map((h) => <p key={h} className="aviso" style={{ marginTop: '0.75rem' }}>{h}</p>)}
        <p className="suave" style={{ marginTop: '1rem' }}>{AVISO_PROFISSIONAL}</p>
      </>
    );
  }
  const obj = f.objetivo === 'perder' ? 'perder gordura' : f.objetivo === 'ganhar' ? 'ganhar massa' : 'manter o peso';
  const dif = metas.ajusteKcal;
  return (
    <>
      <h1>Seu plano está pronto</h1>
      <p className="display xl acc" style={{ marginTop: '1rem' }}>{fmt(metas.kcal ?? 0)}</p>
      <p className="rotulo" style={{ marginBottom: '1rem' }}>kcal por dia</p>
      <table className="tabela">
        <tbody>
          <tr><td>Proteína</td><td>{metas.protG} g</td></tr>
          <tr><td>Carboidrato</td><td>{metas.carbG} g</td></tr>
          <tr><td>Gordura</td><td>{metas.gordG} g</td></tr>
          <tr><td>Água</td><td>{fmt(metas.aguaMl / 1000, 1)} L</td></tr>
        </tbody>
      </table>
      <p style={{ marginTop: '1rem' }}>
        Seu corpo gasta uns <b>{fmt(metas.tdee)} kcal</b> por dia, contando o seu dia a dia. Para {obj}, a meta fica em{' '}
        {dif === 0 ? 'igual ao gasto' : dif < 0 ? `${fmt(-dif)} kcal abaixo do gasto` : `${fmt(dif)} kcal acima do gasto`}
        {metas.variacaoSemanalKg !== 0 && <>, o que dá em torno de <b>{fmtKg(Math.abs(metas.variacaoSemanalKg))} kg por semana</b> (é uma estimativa)</>}.
      </p>
      <p className="suave" style={{ marginTop: '0.5rem' }}>A proteína ajuda a manter e ganhar músculo. Tudo isso você pode ajustar depois.</p>
      {metas.avisos.map((a) => <p key={a} className="aviso" style={{ marginTop: '0.75rem' }}>{a}</p>)}
      {habitos.map((h) => <p key={h} className="aviso" style={{ marginTop: '0.75rem' }}>{h}</p>)}
      <p className="suave pequeno" style={{ marginTop: '1rem' }}>{AVISO_PROFISSIONAL}</p>
    </>
  );
}
