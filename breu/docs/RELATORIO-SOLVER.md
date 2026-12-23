# Relatório do solucionador

Gerado por `npm run solve`. "Becos": posições vivas de onde não dá mais para vencer (o jogador precisa desfazer).

| Fase | Nome | Passos mínimos | Estados | Becos | Ações mortais | Sem isto é impossível | Situação |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | Soleira | 8 | 301 | 0 | 44 | vaga | ok |
| 2 | Vá na frente | 15 | 253 | 0 | 35 | vaga | ok |
| 3 | O que o escuro guarda | 7 | 426 | 0 | 44 | vaga | ok |
| 4 | Parede de dia | 8 | 228 | 0 | 45 | vaga, duplas | ok |
| 5 | Meio a meio | 13 | 216 | 0 | 13 | duplas, vaga | ok |
| 6 | A caixa | 11 | 3280 | 1428 | 39 | caixa | ok |
| 7 | Duas metades | 7 | 1576 | 493 | 186 | caixa, vaga | ok |
| 8 | Claraboia | 19 | 542 | 0 | 937 | respiro | ok |
| 9 | Peso | 7 | 1741 | 1144 | 0 | placa, caixa | ok |
| 10 | Sombra da caixa | 8 | 337 | 0 | 17 | sombra, vaga | ok |
