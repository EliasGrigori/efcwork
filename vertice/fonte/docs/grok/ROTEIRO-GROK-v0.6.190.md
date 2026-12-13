# Roteiro do Grok · Vértice Docs v0.6.190 (Formas do Excel na ida e volta e Validação de dados completa)

Use só dados inventados. Ramo `lote0870`, não publicada.

## O que foi feito
1. Formas do Excel com desenho que o Vértice ainda não tem (engrenagem, explosão...): aparecem como retângulo, mas o arquivo salvo volta com o desenho do Excel, mesmo depois de mexer. O grupo de formas volta com o nome dele.
2. Validação de dados: a regra aparece numa frase na janela e muda enquanto se escolhe.
3. Apagar a regra: lixeira no canto de cima da janela (saiu o botão "Limpar regra" do rodapé).
4. Celular: a setinha da lista fica por cima da bolinha de seleção (antes o toque não abria a lista); itens da lista com 44 px.

## Como conferir
- Faça no Excel uma forma de engrenagem com texto colorido, abra no Vértice, mude o texto, salve e abra no Excel: continua engrenagem, com a cor do texto.
- Validação: escolha Lista, Número inteiro, Data, Tamanho do texto: a frase acompanha. Aplique, reabra: aparece a lixeira; ela apaga a regra.
- Celular: toque na setinha da célula com lista: a lista abre; escolha um item.

## Outros erros para procurar
- Frase com valores estranhos (vazio, fórmula, data).
- Lista no celular perto da borda da tela.
- Grupo de formas com gráfico dentro.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
