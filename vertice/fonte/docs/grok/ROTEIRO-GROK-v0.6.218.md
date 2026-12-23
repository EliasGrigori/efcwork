# Roteiro do Grok · Vértice Docs v0.6.218 (Revisão geral da Planilha, parte 1: janelas e painel do PC (0.8.17a))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V218-01 · Gráfico com a aba toda escolhida não funcionava
- Com a aba toda escolhida (Ctrl+A ou o cantinho da grade) ou colunas inteiras, Inserir › Gráfico mostrava "Faixa grande demais para um gráfico" e a prévia vazia. Agora usa só a parte com dados (aqui A1:C4), como o Excel. Com a aba vazia, continua o aviso.

### V218-02 · R50: Cor da fonte e Cor de preenchimento com 34 px
- As abas Paleta, Desta planilha e Recentes (28 px), o botão Automática ou Sem preenchimento (32), as amostras de cor (30 × 30) e o campo do código (30) agora têm 34 px. Vale para as outras janelas de cor da Planilha, que usam o mesmo painel.

### V218-03 · R50: Link, Inserir forma, Imprimir e PDF, Nova assinatura e Zoom com 34 px
- Os seletores de opção (Internet, E-mail, Esta planilha; Esquerda, Centro, Direita; Esta aba, Retrato, Paisagem) estavam com 26 px; Desenhar, Foto, Só a linha, Fina, Média e Grossa com 30; a lista do tamanho da letra e a cor do texto da forma com 32; os campos do cabeçalho e rodapé com 32, o "+ Página" com 26 e as setas da prévia com 28; o campo do zoom personalizado com 24. Agora todos com 34 px.

### V218-04 · R50: painel Campos do Cwork com 34 px
- Os botões Marcar do painel Campos do Cwork da Planilha estavam com 28 px. Agora 34 px (no celular já tinham 44).

### V218-S1 · Sugestão: Inserir forma e Inserir gráfico sem rolar por dentro no PC
- Em 1366×768 essas duas janelas rolam por dentro (a de forma 827 px de conteúdo para 593 de espaço; a de gráfico até 1.131 para 587), e no gráfico a lista "Todos os tipos" fica cortada embaixo. Não é um conserto pequeno: precisa redesenhar. Ideia: como no Excel, a janela fica só com o essencial (desenho e texto; tipo e dados) e o resto vai para um painel ao lado da planilha ("Formatar Forma" e "Formatar Gráfico"), com as partes recolhíveis. Não foi feito. Se aprovar, entra numa etapa própria.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
