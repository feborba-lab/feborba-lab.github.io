import json, re, random, sys
base='/tmp/claude-0/s/939031492689/scratchpad/dl/'
d=json.load(open(base+'taco-br/data/taco4.json'))
lines=open(base+'taco.txt',encoding='utf-8').read().split('\n')
# Table 1 lines: number, description, then numeric tokens (value, Tr, NA, *)
rows={}
pat=re.compile(r'^\s{1,6}(\d{1,3})\s{2,}(.+?)\s{2,}(.*)$')
for i,l in enumerate(lines[1100:2700],1100):
    m=pat.match(l)
    if m:
        toks=m.group(3).split()
        if len(toks)>=9 and all(re.fullmatch(r'[\d.,]+|Tr|NA|\*|\d+,\d+\*?',t) for t in toks[:9]) and int(m.group(1)) not in rows:
            rows[int(m.group(1))]=(m.group(2).strip(),toks)
print('parsed rows from PDF:',len(rows))
def num(t):
    if t in('Tr','NA','*'): return None
    return float(t.replace(',','.').rstrip('*'))
random.seed(42)
ids=sorted(random.sample([a['id'] for a in d['alimentos']],20))
bad=0
for a in d['alimentos']:
    if a['id'] not in ids: continue
    desc,t=rows.get(a['id'],(None,None))
    c=a['composicao_centesimal']
    exp=[c['umidade_percent'],c['energia_kcal'],c['energia_kj'],c['proteina_g'],c['lipideos_g'],c['colesterol_mg'],c['carboidrato_g'],c['fibra_alimentar_g'],c['cinzas_g']]
    got=[num(x) for x in t[:9]] if t else None
    ok = got is not None and all((e is None and g is None) or (e is not None and g is not None and abs(e-g)<1e-6) for e,g in zip(exp,got)) and desc==a['descricao']
    if not ok: bad+=1
    print('OK ' if ok else 'ERR', a['id'], a['descricao'][:45], '| kcal',c['energia_kcal'],'P',c['proteina_g'],'G',c['lipideos_g'],'C',c['carboidrato_g'], '' if ok else f'| PDF:{desc} {t[:9] if t else None}')
print('divergentes:',bad,'de',len(ids))
# global check across ALL foods that parsed
tot=mis=0
for a in d['alimentos']:
    if a['id'] in rows:
        c=a['composicao_centesimal']; t=rows[a['id']][1]
        exp=[c['umidade_percent'],c['energia_kcal'],c['energia_kj'],c['proteina_g'],c['lipideos_g'],c['colesterol_mg'],c['carboidrato_g'],c['fibra_alimentar_g'],c['cinzas_g']]
        got=[num(x) for x in t[:9]]
        tot+=1
        if not all((e is None and g is None) or (e is not None and g is not None and abs(e-g)<1e-6) for e,g in zip(exp,got)): mis+=1
print('conferência total (macros) JSON x PDF:',tot,'alimentos comparados,',mis,'divergentes')
print('--- detalhe das divergências ---')
for a in d['alimentos']:
    if a['id'] in rows:
        c=a['composicao_centesimal']; desc,t=rows[a['id']]
        exp=[c['umidade_percent'],c['energia_kcal'],c['energia_kj'],c['proteina_g'],c['lipideos_g'],c['colesterol_mg'],c['carboidrato_g'],c['fibra_alimentar_g'],c['cinzas_g']]
        got=[num(x) for x in t[:9]]
        if not all((e is None and g is None) or (e is not None and g is not None and abs(e-g)<1e-6) for e,g in zip(exp,got)):
            print(a['id'],a['descricao'],'\n  JSON',exp,'\n  PDF ',got,'|',desc)
