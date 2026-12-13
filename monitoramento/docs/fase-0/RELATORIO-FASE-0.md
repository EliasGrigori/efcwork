# Fase 0 · varredura do Monitoramento v0.7.34 (13/12/2026)

Nada foi mudado. Só leitura do repositório `efcwork` (commit `feb6b4d`, de 12/12 20h46) e do repositório `Monitoramento` (linha paralela v0.6.29, commit `bb47db9`). As duas versões foram abertas no navegador do teste, no modo de demonstração, com o celular de 390 px e o PC de 1280 e 1366 px.

**Palavras deste relatório:**
- **Linha paralela:** as v0.6.23 a v0.6.29 feitas na conta do Campo, no repositório Monitoramento à parte.
- **Outra conta:** a conta do Claude que cuida do Cwork e fez a v0.7.34.
- **Arquivo montado:** o `index.html` único que vai para o ar, juntado a partir das peças do `src/`.
- **Pacote:** o ZIP de passagem com o `src/`, o `tools/` e os testes.
- **Trilho leve ou completo:** o tamanho do ciclo de uma versão no Método Sabiá. O completo é para o que mexe em dados.
- Os **ITENS 963 a 974** estão na página de aprovação `aprovacao-fase0-v0.7.34.html`.

## 1. O que falta de verdade

O plano de 13/12 dizia que faltavam na v0.7.34 quatro coisas aprovadas na linha paralela (518, 526, 472 e 477). A varredura achou menos.

- **A outra conta fez o mesmo plano do Prompt 2 em 01/12.** Os commits `e7189d7`, `09f1ddb`, `984d257` e `9379ed8` do efcwork são "consertos pequenos", "campo parte 1", "campo parte 2" e "textos e PC". A linha paralela fez os mesmos blocos de 11 a 12/12 (`MEMORIA-DO-PROJETO.md`, tabela de versões, v0.6.26 a v0.6.29).
- **Os ITENS 452 a 481 são os mesmos pedidos nas duas linhas, mas o alcance mudou em alguns.**
  - As marcas `ITEM 455` a `458`, `462`, `463`, `465` a `472` e `475` a `479` estão no código da v0.7.34.
  - O 454 e o 474 não têm marca, mas os textos estão lá: "Qual é a outra cultura?" e "Avisar a equipe" explicado sem nuvem.
  - No 476 e no 477 cada linha fez uma parte diferente (ver a tabela).
  - Os números de versão também colidem: as duas linhas têm v0.6.28 a v0.6.31 com conteúdos diferentes. Os ITENS 500 em diante também querem dizer coisas diferentes em cada linha.
- **A 526 já está feita:** a situação é bolinha e palavra colorida, sem fundo pintado (ITEM 906 OPÇÃO 2, v0.7.27). Conferido na Semana e em Atividades.
- **O "A cor do mapa dura" (parte do 477) não deve vir.** A v0.7.32 trocou por "Cor mostra visitas de até", com a roleta deitada, e essa troca foi aprovada lá (ITEM 945).

| ITEM da linha paralela | O que é | Na v0.7.34 | Proposta |
|---|---|---|---|
| 518 | Estádio da área, um por visita | "Estádio da planta", gravado em cada ponto; o "Pintar por Estádio" do mapa conta o estádio de cada ponto | v0.7.36 (ITEM 965) |
| 472 | "Plantas olhadas" e "Pontos: um ponto a cada X ha" | "Pontos: 13 pontos" e "Pontos por área: 1 ponto a cada 0,41 ha" | você decide (ITEM 966) |
| 477 | Subtítulo "Cada área é visitada a cada N dias" na Semana | o número fica no ícone de informação | você decide (ITEM 967) |
| 471 | "Na borda do" quando está fora, a até 10 m | diz "Dentro do" e deixa marcar | você decide (ITEM 968) |
| 477 | "Onde a cor muda" na ficha da praga | "Limites de Controle e Dano" | você decide (ITEM 969) |
| 476 | Texto de apoio do Ponto para o sol forte | 12,5 px com contraste de 6,5 (a linha paralela: 14 px e 10,7) | você decide (ITEM 970) |

Todo o resto da lista "a conferir" já existe na v0.7.34. Algumas coisas existem de outro jeito, e o jeito de lá fica: o triângulo no talhão em Dano, a conferência em Mais › Sobre e a roleta da cor.

## 2. Achados novos na v0.7.34

1. **Nome do dono no arquivo publicado.** O primeiro nome do dono aparece 44 vezes, todas nos comentários do `monitoramento/index.html` (a linha paralela tinha 0). Isso quebra a regra "o nome do dono não aparece no código". Proposta: ITEM 971.
2. **Botões do mapa pequenos no celular.** Os 4 botões da barra do mapa têm 34 px no toque, e a meta é 44 px. Aparece no Mapa, no Filtro, em Monitorar e em Talhões. Proposta: ITEM 972.
3. **Desvio entre os documentos e o código:**
   - o `monitoramento/README.md` ainda diz v0.7.2;
   - o mapeamento oficial cita 84 testes em `tools/testes` que não estão no repositório.
4. **Não é defeito:** "Você está no X" usa a posição guardada por até 15 segundos, de propósito (`maximumAge: 15000`). Reproduzido: depois de 15 s o nome muda certo.
5. **ABERTO, sem prova de dano:** as telas antigas ficam na página. Depois de 120 trocas de tela no PC, a oficial teve 10 telas e 3 mapas numa rodada, e 4 telas e 2 mapas em outra. A linha paralela chegou a 24 telas nas duas rodadas. A memória do navegador ficou em 10 MB. Prova: `linha-de-base/acumula-*.txt`.

## 3. A trava: o código-fonte

O GitHub só tem o arquivo montado (`monitoramento/index.html`, 9.390 linhas). O `src/` (53 peças com o nome no cabeçalho), o `tools/` e os 84 testes do Monitoramento estão só com a outra conta. No repositório existe uma rede parcial: 23 testes do Cwork usam `MON_DIR` e carregam o Monitoramento (por exemplo, o `t_v0674` limpa as coleções `mon_*`).

Sem o pacote, qualquer versão feita aqui mexeria direto no arquivo montado, e a próxima montagem da outra conta apagaria a mudança. Por isso o pacote virou condição para começar (ITEM 973).

Plano B, se não der para conseguir o pacote: refazer o `src/` a partir do arquivo montado. Esse caminho perde os 84 testes e pede que a outra conta pare de montar o Monitoramento.

## 4. Linha de base (as cinco auditorias)

Kit do Método Sabiá 2.1.0, sem mudança (`KIT-VERSAO` 2.1.0; a habilidade da conta é igual à do repositório). Uma coisa foi trocada só no teste: as imagens de satélite e as letras do Google viraram um quadro local, porque a rede do teste não acessa esses endereços. As medidas começam depois que a abertura some (passo `sumir: .ab`).

| Lente | Medida | Resultado na v0.7.34 |
|---|---|---|
| Visual | 13 telas, PC e celular, claro e escuro. São 50 combinações, porque o PC não tem "Monitorar (escolher)" | 32 de 50 dentro. Fora: 8 com botão de 34 px no toque, 8 com mais de 7 tamanhos de letra (Filtro, Talhões e Resumo no PC; Resumo no celular) e 4 com contraste no tema claro (ver a nota abaixo). Zero emoji, zero maiúsculas espaçadas, zero rolagem de lado e zero erro no console |
| Rapidez | 6 idas e voltas, 5 vezes cada, vale a mediana | Meta de 200 ms por ida e volta (duas ações comuns de 100 ms). No normal, 3 de 6 passam (224, 308 e 311 ms). Com o processador 4× mais lento, as 6 ficam dentro |
| Dados | ida e volta da cópia de segurança | não medido; entra na v0.7.35 |
| Segurança | varredura sensível com a lista do dono | 47 achados: 44 do nome do dono (comentários) e 3 e-mails das licenças (conhecidos) |
| Código | linhas por arquivo | um arquivo montado de 9.390 linhas; o `src` só dá para medir com o pacote |

**Nota sobre o contraste.** O programa acusa 1,1 a 2,5 na legenda do mapa de calor e na faixa dos dias ("nov", "2", "9", "16") da tela da área. O print mostra letra escura em cartão claro, legível. O provável motivo é o cartão ficar sobre o mapa, e o programa não mede contraste sobre imagem. Até a Fase 1 resolver, fica valendo o número do programa.

**Nota sobre a rapidez.** A medida inclui as animações de troca de tela, que são de propósito (250 a 350 ms). Por isso ela serve para o "não pode piorar", porque a próxima versão é medida do mesmo jeito. Ela não serve para dizer que o app é lento.

**Nota por módulo** (medidas de programa dentro da meta ÷ medidas do módulo × 10): Notas 10,0 · Sincronização 10,0 · Semana 9,7 · Mais e cadastros 9,6 · Mapa 9,1 · Área e Resumo 8,8 · Monitorar 8,8 (só 16 medidas). Ficaram sem nota: Atividades, Novo pivô, Fazenda e Pontos de coleta.

## 5. Nuvem e regras

A regra de `mon_visitas` (bloco R10 das regras v0.6.97, linha 645) não limita os campos da visita. O estádio da área pode entrar como campo novo sem mudar as regras. Isso foi conferido só lendo as regras, sem o emulador.

## 6. Estudo de fora

Esta varredura não traz nenhuma biblioteca nova. As licenças que já estão na pasta conferem: Leaflet 1.9.4 (BSD-2) e polygon-clipping 0.15.7 (MIT). O estudo da Cropwise continua no Gabarito.

## 7. Plano de versões proposto

Cada versão tem um assunto só. Nada começa sem o ITEM 973 resolvido.

1. **v0.7.35 · rede de segurança (Fase 1).** **Opus 5.5 · alto**
   - os 84 testes do pacote e os 23 do Cwork rodando;
   - a ida e volta da cópia de segurança como conferente;
   - as auditorias desta linha de base como trava;
   - o README e o mapeamento acertados.
2. **v0.7.36 · estádio da área (518).** Trilho completo, com revisor novo. **Opus 5.5 · alto**
   - um estádio por visita, pedido no primeiro ponto, com "Trocar";
   - gravado na visita, no aparelho e na nuvem;
   - mostrado no Resumo e usado pelo "Pintar por Estádio";
   - as visitas antigas, com o estádio em cada ponto, continuam abrindo;
   - trazido da linha paralela, que já tem isso pronto, e não refeito.
3. **v0.7.37 · nome do dono fora do código (971)**, com a varredura sensível como trava antes de montar. **Sonnet 5.5 · médio**
4. **v0.7.38 · textos aprovados entre 966 e 970.** **Sonnet 5.5 · alto**
5. **v0.7.39 · botões do mapa com 44 px no celular (972).** **Sonnet 5.5 · alto**
6. Depois, a lista `O-QUE-VEM-PELA-FRENTE.md`, a partir da seção C (uso no campo de verdade).

## 8. O que NÃO deu para provar

- Não abri o Monitoramento dentro do Cwork, só sozinho, no modo de demonstração. A nuvem, a porta e os pontos de coleta não foram abertos.
- Novo pivô, Fazenda e Pontos de coleta não foram abertos. Ficaram como "funciona" pelo mapeamento oficial, como diz a coluna `origem` do features.csv.
- Os itens 455 a 463 e 475 foram conferidos só pela marca no código. A marca mostra que a mudança foi feita, não que funciona.
- Não houve GPS de verdade: a posição foi simulada.
- O contraste da tela da área no tema claro: ver a nota da seção 4.
- Uso real: falta você marcar no features.csv o que a equipe usa de verdade.

## 9. Revisor novo (resposta a cada achado)

| Achado | Gravidade | Resposta |
|---|---|---|
| O plano pulava a Fase 1 (rede de segurança) | Bloqueante | **Corrigido:** a v0.7.35 é a rede de segurança |
| Os números 474 e 477 trocados; o alcance do 476 e do 477 diferente | Importante | **Corrigido** na seção 1 e no csv |
| O 476 (sol forte) não tinha sido conferido | Importante | **Corrigido:** medido (12,5 px e 6,5 contra 14 px e 10,7) e virou o ITEM 970 |
| O escopo do 518 estava incompleto e refazia o que a linha paralela já tem | Importante | **Corrigido:** entram o "Pintar por Estádio" e o porte da linha paralela |
| Os 23 testes do Cwork com `MON_DIR` foram ignorados | Importante | **Corrigido** na seção 3 |
| A rapidez inclui as animações; a meta de 200 ms não estava explicada | Importante | **Corrigido:** nota na seção 4. Sobre a abertura: a medida já começa depois que ela some |
| Faltavam o modelo e o esforço por versão, o estudo de fora e a conferência de desvio; a v0.7.36 juntava dois assuntos | Importante | **Corrigido:** seções 2.3, 6 e 7 |
| 52 combinações contra 50 | Detalhe | **Corrigido** |
| O contraste da faixa dos dias não aparecia | Detalhe | **Corrigido** |
| O ITEM 964 do csv não estava definido | Detalhe | **Corrigido:** os ITENS estão na página e o csv foi renumerado |
| "Antes da linha paralela" não tinha prova | Detalhe | **Contestado com prova:** `MEMORIA-DO-PROJETO.md`, tabela de versões (v0.6.26 a v0.6.29, de 11 e 12/12), contra os commits oficiais de 01/12. A colisão dos números de versão foi acrescentada |
| Não havia prova das telas na página | Detalhe | **Corrigido:** arquivos de prova salvos; o resultado varia (de 4 a 10 telas) e fica ABERTO |
