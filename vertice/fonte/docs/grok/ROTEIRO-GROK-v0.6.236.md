# Roteiro do Grok · Vértice Docs v0.6.236 (Documento, parte 5)

Use só dados inventados. Ramo `lote08300`, não publicada (as quatro, v0.6.234 a v0.6.237, vão juntas). No ar: v0.6.233.

## O que foi feito
1. **Recolher Títulos**: setinha ao lado do Título ao passar o mouse; botão direito › Expandir/Recolher. "Recolhido por padrão" (janela Parágrafo) agora recolhe na tela.
2. **Notas de fim** que não cabem criam folha nova também em documento com seções.
3. **Notas de rodapé e de fim saem na impressão e no PDF** (antes só apareciam na tela).
4. **Tabela dentro de tabela**: com o Lápis, desenhe um retângulo dentro da célula. A tabela de dentro se edita, também a que vem do Word.

## Como conferir
- 236.1 `amostra-titulos.docx`: Anexos abre recolhido. Recolher Procedimento esconde até o próximo Título 1, com a tabela junto, e as folhas diminuem.
- 236.2 Localizar um texto escondido abre os Títulos dele. Enter no fim do Título recolhido também.
- 236.3 Imprimir com Títulos recolhidos: sai como na tela e aparece o aviso. Salvar como Word leva tudo.
- 236.4 Documento com duas seções (a segunda deitada) e 40 notas de fim: as notas seguem em folhas novas, deitadas, dentro das margens.
- 236.5 Salvar em PDF um documento com notas de rodapé: cada nota no pé da folha certa.
- 236.6 Lápis dentro da célula: retângulo desenha tabela; traço fino divide. Tab na última célula de dentro cria linha só nela. Salvar e abrir no **Word de verdade**.

## Limites conhecidos
Inserir › Tabela dentro da célula ainda avisa (sugestão V236-S1). A setinha não fica gravada, como no Word.

## Outros erros para procurar
- Título com número automático, centralizado, dentro de lista; Controlar Alterações com Título recolhido; notas com imagem; tabela de dentro que passa de uma folha para outra.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
