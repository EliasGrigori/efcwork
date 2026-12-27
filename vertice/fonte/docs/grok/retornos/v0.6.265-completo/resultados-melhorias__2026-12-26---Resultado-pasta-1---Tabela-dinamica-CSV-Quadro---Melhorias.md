Criado em 26/12/2026 06:39

# Resultado Pasta 1 - Tabela dinamica CSV Quadro (Melhorias)

- **Versão testada:** Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8795/vertice/, página recarregada antes de cada roteiro).
- **Escopo:** itens que já tinham sido OK em 23/12 na v0.6.228 foram herdados sem refazer (conforme LEIA-PRIMEIRO.md); todos os itens que eram PARCIAL, FALHA ou NÃO TESTADO em 23/12 foram retestados na v0.6.265.
- **Aparelho e programas usados:** computador Linux, Google Chrome headless via Playwright (PC 1280x800 e celular 390x844), LibreOffice headless, pdftoppm e inspeção direta do XML interno (.xlsx/.docx). Não há Microsoft Word nem Microsoft Excel reais instalados neste computador.
- **Prints:** salvos em `prints-melhorias/` com prefixo `m1-`.


## v0.6.222 · Revisão geral do Quadro
222.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
222.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
222.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
222.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
222.5 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.223 · Tela inicial, Pastas e janelas do Quadro escuras
223.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
223.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
223.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
223.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
223.5 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.224 · Menu da coluna nas Pastas e Abrir do Word
224.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
224.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
224.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
224.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
224.5 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.225 · Soltar arquivos e abrir CSV
225.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
225.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
225.3 PARCIAL · Retestado na v0.6.265: o código de barras de 13 dígitos (7891234567890) ainda vira notação científica na prévia do CSV (7,89123E+12) e é salvo como número comum no .xlsx (<c r="B4"><v>7891234567890</v></c>, sem t="s"), em vez de ficar preservado como texto · Início > Abrir do Excel > escolher CSV com 7891234567890 > conferir prévia > abrir > Salvar como Excel e inspecionar XML · prints-melhorias/m1-225-3-csv-previa.png
225.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
225.5 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
225.6 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.226 · Tabela dinâmica: criar e usar
226.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
226.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
226.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
226.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
226.5 NÃO TESTADO · Exige arrastar campos com o dedo pela alça de pontinhos em tela de toque real; este computador headless não tem hardware de toque · Sem tela de toque física · sem print
226.6 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.227 · Tabela dinâmica: Excel, datas, % e linhas
227.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
227.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
227.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
227.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
227.5 NÃO TESTADO · Exige conferir no Microsoft Excel de verdade (Habilitar Edição, aviso de reparo, criar tabelas dinâmicas novas no Excel real); não há Excel real instalado neste computador (validado em XML e LibreOffice) · Sem Microsoft Excel real · sem print

## v0.6.228 · Tabela dinâmica: botões de filtro, gráfico e estilos
228.1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
228.2 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
228.3 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
228.4 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
228.5 PARCIAL · Retestado na v0.6.265 no celular 390x844: na aba "1 Botões" de Teste no Excel - botoes de filtro.xlsx, o gráfico SVG tem 400 px de largura (de x=36 até x=436), passando da borda direita de 390 px, e os botões de filtro ficam fora da largura inicial exigindo rolagem horizontal · Abrir Teste no Excel - botoes de filtro.xlsx em 390x844 > aba "1 Botões" · prints-melhorias/m1-228-5-mob390.png
228.6 NÃO TESTADO · Exige conferência no Microsoft Excel de verdade (Habilitar Edição, atualizar após filtrar, criar 2 segmentações no Excel real); não há Excel real instalado neste computador · Sem Microsoft Excel real · sem print

## Resumo da Pasta 1
- **Total de itens:** 38
- **OK:** 33
- **PARCIAL:** 2
- **FALHA:** 0
- **NÃO TESTADO:** 3

## Defeitos encontrados na v0.6.265 (do mais grave para o mais leve)
1. [PARCIAL - 225.3] Ao abrir CSV com código de barras de 13 dígitos (7891234567890), o valor ainda aparece em notação científica na prévia e vai como número comum no .xlsx em vez de texto. Print: prints-melhorias/m1-225-3-csv-previa.png.
2. [PARCIAL - 228.5] No celular 390x844, o gráfico da aba "1 Botões" (400 px de largura, indo até x=436) e os botões de filtro vindos do Excel passam da largura da tela, exigindo rolagem horizontal. Print: prints-melhorias/m1-228-5-mob390.png.

## O que mudou de 23/12 (v0.6.228) para 26/12 (v0.6.265)
- Nenhuma das duas pendências funcionais de 23/12 (225.3 e 228.5) mudou na v0.6.265; ambas continuam como PARCIAL. Os 3 itens NÃO TESTADO (226.5, 227.5 e 228.6) continuam sem hardware de toque / Microsoft Excel real.

## Problemas nos roteiros
- v0.6.226 ainda menciona que salvar como Excel avisa que o resumo vai só com valores (mudou de propósito na v0.6.227, já listado no LEIA-PRIMEIRO.md) e pede arrastar campos com o dedo em tela de toque.
