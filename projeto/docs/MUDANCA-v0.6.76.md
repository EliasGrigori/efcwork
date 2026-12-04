# Cwork v0.6.76 · troca de código pergunta sempre + número da fazenda (04/12/2026) · APROVADA (04/12 08:15) e PUBLICADA

Decisões do Elias (questionários de 04/12): ITEM 675 "perguntar sempre"; "já coletado fica"; "junto, com o código antigo"; número da fazenda só sugestão, repetido permitido, sem texto.

## Troca de código (talcod.js, programacao.js, cadcol.js)
- O formulário pergunta "O que já foi coletado": Vai para o código novo / Fica no código antigo. Começa em "Escolha"; sem resposta não confere. Mudar a resposta obriga a conferir de novo.
- Fica no código antigo: amostras já coletadas (e com elas laudo e rateio) e programações já coletadas ou canceladas ficam no antigo; programações que faltam e planos de coleta vão para o novo. O talhão guarda {cod, ate, fica: true}. A conferência diz "Ficam no código antigo: N amostras e M programações já coletadas". Sem aviso de reimprimir etiqueta.
- O código antigo continua levando ao talhão (tcDoCodigo/tcMesmo): pgTalhao, rzColetasDe, pgRzCs, pgEstadioSug e rzDaArea (origem "Plano").
- Ficha do talhão: "N carregadas (K com o código X)"; "Código anterior: X (até dd/mm/aaaa; o já coletado ficou nele)".
- Sobra: só o que foi criado depois da troca (criadoEm; sem ele, a data da coleta depois do dia da troca). "Levar para o código novo" leva só isso.
- Vai para o código novo: igual à v0.6.75.

## Número da fazenda (cadcol.js, programacao.js)
- Campo Número ao lado das Letras (mesma linha). Sugestão = posição da primeira letra (RU 18, JD 10). Mexeu no número, a sugestão para. Repetido é aceito sem aviso. Grava com dois algarismos ("07"), como os que vieram do EFClaudian.
- Fazenda antiga sem número: o Editar já abre com a sugestão; salvar grava.
- pgRastreio de fazenda sem número devolve vazio (antes sairia "undefined").

## Revisor novo (7 achados)
1 Importante · terminar troca "tudo" num código que antes ficou com o passado entrava no modo "fica": consertado (vale a troca mais recente do código e o modo do trocaPendente), com teste.
2 Importante · programação já coletada no código antigo virava "Avulsa": rzDaArea com tcMesmo, com teste.
3 Detalhe · aviso de sobra que nunca some (programação de antes da troca): a sobra de programação também usa o corte, com teste.
4 Detalhe · amostra sem criadoEm feita no mesmo dia da troca, depois dela, não vira sobra: anotado como limite.
5 Detalhe · texto de "outra fazenda" no modo fica: consertado.
6 Detalhe · Editar de fazenda sem número grava a sugestão ao salvar: vai como item da página de aprovação.
7 Detalhe · se o EFClaudian criar um talhão com um código antigo, as amostras antigas passam a contar nele: anotado como limite (no Cwork é bloqueado).

Testes: t_v0676.js (38 verificações; na v0.6.75 falha; os 3 consertos do revisor provados falhando sem eles); t_v0675.js escolhe "Vai para o código novo" e passa (54).
Sem regra nova no Firebase.
Não provado: Firebase de verdade, dois aparelhos, EFClaudian lendo amostras de código antigo, Android de verdade.
