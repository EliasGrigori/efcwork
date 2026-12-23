# Roteiro do Grok · Vértice Docs v0.6.217 (Revisão geral, parte 2: painéis, celular e arquivo Word (0.8.16b))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V217-01 · Painéis do PC com 34 px (R50)
- Estilos (o X, Limpar Tudo, as linhas e a setinha), Navegação (o X, a busca e os títulos), Comentários em Lista (o X e o seu nome), Editor, Campos do Cwork e Acessibilidade estavam com 23 a 30 px. Agora 34 px. Alguns eram das etapas 0.8.14 e 0.8.15 (o X simples ficou com 28): corrigido.

### V217-02 · Comentários em Lista não abria com outro painel da direita aberto
- Com Estilos ou Acessibilidade aberto, escolher Lista não mostrava o painel de comentários. Agora a Lista abre e o outro painel dá a vez, como no Word.

### V217-03 · Celular: 44 px em tudo
- No celular, as listas da janela Fonte (34 px), as listas de Personalizar a Faixa e o Teclado, as abas do SmartArt, a cor da borda, a caixa "Seu nome" dos comentários (32 px) e os painéis Estilos, Navegação e Editor estavam abaixo de 44 px. Agora 44 px.

### V217-04 · Celular: Números de Linha passava da tela
- A janela rolava para o lado: "Contínua" e o campo "Do texto" ficavam cortados. Agora os campos ficam um embaixo do outro e as opções quebram a linha.

### V217-05 · Arquivo Word: abrir e salvar sem perder nada
- Os 7 Word de exemplo (POP, formulário com tabelas, etiqueta, cadeia de custódia e dois novos com figura, listas, tabela mesclada, seção em paisagem, cabeçalho, rodapé, comentário, alteração controlada, nota de rodapé e campo de página) abriram e foram salvos sem mexer: o texto, as contagens e as páginas no LibreOffice ficaram iguais. Nenhum conserto foi preciso; o teste novo fica como guarda.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
