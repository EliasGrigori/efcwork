# Roteiro do Grok · Vértice Docs v0.6.219 (Revisão geral da Planilha, parte 2: celular e arquivo Excel (0.8.17b))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V219-01 · Celular: janelas de cor com 44 px
- No celular, as abas, o Automática, as amostras (30 × 30) e o campo do código estavam abaixo de 44 px. Agora 44 px, e as amostras quebram em mais linhas. O botãozinho de copiar por cima de cada amostra (18 px) sai no celular: o código se copia pelo botão Copiar ao lado.

### V219-02 · Celular: Inserir forma, Link, Imprimir e PDF e Nova assinatura com 44 px
- Os desenhos da forma (38 px), os seletores de opção (26 a 30), a cor do texto (32) e os campos do cabeçalho e rodapé (32) agora têm 44 px.

### V219-03 · Excel: célula vazia virava texto vazio e contava
- Alguns programas gravam célula vazia como "texto sem conteúdo". O app lia isso como texto "" (vazio, mas preenchido): o CONT.VALORES contava a célula e, ao salvar, ela ia como texto. Na planilha de auditoria de exemplo, N8:N12 davam 5 em vez de 0. Agora a célula fica vazia (o estilo continua).

### V219-04 · Excel: o resto abre e salva sem perder nada
- Dos 29 Excel de exemplo, 21 voltaram iguais. Nos outros 8, além do V219-03, só apareceram diferenças já conhecidas e anotadas na memória: fórmula com referência de tabela (Tabela[Coluna]) vira endereço (L-02, a conta é a mesma); fórmulas de folga depois de 1.000 linhas (L-04); quebra de linha do Windows (L-05). E três que não são perda: figuras iguais repetidas viram uma só guardada (as três continuam na planilha), a data curta do Excel vai como dd/mm/aaaa e as validações novas do Excel, que o conferente não lê, vão como validações comuns.

### V219-S1 · Sugestão: manter as referências de tabela nas fórmulas (L-02)
- Hoje, ao salvar, =SOMA(TabVendas[Valor]) vira =SOMA($D$5:$D$8). A conta dá o mesmo, mas no Excel a fórmula fica mais difícil de ler e não cresce sozinha com a tabela. Ideia: guardar a fórmula como veio enquanto ninguém mexer nela, e escrever as referências de tabela nas fórmulas novas. Não foi feito. Se aprovar, entra numa etapa própria.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
