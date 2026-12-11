# Roteiro do Grok · Vértice Docs v0.6.174 (limites fechados e revisão das abas)

Use só dados inventados. Ramo `lote0820b`, não publicada.

## O que foi feito
1. Nova Janela: clicar no texto da janela que está só para ver passa a edição para ela (uns 0,2 s), com o cursor no clique; a outra grava, fica só para ver e acompanha. Faixa: "Editando na outra janela. Clique no texto para editar aqui." Duas abas abertas cada uma por si continuam com o "Editar aqui".
2. Colar imagem (Ctrl+V com um print ou imagem copiada) e arrastar um arquivo de imagem para a folha. Com texto junto (copiado do Word), cola o texto.
3. Shift+F5 lembra os 4 últimos lugares depois de fechar e abrir o documento.
4. Localizar acha o texto dos links e campos (o achado é o link inteiro, pintado); o Substituir pula esses. O achado da vez vem para a tela (antes, com o cursor na caixa, a folha não rolava).
5. O ícone da Largura da Coluna da Leitura Avançada voltou a ser o dele.
6. As 10 abas conferidas em 1366, 1920 e 390 px, claro e escuro.

## Como conferir
- Abra um documento, Exibir › Nova Janela. Na janela 2, clique no meio de uma frase e escreva: entra ali. Volte à janela 1: ela mostra o que a 2 escreveu; clique no texto e escreva: entra na 1, e a 2 acompanha. Feche uma e abra a lista: nenhuma "cópia em conflito".
- Abra o mesmo documento em outra aba digitando o endereço (sem o Nova Janela): clicar no texto não passa a edição; o "Editar aqui" passa.
- Tire um print (PrtSc) e Ctrl+V no documento: a imagem entra no cursor. Copie um trecho do Word com figura e cole: entra o texto. Arraste um .png do Explorador para a folha.
- Mexa em três lugares, feche o documento, abra de novo e aperte Shift+F5 três vezes: volta a cada lugar.
- Localizar (Ctrl+L) o texto de um link: acha e mostra; Substituir tudo não muda o link. Procure algo que está várias páginas abaixo e aperte Enter: a folha rola até lá.
- Exibir › Leitura Avançada: o ícone da Largura da Coluna é o de duas barras com setas.

## Outros erros para procurar
- Nova Janela com 3 janelas do mesmo documento: clicar em cada uma.
- Clicar na janela 2 enquanto a 1 ainda está gravando um documento grande.
- Nova Janela num documento protegido (Restringir Edição) ou de modelo.
- Colar imagem dentro de uma tabela, no cabeçalho (deve avisar para fechar o cabeçalho) e com Controlar Alterações ligado.
- Arrastar um arquivo que não é imagem (PDF, .docx) para a folha.
- Localizar com Diferenciar maiúsculas e Palavra inteira num link.
- Tema escuro em 1366 px: todas as abas, sem nada no "Mais".

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
