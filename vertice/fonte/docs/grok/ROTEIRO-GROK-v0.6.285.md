# Roteiro do Grok · Vértice Docs v0.6.285 (Retorno dos testes: Planilha e Quadro)

Use só dados inventados. **Está no ar** (as cinco, v0.6.282 a v0.6.286, foram juntas; o Cwork não mudou). Confira no rodapé do menu: Vértice Docs v0.6.286 ou mais nova.

Não precisa de login. Os códigos T são só deste roteiro: use o mesmo código no resultado. **Teste-retorno.xlsx vai junto.** Entre parênteses está o código antigo.

## O que foi feito
Consertos do retorno da v0.6.265 na Planilha e no Quadro.

## Como conferir
- **T285-01** (251.5) Teste-retorno.xlsx, aba Grande: ligue o Filtro e ordene pela seta da coluna A. A linha 901 tem o maior número.
- **T285-02** (232.4) Foto na célula: copie, recorte e cole. A foto vai junto.
- **T285-03** (229.1) Digite =SOMA(1;2 sem o parêntese e, sem apertar Enter, volte para a lista. Ao abrir de novo, a célula mostra 3.
- **T285-04** (V198-02) Copie duas colunas com fórmulas e cole com Transpor: as contas continuam certas.
- **T285-05** (187.O2 e 187.O4) Gráfico do Quadro ligado a uma planilha: troque o nome da aba e mude um número. O gráfico acompanha. Ctrl+Z no quadro não traz os números velhos.
- **T285-06** (177.2, 177.O1, V199-03, 199.5) Abas Vista e Outra: cada uma com o seu zoom e a sua posição. Diminua até 10%. Salve como Excel e abra de novo: o zoom volta.
- **T285-07** (176.3) Mesclar dentro da tabela da aba Tab: recusa e explica.
- **T285-08** (V221-02) =SOMA(Estoque[Valor]) logo abaixo da tabela: a tabela não cresce, e o .xlsx leva Estoque[Valor].
- **T285-09** (V220-03, V220-04) Formatar gráfico: a planilha atrás continua clara; clicar no título "Estilos rápidos" recolhe a parte.
- **T285-10** (V197-02) Exibir > Mostrar > Barra de Fórmulas esconde e mostra.
- **T285-11** (231.3, 231.8) Aba Nomes: AS em C2 e Ctrl+E em C3 dá BC, CD e DN. Só "a" em D2 avisa que há mais de um jeito.
- **T285-12** (226.15) Aba Lista: criar tabela dinâmica avisa as 2 linhas depois da linha em branco.
- **T285-13** (260.3) Mapa de Árvore ligado ao resumo, com filtro: não mostra o Total geral. Abra de novo o Teste-tabela-dinamica-4.xlsx do pacote anterior.
- **T285-14** (225.3) CSV com 7891234567890: aparece inteiro.
- **T285-15** (181.O5) Mapa com seta de volta para a raiz: a raiz fica parada e um aviso explica.
- **T285-16** (181.O2) Grupo com um item travado: **anote cada clique**. Um clique num item do grupo escolhe o grupo; o segundo clique, parado, escolhe só o item (como no PowerPoint).
- **T285-17** (186.O2) Copiar um gráfico e colar em outro quadro: **grave a tela ou anote cada tecla**. Aqui colou certo todas as vezes.
- **T285-18** (229.3) Painel lateral aberto e Voltar: fecha só o painel.
- **T285-19** (229.5) Tema trocado numa aba do navegador vale na outra.

## Limites conhecidos
Gráfico antigo, ligado antes desta versão, só segue a aba com nome novo se a planilha tiver uma aba só; depois da primeira atualização, segue sempre.

## Outros erros para procurar
Lista grande com linha fora de ordem; aba com o zoom de outra; foto que some.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
