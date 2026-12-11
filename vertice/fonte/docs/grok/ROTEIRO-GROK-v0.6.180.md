# Roteiro do Grok · Vértice Docs v0.6.180 (Exportar e Importar o quadro)

Use só dados inventados. Ramo `lote0840`, não publicada.

## O que foi feito
1. Quadro › Arquivo › Exportar quadro editável (.vquadro): um arquivo só com o quadro inteiro e as imagens dentro.
2. Quadro › Arquivo › Importar quadro (.vquadro): abre um quadro novo igual ao exportado.
3. Com uma Página no quadro, a raia fora dela sai na folha "Fora das páginas" do PDF (antes sumia).

## Como conferir
- Monte um quadro com post-its de cores, textura, etiqueta, comentário, tarefa, formas, setas com rótulo, raia, página, legenda e uma imagem. Exporte o .vquadro, importe e compare os dois quadros (e o Kanban).
- Abra o .vquadro num editor de texto e troque o endereço da imagem por um endereço da internet: ao importar, a imagem fica de fora e o aviso diz isso.
- Importe um arquivo de texto qualquer: só avisa que não é um quadro.
- Arquivo › Exportar PDF com uma Página e uma raia fora dela: a raia aparece na última folha.

## Outros erros para procurar
- Importar no celular.
- Quadro com muitas fotos (arquivo grande).
- Importar o mesmo arquivo duas vezes (dois quadros iguais, nomes iguais).
- Quadro com assinatura (rubrica) exportado e importado.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
