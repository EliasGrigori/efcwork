# Roteiro do Grok · o que estava com o Elias (26/12/2026)

Estas verificações estavam na lista do Elias. Faça tudo o que der e devolva pronto, para sobrar para ele só o que precisa mesmo dele. Teste na **v0.6.265**. Só dados inventados. Não mude o código.

## Parte A · Abrir os arquivos de teste (E-A)
Os arquivos estão em `arquivos-de-teste`. A senha dos arquivos com senha e das abas protegidas é `teste` (inventada).

Para **cada** arquivo da lista, faça os quatro passos:
1. Abra no Vértice. Tem de abrir sem erro e com tudo o que a lista diz.
2. Mude uma célula ou uma palavra, salve no mesmo formato e abra de novo no Vértice. Nada pode sumir.
3. Abra o original e o salvo no LibreOffice. Compare as abas, as contas, as tabelas e os gráficos.
4. Se você tiver Microsoft Office, no computador ou na web, sem pedir senha a ninguém, abra os dois nele. Diga se pediu para reparar e mande o print. Se não tiver, confira o arquivo com o **Open XML SDK Validator**, da Microsoft (grátis), e cole os erros que ele apontar.

| Item | Arquivo | O que tem de aparecer |
|---|---|---|
| E-A01 | `Teste-tabela-dinamica-v0.6.233.xlsx` | Abas Colheitas e Dinâmica 1; 2 tabelas dinâmicas |
| E-A02 | `Teste-tabela-dinamica-v0.6.234.xlsx` | 7 abas; tabelas dinâmicas com grupos, faixas, 2 maiores, filtro de valor e de rótulo; botões de filtro |
| E-A03 | `Teste-titulos-v0.6.236.docx` | Títulos que recolhem e 1 tabela |
| E-A04 | `Teste-excel-antigo-v0.6.237.xls` e `.ods` | Listas, regras de cor e gráficos |
| E-A05 | `Teste-excel-v0.6.241.xlsx` | Abas Funções, Hipóteses, Colheita, Previsão (com gráfico) e Protegida |
| E-A06 | `Teste-excel-v0.6.245.xlsx` | Abas Funções 365 e Protegida |
| E-A07 | `Teste-libreoffice-v0.6.245.ods` | Aba Vendas do ano |
| E-A08 | `Teste-excel-v0.6.249.xlsx` | 4 abas e 7 gráficos novos do Excel |
| E-A09 | `Teste-excel-com-senha-v0.6.249.xlsx` | Pede a senha e abre |
| E-A10 | `Teste-word-com-senha-v0.6.249.docx` | Pede a senha e abre |
| E-A11 | `Teste-word-ligado-v0.6.253.docx` | 1 tabela e 3 gráficos |
| E-A12 | `Teste-word-graficos-v0.6.257.docx` | 6 gráficos |
| E-A13 | `Teste-word-antigo-v0.6.257.doc` | Abre com o texto e os desenhos |
| E-A14 | `Teste-tabela-dinamica-4.xlsx` | Abas Colheitas, Item calculado, Filtro de data e Gráfico ligado |
| E-A15 | `Teste-word-da-internet.docx` | 2 tabelas e a frase "Fim do formulário." |
| E-A16 | `Teste-word-desenho-antigo.docx` | Caixa de texto, foto e esquema |

Cuidado: o LibreOffice não mostra alguns gráficos novos do Excel, e bibliotecas como o openpyxl não leem certas tabelas dinâmicas. Isso, sozinho, **não prova** defeito do Vértice. Escreva o que viu e em qual programa.

## Parte B · Conferir as páginas de aprovação (E-B)
Em `paginas` estão as 11 páginas sem resposta: v0.6.231, v0.6.232, v0.6.233 e da v0.6.258 à v0.6.265. Para cada item (por exemplo, `V231-01`):
1. Leia o que a página promete e faça no app.
2. Responda: `V231-01 FUNCIONA`, `FUNCIONA EM PARTE` ou `NÃO FUNCIONA`, com o que viu e o print.
3. Diga se o texto e as fotos da página batem com o app.

Você **não aprova** no lugar do Elias. Quem aprova é ele, usando o seu resultado.

## Parte C · Uma semana de uso, de mentira (E-C)
Faça sete rodadas, cada uma como se fosse um dia de trabalho, no mesmo navegador e sem apagar nada entre elas:
1. Planilha de controle de cloro e pH de um mês, com cor para valor fora do limite e um gráfico.
2. Relatório de duas páginas no Documento, com tabela, foto inventada e sumário. Salve em Word e em PDF.
3. Quadro com 20 post-its, setas e Kanban. Imprima.
4. Tabela dinâmica da planilha do dia 1, com botão de filtro. Salve em Excel e abra de novo.
5. Tudo no celular, em janela de 390x844: abrir, escrever, tirar foto, salvar.
6. Tema escuro o dia inteiro, repetindo um pouco de cada coisa.
7. Abra tudo o que fez nos outros dias e confira que está como deixou.

Anote todo defeito novo, mesmo pequeno, com os passos.

## Parte D · O que ficou para trás na pasta 6 antiga (E-D)
No seu resultado de 23/12 (v0.6.142 a v0.6.168), 34 itens ficaram NÃO TESTADO e 45 PARCIAL. Se sobrar tempo, refaça os que não dependem do Word de verdade. As 10 falhas foram corrigidas na v0.6.230, e o roteiro dela está na pasta 8.

## Como responder
Um arquivo só: `RESULTADO-NO-LUGAR-DO-ELIAS.md`, uma linha por item:

`E-A01 OK | PARCIAL | FALHA | NÃO TESTADO · o que aconteceu · em qual programa · nome do print`

No começo do arquivo, duas listas:
1. **Defeitos**, do mais grave para o mais leve, com os passos.
2. **Só o Elias pode fazer**: o que sobrou, o mais curto possível.
