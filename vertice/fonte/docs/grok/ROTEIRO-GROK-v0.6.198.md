# Roteiro do Grok · Vértice Docs v0.6.198 (Colar Especial e Inserir/Excluir células (0.8.10a))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V198-01 · Colar com a setinha, como no Excel
- O Colar da Página Inicial ganhou a setinha: Colar, Fórmulas, Transpor, Valores, Formatação, Colar Vínculo e Colar Especial… A faixa continua com 110 px.

### V198-02 · Colar Especial em janela
- Como no Excel: Colar (Tudo, Fórmulas, Valores, Formatos, Comentários, Validação, Tudo exceto bordas, Larguras da coluna, Fórmulas e formatos de número, Valores e formatos de número), Operação (Nenhuma, Adição, Subtração, Multiplicação, Divisão, que fazem a conta com o que já está nas células), Ignorar em branco, Transpor e o botão Colar Vínculo. Abre pela setinha do Colar, pelo botão direito (Colar Especial › Colar Especial…) e pela busca.
- Limites: o Colar Especial usa o que foi copiado aqui no Vértice (do Excel ou de outro site cola pelo Colar normal); depois de Recortar só dá para Colar, como no Excel. O Ctrl+Alt+V continua sendo Colar Valores (no Excel ele abre o Colar Especial); se quiser, troco numa próxima etapa.

### V198-03 · Inserir e Excluir células com deslocar
- Página Inicial › Inserir › Inserir Células… e Excluir › Excluir Células…, o botão direito (Inserir › Células…, Excluir › Células…) e Ctrl++ e Ctrl+- com células soltas abrem a janela do Excel: deslocar para a direita ou para baixo (Inserir), para a esquerda ou para cima (Excluir), Linha inteira, Coluna inteira. Só a parte escolhida anda; as contas de todas as abas acompanham; o que foi excluído vira #REF!. Comentários, validação, cores por regra e mesclas da parte que anda vão junto. Com linhas ou colunas inteiras escolhidas faz direto, como antes.
- Limites: com uma tabela no caminho, ou com parte de uma célula mesclada, avisa e não faz (o Excel também não deixa); objetos (imagens, formas) não andam com as células.

### V198-04 · Defeitos achados e corrigidos
- (1) Com a setinha, a faixa da Página Inicial ficava 2 px mais alta (112): o botão grande ficou 2 px mais baixo e cabe nos 110. (2) O Colar tinha deixado de ser o botão principal da aba (o colorido nos estilos B e E): voltou. (3) Depois de inserir ou excluir células o tracejado do copiar ficava no lugar antigo: agora some, como no Excel.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
