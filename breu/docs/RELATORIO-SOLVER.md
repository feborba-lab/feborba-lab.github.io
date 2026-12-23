# Relatório do solucionador

Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).

| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | Soleira | 6 | 90 | 0 | 17 | vaga | ok |
| 2 | Olhos no corredor | 5 | 68 | 0 | 18 | caixa | ok |
| 3 | O que o escuro guarda | 6 | 129 | 0 | 20 | vaga | ok |
| 4 | Não olhe | 5 | 55 | 0 | 47 | vaga | ok |
| 5 | O número | 4 | 26 | 0 | 0 | numero | ok |
| 6 | Asas | 6 | 87 | 6 | 0 | vaga | ok |
| 7 | Anteparo | 6 | 81 | 0 | 13 | caixa | ok |
| 8 | Asa e olho | 7 | 140 | 7 | 57 | vaga | ok |
| 9 | O peso já estava lá | 5 | 35 | 0 | 0 | placa, vaga | ok |
| 10 | Sombra da caixa | 8 | 337 | 0 | 17 | sombra, vaga | ok |
