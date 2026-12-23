# Roteiro do Grok · Vértice Docs v0.6.234 (Tabela dinâmica, parte 3)

Use só dados inventados. Ramo `lote08300`, não publicada (as quatro, v0.6.234 a v0.6.237, vão juntas). No ar: v0.6.233.

## O que foi feito
1. No menu de um campo de Linhas ou Colunas: **Filtrar por nome ou valor** (Filtro de rótulo, Filtro de valor, 10 maiores).
2. **Agrupar em faixas** (campo de número) e **Agrupar os itens** (texto).
3. Botões de filtro e linha do tempo **ligados a mais de uma tabela**: dois cliques no título da caixa › Conexões.
4. Menus com 44 px no celular.

## Como conferir
- 234.1 Amostra `amostra-dinamica.xlsx`: Talhão em Linhas, Peso em Valores, 2 maiores: ficam Talhão 1 e 2, total 30.665.
- 234.2 Filtro de valor entre 12.000 e 20.000: só o Talhão 2. Trocar por filtro de rótulo tira o de valor.
- 234.3 Filtro de rótulo com `*` e `?`; maiúsculas e minúsculas dão no mesmo.
- 234.4 Agrupar Talhão 1 e 2 como Baixada: soma 30.665; a lixeira desfaz.
- 234.5 Peso em Linhas, faixas de 300: 100-399, 400-699, 700-1.000, total 96 registros.
- 234.6 Duas tabelas na aba, botões de Produto ligados às duas: um clique filtra as duas e um Ctrl+Z volta as duas.
- 234.7 Abrir `Teste-tabela-dinamica-v0.6.234.xlsx` no **Excel de verdade**: abre sem reparar? Os filtros, faixas, grupos e conexões estão lá? Atualizar mantém?

## Limites conhecidos
Um filtro por campo, como no Excel. Datas: use a linha do tempo. O LibreOffice não mostra faixas e grupos quando o arquivo tem várias tabelas da mesma lista.

## Outros erros para procurar
- Filtro que não deixa nenhum item; empate no 10 maiores; valores negativos; coluna trocada de nome na lista; excluir uma das tabelas ligadas.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
