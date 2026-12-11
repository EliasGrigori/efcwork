# Roteiro do Grok · Vértice Docs v0.6.179 (Quadro grande)

Use só dados inventados. Ramo `lote0840`, não publicada.

## O que foi feito
1. Num quadro grande (mil post-its), rolar, dar zoom, arrastar e escrever não redesenham todos os post-its a cada passo.
2. Kanban com mais de mil cartões: soltar um cartão em outra coluna não congela a tela (antes uns 10 s com o computador lento).

## Como conferir
- Gere o quadro: `node scripts/gerar-quadro-grande.mjs /tmp/qg.json 1000` e use `node scripts/medir-quadro-grande.mjs <endereço> 1000` (põe o quadro no aparelho e mede). Com `FREIO=4` simula um computador 4 vezes mais lento.
- No quadro grande: rolar com a roda, Ctrl + roda, arrastar um post-it, Ctrl+Z, escrever num post-it, recarregar (o texto fica).
- Kanban: arrastar um cartão de "A fazer" para "Feito" e soltar; Ctrl+Z volta.

## Outros erros para procurar
- Escolher vários post-its (laço) e arrastar juntos no quadro grande.
- Minimapa ligado no quadro grande.
- Kanban com filtro de etiqueta e arrastar.
- Comentário num post-it no quadro grande (o balão aparece e some).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
