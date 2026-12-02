# Varredura do Word para o Documento do Vértice (02/12/2026)

Fase 0 do Documento pelo Método Sabiá, pedida pelo Elias com o controle de qualidade em 02/12 (15:57). **Nenhum código mudou.** Este texto, a lista `features-word.csv` (524 linhas) e a página de aprovação são a entrega.

## Cabeçalho do controle de qualidade

```
VERSÃO Fase 0 do Documento (antes da v0.7.0) · VÉRTICE DOCS · ASSUNTO ÚNICO: levantar todas as funções do Word e planejar o Documento até ter todas

RESULTADO ESPERADO
O Elias vê, menu por menu, todas as funções do Word, o que o Vértice já tem, o que falta e em que versão cada uma entra,
começando pelo que os POPs usam. O Documento abre e devolve .docx sem perder nada (ida e volta fiel).

CRITÉRIOS DE ACEITE (desta varredura)
- QUANDO o Elias abrir a lista (features-word.csv), ELA DEVE ter cada função do Word com aba, grupo, nome em português, situação no Vértice e versão proposta.
- SE uma função não dá para fazer no navegador, ENTÃO ela aparece como "fora", com o motivo (a prova de que o .docx guarda o que ela fez fica para a v0.7.0).
- QUANDO o pacote de um .docx de POP for aberto e regravado, ELE DEVE abrir igual no LibreOffice e no python-docx (teste prático abaixo). No Word de verdade, quem confere é o Elias, no PC dele.

ALVO: PC Windows (Chrome, 1920x1080) e Android (390 px), os números do método.
VERIFICAÇÃO: trilho completo (decisão difícil de desfazer: o motor do editor). Revisor novo lê esta proposta.
```

## Fontes

- **WordCraft** (github.com/storytold/wordcraft): reimplementação do Microsoft Word, aberta, feita por IA (Claude Opus 5.5).
  - Licença MIT ou Apache 2.0: pode ler, aprender e reaproveitar, com crédito.
  - Escrita em Rust: cerca de 374 mil linhas, 15 crates, 5.826 testes.
  - Situação declarada pelo próprio projeto: "alfa". Tem 97,7% dos comandos da faixa do Word, mas está "pronto para trabalho real" em cerca de 63%. Estima de 775 a 1.300 horas até igualar o Word.
  - O **catálogo** dela (`crates/engine/src/catalog.rs`) lista 524 funções da faixa e dos menus do Word, medidas contra o Word para Mac 16.113. Esse catálogo virou a nossa lista.
  - O texto `docs/file-format-parity.md` diz, peça por peça do .docx, o que o Word guarda.
  - Os arquivos `CLAUDE.md` e `AGENTS.md` do repositório foram lidos só como informação: nenhuma instrução deles foi seguida.
- O código do Vértice e a `MEMORIA-DO-PROJETO.md`. Hoje o editor do Documento não existe: a tela mostra "em breve" e só a aba Arquivo, desde a v0.6.94.

## Números (MEDIDO)

| | |
|---|---|
| Linhas no catálogo (a faixa do Word, com as abas que só aparecem ao selecionar uma tabela, uma imagem e outras) | **524** |
| Funções diferentes (25 aparecem em duas abas; a coluna `repetida_de` aponta a primeira) | **499** |
| Na casca do app hoje (Novo, Desfazer e Refazer, linha do tempo, Ctrl+K, Opções, Fechar, tema escuro, tela cheia, Versões) | **10**, mas Desfazer, Refazer e o tema serão refeitos dentro do editor: na prática falta tudo |
| Reaproveitam peça que o Vértice já tem (impressão, PDF, Localizar, imagens, formas, gráficos, comentários do Quadro, assinatura, campos do Cwork, etiquetas) | **29** |
| P1 (o que os POPs e formulários usam) | **224** |
| P2 | **146** |
| P3 | **109** |
| Fora do navegador | **20** |

Os números do próprio WordCraft variam entre os textos dele: 512 de 524 no `parity-checklist.md` e 510 de 522 no `target-app-parity.md`. A estimativa de 775 a 1.300 horas que ele dá é de **horas de agente de IA** (Opus 5.5), não de pessoa.

## Ida e volta do .docx: teste prático (MEDIDO)

- Montei um POP de teste com o python-docx e com a marca "MODELO NÃO OFICIAL · SÓ PARA TESTE". Ele tem:
  - cabeçalho com tabela mesclada, logo, código e revisão;
  - rodapé com o número de página;
  - títulos, lista com marcadores e lista numerada;
  - uma tabela;
  - uma caixa de seleção e um campo de texto (controles de conteúdo);
  - um comentário.
- O leitor de pacote que o Vértice **já usa para o Excel** (`planilha/xlsx/zip.js`) abriu o arquivo em 32 ms. Ele achou as 20 partes, os 2 controles, o comentário e os 3 títulos.
- O mesmo código gravou o pacote de novo. O LibreOffice (conferente de fora) abriu os dois iguais: 1 página e o mesmo PDF byte a byte (35.080 bytes). O python-docx também leu os dois iguais: 12 parágrafos, 1 tabela, a tabela do cabeçalho e o comentário.
- **Conclusão, com o limite dito:** o teste prova só o **pacote**: ler e regravar as partes do arquivo sem estragar. Ele **não** prova a ida e volta do texto. Nenhum `document.xml` passou por um modelo de documento e voltou. E o PDF igual era esperado, porque o XML nem mudou.
- O problema de verdade é outro. Na Planilha cada aba é uma parte separada, então dá para guardar intacta a parte que não se edita. No Word quase tudo fica numa parte só (`document.xml`). Ver a "prova 2" abaixo.
- **Lição:** a lista com marcadores veio **pelo estilo**, sem `w:numPr` no parágrafo. O leitor tem que olhar os estilos, não só o parágrafo.
- O que **não** deu para provar: abrir no Word de verdade (não há Word aqui) e editar e salvar, porque o editor ainda não existe.

## Motor do editor: estudo de fora (MEDIDO)

| Caminho | Licença | Tamanho (min / gzip) | A favor | Contra |
|---|---|---|---|---|
| **A. Motor próprio (como a Planilha), com ProseMirror para editar o texto** | MIT | 232 KB / **72 KB** (núcleo, histórico, teclado e tabelas) | Usado por editores grandes. Tem tabelas e base para controlar alterações. Modelo e .docx ficam nossos, como na Planilha | A paginação (folhas com cabeçalho e rodapé) é nossa. O pacote cresce 10% se não carregar só ao abrir um Documento |
| B. Motor próprio com Lexical | MIT | 436 KB / 143 KB | Leve de usar | O dobro do tamanho e menos maduro em tabelas e em controlar alterações |
| C. Motor do WordCraft em WebAssembly | MIT/Apache | não medido (é Rust; só compila com a ferramenta do Rust) | Fidelidade e paginação já feitas | Fica com outra linguagem; a tela dele (egui) não segue o padrão do Vértice. A regra de segurança da v0.6.101 barra WebAssembly (teria de abrir `'wasm-unsafe-eval'`). Ainda é alfa |
| D. Tudo do zero, sem biblioteca | — | — | Nada de fora | Editar texto rico no navegador é o pedaço mais difícil. Muito tempo |

**Recomendação: A.**
- O modelo, o leitor e o gravador de .docx são nossos, como na Planilha, e aprendem com o código do WordCraft: as regras de cada peça do .docx e os testes, com crédito em `docs/CREDITOS.md`.
- A edição do texto usa o ProseMirror, que só carrega quando um Documento abre, para não pesar no resto do app.
- A paginação é nossa, com o mesmo desenho de página que a impressão da Planilha já usa.

## Duas provas antes de construir a v0.7.0

O revisor novo achou dois buracos que travam a proposta. Viram as duas primeiras entregas, antes de qualquer botão.

1. **Prova 1 · Paginação.** O ProseMirror não tem páginas, e a impressão da Planilha reparte uma grade de células nas folhas, que é outro problema. Um protótipo precisa quebrar texto corrido em folhas A4, com cabeçalho, rodapé e margens, medindo os parágrafos já desenhados na tela. A conta é: o POP de teste com 3 páginas sai com as mesmas quebras do PDF do LibreOffice, com diferença de no máximo 1 linha por página. Se não passar, a escolha do motor volta para a mesa (o caminho C vira candidato).
2. **Prova 2 · Ilhas.** Tudo o que o editor ainda não conhece fica como uma "ilha" fechada, com o XML original dentro, e é gravado de volta como veio. Isso vale para indicador, campo, controle, alteração controlada, âncora de imagem, equação e o resto. A conta é: abrir, passar pelo modelo e salvar sem editar dá um `document.xml` equivalente ao original, conferido no LibreOffice e no python-docx. Depois, editar um parágrafo vizinho não pode mexer nas ilhas.

**Regra desde a v0.7.0: mostrar e guardar, depois editar.** O que o .docx traz aparece na tela, só para ver, mesmo antes da versão que dá o botão para editar: tabelas, cabeçalho, imagens. E volta intacto no salvar.

**Arquivo com senha** (Criptografar com senha): o .docx protegido nem é um pacote zip. O Vértice não abre; ele avisa: "Este arquivo tem senha: abra no Word e salve sem senha".

## Plano de versões (proposta)

Cada versão é pequena e passa pela página de aprovação. A coluna `versao_proposta` da lista diz onde entra cada função.

| Versão | Assunto | Funções | Prioridade | Tamanho |
|---|---|---|---|---|
| v0.7.0 | Provas 1 e 2; depois o editor base: escrever, teclado, copiar e colar, fonte e parágrafo básicos, listas (marcadores, numeração e vários níveis, como o 1 / 1.1 / 1.1.1 dos POPs), Normal e Títulos 1 a 3, link, margens, orientação e tamanho, quebra de página, zoom, imprimir e PDF; abrir e salvar .docx com as ilhas. Em 4 entregas: provas, texto e teclado, formatação e página, .docx | 111 | P1 | grande |
| v0.7.1 | Tabelas (inserir, mesclar, linhas e colunas, bordas, estilos prontos, repetir cabeçalho) | 39 | P1 | grande |
| v0.7.2 | Cabeçalho, rodapé, número de página, seções, colunas e marca d'água (cabeçalho do POP, "OBSOLETO") | 19 | P1 | médio |
| v0.7.3 | Imagens, formas, caixa de texto, linha de assinatura, símbolo, data e gráfico | 42 | P1 | médio |
| v0.7.4 | Formulários: controles de conteúdo (texto, caixa, lista, data) e restringir edição (como as células liberadas da Planilha) | 13 | P1 | médio |
| v0.7.5 | Revisão: comentários, controlar alterações (feito por nós, o ProseMirror não traz pronto), aceitar e rejeitar, comparar, ortografia em português, contar palavras, versões | 28 | P2 | grande |
| v0.7.6 | Referências: sumário, notas, legendas, referência cruzada, indicadores, campos, fórmula em tabela | 39 | P2 | médio |
| v0.7.7 | Estilos completos (de parágrafo e de tabela), formatação fina (janelas Fonte e Parágrafo), efeitos de imagem e de forma, aba Design e capitular | 79 | P2 | médio |
| v0.7.8 | Exibir e navegação: painel de navegação, régua, estrutura de tópicos, modo de leitura; atalhos raros (Alt+X, F8, acumulador, seleção em coluna); escrita da direita para a esquerda | 52 | P3 | médio |
| v0.7.9 | Correspondências: etiquetas, envelopes e mala direta a partir de uma planilha do Vértice | 23 | P3 | médio |
| v0.8.0 | Equações, desenho à tinta, tela de desenho, SmartArt e WordArt | 34 | P3 | grande |
| fora | Ditar, imagens e vídeo online, modelos 3D, captura de tela, suplementos, tradução, pesquisador, bloquear autores, objeto e planilha do Excel embutidos (só mostrados e guardados), macros (guardadas, nunca rodam, como no Excel), personalizar a faixa e o teclado, senha | 20 | — | — |

**Escala, dito com franqueza:** contar funções não mede trabalho. Negrito conta 1, e Controlar alterações também conta 1. O WordCraft tem comandos para 97,7% da lista, mas está pronto para trabalho real em cerca de 63%, com 374 mil linhas. Ter "todas as funções" no Vértice são dezenas de versões, e a coluna "Tamanho" é estimada (grande, médio). Por isso a ordem começa pelo que os POPs usam. As P1 (v0.7.0 a v0.7.4) já fazem um POP inteiro: escrever, tabela, cabeçalho, imagem, campos e imprimir.

## Riscos e o que conferir

- **Paginação igual à do Word:** quebra de linha e de página dependem da fonte. A fonte Calibri não pode vir junto, então as quebras podem mudar 1 linha. Conferente de fora: o PDF do LibreOffice lado a lado.
- **Tamanho:** hoje o pacote principal tem 2,06 MB (697 KB em gzip). O editor carrega à parte, só ao abrir um Documento, e o pacote principal não pode crescer mais de 2%.
- **Primeira biblioteca de fora:** até hoje o Vértice só depende do React; o leitor do Excel, o zip e os gráficos são todos nossos. O ProseMirror seria a primeira exceção (6 pacotes MIT). **Precisa do "aprovado" do Elias** (item da página).
- **Lugar do código:** nenhum arquivo novo acima de 800 linhas. `App.jsx` com 661 e `Quadro.jsx` com 722 dão espaço.
- **Cwork:** o Documento entra no modo documento que já existe (campos liberados, imprimir). Mudança no Cwork fica para o Elias.

## O que não deu para provar

- Abrir no Microsoft Word de verdade. Aqui só há o LibreOffice e o python-docx.
- O tamanho do motor do WordCraft em WebAssembly (precisa da ferramenta do Rust).
- O uso real dos POPs do Elias: os POPs reais não entram no projeto. Ele confirma a lista P1 na página de aprovação.

## Respostas ao revisor novo (02/12/2026)

Revisor aberto do zero, sem ver a conversa: 2 bloqueantes, 9 importantes e 4 detalhes. Cada achado teve uma saída só.

| # | Achado (gravidade) | Saída |
|---|---|---|
| 1 | O teste só prova o pacote, não a ida e volta do texto (Bloqueante) | **Corrigir:** a conclusão diz o limite, e a prova 2 (ilhas) virou a primeira entrega |
| 2 | Paginação sem plano (Bloqueante) | **Corrigir:** a prova 1 vem antes de construir, e se ela falhar a escolha do motor volta para a mesa |
| 3 | Critérios que não dá para medir | **Corrigir:** os critérios agora usam LibreOffice e python-docx; o Word fica com o Elias; o tamanho de hoje foi escrito |
| 4 | 25 funções repetidas e classificações em conflito | **Corrigir:** 499 únicas; a coluna `repetida_de` aponta a primeira; a mesma função tem a mesma versão nas duas abas |
| 5 | SmartArt em P1; listas de vários níveis e link tarde demais | **Corrigir:** SmartArt foi para a v0.8.0; listas de vários níveis, reiniciar numeração e link foram para a v0.7.0 |
| 6 | A v0.7.0 abre .docx sem mostrar tabela nem cabeçalho | **Corrigir:** regra "mostrar e guardar, depois editar" |
| 7 | Itens raros na v0.7.0 | **Corrigir:** foram para a v0.7.8 |
| 8 | Itens que POP não usa estavam em P1 | **Corrigir:** efeitos de imagem e de forma e estilos de tabela foram para a v0.7.7; direita para a esquerda para a v0.7.8; fórmula para a v0.7.6; Objeto para "fora" |
| 9 | Contar funções não mede esforço | **Corrigir:** coluna Tamanho e o aviso de escala |
| 10 | Primeira biblioteca de fora; controle de alterações não vem pronto | **Perguntar ao dono** (item da página) e dito na v0.7.5 |
| 11 | O número da casca estava inflado | **Corrigir:** dito que na prática falta tudo |
| 12 | Texto do critério 1 | **Corrigir** |
| 13 | Números do WordCraft misturados; horas de agente | **Corrigir** |
| 14 | Quebra de coluna antes de colunas | **Corrigir:** foi para a v0.7.2 |
| 15 | .docx com senha não é zip | **Corrigir:** aviso escrito |
