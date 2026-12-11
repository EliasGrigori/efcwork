# Roteiro do Grok · Vértice Docs v0.6.178 (correções dos roteiros v0.6.169 a v0.6.171)

Use só dados inventados. Ramo `lote0840`, não publicada.

## O que foi feito
1. Numerais Hindi: perto de texto árabe o número sai na ordem certa (45 = ٤٥); a data automática, o número da página no rodapé e o Sumário também ficam em hindi na tela. Árabe volta tudo.
2. Grade de linhas: título com letra grande fica com a altura exata das linhas da grade; as de baixo seguem no mesmo passo.
3. Design › Efeitos: Reflexo ganha espaço embaixo (o texto de baixo não fica por cima); Interno um pouco mais visível.
4. Leitura Avançada: a aba fica logo depois do Arquivo; colunas viram uma coluna só; com 200% a coluna cabe na tela; Foco de Linha no fim fica inteiro; no celular a letra fica do tamanho de verdade.
5. Remover Plano de Fundo numa figura com Efeito Artístico mantém o efeito; Nenhum volta à figura sem fundo; Redefinir volta à original. A figura sem fundo fica do tamanho da original.
6. Acumulador leva a imagem; colar é um passo só no Desfazer.
7. Celular: a janela Remover Plano de Fundo cabe na tela e o risco cai no lugar; a lista Grade mostra a opção longa inteira.
8. Documento protegido: a busca de "Remover Plano de Fundo" diz que está protegido.

## Como conferir
- Repita os itens 169.6, 169.9, 169.11, 169.1, 170.4, 170.9, 170.10, 170.12, 171.5, 171.7, 171.10, 171.11, 171.13 e 171.15 do roteiro anterior (agora devem dar OK).
- 171.7: a figura sem fundo de uma foto de 4800 px dentro de um Word deve continuar com 4800 px no Word salvo.

## Outros erros para procurar
- Numerais Contexto com campos (data) perto de texto árabe e longe dele.
- Leitura Avançada com tabela larga em 200% e no celular deitado.
- Efeito Artístico, depois Remover Plano de Fundo, depois outro Efeito Artístico: o fundo continua fora.
- Acumulador com duas imagens e com imagem que tem Efeito Artístico.
- Colar com Ctrl+V logo depois de digitar e Ctrl+Z.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
