# Monitoramento v0.7.33 (09/12/2026) · Planilha e impressão da tabela (ideia 894; ITEM 949 OPÇÃO 2 e ITEM 950; aprovação nos ITENS 954 a 956)

Respostas de 09/12 10:41: ITEM 949 OPÇÃO 2 ("não se esqueça daquela orientação do lado esquerdo": tudo à esquerda, números também, regra de 08/12, ITEM 923); 950 Passa; 10:42 "Pode publicar e ir para a próxima etapa" (Opus 5.5 · médio).

- planilha.js novo: cópia do planilha.js da Cwork v0.6.95 (.xlsx sem biblioteca e sem internet), com as duas células-modelo alinhadas à esquerda. Entra no montar.py depois de ui.
- icones.js: ícone planilha (o mesmo da Cwork).
- tabela.js: na barra, depois de Colunas, os ícones Planilha (tb-xlsx) e Imprimir (tb-imp); tbLinhasTexto (o que está na tela: colunas, filtro e ordem; datas dd/mm/aaaa; números ficam número), tbPragasColunas (cfg.comPragas: uma coluna por indicador de praga com o valor da última visita, Sev.resultado do último dia), tbPlanilha (monitoramento-<título>-<data>.xlsx e aviso), tbImprimir (folha #tb-imp: título, FAZ_NOME() quando há nome gravado, data, quantos; só colunas e linhas da tela; números com vírgula).
- telas7.js e semanapc.js: titulo e comPragas nas tabelas de Atividades e da Semana.
- estilo.css: bloco v0.7.33 (#tb-imp, só na impressão; página com nome tbimp em A4 deitada, para não deitar a folha da amostra; body sem position fixed na impressão, senão a página com nome não vale).
- Testes: t_v0733 novo (29 ok; com a v0.7.32 falha). Suíte: só as falhas antigas (t_v0616, t_v0714, t_v0716, iguais na 0.7.32). t_v0721 a t_v0724b ok no PC e no celular.
- Não provado: download e impressão num celular de verdade; Excel (aberto no LibreOffice).
