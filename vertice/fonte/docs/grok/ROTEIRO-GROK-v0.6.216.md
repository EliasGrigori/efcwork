# Roteiro do Grok · Vértice Docs v0.6.216 (Revisão geral, parte 1: defeitos e janelas do PC (0.8.16a))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V216-01 · Numeração "1)" e "a)" não funcionava
- Na Página Inicial › Numeração, escolher "1)" ou "a)" dava um erro escondido e nada acontecia (o parêntese quebrava a busca da lista). Agora vira a lista numerada certa, também no Word salvo. As outras numerações já funcionavam.

### V216-02 · Inserir › Texto de Arquivo deixava um campo "Escolher arquivo" na tela
- Ao cancelar a escolha do arquivo, ficava um campo "Escolher arquivo / Nenhum arquivo escolhido" solto no fim da página (e um a mais a cada vez). Agora o campo fica escondido e sai ao cancelar. Sem foto: ele aparecia lá embaixo, depois de rolar; o teste novo confere.

### V216-03 · Acessibilidade ilegível no tema escuro
- No tema escuro, a caixa "Nenhum problema de acessibilidade" tinha fundo claro com letra branca. Agora fica um verde escuro com a letra clara (contraste acima de 4,5).

### V216-04 · R50: 34 px nas janelas que estavam menores
- A varredura achou campos e botões abaixo de 34 px (a sua R50) em: Personalizar a Faixa (a busca e as caixinhas das guias, que agora tocam na linha toda), Personalizar Teclado, Colunas (as larguras com 24 px), Gerenciador de Fontes, Partes Rápidas e AutoTexto, Envelopes e Etiquetas, Opções de Controle de Alterações, Comparar e Combinar, Bordas e Sombreamento, Marca d'água Personalizada, as abas de Ícones, SmartArt e Gráfico, e a lista da Data e Hora. Todos com 34 px agora; nenhuma janela passou a rolar em 1366×768.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
