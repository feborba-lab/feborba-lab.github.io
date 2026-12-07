---
name: "ploomes-editar-campos-e-modelos"
description: "Use ao alterar pela API do Ploomes fórmulas de campos, ocultar campo, valor padrão, vínculos de campo ou o HTML de modelos de proposta/documento."
---

# Editar campos e modelos do Ploomes pela API

## Regra principal: rota do campo
- **Para alterar um campo, use `PATCH https://api2.ploomes.com/Fields/{Key}`**, por exemplo `/Fields/quote_XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`.
- **Não use `PATCH /Fields({Id})`.** Ela devolve 401 "You do not have permission to access this resource", até para usuário Administrador e até para um Id que não existe. Esse 401 não é falta de permissão: é a rota errada. Não peça ao usuário para trocar chave nem criar usuário.
- `PUT /Fields(...)` dá 405. `PATCH /Forms(...)` também dá 401.
- A leitura continua por `GET /Fields?$filter=EntityId+eq+7&$expand=FormulaVariables`. O `$expand=Formula` não existe.

## Onde fica cada coisa no campo
- Fórmula: `InternalFormula`.
- Ocultar campo: `FieldHideFormula`.
- Desabilitar campo: `FieldDisableFormula`.
- Valor padrão de campo developer (TypeId 22, cabeçalho HTML): `DefaultBigStringValue`.
- Vínculo de campo de Documento com campo de Proposta: `OriginFieldKey` (a chave do campo da proposta) e `OriginFieldFieldPathId: 116`.

## FormulaVariables
- Cada `[Proposta.Nome do campo]` usado na fórmula ou no ocultar precisa de uma variável:
```json
{"VariableTypeId":3,"FieldKey":"<chave do campo editado>","VariableName":"Proposta.<Nome>","VariableFieldKey":"<chave do campo referenciado>","DefaultValue":"0","Required":false,"FieldPathId":56,"IsFieldHideVariable":false,"IsFieldDisableVariable":false}
```
- As variáveis do ocultar campo usam `IsFieldHideVariable: true`.
- O PATCH **substitui a coleção inteira**. Mande sempre a lista completa, com as variáveis da fórmula **e** as do ocultar campo. Se mandar só a fórmula nova, as variáveis do ocultar se perdem.
- Monte a lista lendo os `[Proposta.X]` dos textos e resolvendo cada nome para a chave pelo GET de campos. O nome tem que ser único: se houver mais de um, pare e pergunte.

## Modelos (HTML)
- Proposta, venda e documento ficam em `DocumentTemplates`. Leia com `GET /DocumentTemplates?$filter=Id+eq+<id>&$expand=*`.
- O HTML fica em `Pages[n].BodySourceCode`. Um documento pode ter mais de uma página (`Ordination` 0, 1, …).
- Para gravar, use `PATCH /DocumentTemplates(<id>)` com `{"Pages":[...]}`. Mande **todas** as páginas, copiando os objetos lidos (sem `ViewUserId`) e trocando só o `BodySourceCode` da página alterada.
- Campos ocultos no fim do HTML (`<span style="display:none" wrapper-field="true">…`) fazem o campo aparecer no formulário do modelo.

## Procedimento obrigatório
1. Confirme a conta com `GET /Account?$select=Id,Name`.
2. **Backup antes de gravar.** Salve na pasta do projeto o JSON dos campos (com FormulaVariables) e os templates, mais o HTML de cada página.
3. Compare o HTML novo com o atual (diff por tag). Se o atual tiver mudanças manuais que o novo não tem, preserve essas mudanças.
4. Grave um item, releia e confira. Só então grave o resto.
5. Depois de gravar tudo, releia cada campo e cada modelo e compare com o que foi enviado.
6. Grave os campos antes dos HTMLs que os exibem. Se inverter, o documento sai em branco.
7. Avise que as fórmulas só recalculam quando a proposta é salva.

## Observações
- Opções de lista: `GET /Fields@OptionsTables@Options?$filter=TableId+eq+<OptionsTableId>`.
- Entidades: Proposta 7, Documento 66, Negócio 2.
- Um 401 com `X-Proxy-Error: upstream auth failed` vem do Ploomes, não do proxy. Antes de concluir que é permissão, confira a rota.