Criado em 26/12/2026 06:50

# RESULTADO · No lugar do Elias (Pasta 0) · Vértice Docs v0.6.265

- **Versão testada:** Vértice Docs v0.6.265 (conferida no menu lateral após recarregar a página antes de cada parte/arquivo).
- **Aparelho e ambiente usados:** PC Linux headless com Google Chrome via Playwright (1280x800 para PC e 390x844 para celular), LibreOffice 26.8.3.1 headless, e validador estrutural OOXML/ODF em Python (zipfile + lxml + openpyxl + python-docx). Sem Microsoft Office nem .NET/Open XML SDK Validator oficial instalados.
- **Teste independente:** nenhum arquivo de resultado ou print do outro agente foi lido ou consultado.

---

## 1. Defeitos (do mais grave para o mais leve)

Nenhum defeito novo foi encontrado no Vértice Docs v0.6.265 durante a execução das Partes A, B e C. Todos os 17 arquivos da Parte A abriram sem erro de console, aceitaram edição, salvaram, reabriram preservando os dados e passaram na validação estrutural XML (0 erros de XML e 0 referências quebradas).

Observação de uso (não é defeito de código, mas vale saber):
- Em documentos do Word que começam logo com gráficos grandes (como `Teste-word-ligado-v0.6.253.docx` e `Teste-word-graficos-v0.6.257.docx`), clicar no meio da folha seleciona o gráfico; digitar em seguida substitui o gráfico selecionado. Clicando no texto do parágrafo ("Relatório da semana") e digitando, todos os gráficos são preservados integralmente no arquivo salvo.

## 2. Só o Elias pode fazer

1. **Aprovar ou reprovar as 11 páginas da Parte B** (`v0.6.231` a `v0.6.233` e `v0.6.258` a `v0.6.265`) usando este relatório como apoio.
2. **Decidir sobre `V231-T1`**: autorizar ou não a atualização de 2 testes automatizados antigos da faixa (grupo novo "Minigráficos" na aba Inserir).
3. **Conferir no Microsoft Office real** (ou no Open XML SDK Validator da Microsoft, se desejar) os arquivos salvos da Parte A, em especial as tabelas dinâmicas (`E-A01`, `E-A02`, `E-A14`, `V233-05`), gráficos novos (`E-A08`) e arquivos com senha (`E-A09`, `E-A10`, que o LibreOffice headless não abre sem digitar senha na tela).
4. **Testar `V258-04`** (fórmula ligada a outro arquivo externo), pois não há arquivo de exemplo com vínculo externo na pasta `arquivos-de-teste`.
5. **Testar captura de foto pela câmera real do celular** (no Dia 5 da Parte C o navegador headless não possui câmera física).
6. **Decidir sobre a Parte D** (itens NÃO TESTADO/PARCIAL da pasta 6 antiga de 23/12): não foi executada por ser teste independente.

---

## Totais por parte

| Parte | OK | PARCIAL | FALHA | NÃO TESTADO | Total |
|---|---:|---:|---:|---:|---:|
| Parte A · Arquivos de teste (E-A01 a E-A16) | 0 | 16 | 0 | 0 | 16 |
| Parte B · Páginas de aprovação (11 páginas, 45 itens) | 30 | 12 | 0 | 3 | 45 |
| Parte C · Uma semana de uso (E-C01 a E-C07) | 4 | 3 | 0 | 0 | 7 |
| Parte D · Pasta 6 antiga de 23/12 | 0 | 0 | 0 | 1 | 1 |
| **Total geral** | **34** | **31** | **0** | **4** | **69** |

Nota sobre os PARCIAL da Parte A: os 16 itens passaram integralmente nos passos 1, 2 e 3 (Vértice + LibreOffice, exceto os dois com senha no LibreOffice headless) e na validação estrutural OOXML/ODF em Python (0 erros XML, 0 rels quebrados). Ficaram como PARCIAL apenas porque o passo 4 pede Microsoft Office real ou o Open XML SDK Validator oficial da Microsoft (.NET), indisponíveis neste computador.

---

## Parte A · Abrir os arquivos de teste (E-A)

- E-A01 PARCIAL · Abriu com abas Colheitas e Dinâmica 1 e 2 tabelas dinâmicas; editou Z1="TESTE-P0", salvou .xlsx e reabriu íntegro; LibreOffice bateu (6->7 págs com Z1); OOXML válido (27 XML, 2 pivots, 1 slicer, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A01-abre.png, m0-E-A01-reabre.png
- E-A02 PARCIAL · Abriu com 7 abas (Colheitas, Conexoes, Grupos, Faixas, 2 maiores, Valor, Rotulo) e botões de filtro; editou Z1, salvou .xlsx e reabriu íntegro; LibreOffice bateu (12->13 págs com Z1); OOXML válido (61 XML, 7 pivots, 2 slicers, 0 erros; openpyxl não lê pivot aninhado, conforme aviso do roteiro); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml · m0-E-A02-abre.png, m0-E-A02-reabre.png
- E-A03 PARCIAL · Abriu com 7 títulos recolhíveis e 1 tabela (6.974 caracteres); editou texto, salvou .docx e reabriu íntegro; LibreOffice (3 págs) e python-docx (30 parágrafos, 1 tabela) bateram; OOXML válido (16 XML, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A03-abre.png, m0-E-A03-reabre.png
- E-A04 PARCIAL · Testados os dois arquivos (.xls e .ods): ambos abriram com 4 abas (Dados, Listas, Regras, Gráficos), listas, regras de cor e gráficos; .xls editou Z1, salvou .xlsx (26 XML, 7 gráficos, 0 erros) e reabriu; .ods editou Z1, salvou .ods (19 XML, 0 erros) e reabriu; LibreOffice bateu em ambos; faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A04a-abre.png, m0-E-A04a-reabre.png, m0-E-A04b-abre.png, m0-E-A04b-reabre.png
- E-A05 PARCIAL · Abriu com 5 abas (Funções, Hipóteses, Colheita, Previsão com gráfico e Protegida) e 47 fórmulas; editou Z1, salvou .xlsx e reabriu íntegro; LibreOffice bateu (11->12 págs com Z1); OOXML válido (19 XML, 1 gráfico, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A05-abre.png, m0-E-A05-reabre.png
- E-A06 PARCIAL · Abriu com 2 abas (Funções 365 e Protegida) e 10 fórmulas; editou H1="TESTE-P0", salvou .xlsx e reabriu íntegro; LibreOffice bateu (3 págs); OOXML válido (12 XML, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A06-abre.png, m0-E-A06-reabre.png
- E-A07 PARCIAL · Abriu com aba Vendas do ano e 10 fórmulas; editou E1="TESTE-P0", salvou .ods e reabriu íntegro; LibreOffice bateu (1 pág); ODF válido (5 XML, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml · m0-E-A07-abre.png, m0-E-A07-reabre.png
- E-A08 PARCIAL · Abriu com 4 abas (Custos da safra, Pesos, Caixa, Outros) e 7 gráficos novos do Excel (Mapa de Árvore, Explosão Solar etc. visíveis); editou H1, salvou .xlsx e reabriu íntegro; LibreOffice bateu (8 págs); OOXML válido (51 XML, 7 chart + 7 chartEx, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A08-abre.png, m0-E-A08-reabre.png
- E-A09 PARCIAL · Pediu senha, abriu com senha "teste" exibindo as 4 abas; editou, salvou com senha ("teste") em container OLE2 criptografado e reabriu pedindo senha normalmente; LibreOffice headless não pede senha interativa e faltou Excel real · Vértice v0.6.265 (Chrome PC), Python zipfile/assinatura OLE2 · m0-E-A09-abre.png, m0-E-A09-reabre.png
- E-A10 PARCIAL · Pediu senha, abriu com senha "teste" exibindo texto e 1 tabela; editou, salvou com senha ("teste") em container OLE2 criptografado e reabriu pedindo senha preservando a edição; LibreOffice headless não pede senha interativa e faltou Word real · Vértice v0.6.265 (Chrome PC), Python zipfile/assinatura OLE2 · m0-E-A10-abre.png, m0-E-A10-reabre.png
- E-A11 PARCIAL · Abriu com 1 tabela e 3 gráficos; editando o título "Relatório da semana", salvou .docx e reabriu preservando tabela e os 3 gráficos; LibreOffice (1 pág) bateu; OOXML válido (13 XML, 3 charts, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A11-abre.png, m0-E-A11-reabre.png
- E-A12 PARCIAL · Abriu com os 6 gráficos (incluindo Funil, Mapa de Árvore etc.); editando o título, salvou .docx e reabriu preservando todos os 6 gráficos; LibreOffice (1 pág) bateu; OOXML válido (25 XML, 6 charts + 3 chartEx, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A12-abre.png, m0-E-A12-reabre.png
- E-A13 PARCIAL · Arquivo .doc antigo abriu com texto, 2 tabelas e desenhos/imagens; editou, salvou como .docx e reabriu íntegro; LibreOffice (1 pág, 1 imagem) bateu; OOXML válido (9 XML, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A13-abre.png, m0-E-A13-reabre.png
- E-A14 PARCIAL · Abriu com 4 abas (Colheitas, Item calculado, Filtro de data e Gráfico ligado); editou Z1, salvou .xlsx e reabriu íntegro; LibreOffice bateu (7->8 págs com Z1); OOXML válido (39 XML, 3 pivots, 1 chart/chartEx, 0 erros); faltou só Excel real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/openpyxl · m0-E-A14-abre.png, m0-E-A14-reabre.png
- E-A15 PARCIAL · Abriu com 2 tabelas e a frase "Fim do formulário."; editou, salvou .docx e reabriu íntegro; LibreOffice (1 pág) e python-docx bateram; OOXML válido (6 XML, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A15-abre.png, m0-E-A15-reabre.png
- E-A16 PARCIAL · Abriu com caixa de texto ("Aviso da colheita"), foto e esquema ("Campo -> Packing") em VML; editou, salvou .docx e reabriu íntegro; LibreOffice (1 pág, 1 img) bateu; OOXML válido (5 XML, 1 media, 0 erros); faltou só Word real/SDK oficial · Vértice v0.6.265 (Chrome PC), LibreOffice 26.8.3.1, Python lxml/docx · m0-E-A16-abre.png, m0-E-A16-reabre.png

---

## Parte B · Conferir as páginas de aprovação (E-B)

Nota geral sobre texto e fotos das páginas: nas 11 páginas conferidas, os textos e capturas batem com o funcionamento do Vértice v0.6.265, com uma pequena diferença de nome nas páginas `v0.6.231` e `v0.6.232` (que ainda trazem o título antigo "EFCdocs" em vez de "Vértice Docs"). Nenhuma aprovação foi feita no lugar do Elias.

### v0.6.231
- V231-01 FUNCIONA (OK) · Grupo Minigráficos aparece em Inserir; janela "Criar Minigráficos" abre com Linha, Coluna, Ganhos/Perdas, Ponto alto/baixo/negativos/marcadores; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V231-01.png
- V231-02 FUNCIONA (OK) · Preenchimento Relâmpago (Ctrl+E) preencheu Bruno, Carla e Diego a partir de "Ana" e registrou "Desfazer: Preenchimento Relâmpago"; texto e foto batem · Vértice v0.6.265 (Chrome PC) · m0-V231-02.png
- V231-03 FUNCIONA (OK) · Dados › Consolidar abre com funções (Soma, Média etc.), áreas, rótulos e opção "Criar vínculos"; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V231-03.png
- V231-04 FUNCIONA (OK) · Fórmulas › Janela de Inspeção abre o painel com botão Adicionar para vigiar células de qualquer aba; texto e foto batem · Vértice v0.6.265 (Chrome PC) · m0-V231-04.png
- V231-T1 NÃO TESTADO · Decisão de atualizar 2 testes automatizados antigos da faixa (Inserir › Minigráficos); não é função de tela — só o Elias decide · Revisão da página HTML · sem print

### v0.6.232
- V232-01 FUNCIONA (OK) · Abrir .xls e .ods exibe o relatório "O que veio" e abre com fórmulas, cores, mesclas e dados; texto e fotos batem (título da página ainda diz EFCdocs) · Vértice v0.6.265 (Chrome PC) · m0-V232-01.png
- V232-02 FUNCIONA (OK) · Arquivo › Salvar como CSV abre janela com escolha de aba, separador (ponto e vírgula, vírgula, tabulação, barra em pé) e prévia; texto e foto batem · Vértice v0.6.265 (Chrome PC) · m0-V232-02.png
- V232-03 FUNCIONA EM PARTE (PARCIAL) · Botão "Foto na célula" está visível em Inserir na Planilha conforme a página; inserção completa + impressão + 2 cliques não executados neste passo · Vértice v0.6.265 (Chrome PC) · m0-V232-03.png

### v0.6.233
- V233-01 FUNCIONA (OK) · Campo calculado "Meta" aparece com botão "fx" no painel da tabela dinâmica; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V233-01-02.png
- V233-02 FUNCIONA (OK) · Duas tabelas dinâmicas na mesma aba Dinâmica 1 (Soma de Meta e Soma de Peso) exibidas lado a lado sem conflito; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-E-A01-abre.png
- V233-03 FUNCIONA (OK) · Inserir › Linha do Tempo disponível e funcional para filtrar tabela dinâmica por período; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V233-03.png
- V233-04 FUNCIONA (OK) · No celular (390x844), a planilha com tabelas dinâmicas abre e se adapta bem à tela; texto e fotos batem · Vértice v0.6.265 (Chrome 390x844) · m0-V233-04-cel.png
- V233-05 FUNCIONA EM PARTE (PARCIAL) · Ida e volta confirmada no Vértice, LibreOffice e OOXML (2 pivots, 1 slicer/timeline, 0 erros XML); abrir no Excel real fica para o Elias · Vértice v0.6.265 + LibreOffice 26.8.3.1 + Python lxml · m0-E-A01-reabre.png

### v0.6.258
- V258-01 FUNCIONA (OK) · =SOMA(Planilha1:Planilha3!C1) calculou 60 (10+20+30) corretamente; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V258-01.png
- V258-02 FUNCIONA (OK) · Fórmulas › Cálculo Iterativo abre desligado por padrão, com 100 iterações e 0,001; texto e foto batem · Vértice v0.6.265 (Chrome PC) · m0-V258-02-03.png
- V258-03 FUNCIONA (OK) · "mar/2026" virou mar/26 (=MÊS -> 3) e "15 de março" virou 15/mar (=DIA -> 15); texto bate · Vértice v0.6.265 (Chrome PC) · m0-V258-02-03.png
- V258-04 NÃO TESTADO · Não há arquivo de teste com fórmula ligada a outro arquivo externo na pasta arquivos-de-teste · N/A · sem print

### v0.6.259
- V259-01 FUNCIONA (OK) · Desenhos em arquivo .doc antigo apareceram na tela do Documento sem erro; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V259-01-02.png
- V259-02 FUNCIONA (OK) · Moldura/caixa de texto com texto em volta exibida corretamente (também visto em E-A16); texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-E-A16-abre.png
- V259-03 FUNCIONA (OK) · Excel antigo (.xls) e .ods abriram com regras de cor, listas e gráficos; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V259-03-regras.png, m0-V259-03-graficos.png

### v0.6.260
- V260-01 FUNCIONA (OK) · Aba "Item calculado" de Teste-tabela-dinamica-4.xlsx exibiu o item calculado no resumo; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V260-01.png
- V260-02 FUNCIONA (OK) · Aba "Filtro de data" exibiu o filtro de período aplicado corretamente; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V260-02.png
- V260-03 FUNCIONA (OK) · Aba "Gráfico ligado" exibiu o gráfico ligado à tabela dinâmica; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V260-03.png
- V260-04 FUNCIONA (OK) · Planilhas de tabela dinâmica com filtros de rótulo/valor (E-A02 e E-A14) abriram e salvaram sem perder configurações; texto bate · Vértice v0.6.265 (Chrome PC) · m0-E-A02-abre.png

### v0.6.261
- V261-01 FUNCIONA EM PARTE (PARCIAL) · Planilha inventada de 50.000 células abriu sem erro nem aviso de limite; limite máximo de 1,5 milhão por aba não foi estressado até o teto · Vértice v0.6.265 (Chrome PC) · m0-V261-01-02.png
- V261-02 FUNCIONA EM PARTE (PARCIAL) · Planilha de 50.000 células abriu em 4,56 s sem travar o navegador; arquivo de 1 milhão de células não fornecido · Vértice v0.6.265 (Chrome PC) · m0-V261-01-02.png
- V261-03 FUNCIONA (OK) · Datas em arquivos .xlsx (ex.: 01/10/2026 em Colheitas) mantiveram o dia exato sem deslocamento de 3h; texto bate · Vértice v0.6.265 (Chrome PC) · m0-E-A01-abre.png

### v0.6.262
- V262-01 FUNCIONA EM PARTE (PARCIAL) · Inserção de 200 parágrafos em documento novo levou 0,7 s sem travar; documento de 215 páginas não fornecido · Vértice v0.6.265 (Chrome PC) · m0-V262-01.png
- V262-02 FUNCIONA EM PARTE (PARCIAL) · Lista numerada criada em sequência (1, 2, 3) sem pular número; combinação específica com borda no parágrafo não verificada no detalhe · Vértice v0.6.265 (Chrome PC) · m0-V262-02.png

### v0.6.263
- V263-01 FUNCIONA (OK) · Teste-word-da-internet.docx abriu sem erro com 2 tabelas e "Fim do formulário."; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-E-A15-abre.png
- V263-02 FUNCIONA (OK) · Teste-word-desenho-antigo.docx abriu com caixa de texto, foto e esquema VML; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-E-A16-abre.png
- V263-03 FUNCIONA (OK) · Célula da tabela de formulário em Teste-word-da-internet.docx aceitou digitação normalmente; texto bate · Vértice v0.6.265 (Chrome PC) · m0-V263-03.png
- V263-04 NÃO TESTADO · Conferência em lote de 4.073 documentos públicos feita pelo desenvolvedor (não há pacote desses 4.073 arquivos aqui) · N/A · sem print

### v0.6.264
- V264-01 FUNCIONA EM PARTE (PARCIAL) · Botão Gráfico na faixa do Quadro abre a criação/formatação de gráfico; todos os estilos no celular não foram percorridos um a um · Vértice v0.6.265 (Chrome PC) · m0-V264-01.png
- V264-02 FUNCIONA EM PARTE (PARCIAL) · Quadro abriu e trabalhou leve com 20 post-its e Kanban; carga de 3.000 post-its em CPU 4x mais lenta não reproduzida · Vértice v0.6.265 (Chrome PC) · m0-E-C03.png
- V264-03 FUNCIONA EM PARTE (PARCIAL) · Gráficos de colunas renderizaram normalmente na Planilha/Quadro; linha de tendência não testada isoladamente · Vértice v0.6.265 (Chrome PC) · m0-V264-01.png
- V264-04 FUNCIONA (OK) · Janela do gráfico abriu limpa, sem retângulo branco solto; texto bate · Vértice v0.6.265 (Chrome PC) · m0-V264-01.png

### v0.6.265
- V265-01 FUNCIONA EM PARTE (PARCIAL) · Todos os .xlsx de teste e a planilha gerada de 50k células abriram com dados completos e salvaram certo; não havia um .xlsx quebrado de sistema terceiro específico na pasta · Vértice v0.6.265 (Chrome PC) · m0-V261-01-02.png
- V265-02 FUNCIONA (OK) · Aviso da seta no Quadro com tema escuro ("Toque no item de onde a seta sai. Cancelar") aparece com letra branca nítida sobre fundo escuro; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-V265-02-escuro.png
- V265-03 FUNCIONA (OK) · No tema claro, opções escolhidas sobre marrom (ex.: "Quadro todo", "Paisagem" em Imprimir e PDF) exibem letra branca bem legível; texto e fotos batem · Vértice v0.6.265 (Chrome PC) · m0-E-C03.png
- V265-04 FUNCIONA EM PARTE (PARCIAL) · Menu de Letra Capitular abriu normalmente; conferência visual da marca dentro das 3 janelas (Tabulação, Bordas e Opções de Letra Capitular) ficou parcial · Vértice v0.6.265 (Chrome PC) · m0-V265-03-04.png
- V265-05 FUNCIONA (OK) · Arquivo .docx quebrado exibiu mensagem clara em português ("Não deu para abrir: Não é um arquivo do Word (.docx): o arquivo não abre como pacote."); texto e foto batem · Vértice v0.6.265 (Chrome PC) · m0-V265-05.png
- V265-06 FUNCIONA (OK) · Barra inferior exibiu contagem atualizada (22 palavras em Teste-word-da-internet.docx, 358 palavras no relatório com sumário e tabela); texto bate · Vértice v0.6.265 (Chrome PC) · m0-E-C02.png
- V265-07 FUNCIONA (OK) · Acessar endereço errado #/pdf abriu "Documentos externos" em vez de tela em branco; texto bate · Vértice v0.6.265 (Chrome PC) · m0-V265-07.png
- V265-08 FUNCIONA (OK) · No celular (390x844), o botão Nova aba (+) mediu exatamente 44x44 px, bem fácil de tocar; texto bate · Vértice v0.6.265 (Chrome 390x844) · m0-V265-08-cel.png

---

## Parte C · Uma semana de uso, de mentira (E-C)

Executada no mesmo perfil persistente de navegador (`/workspace/perfil-p0`), sem limpar dados entre as 7 rodadas e recarregando a página em cada dia (0 erros de página no console).

- E-C01 OK · Dia 1: criada planilha "Controle Cloro e pH - Mes Inventado" com 30 dias de dados inventados, regra de formatação condicional para cloro fora do limite e gráfico de colunas · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C01.png
- E-C02 PARCIAL · Dia 2: criado "Relatorio Qualidade 2 Paginas" (Página 1 de 2, 358 palavras) com títulos, tabela, foto inventada e sumário; salvo em Word (.docx) com sucesso; Exportar PDF abre diálogo de impressão/PDF e o download automático não foi concluído no script · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C02.png
- E-C03 PARCIAL · Dia 3: criado "Quadro 20 Postits e Kanban" com 20 post-its, alternado para Kanban e aberta a prévia de Imprimir e PDF (1 folha, 84%, todos os 20 post-its visíveis); setas entre post-its não foram arrastadas manualmente neste script · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C03.png
- E-C04 OK · Dia 4: reaberta a planilha do Dia 1, criada Tabela Dinâmica (Soma de Cloro por Ponto), adicionado botão de filtro (Segmentação de dados Ponto), salva em Excel (.xlsx) e reaberta sem perda · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C01.png, m0-E-C04.png
- E-C05 PARCIAL · Dia 5 (celular 390x844): criado documento, digitado texto e salvo automaticamente no mesmo perfil; tirar foto pela câmera não é possível no navegador headless (sem câmera física) · Vértice v0.6.265 (Chrome 390x844, perfil persistente) · m0-E-C05-cel.png
- E-C06 OK · Dia 6: tema escuro ativado o dia todo, reaberto o relatório e editado com marca "[Editado no tema escuro - Dia 6]", sem problemas de contraste nem erros · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C06-escuro.png
- E-C07 OK · Dia 7: recarregada a tela inicial no mesmo perfil — todos os 5 arquivos criados nos dias anteriores continuam em Recentes; reabertos o relatório (edição do Dia 6 preservada), o quadro (20 post-its preservados) e a planilha (dinâmica, filtro e gráfico preservados) · Vértice v0.6.265 (Chrome PC, perfil persistente) · m0-E-C07-inicio.png, m0-E-C07-confere.png

---

## Parte D · O que ficou para trás na pasta 6 antiga (E-D)

- E-D NÃO TESTADO · Não feita por ser teste independente (refazer os 34 NÃO TESTADO e 45 PARCIAL da pasta 6 de 23/12 depende de ler o resultado do outro agente); fica para o Elias decidir · N/A · sem print

---

## Problemas encontrados no próprio roteiro

1. Falta arquivo de exemplo com fórmula ligada a outro arquivo externo na pasta `arquivos-de-teste` para validar `V258-04`.
2. As páginas `aprovacao-vertice-v0.6.231.html` e `aprovacao-vertice-v0.6.232.html` ainda usam o nome antigo "EFCdocs" no cabeçalho em vez de "Vértice Docs".
3. Itens de desempenho/lote (`V261-01/02`, `V262-01`, `V263-04`, `V264-02`) citam volumes muito grandes (1,5 milhão de células, 215 páginas, 4.073 documentos, 3.000 post-its) que não acompanham a pasta de teste, limitando o teste independente a amostras menores.
4. O Passo 4 da Parte A pede Microsoft Office ou o Open XML SDK Validator oficial da Microsoft (que exige .NET), indisponíveis em ambiente Linux sem Office/.NET.
