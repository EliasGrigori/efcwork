# Mapeamento completo do Monitoramento (v0.7.34, 10/12/2026)

Documento que acompanha o ZIP de passagem. A cada versão nova: atualizar este arquivo e escrever no fim, em "O que segue e o que não segue", o que mudou.

## 1. O que é e como abre

- App de monitoramento de pragas no campo: o monitor anda no talhão, marca os pontos (plantas) com o GPS, conta os indicadores de cada praga, e o app diz a situação (Equilíbrio, Controle, Dano) e quando o talhão vence de novo.
- Um arquivo só (`dist/index.html`), montado por `tools/montar.py` a partir de `src/*.js` e `src/estilo.css`, com o Leaflet 1.9.4 (BSD-2) dentro. `sw.js` guarda a tela e os quadros do mapa no aparelho; o nome do cache sobe a cada versão.
- **Dois jeitos de abrir:**
  - **Sozinho** (`/monitoramento/`): modo local, demonstração com dados inventados (`seed.js`), nada vai para a nuvem.
  - **Dentro da Cwork** (menu Monitoramento ou `jnAbrir('monitoramento')`): abre num quadro (iframe) da janela da Cwork, com as abas EFCwork | Monitoramento. Pergunta pela "porta" quem entrou (`nvDaPorta`); com o recurso `nuvem`, grava no Firestore da Cwork. Segue o tema da Cwork. Sem porta num quadro da Cwork: não abre a demonstração.
- Quem vê o quê: o colaborador não vê Novo pivô, Fazenda e Pontos da visita (`NV_TELAS_LIDER`, `nvPodeFazenda`).

## 2. Navegação

- **Barra de baixo** (celular): Mapa · Semana · **Monitorar** (botão dourado do meio) · Notas · Mais. No PC (900 px ou mais) vira a barra lateral da esquerda (220 px), com Atividades escrito nela; a folha de baixo vira janela na direita.
- **Cabeçalho padrão** (v0.7.25, igual à Cwork): linha de cima com Voltar, o caminho (ex.: Mais / Talhões), tema (só sozinho) e o ícone da sincronização; embaixo o nome grande da tela e o **ícone de informação** com os números (uma linha por número, com zero quando é zero) e a explicação. Rolando a tela, o cabeçalho encolhe (congelamento em dois níveis). Nas telas de mapa o cabeçalho é de uma linha só.
- **Voltar**: o Voltar do celular, o Esc e o botão de voltar fecham uma camada por vez (`layers`): menu da coluna, folha de baixo, janela lateral, depois a tela.
- **Janela lateral** (v0.7.19): Pontos da visita e Sobre abrem por cima do Mais, na direita.
- **Folha de baixo** (`#sh`): detalhes de área, ponto, praga, legenda, filtros.

## 3. Telas

| Tela | Onde abre | O que tem | Celular / PC |
|---|---|---|---|
| **Mapa** (`mapa`) | barra de baixo | satélite, talhões coloridos pela situação, pivôs, filtro de cima (janela que se abre) com **Pintar por** (v0.7.31: Situação da praga, Dias sem visita, Variedade, Estádio; a legenda troca e, nas camadas novas, aparece o cartão embaixo à esquerda; a escolha fica no aparelho), cultura, indicador (só na Situação), botão Atividades, legenda e, na Situação, "Cor mostra visitas de até" com a roleta deitada (v0.7.32: arrastar e soltar, tocar ou setas; vale o do meio). Barra de botões (v0.7.29): medir, halos, ver todos os talhões, onde estou; no PC também girar. Norte fora da barra, só com o mapa girado | mapa ocupa a tela; no PC os detalhes abrem numa janela na direita (380 px) |
| **Pivô** (`pivo`) | tocar num pivô | as partes do pivô, situação de cada uma | |
| **Área / talhão** (`area`) | tocar num talhão | mapa da área com os pontos da visita, mapa de calor por indicador, faixa dos dias (visitas anteriores), camadas (pessoas, caminhamentos). **Resumo** (ícone de informação): no topo o cartão **Evolução** (v0.7.30) com o indicador escolhido nas últimas 8 visitas, faixas de situação, nível de controle, aplicações (traço A) e chuva (barras), a lista das aplicações e os botões Aplicação e Chuva; embaixo o cartão do monitoramento e os indicadores em Réguas ou Tabela; "depois da aplicação de dd/mm" no subtítulo | |
| **Monitorar** (`mon`) | botão do meio ou a área | GPS (dentro/fora da área), tempo, pontos marcados, Ponto: contar cada indicador (Nada encontrado, Não olhei), fotos, guardar e continuar depois (almoço), salvar visita | celular é o principal |
| **Semana** (`semana`) | barra de baixo | gráfico dos 7 dias (barras de 44 px), lista Atrasados / Hoje / Próximos dias, sempre pela prioridade (Dano, Controle, o resto; empate pelo mais atrasado). PC (v0.7.26-27): mapa ao lado, resumo na lateral (Dano, Controle, Equilíbrio, Sem situação, Sem visita, Pragas acima do limite) e a **tabela padrão da Cwork** sem faixas: Talhão, Cultura, Situação, Pior praga, Última, Vence (+ Pivô e Quem foi em Colunas) | celular: linhas; PC: tabela |
| **Semana do talhão** (`semc`) | | o calendário de uma área | |
| **Notas** (`notas`) | barra de baixo | anotações com foto e lugar no mapa | |
| **Atividades** (`ativ`) | botão no cabeçalho do Mapa (no PC, na barra lateral) | abas Recentes (por dia) e **Tabela** (tabela padrão da Cwork, v0.7.27): Talhão, Cultura, Pivô, Hectares, Última, Pontos, Situação; busca em cima | celular começa com Talhão, Última, Pontos, Situação |
| **Mais** (`mais`) | barra de baixo | Talhões, Novo pivô, Pontos fixos, Pragas, Fazenda, Pontos da visita, Sincronização, Sobre, vibrar | |
| **Talhões** (`tals`) / **Talhão** (`talDet`) | Mais | lista com miniatura do formato, lugar no mapa, hectares (digitados), desenhar/editar (`tal`: 3 passos, lado em curva, mover, girar, partes sem cultivo) | talhão novo se cadastra na Cwork (Coletas › Cadastros) |
| **Novo pivô** (`piv`) | Mais | centro, raio, partes (quantidade livre), divisas arrastáveis, estradas, girar o pivô, ajuste fino; dentro da Cwork edita o pivô inteiro | |
| **Pontos fixos** (`pfx`) | Mais | pluviômetro e pontos genéricos no mapa; tocar no pluviômetro abre a Chuva (dia e mm, últimas anotações) (v0.7.30) | |
| **Pragas** (`prg`) | Mais | lista, nova, editar (indicadores com tipo, unidade, limites por metodologia), foto, catálogo por cultura (Embrapa), histórico dos parâmetros, importar limites revisados | |
| **Fazenda** (`faz`) | Mais | contorno da fazenda e estruturas (sede, galpão, poço, bebedouro...) | só líder |
| **Pontos da visita** (`amos`) | Mais (janela lateral) | quantos pontos por área e a distância | só líder |
| **Sincronização** (`sync`) | Mais | conexão, fila de envio, cópia de segurança (fazer, enviar, abrir), Dados de teste (`limpa`) | |
| **Sobre** (`sobre`) | Mais (janela lateral) | versão e conferência da última visita | |
| **Pontos de coleta** (`pontos`) | a Cwork abre pela programação de coleta | pontos no mapa, guiar até o ponto (seta e vibração), folha impressa | |

## 4. Peças comuns (todas iguais à Cwork, regra de 08/12)

- **Tabela padrão** (`tabela.js`, v0.7.27): menu em cada coluna (ordenar com um botão que troca padrão, crescente e decrescente; travar; limpar; busca; caixinhas dos valores; De/Até nos números), marcas no título, largura por arrastar a borda (dois cliques: do tamanho do maior texto), mudar a coluna de lugar com o mouse, escolher colunas, "mostrar mais", título preso. Números à esquerda (v0.7.29). Barra: Colunas, Planilha (.xlsx) e Imprimir, como na Cwork (v0.7.33): a planilha leva as colunas que aparecem, o filtro e a ordem, mais uma coluna por indicador de praga com o valor da última visita (nas tabelas de talhões: Atividades e Semana; `comPragas`); tudo à esquerda; título preso. Imprimir: folha A4 deitada com título, fazenda (`FAZ_NOME`), data e quantos, só as colunas e linhas da tela, sem cor, tudo à esquerda (`#tb-imp`). No celular o menu sobe de baixo. Guarda no aparelho: `monitoramento-tb-*`.
- **Relevo** (v0.7.28): listas em cartões (só CSS), botões em pílula (o principal dourado clarinho), filtros, gráfico e cartões da Semana, tabelas afundadas, cartões em cima do mapa.
- **Situação** (v0.7.27, ITEM 906 OPÇÃO 2): bolinha de 8 px e nome colorido (Dano vermelho, Controle âmbar escuro, Equilíbrio verde, Sem situação e Sem visita em cinza).
- **Fluidez**: durações só de 40, 80, 150, 250, 350, 400 e 500 ms; só transform, opacity e filter (cor ao passar o mouse em 150 ms); nada infinito; respeita o movimento reduzido.
- **Ícones** em SVG (`icones.js`), sem emoji.

## 5. Dados

**Na nuvem** (Firestore da Cwork, só dentro da Cwork nova): `mon_pragas`, `mon_pivos`, `mon_visitas`, `mon_notas`, `mon_fixos`, `mon_estruturas`, `mon_config`, `mon_historico` (só recebe registros novos), `mon_aplicacoes` e `mon_chuva` (v0.7.30, como as anotações; tirar = apagado: true) e as fotos em registro próprio (cada uma baixada só quando alguém toca o ponto). O talhão é o cadastro oficial da Cwork (`sv2_talhoes`), com o desenho (`geo*`) e a ligação parte↔talhão no pivô.

**No aparelho** (localStorage, com prefixo `monitoramento-`): visita aberta e fotos da visita (IndexedDB), desenho pela metade (`desenho`), vista do mapa e lugar (`vista`, `lugar`), conferência, caixa de saída da nuvem (`caixa-nuvem`), cópia (`copia`), bateria, halo, limites, pontos, vibrar, tema, fotos vistas e abertas, atividade, tabelas (`tb-larg`, `tb-ord-*`, `tb-col-*`, `tb-trava-*`). Dentro da Cwork as chaves ganham `cwork-`.

**Para não perder nada:** a visita entra na caixa de saída antes de ir para a nuvem e só sai quando a nuvem confirma (`saida.js`); cópia de segurança em .json na pasta Downloads (`copia.js`); bateria com 15% e 10% obriga a cópia, com 5% para o app (`bateria.js`).

## 6. Regras de negócio

- **Severidade** (`sev.js`, observada na Cropwise): só conta indicador marcado para o mapa e com limite para a metodologia da área; a área fica com o pior nível entre as pragas.
- **Vencimento** e **prioridade** (Semana): atrasados, hoje, próximos; dentro disso Dano, Controle, o resto; empate pelo mais atrasado.
- **Motor de entrada e saída** (`motor.js`): dentro ou fora da área, tempo dentro, pausa, lacunas, distância.
- **Rumo** (`rumo.js`): andando vale o GPS; parado, a bússola.

## 7. Arquivos do código (src)

app.js (eventos e início) · planilha.js (v0.7.33: cópia do planilha.js da Cwork, .xlsx sem internet, tudo à esquerda) · armadilha.js (v0.7.34: a armadilha da mosca-das-frutas como ponto fixo e a Leitura; prefixo ar) · camadas.js (pintar o mapa por) · evolucao.js (gráfico, aplicação, chuva) · ui.js (estado, cabeçalho, roteador) · tabela.js · dados.js, nuvem.js, desnv.js, fotonv.js, saida.js, copia.js, bateria.js, limpeza.js · mapa.js, giro.js, abre.js, geo.js, edita.js, rumo.js, exporta.js, cultivo.js · telas1 (mapa, pivô, área) · telas2 (monitorar, semana, notas) · semanapc.js · telas3 (mais, sincronização, novo pivô, novo talhão, pontos fixos) · telas4 (cópia e bateria) · telas5 (fazenda) · telas6 (medir, halos, baixar contornos) · telas7 (atividades) · telas8 (partes sem cultivo) · telas9 (pragas) · telas10 (histórico e importar) · telas11 (ponto e pontos da visita) · telas12 a 14 (editar áreas, lado em curva, estradas) · pivcw, pivcwed, pivfino, pivgiro (pivô dentro da Cwork) · pontos.js (pontos de coleta) · catalogo, carga, hist, sev, motor, seed · icones, versao, sw · estilo.css (831 linhas).

## 8. Testes (tools/testes, 84 arquivos)

- Sem tela (Node): t_motor, t_geo, t_sev, t_dados, t_saida, t_codifica.
- Com o app de verdade (Playwright): um teste por versão (t_v040 a t_v0734), mais t_c1, t_c1b, t_c2, t_ui1 a t_ui3, t_tema, t_cropwise, t_publicado.
- Dentro da Cwork (precisam de `RAIZ=`): t_v0721, t_v0722, t_v0723, t_v0724b. Na Cwork, 20 testes usam `MON_DIR=`.
- Falhas antigas conhecidas (desde a v0.7.24): t_v0616 (C8), t_v0714 ("guarda a hora, o lugar..."), t_v0716 (impressão sem tela). t_v0711, t_v041 e t_v034/t_v0635f/t_v0671 da Cwork falham às vezes com a máquina cheia e passam sozinhos.
- Rodar tudo: `bash suite-mon.sh <fonte> <saída>` (4 de cada vez); auditoria visual: `SO='^(telas)$' node tools/auditoria/auditoria-visual.js dist`.

## 9. Ligação com a Cwork

- A Cwork abre o Monitoramento no quadro e passa a porta (usuário, Firestore, recursos). O talhão nasce na Cwork (Coletas › Cadastros); o desenho e o pivô voltam para o cadastro dele.
- A Cwork abre a tela de pontos de coleta pela programação (`porta.alvo`).
- Regra do Elias (08/12): o que a Cwork tem se repete igual no Monitoramento (tabela, botões, filtros, cabeçalho, relevo e as atualizações que vierem).

## 10. Pendências e ideias aprovadas para depois

- Publicadas em 08/12 (efcwork d837280): 0.7.25 a 0.7.31 com a Cwork 0.6.95. Falta colar as regras v0.6.95 no Firebase.
- Feito na v0.7.30: 887, 891 e 895 (evolução, aplicações e chuva). Precisa do Cwork v0.6.95 e das regras v0.6.95 coladas no Firebase.
- Feito na v0.7.31: 888 (camadas do mapa).
- Feito na v0.7.32: 945 OPÇÃO 2 (roleta deitada no lugar do − +), aprovada e publicada (b000bd7).
- Feito na v0.7.33: ideia 894 (ITENS 949 OPÇÃO 2 e 950: planilha e impressão), a aprovar. Proposta aprovada em 09/12 para as próximas: 892 (ITEM 951 OPÇÃO 1, ícone de compartilhar em cada dia das Recentes) e 890 (ITEM 952 armadilha como ponto fixo com a leitura; ITEM 953 OPÇÃO 1, o MAD entra na situação do talhão).
- Ideias aprovadas (07/12) ainda por fazer: 892, 890 (ver acima); a ligação da planilha com o Vértice fica para a conversa do Vértice; 893 (tarefas: aba de Atividades na Cwork por grupo, como monitoramento de pragas e coleta de solo).
- Da Cwork: ITEM 801 (contador "3 coletas" da Água), arrastar coluna no título preso, t_v0686v (depende do Vértice), varredura versão 2 (próxima área: Inspeções; depois Início, Rateios, Pessoas/Administração, Relatórios), assinatura e letra (em espera, 09/12).

## O que segue e o que não segue (v0.7.25 a v0.7.29)

- **Segue:** cabeçalho padrão e congelamento; Semana no PC com mapa, resumo e tabela; prioridade como ordem padrão; tabela padrão da Cwork; situação com bolinha e nome; relevo; números à esquerda; barra única dos botões do mapa com ícones novos.
- **Não segue:** os filtros soltos Cultura e Situação de Atividades; o botão Prioridade | Vencimento; as faixas Atrasados/Hoje/Próximos na tabela do PC; a tabela antiga `.at-t` e `.sem-t`; a caixinha cheia de cor da situação; o aro grosso do botão ligado do mapa; os números à direita.

## O que segue e o que não segue (v0.7.30)

- **Segue:** tudo da v0.7.29; o cartão Evolução no topo do Resumo da área (as Réguas e a Tabela continuam embaixo; a faixa dos dias do mapa continua igual); marcar e tirar aplicações; anotar chuva no pluviômetro; coleções aplicacoes e chuva.
- **Não segue:** nada saiu nesta versão.

## O que segue e o que não segue (v0.7.31)

- **Segue:** tudo da v0.7.30; "Pintar por" no filtro do mapa geral com as quatro camadas, a legenda dentro do filtro e o cartão embaixo nas camadas novas; discos e círculos na cor da camada.
- **Não segue:** com outra camada que não a Situação, o Indicador sai do filtro (volta na Situação).

## O que segue e o que não segue (v0.7.32)

- **Segue:** tudo da v0.7.31; os mesmos valores de dias (sem limite, 3, 5, 7, 10, 14, 21, 30, 45, 60), gravados do mesmo jeito (limiteDias na configuração); a roleta deitada embaixo de "Cor mostra visitas de até".
- **Não segue:** o − Sem limite + (botões − e + e o número entre eles) nesse lugar. O − + de outras telas (por exemplo, nas pragas) continua.

## O que segue e o que não segue (v0.7.33)

- **Segue:** tudo da v0.7.32; a tabela padrão com o mesmo filtro, ordem, colunas e larguras; o botão Colunas no mesmo lugar (os dois ícones novos entram à direita dele).
- **Novo:** Planilha e Imprimir na barra das tabelas (Atividades e Semana no PC), iguais aos da Cwork; nas tabelas de talhões a planilha leva mais uma coluna por indicador de praga (ITEM 949 OPÇÃO 2); tudo à esquerda na planilha e na folha.
- **Não segue:** nada sai.

## O que segue e o que não segue (v0.7.34)

- **Segue:** tudo da v0.7.33; Pontos fixos com Pluviômetro (tocar abre a Chuva) e Ponto genérico, como eram.
- **Novo:** o terceiro tipo de ponto fixo, Armadilha (McPhail ou Jackson; nome sugerido AR-01, AR-02...; o nome sugerido segue o tipo escolhido, sem apagar o que a pessoa escreveu), com ícone próprio em todos os mapas. Tocar na armadilha abre a Leitura: dia da coleta e moscas; mostra os dias desde a coleta anterior e o MAD daquela armadilha (moscas ÷ dias; a primeira coleta não tem MAD) e as últimas 5 coletas. Coleção nova `moscas` (mon_moscas na nuvem, pela caixa de saída, como a chuva; precisa da Cwork v0.6.97 e das regras v0.6.97). A demonstração tem AR-01 e AR-02 no TD07 e AR-03 no TD08, com leituras inventadas.
- **Não segue:** nada sai. Ainda não: limites do MAD por cultura e relatório (Cwork) e o MAD na situação do talhão (ITEM 953).
