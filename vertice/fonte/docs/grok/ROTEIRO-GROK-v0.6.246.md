# Roteiro do Grok · Vértice Docs v0.6.246 (Foto da função IMAGEM e limpeza de defeitos)

Use só dados inventados. Ramo `lote08420`, não publicada (as quatro, v0.6.246 a v0.6.249, vão juntas). No ar: v0.6.245. Arquivo de apoio: `Teste-excel-v0.6.249.xlsx`.

## O que foi feito
A função IMAGEM mostra a foto da internet (só endereço https). O contorno e a alça da imagem girada giram junto. Abrir .ods diz que veio do .ods.

## Como conferir
- 246.1 Aba Outros do arquivo de apoio: a célula da foto mostra a paisagem. Sem internet, mostra a descrição.
- 246.2 Aumente a linha e a coluna: a foto acompanha. Copie a fórmula com `=B5` em outra célula: a foto aparece lá também.
- 246.3 Imprima ou exporte em PDF: a foto sai.
- 246.4 `=IMAGEM("http://...")` sem o s: aparece o texto, não a foto.
- 246.5 Insira uma imagem do aparelho, gire 90° e puxe a alça: o contorno fica em cima da imagem.
- 246.6 Abra um .ods: o aviso diz que veio do arquivo .ods.

## Limites conhecidos
Ver L-159 na memória.

## Outros erros para procurar
- IMAGEM com os quatro modos de tamanho; endereço que não existe; foto muito grande; congelar painéis com foto; desfazer.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
