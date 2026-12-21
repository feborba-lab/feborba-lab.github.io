# Fonte dos dados de alimentos

**Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição revisada e ampliada.**
NEPA – Núcleo de Estudos e Pesquisas em Alimentação, UNICAMP, Campinas-SP, 2011.
PDF oficial: https://www.cfn.org.br/wp-content/uploads/2017/03/taco_4_edicao_ampliada_e_revisada.pdf
O documento autoriza: "Reprodução parcial ou total permitida, desde que citada a fonte".

`taco4.json` é a conversão do PDF para JSON feita por github.com/IgorFZ/taco-br (código sob licença MIT),
copiada sem alterações. Os valores continuam sendo da TACO/NEPA-UNICAMP.

## Conferência feita antes de usar
`scripts/verify_taco.py` baixa o PDF oficial, lê a Tabela 1 e compara com o JSON:
- 20 alimentos sorteados (semente fixa 42): 20 de 20 idênticos (umidade, kcal, kJ, proteína, lipídeos,
  colesterol, carboidrato, fibra e cinzas).
- Todos os 582 alimentos que o leitor de PDF conseguiu ler: 575 idênticos. Os 7 restantes divergem só
  porque células vazias no PDF deslocam as colunas no leitor (ex.: croquete sem fibra) ou porque a linha
  tem nota de rodapé (Cana, aguardente: conferido à mão, 216 kcal, igual ao PDF).
