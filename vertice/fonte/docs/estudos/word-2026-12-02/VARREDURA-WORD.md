# Varredura do Word para o Documento do Vértice (02/12/2026)

Fase 0 do Documento pelo Método Sabiá, pedida pelo Elias com o controle de qualidade em 02/12 (15:57). **Nenhum código mudou.** Este texto, a lista `features-word.csv` (524 linhas) e a página de aprovação são a entrega.

## Cabeçalho do controle de qualidade

```
VERSÃO Fase 0 do Documento (antes da v0.7.0) · VÉRTICE DOCS · ASSUNTO ÚNICO: levantar todas as funções do Word e planejar o Documento até ter todas

RESULTADO ESPERADO
O Elias vê, menu por menu, todas as funções do Word, o que o Vértice já tem, o que falta e em que versão cada uma entra,
começando pelo que os POPs usam. O Documento abre e devolve .docx sem perder nada (ida e volta fiel).

CRITÉRIOS DE ACEITE (desta varredura)
- QUANDO o Elias abrir a lista, O APP DEVE ter cada função do Word com aba, grupo, nome em português, situação no Vértice e versão proposta.
- SE uma função não dá para fazer no navegador, ENTÃO ela aparece como "fora", com o motivo, e o .docx guarda o que ela fez sem estragar.
- QUANDO um .docx de POP for aberto e salvo sem edição, O ARQUIVO DEVE abrir igual no Word e no LibreOffice (teste prático abaixo).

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
| Funções do Word no catálogo | **524**, em 25 abas e menus |
| Já no Vértice (a casca do app: Novo, Desfazer e Refazer da casca, linha do tempo, Ctrl+K, Opções, Fechar, tema escuro, tela cheia, Versões) | **10** |
| Faltam | **514** |
| Reaproveitam peça que o Vértice já tem (impressão, PDF, Localizar, imagens, formas, gráficos, comentários do Quadro, assinatura, campos do Cwork, etiquetas) | **30** |
| Prioridade P1 (o que os POPs e formulários usam) | **240** |
| P2 | **153** |
| P3 | **110** |
| Fora do navegador (guardar intacto) | **21** |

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
- **Conclusão:** a estratégia da Planilha serve para o Word. O que o Vértice ainda não edita é guardado intacto e devolvido no salvar.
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

## Plano de versões (proposta)

Cada versão é pequena e passa pela página de aprovação. A coluna `versao_proposta` da lista diz onde entra cada função.

| Versão | Assunto | Funções | Prioridade |
|---|---|---|---|
| v0.7.0 | Editor base: escrever, teclado, copiar e colar, fonte e parágrafo básicos, Normal e Títulos 1 a 3, margens, orientação e tamanho, quebra de página, zoom, imprimir e PDF; **abrir e salvar .docx guardando intacto o que ainda não edita**. É grande: vai em 3 entregas (0.7.0a texto e teclado, 0.7.0b formatação e página, 0.7.0c .docx) | 110 | P1 |
| v0.7.1 | Tabelas (inserir, mesclar, linhas e colunas, bordas, estilos, repetir cabeçalho) | 45 | P1 |
| v0.7.2 | Cabeçalho, rodapé, número de página, seções e marca d'água (cabeçalho do POP, "OBSOLETO") | 21 | P1 |
| v0.7.3 | Imagens, formas, caixa de texto, linha de assinatura, símbolo, data e gráfico | 51 | P1 |
| v0.7.4 | Formulários: controles de conteúdo (texto, caixa, lista, data) e restringir edição (como as células liberadas da Planilha) | 13 | P1 |
| v0.7.5 | Revisão: comentários, controlar alterações, aceitar e rejeitar, comparar, ortografia em português, contar palavras, versões | 32 | P2 |
| v0.7.6 | Referências: sumário, notas, legendas, referência cruzada, indicadores, links, campos | 42 | P2 |
| v0.7.7 | Estilos completos, formatação fina (janelas Fonte e Parágrafo), aba Design e capitular | 79 | P2 |
| v0.7.8 | Exibir e navegação: painel de navegação, régua, estrutura de tópicos, modo de leitura | 43 | P3 |
| v0.7.9 | Correspondências: etiquetas, envelopes e mala direta a partir de uma planilha do Vértice | 23 | P3 |
| v0.8.0 | Equações, desenho à tinta, SmartArt e WordArt | 44 | P3 |
| fora | Ditar, imagens e vídeo online, modelos 3D, captura de tela, suplementos, tradução, pesquisador, bloquear autores, macros (guardadas, nunca rodam, como no Excel), personalizar a faixa e o teclado, senha | 21 | — |

**Escala, dito com franqueza:** o WordCraft levou cerca de 374 mil linhas e ainda é alfa. Ter "todas as funções" no Vértice são dezenas de versões. Por isso a ordem começa pelo que os POPs usam. As P1 (v0.7.0 a v0.7.4) já fazem um POP inteiro: escrever, tabela, cabeçalho, imagem, campos e imprimir.

## Riscos e o que conferir

- **Paginação igual à do Word:** quebra de linha e de página dependem da fonte. A fonte Calibri não pode vir junto, então as quebras podem mudar 1 linha. Conferente de fora: o PDF do LibreOffice lado a lado.
- **Tamanho:** o editor carrega à parte. O pacote principal não pode crescer mais de 2%.
- **Lugar do código:** nenhum arquivo novo acima de 800 linhas. `App.jsx` com 661 e `Quadro.jsx` com 722 dão espaço.
- **Cwork:** o Documento entra no modo documento que já existe (campos liberados, imprimir). Mudança no Cwork fica para o Elias.

## O que não deu para provar

- Abrir no Microsoft Word de verdade. Aqui só há o LibreOffice e o python-docx.
- O tamanho do motor do WordCraft em WebAssembly (precisa da ferramenta do Rust).
- O uso real dos POPs do Elias: os POPs reais não entram no projeto. Ele confirma a lista P1 na página de aprovação.
