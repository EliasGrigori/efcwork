# Roteiro do Grok · Vértice Docs v0.6.197 (Revisão e Exibir como no Excel (0.8.9c))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V197-01 · Revisão: Estatísticas e Comentários
- Revisão de Texto com Estatísticas da Pasta (o que há na planilha atual e na pasta inteira: fim da planilha, células com dados, tabelas, fórmulas, gráficos, imagens, formas, comentários e nomes). Comentários com Novo Comentário, Excluir, Anterior, Próximo e Mostrar Comentários. Próximo e Anterior andam linha por linha, voltam ao começo e abrem o comentário; o balão some quando você sai da célula. Versões e revisões ficou em Do Vértice.

### V197-02 · Exibir: Modos de Exibição, Mostrar e Zoom
- Modos de Exibição de Pasta de Trabalho (Normal, Quebra de Página, Layout da Página), junto com os botões da barra de baixo. Mostrar com Linhas de Grade, Barra de Fórmulas e Títulos. Zoom com Zoom, 100% e Zoom na Seleção (o zoom muda para a seleção caber na tela, e ela vai para o canto). Aba Gráfico e Folha clara foram para Do Vértice.
- Limite: o zoom do Vértice vai de 50% a 200% (o Excel vai de 10% a 400%).

### V197-03 · Texto girado aumenta a altura da linha
- Era o limite que ficou da v0.6.194. Ao girar o texto, a linha cresce o que precisa (só cresce, até 400 px); o Desfazer volta tudo junto.
- Limite: cresce na hora de girar; digitar um texto maior depois numa célula já girada não aumenta a linha de novo.

### V197-04 · Defeito achado: o Ctrl+` brigava com atalhos antigos
- Na primeira versão o Mostrar Fórmulas pegava também o Ctrl+' e o Ctrl+Shift+~ (formato Geral). Agora ele só pega o Ctrl+`, e os dois antigos voltaram a funcionar (toque e arquivos 21/21).

### V197-05 · Teste antigo trocado (você aprovou durante o lote)
- Com o seu "Pode trocar" (13/12): o teste dos menus mede a cor da E8 no lugar novo, porque a linha 5 cresce com o texto girado do caso de cima.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
