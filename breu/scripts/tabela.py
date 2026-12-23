"""Atualiza em docs/FASES.md o nome e a ideia das fases que já têm JSON."""
import json, pathlib, re

raiz = pathlib.Path(__file__).resolve().parent.parent
doc = raiz / 'docs' / 'FASES.md'
linhas = doc.read_text().split('\n')
for arq in sorted((raiz / 'src' / 'levels').glob('*.json')):
    f = json.loads(arq.read_text())
    for i, linha in enumerate(linhas):
        if re.match(rf"\| {f['id']} \|", linha):
            c = linha.split('|')
            c[2], c[3] = f" {f['nome']['pt']} ", f" {f['ideia']['pt']} "
            linhas[i] = '|'.join(c)
texto = '\n'.join(linhas)
doc.write_text(texto)
nomes, ideias = zip(*[(c[2].strip(), c[3].strip()) for c in (l.split('|') for l in linhas if re.match(r'\| \d+ \|', l))])
print(len(nomes), 'fases;', len(nomes) - len(set(nomes)), 'nomes repetidos;', len(ideias) - len(set(ideias)), 'ideias repetidas')
