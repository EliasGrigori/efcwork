# Roteiro do Grok · Vértice Docs v0.6.230 (correções do retorno da pasta 6)

Use só dados inventados. Ramo `lote08270`, não publicada (vai junto com a v0.6.230 a v0.6.233). No ar: v0.6.229.

## O que foi feito (o número é o do seu relatório)
1. **165.5 e 166.5** Equação em Exibição: a seta para a direita e o Enter não jogam mais o texto para a página 2; Enter e Alt+= põem a nova equação embaixo; o Word sai dentro do padrão.
2. **149.8 e 149.9** Campo no cabeçalho: Tirar tira de verdade (também com o cabeçalho aberto); salvar como Word com o cabeçalho aberto leva o cabeçalho.
3. **144.5** Comentário de palavra apagada sai do Word. **145.6** Negrito com Controlar Alterações vira alteração de formatação (`w:rPrChange`), com Aceitar e Rejeitar.
4. **160.10 e 160.14** Ir Para rola a tela e volta de página; Shift+F5 volta à última edição.
5. **162.11** Lista .csv em ANSI entra com acentos. **155.6** Letra Capitular com sombreamento aparece.
6. **168.4** Depois de arrastar com o laço, Delete apaga a tinta.
7. PARCIAIS que eram defeito: **143.18** setinhas com nome; **146.2** cerca de 2.900 sinônimos com erro de digitação saíram; **148.15** notas aparecem em documento com seções ou colunas; **148.16** nota com negrito guarda o negrito; **151.3** instituição na bibliografia; **153.5** Hora de agora já vem como hora; **159.5** Navegação e Revisões um embaixo do outro; **163.4** digitar o número do registro; **164.5** Ctrl+Z e Ctrl+Y do envelope.

## Conferido e não era defeito (repita e, se discordar, mande os passos)
- **143.10** Preto e Branco 50%: corta em 50% da luz, como o Word. A borda da imagem não muda (no Word também não).
- **160.6** `[0-9]{3}` acha "345" (Localizar › Mais › Usar curingas ligado).
- **160.16** clicar logo acima do texto funciona com a tela no começo do documento.
- **161.3** Dividir e Desfazer: volta só o último passo. **161.6** Usar a 1ª linha como cabeçalho grava `tblHeader`.
- **168.9** cada tinta é uma figura (tinta1, tinta2...); juntas têm todas as cores.

## Como conferir
Repita os passos do seu relatório para cada número acima e salve como Word nos itens 1, 2, 3 e na nota com negrito.

## Outros erros para procurar
- Equação em Exibição dentro de tabela, de coluna e de lista; várias seguidas; Ctrl+Z depois de cada passo.
- Controlar Alterações: tamanho, cor e fonte (não só negrito); aceitar uma e rejeitar outra na mesma palavra.
- Notas de rodapé em documento com 3 seções, uma deitada e uma em 2 colunas. Limite: as **notas de fim** ficam na última folha e não criam folha nova.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
