# Cwork v0.6.91 · Varredura versão 2 · Documentos (ITENS 841 a 853), aprovados em 07/12/2026

Página de aprovação `aprovacao-documentos-841-a-853.html` (fotos do app de verdade, v0.6.90, com dados inventados: só nomes de teste no catálogo). Respostas de 07/12 10:06: todos PASSAM. Firebase: nada a mudar.

## O que mudou
1. **ITEM 841** Documentos e Caixas d’água sem as 4 caixinhas de número (sai `dcKps`): Vencidos (vermelho), Vencem em 15 dias (amarelo), Sem data e Em dia vão para o ícone de informação ao lado do nome.
2. **ITEM 842** DEFEITO: a janelinha mostrava "Ativos · 1 desativados 8"; agora "Ativos 8" e "Desativado 1" em linhas separadas (singular quando é 1).
3. **ITEM 843** Tabela | Calendário (`.dc-vs`) com a peça das abas (ITEM 773), na altura dos botões (34 px no PC, 40 px no toque).
4. **ITEM 844** Calendário sem caixinha em cada dia; o hoje continua com o contorno dourado.
5. **ITEM 845** Impressos: Reserva e Importar com a largura do nome, à direita (sai a grade de metades do celular).
6. **ITEM 846** O grupo da janela do documento (`.dc-gp`) sem caixa.
7. **ITEM 847** Últimas entregas e limpezas (`.dc-ul`) em linhas com divisória, sem caixa.
8. **ITEM 848** A coluna dos nomes das janelas (`.gv-fl`) cresce até o nome mais comprido (até 46%). Vale para todas as janelas.
9. **ITENS 849 e 850** Avisos azul e amarelo dos formulários e janelas (`.fm-av`) só o letreiro com o ícone, sem caixa. Vale para o app todo.
10. **ITEM 851** "Data do último preenchimento" virou "Preenchido em": alinha com "Quem entregou".
11. **ITEM 852** DEFEITO: o texto pequeno da caixa d’água terminava com "·".
12. **ITEM 853** Tema claro conferido.

## Defeitos achados e consertados antes de entregar
- A Tabela | Calendário nova ficou com 26 px (pequena para o toque); pego pelo t_v050. Agora tem a altura dos botões.
- A transição da Tabela | Calendário sem "movimento reduzido"; pego pelo medidor.

## Testes
- Novo `tools/testes/t_v0691.js`: 25 ok no PC e 25 no celular; na v0.6.90 no ar, 17 falhas.
- Atualizados às regras aprovadas: t_v050 (os números no ícone de informação), t_v0690 (aceita a versão seguinte).
- Bateria: 129 de 129 passam (t_v034 e t_v0671 falharam só com a máquina carregada e passaram sozinhos); t_v0686v continua fora (depende do Vértice).
- `medir.js --estrito`: 0 defeitos, 88 ajustes (igual). `t_html_seg`: ok.
- Ferramentas das fotos: `tools/visual/v0841`.

Não provado: celular de verdade e Firebase de verdade.
