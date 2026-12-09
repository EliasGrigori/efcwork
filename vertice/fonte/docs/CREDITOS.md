# Créditos e licenças · EFCdocs

Lente 6.4 do Método Sabiá 2.0: toda biblioteca e todo código aberto usado ou consultado fica aqui, com a licença. Atualizado na v0.6.10 (11/11/2026).

## O que vai dentro do app publicado

| Biblioteca | Versão | Licença | Para quê |
|---|---|---|---|
| React | 19.2.8 | MIT | telas |
| React DOM | 19.2.8 | MIT | telas |

## Letras embutidas no app (v0.6.15, visual do Cwork)

| Letra | Pesos | Licença | Onde | Origem |
|---|---|---|---|---|
| Fraunces (Undercase Type) | 600 | SIL Open Font License 1.1 | títulos (`src/fontes/fraunces-latin-600-normal.woff2`) | pacote @fontsource/fraunces (só o recorte latino) |
| Source Sans 3 (Adobe) | 400, 600, 700 | SIL Open Font License 1.1 | texto (`src/fontes/source-sans-3-latin-*.woff2`) | pacote @fontsource/source-sans-3 (só o recorte latino) |

| Caveat (Impallari Type) | 400, 700 | SIL Open Font License 1.1 | letra "à mão" do Quadro (`src/fontes/extra/caveat-latin-*.woff2`), v0.6.57 | pacote @fontsource/caveat (só o recorte latino) |
| Patrick Hand (Patrick Wagesreiter) | 400 | SIL Open Font License 1.1 | letra "bilhete" do Quadro (`src/fontes/extra/patrick-hand-latin-400-normal.woff2`), v0.6.57 | pacote @fontsource/patrick-hand |
| Nunito (Vernon Adams) | 400, 700 | SIL Open Font License 1.1 | letra "arredondada" do Quadro (`src/fontes/extra/nunito-latin-*.woff2`), v0.6.57 | pacote @fontsource/nunito |
| Merriweather (Sorkin Type) | 400, 700 | SIL Open Font License 1.1 | letra "com serifa" do Quadro (`src/fontes/extra/merriweather-latin-*.woff2`), v0.6.57 | pacote @fontsource/merriweather |
| JetBrains Mono (JetBrains) | 400, 700 | SIL Open Font License 1.1 | letra "máquina" do Quadro (`src/fontes/extra/jetbrains-mono-latin-*.woff2`), v0.6.57 | pacote @fontsource/jetbrains-mono |

Os avisos de licença ficam ao lado das letras (`src/fontes/OFL-Fraunces.txt` e `src/fontes/OFL-Source-Sans-3.txt`). As cinco letras do Quadro (v0.6.57) têm o aviso em `src/fontes/extra/OFL-*.txt`, que vai junto para `assets/fontes/`; elas não entram no cache inicial: cada uma é baixada na primeira vez que aparece.

## Texturas do post-it (v0.6.57)

Desenhadas por programa (`scripts/gerar-texturas.py`, semente fixa), sem foto nem imagem de terceiros: `src/quadro/texturas/cafe.png` (mancha de café em anel, como as de verdade) e `src/quadro/texturas/amassado.png`. A ponta dobrada é desenhada em CSS e no canvas. A OFL permite embutir e redistribuir com o app; não permite vender a letra sozinha. Vão no pacote e no guardado para uso sem internet.

## Movimento das telas (v0.6.15)

| Origem | Licença | Onde | Como foi usado |
|---|---|---|---|
| Transitions.dev (Jakub Antalik) | Transitions.dev License: uso livre em produtos pessoais e comerciais, pode copiar e modificar; não pode redistribuir a coleção como biblioteca concorrente | `src/movimento.css` | tokens da escala e os valores das receitas 01 (card resize), 05 (dropdown), 06 (modal), 21 (acordeão), 22 (toast) e 27 (toggle), adaptados para entrada no React. Termos: https://transitions.dev/terms.html |
| React Bits | MIT com Commons Clause | nenhum código | só referência de ideias para os efeitos propostos na página de demonstração; nada copiado |

## Contrato com o EFCwork (v0.6.16)

`contrato/efd-v1.js`, `contrato/efd-ponte.js`, `contrato/exemplos-efd-v1.json` e `contrato/confere.js` vêm do repositório do EFCwork (`EliasGrigori/efcwork`, mesmo dono), iguais byte a byte, sem biblioteca de fora. Servem para os dois apps conversarem pela caixa de troca do aparelho.

O resto do app (grade, motor de fórmulas, leitura e gravação de .xlsx, ZIP, PDF da planilha, gráficos, Quadro, Documento) é código próprio do EFCdocs. Nenhum trecho de código de outro projeto foi copiado para `src/` até a v0.6.10.

## Só para montar e testar (não vão para o app)

| Ferramenta | Versão | Licença | Para quê |
|---|---|---|---|
| esbuild | 0.28.2 | MIT | montar o app (`npm run build`) |
| pdf-lib | 1.17.1 | MIT | testes que abrem o PDF gerado |
| Playwright | 1.63.0 | Apache-2.0 | teste no navegador e auditorias de tela |
| openpyxl (Python) | 3.1.5 | MIT | conferente de fora 1: estrutura e estilo do .xlsx salvo (`scripts/fidelidade/conferir-openpyxl.py`) |
| LibreOffice | 24.2 | MPL-2.0 | conferente de fora 2: recalcula o .xlsx salvo (`scripts/fidelidade/conferir-libreoffice.py`), rodando como programa à parte |

## Consultados como referência (decisão B01 da Fase 0)

| Projeto | Licença | Como foi usado |
|---|---|---|
| Univer 1.4.0 | Apache-2.0 (núcleo); parte "Pro" paga, não usada | teste prático na Fase 0 (planilha de 360 mil células); referência de comportamento para mescladas, bordas e tabela viva. Nenhum código copiado |
| FortuneSheet | MIT | referência de comportamento (Fase 0). Nenhum código copiado |
| SheetJS Community Edition | Apache-2.0 | previsto como leitor de .xls, .ods e .csv (pedido de 05/11). Ainda não entrou |
| Tabler Icons (tabler.io/icons, (c) 2020-2026 Paweł Kuna) | MIT | 312 desenhos de contorno copiados (os caminhos SVG) para Inserir › Ícones do Documento, com o aviso MIT no topo de `src/documento/iconesDoc.js` e o crédito no rodapé da janela (v0.6.136, aprovado pelo Elias no questionário de 04/12/2026) |
| ECMA-376 (Office Open XML), anexo `presetShapeDefinitions.xml` | norma pública da Ecma International | as medidas (fórmulas de guia e caminhos) das 154 formas do Word, convertidas por `scripts/gerar-formas.py` em `src/documento/formasPresets.js` (v0.6.134); é a definição do próprio formato, não código de terceiros |

## Peças da própria família

| De onde | O que | Onde entrou |
|---|---|---|
| EFCwork v0.6.15 (pacote `vertice-layout-v0.6.15.zip`, do Elias) | `efc-layout.css` e `efc-layout.js`: tela parada, selo do total, ferramentas na linha das abas, esqueleto, botão dourado | `src/layout/` (v0.6.20) |
| WordCraft (github.com/storytold/wordcraft, MIT ou Apache-2.0), lido em 02/12/2026 | catálogo das funções do Word (`crates/engine/src/catalog.rs`) e regras medidas no Word (`docs/layout-parity.md`, `crates/layout/src/flow.rs`: espaço entre parágrafos é o maior, espaçamento contextual, espaço antes no alto da folha, órfãs e viúvas ligadas por padrão). Nenhum código copiado: as regras foram reescritas em JavaScript | `docs/estudos/word-2026-12-02/`, `src/documento/paginar.js` (provas de 02/12) |
| ProseMirror (prosemirror-model, -state, -view, -transform; MIT, Marijn Haverbeke), dependência aprovada pelo Elias em 02/12/2026 (W-04) | editor do texto do Documento; carrega só no Documento | `src/documento/esquema.js` |

## Regra

Antes de copiar qualquer trecho de código aberto para `src/`: conferir a licença, anotar aqui (projeto, arquivo de origem, licença, onde entrou) e manter o aviso de licença exigido (Apache-2.0 pede o aviso e o arquivo NOTICE quando houver). Código sem licença clara não entra.
| Arimo, Tinos e Carlito (Google Fonts, pacotes @fontsource 5.3.0, recorte latino) | SIL OFL 1.1 | Letras livres com as mesmas medidas de Arial, Times New Roman e Calibri. O Documento só as usa quando o aparelho não tem a letra do Word nem a gêmea Liberation/Carlito (Android, alguns Linux); baixam no primeiro uso, de `assets/fontes/`, com o aviso em `src/fontes/extra/OFL-arimo.txt`, `OFL-tinos.txt` e `OFL-carlito.txt` (v0.6.143, Grok 7) |
| STIX Two Math (The STIX Fonts Project, pacote @fontsource/stix-two-math 5.3.1) | SIL OFL 1.1 | Letra das equações para quem não tem a Cambria Math do Word (Android, Linux, alguns Mac). Baixa só quando o documento tem equação, de `assets/fontes/`, com o aviso em `src/fontes/extra/OFL-stix-two-math.txt` (v0.6.165, 0.8.0a) |
| VERO, Verificador Ortográfico do LibreOffice para o português do Brasil (Raimundo Moura e equipe; repositório LibreOffice/dictionaries, pasta pt_BR, arquivo th_pt_BR.dat) | LGPL-3.0 e MPL (do original); formato MyThes de Kevin B. Hendricks (BSD) | A lista de sinônimos do Revisão › Dicionário de Sinônimos do Documento: o arquivo de texto do MyThes convertido para JSON (só o formato; nenhuma palavra tirada nem posta) em `src/documento/dados/sinonimos-pt-BR.json`, com o aviso em `src/documento/dados/LEIA-sinonimos.txt` e o crédito no rodapé do painel. Baixa só no primeiro uso (v0.6.146, decisão do Elias no questionário de 05/12/2026) |
