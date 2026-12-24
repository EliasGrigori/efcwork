# Roteiro do Grok · Vértice Docs v0.6.245 (Estabilidade e rapidez, parte 2)

Use só dados inventados. Ramo `lote08380`, não publicada (as quatro, v0.6.242 a v0.6.245, vão juntas). No ar: v0.6.241. 

## O que foi feito
No Kanban, só o cartão que mudou é refeito, então quadros com mil cartões ficam bem mais leves. Quatro defeitos antigos corrigidos (D-110, D-112, D-113, D-114).

## Como conferir
- 245.1 Quadro com muitos cartões (mais de 200), vista Kanban: arraste um cartão para outra coluna. Vai liso e o texto dos outros cartões **não** fica marcado de azul.
- 245.2 Ctrl+Z e, logo depois, dois cliques no cartão que voltou: abre a escrita e os outros cartões não deslizam.
- 245.3 Escreva no cartão, mude etiqueta, responsável, prazo e comentário: o cartão mostra na hora (é o que mais pode quebrar com esta mudança).
- 245.4 Filtro de etiqueta, travar, ligar o fluxo, iniciar e concluir: os cartões acompanham.
- 245.5 Planilha: Caixa de Nome, digite B8, Enter e, sem esperar, 123: entra 123.
- 245.6 Caixa de Nome com faixa (B2:C4), nome de outra aba (Aba2!A1) e nome novo: continuam certos.

## Limites conhecidos
Ver L-158 na memória. Inserir linha numa planilha com 30 mil linhas ficou no mesmo tempo da v0.6.241.

## Outros erros para procurar
- cartão que não atualiza depois de uma mudança feita em outra vista (Quadro, GUT) ou por outra pessoa; o modo escuro; arrastar com o dedo; excluir cartão marcado; cursor do mouse durante e depois do arrasto.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
