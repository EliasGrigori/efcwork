# Monitoramento v0.7.25 (07/12/2026) · versão 3 aprovada (ITENS 876 a 884)

- Cabeçalho padrão da Cwork (ITEM 876): ui.js cab() no lugar do topo antigo (topo/topoRaiz chamam cab). Faixa de cima com voltar, caminho (nomes da pilha; S.stack[i].tit, com CAB_NOMES de reserva) e sincronização; nome 28 px com o traço dourado. Dentro da Cwork o botão do tema sai (aberto sozinho continua). O bloco mantém a classe "top" (com "mh").
- Ícone de informação (ITEM 877): o texto pequeno vai para data-sub; os números vêm de CAB_INFO (tals: Ativos e Sem lugar no mapa; semana: os grupos, Atrasados em vermelho; notas; prg; ativ na Tabela: Talhões e Hectares) e textos de CAB_TX (a frase "Talhão novo se cadastra no Cwork..." saiu de baixo da lista dos Talhões). Painel cabAbre/cabFecha (app.js: data-act cabInfo); tocar fora fecha. Na área, o resumo que já existia (resumoA) vai para o lado do nome.
- Botões de baixo ficam (ITEM 878, OPÇÃO 1).
- Atividades (ITENS 879 e 881, com o ajuste das respostas: busca menor na linha das abas, parada): abas com a peça da Cwork; #at-r é a parte que rola (filtros e lista); o título das colunas fica preso no topo dela; a linha "talhões · ha" saiu (vai para o ícone). PC: busca com 260 px.
- Celular: ao rolar, o nome vai de 28 para 18 px em 150 ms (ITEM 880; no PC não, ITEM 883). Tela baixa (celular deitado, até 500 px de altura): o nome já entra em 18 px.
- Telas de mapa numa linha só (ITEM 882, OPÇÃO 1): CAB_MAPA (mapa, pivo, area, pontos, monitorar, piv, tal, pfx, semc); o Mapa se chama "Mapa" (o nome da fazenda vai para o ícone).
- Altura do cabeçalho em pixel inteiro (line-height 32 px): com 1.15 o cabeçalho tinha fração de pixel e o toque no mapa girado errava 1 m (pego pelo t_v0621).
- Testes: t_v0725 novo (24 verificações; falha na v0.7.24). Ajustados à regra nova (o texto pequeno no ícone; sem botão de tema dentro da Cwork): t_v0623, t_v0624, t_v0628, t_v0631, t_v070, t_v0714, t_v074; na Cwork: t_v0666, t_v0677, t_v0682.
- Falhas que já existiam na v0.7.24 (iguais antes e depois): t_v0616 (C8), t_v0714 (guarda a hora...), t_v0716 (impressão no navegador sem tela); na Cwork, t_v0666 "os dois guardadores convivem".
- Não provado: celular real (toque e rolagem com o dedo), Firebase de verdade (nada mudou nos dados).
- Auditoria visual (telas mexidas, celular e PC, claro e escuro, 32 medidas): 0 botão pequeno (o ícone de informação e as abas ganharam 44 px de área no toque), até 6 tamanhos de letra, até 3 tipos de canto, contraste e console sem achado, sem rolagem para o lado. Varredura de dado sensível: 0 achados (sem a lista de palavras do dono, que fica fora do projeto).
- Depois do ajuste dos 44 px (só CSS), repetidos: t_v0725, t_v066, t_v0621, t_v0626, t_v070 (todos passam). A suíte inteira rodou antes desse ajuste.
