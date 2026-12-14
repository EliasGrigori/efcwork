# v0.7.35 · rede de segurança (13/12/2026)

Assunto único: deixar o Monitoramento pronto para ser mudado sem perder nada. **Nada muda na tela**, a não ser o número da versão.

## O que foi feito
1. **Código-fonte refeito a partir do arquivo montado (plano B, escolhido pelo dono em 13/12 às 18h55, porque o pacote da outra conta, o plano A do ITEM 973, não chegaria antes da viagem).** O arquivo publicado da v0.7.34 tem marcas `/* ===== nome ===== */` no começo de cada peça. O `tools/separar.py` (usado uma vez só) cortou nessas marcas: 54 peças `.js` e o `estilo.css` em `src/`; Leaflet e polygon-clipping em `vendor/`; o resto da página em `src/moldura.html`, com dois lugares marcados (`/*@@CSS@@*/` e `/*@@JS@@*/`). A ordem das peças fica em `ordem.txt`.
2. **`tools/montar.py`** junta as peças na moldura, na ordem, e carimba a versão (`src/versao.js`) no `sw.js`. Prova: montando as peças sem mudar nada, saem o `index.html` e o `sw.js` **iguais byte a byte** aos publicados na v0.7.34 (os outros 8 arquivos da pasta são só copiados e também ficaram iguais). O `montar.py` para com erro se uma peça de `src/` ficar fora da `ordem.txt`, se a ordem repetir uma peça ou se a versão não for carimbada no `sw.js`, e apaga a saída antes de montar.
3. **Testes próprios** (`testes/rodar.mjs`, 9 testes): a cópia de segurança em node (3), a montagem (2, um deles confere que cada peça entrou inteira), o app abrindo e as telas principais no celular e no PC (2), e os dados (2): a visita salva continua depois de fechar o app; e a **ida e volta da cópia de segurança**. Esse teste marca um documento de cada uma das 12 coleções, faz uma visita salva e deixa outra em aberto com 2 pontos; tira a cópia; limpa o celular numa página à parte, com o app fechado, e confere que ficou limpo em todas as coleções; devolve a cópia e compara as 12 coleções, nos dois sentidos, e a visita em aberto (área e pontos). A lista das coleções e a comparação são do teste, não do app. **Prova de que ele pega defeito:** três montagens estragadas de propósito (`tools/estragos.py`) fazem o teste falhar: a cópia só com as visitas ("11 diferenças"), a visita em aberto sem pontos ("voltou com 0 pontos, esperava 2") e a cópia sem as visitas ("faltando").
4. **Os 23 testes do Cwork que carregam o Monitoramento** (`projeto/tools/testes`, com `MON_DIR`) rodaram contra a montagem da v0.7.35 (`testes/cwork/rodar.sh`): 23 sem falha, 483 conferências (`entregas/v0.7.35/cwork-23-testes.txt`).
5. **Trava das auditorias** (`tools/auditoria/auditar.sh` e `trava.py`): visual, rapidez, segurança e código contra a v0.7.34. A rapidez passou a ser medida **lado a lado** (v0.7.34 e a nova, alternando, 2 rodadas cada), porque o tempo da máquina mudou de uma sessão para outra: medidas em horas diferentes, as duas versões iguais deram até 60% de diferença. Medida que falta, tela que não abre e achado novo da varredura (mesmo trocando um por outro) barram. A pasta de saída é apagada antes; se a porta estiver ocupada ou servir outra versão, para. **Prova:** cinco resultados estragados de propósito (sem telas, uma ação só de rapidez, uma ação 50% mais lenta, um e-mail novo, sem varredura) dão "PIOROU" e saída 1.
6. **Linha de base visual conferida:** com o roteiro de cliques acertado (o PC deixa as telas antigas na página; o roteiro agora clica na lista da Semana), a v0.7.34 dá **32 de 50** telas dentro, todas abertas: o mesmo número da Fase 0 (ITEM 974).
7. README da pasta na versão certa e explicando a `fonte/`; mapeamento com a fonte.

## Revisor novo (resposta a cada achado)
| Achado | Gravidade | Resposta |
|---|---|---|
| O teste da cópia passava com a cópia só de visitas e com a visita em aberto sem pontos (o celular "limpo" não ficava limpo) | Bloqueante | **Corrigido** (item 3): marcas nas 12 coleções, limpeza com o app fechado, comparação própria nos dois sentidos, prova com 3 estragos |
| A trava passava sem medir (telas vazias, 1 ação) e com resultado velho | Importante | **Corrigido** (item 5) e provado com 5 casos |
| montar.py: peça fora da ordem ignorada, sw sem conferência, promessa falsa, dist/ não limpo | Importante | **Corrigido** (item 2) e testado |
| Segurança por contagem fixa; estilo.css pode crescer | Detalhe | Segurança **corrigida** (compara os achados). estilo.css: **dispensado**, o método só barra arquivo NOVO acima de 800 linhas |
| Números do documento (53 peças, 10 arquivos, Cwork contra outra montagem) | Detalhe | **Corrigidos** |
| separar.py com nome repetido perderia peça | Detalhe | **Corrigido** (para com erro) |
| Portas fixas | Detalhe | **Corrigido** (confere porta livre e a versão servida) |
| Imagens das auditorias e cópia da v0.7.34 no projeto | Detalhe | Imagens: **corrigido** (ficam só nas entregas, fora do GitHub). A cópia da v0.7.34: **contestado**, é a base da rapidez lado a lado (`auditar.sh`) |
| Achado da conferência final (depois do revisor): no PC, a tela "Resumo da área" não abria na auditoria e contava como dentro | Importante | **Corrigido**: clique pela lista da Semana; a trava barra tela que não abre |

## Onde fica no GitHub
Proposta: tudo isto em `monitoramento/fonte/` (src, vendor, tools, testes, docs, ordem.txt). Os arquivos que vão para o ar continuam na raiz da pasta `monitoramento/`.

## O que não deu para provar
- Os 84 testes da outra conta não vieram; os 9 novos cobrem menos (sem pivô, Fazenda, nuvem, pontos de coleta).
- A rapidez lado a lado ainda tem ruído de até ~20% entre rodadas (Mapa › Mais › Mapa: 242 contra 203 ms, dentro da regra).
- A nuvem do Cwork não foi aberta (os 23 testes do Cwork usam a nuvem simulada deles).
