# Roteiro do Grok · Vértice Docs v0.6.221 (Referências de tabela continuam no Excel salvo (0.8.18b, sugestão V219-S1))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V221-01 · Fórmulas do Excel com Tabela[Coluna] voltam iguais
- Antes, ao salvar, =SUBTOTAL(109,Estoque[Qtd]) virava =SUBTOTAL(109,$B$2:$B$6). Agora vai como veio, também Colheita[[#This Row],[Kg]] (coluna calculada) e as de outras abas. A conta no app continua a mesma. O LibreOffice abre o salvo e calcula igual.

### V221-02 · Digitado no app também vai com o nome da tabela
- Quem digita =SOMA(Estoque[Valor]) ou =Estoque[@Qtd]*2 recebe no Excel SUM(Estoque[Valor]) e Estoque[[#This Row],[Qtd]]*2 (o jeito que o Excel grava). Linhas 3 e 4 da tabela da foto acima.

### V221-03 · Segurança: só vai o nome da tabela se ainda valer
- Antes de gravar, o app confere cada fórmula: converte de novo com as tabelas e os títulos de agora e na linha de agora; só se der a mesma conta vai o nome da tabela. Se você trocou o título da coluna (Qtd virou Quantidade), apagou a tabela ou mudou a fórmula, vai com endereços, como antes, e o Excel nunca recebe um nome que não existe. Achado durante os testes: sem essa conferência, trocar o título da coluna mandaria Estoque[Qtd] para uma tabela sem a coluna Qtd. Já está coberto pelo teste novo.

### V221-04 · Rede de fidelidade: o L-02 saiu da lista de diferenças conhecidas
- Com o seu "Pode apagar" (22/12), as 6 linhas do L-02 saíram de testes/fidelidade/conhecidas.mjs. Agora a rede cobra que Tabela[Coluna] continue no Excel salvo.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
