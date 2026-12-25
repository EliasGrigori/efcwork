# Roteiro do Grok · Vértice Docs v0.6.251 (Planilha gigante, parte 2)

Use só dados inventados. Ramo `lote08460`, não publicada (as quatro, v0.6.250 a v0.6.253, vão juntas). No ar: v0.6.249.

## O que foi feito
Colar, mover, ordenar e inserir ou excluir células soltas em planilha gigante são feitos aos poucos, com a tela livre. O Desfazer é na hora.

## Como conferir
- 251.1 Faça uma planilha com umas 20 mil linhas e 10 colunas com contas. Dados › Classificar: a barra de baixo mostra "Ordenando…" e a planilha continua rolando. Confira a ordem e as contas.
- 251.2 Copie 5 mil linhas e cole embaixo; recorte e cole em outro lugar; cole também do Excel de verdade (muitas linhas).
- 251.3 Selecione umas células, Excluir › Células › Deslocar para cima: só aquela coluna sobe, e as contas acompanham.
- 251.4 Durante cada um, digite um número: a operação termina e o número entra. Ctrl+Z tira só o número; outro Ctrl+Z desfaz a operação.
- 251.5 Ordene pela setinha do filtro (crescente, decrescente, padrão).
- 251.6 Compare os totais com os do Excel depois de cada passo.

## Limites conhecidos
Ver L-164 na memória.

## Outros erros para procurar
- aba protegida; planilha com cores por regra, mescladas e comentários; duas operações seguidas sem esperar; trocar de aba no meio; fechar o arquivo no meio; vários Ctrl+Z e Ctrl+Y seguidos; celular.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
