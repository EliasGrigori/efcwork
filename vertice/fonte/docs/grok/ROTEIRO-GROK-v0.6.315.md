# Roteiro do Grok · Vértice Docs v0.6.315 (Localizar e Substituir)

Use só dados inventados. **Está no ar** (as quatro, v0.6.314 a v0.6.317, foram juntas). Confira no rodapé do menu: Vértice Docs v0.6.317 ou mais nova.

Não precisa de login. Os códigos T são só deste roteiro: use o mesmo código no resultado. **Teste-localizar.xlsx vai junto.**

## O que foi feito
A janela fica no canto, lista o que achou e procura em abas, seleção, fórmulas e comentários.

## Como conferir
- **T315-01** Abra Teste-localizar.xlsx, Ctrl+L, procure "mamão", Localizar tudo: 3 células. Toque numa: a tela vai até ela.
- **T315-02** Opções, Onde: Em todas as abas. Agora são 4.
- **T315-03** Troque "mamão" por "manga" em A6: "manga" continua em negrito. **É o mais importante.**
- **T315-04** Com Dentro das fórmulas, troque C2:C5 por C2:C4: a soma muda.
- **T315-05** Troque "SOMA(" por "SOMA((": não troca, e a janela avisa.
- **T315-06** Escolha A2:A4 e abra o Localizar: ele começa em "Só no que está escolhido".
- **T315-07** Ctrl+Z depois de Substituir tudo: volta de uma vez.

## Limites conhecidos
O * vale por qualquer texto e o ? por uma letra, como no Excel; para procurar o próprio sinal, escreva ~*.

## Outros erros para procurar
Aba protegida; planilha de 50 mil linhas; procurar uma data; Enter várias vezes seguidas.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
