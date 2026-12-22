# Listas de testes da regressão (22/12/2026, v0.6.222)

Rodar da pasta `vertice/fonte`, com o `dist` construído (`npm run build`), em blocos de 10 a 15 por vez (cada chamada até 10 min):

    bash scripts/ferramentas/reg.sh $(sed -n 1,13p scripts/ferramentas/listas/testes-documento.txt)

- `testes-documento.txt` (79): os do Documento (Word).
- `testes-planilha-e-app.txt` (74): Planilha, Excel e o resto do app (faixa, alvos, layout, fluidez, deitado, toque...).
- `testes-quadro.txt` (25): Quadro e Kanban.
- Navegador (o grande), em 4 faixas, uma por vez:
  `DE=1 ATE=70`, `DE=66 ATE=140`, `DE=141 ATE=210`, `DE=190` com `timeout 595 node scripts/_rodar.mjs testar-navegador`.
- Regras: `npm test` (1.214) e `npm run test:fidelidade` (42).

Falhas que já existiam (não são da etapa): testar-seta-menu, testar-v0663, testar-paginacao (não abre neste ambiente),
testar-partes-doc (falta a amostra do Cwork); as 4 "v0.6.2" do navegador com `DE=190` (começo no meio; passam em `DE=141 ATE=210`);
testar-quadro-grande mede tempo e pode falhar com a máquina ocupada (rodar de novo).
Versão de antes, para provar que um teste novo falha nela: `DIST=<pasta dist> timeout 400 node scripts/_rodar.mjs <teste>`.
