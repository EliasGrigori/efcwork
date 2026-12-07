# Cwork v0.6.89 · Cabeçalho padrão (ITENS 813 a 820) e congelamento em dois níveis (ITENS 821 a 827), aprovados em 07/12/2026

Publicada com o "Pode publicar" de 07/12 (03:43), pela regra de publicação segura. Firebase: nada a mudar.

## Cabeçalho padrão (o mesmo em todas as telas, PC e celular)
1. **ITEM 813 Legenda fora:** some o texto embaixo do nome da página (`.cs-meta`) e a legenda solta (`.pg-lg`).
2. **ITEM 814 Ícone de informação** ao lado do nome, só nas telas que têm o que avisar: círculo de 24 px (botão de 36 px, toque de 40 px). Abre uma janelinha com cada número (rótulo e valor; atraso em vermelho; total completo) e, na Programação, as cores das áreas. Esc, voltar e tocar fora fecham uma camada só; continua aberta quando a tela se redesenha.
3. **ITEM 815** O (!) da Programação e a setinha do total (ITEM 792) viram o mesmo ícone.
4. **ITENS 816 a 820 Botões** sempre na linha logo abaixo do nome, encostados à direita, cada um da largura do nome, mesma altura; abas na mesma altura em todas as abas da área.

## Congelamento em dois níveis (todas as páginas)
5. **ITENS 821 a 823 Topo parado:** caminho, nome, botões e abas ficam parados logo abaixo da barra de cima; só o que está abaixo das abas rola. A faixa atrás da barra de cima fica opaca (sem linhas passando por trás). No celular, ao rolar, o caminho some e o nome fica com 18 px (150 ms; o degrau da escala de letras abaixo dos 22 px; a maquete usava 20); no topo tudo volta. PC congela tudo como está.
6. **ITENS 824 a 826 Título das colunas preso:** quando encosta nas abas, fica preso ali (cópia presa que acompanha a rolagem para o lado). Tocar nela vai para o título de verdade: o menu da coluna abre logo embaixo do título preso. A faixa de ferramentas da tabela (+, colunas, planilha, imprimir) rola e some.
7. **ITEM 827** A página rola inteira; a tabela não rola mais por dentro (sai o `html.pag-fixa` da v0.6.15). Mais linhas continuam chegando sozinhas no fim da página.

## Defeitos achados e consertados antes de publicar
- Nomes do módulo novo colidiam com a Calibração (`cbAbre` existe lá): o módulo usa o prefixo `hp` (funções e classes do congelamento) e `ci-` (ícone). O `cg-` é da Contagem.
- Tocar na setinha do título preso não abria o menu (a seta é SVG, que não tem `.click()`): o toque é repassado como evento.
- O menu da coluna nascia acima do título preso (medido antes de o bloco ter o tamanho certo): o bloco é medido na hora de cada desenho.
- No celular, o título preso ficava por cima do fundo escuro do menu: agora fica na mesma camada da página.
- Linhas da tabela apareciam por trás da barra de cima ao rolar: faixa opaca.

## Arquivos
`src/cabpad.css` e `src/cabpad.js` novos (em `tools/montar.py` depois de `relevo`); `relevo.js`/`relevo.css` sem o topo do ITEM 792; `moderno.css` sem `pag-fixa` e sem a largura igual dos botões no celular; `tabela.js` (`tbAltura` só desfaz a altura antiga; menu da coluna usa `hpRectTh`); `base.js` (VERSAO). Teste novo `tools/testes/t_v0689.js` (97 no PC, 97 no celular). Testes antigos atualizados ao padrão novo (não dispensados): t_v045, t_v051, t_v0615, t_v0615c, t_v0615d, t_v065, t_v0651, t_v0655, t_v0688. Ferramentas das maquetes: `tools/visual/v0813` e `v0821`.

Resultados: bateria 127/128 (t_v0686v esgota o tempo também na v0.6.88 limpa: depende do Vértice); `medir.js --estrito` 0 defeitos, 88 ajustes (igual à v0.6.88); `t_html_seg` ok.
Limite conhecido: arrastar coluna para trocar de lugar não funciona no título preso (só no título de verdade, com a página no alto).
Não provado: celular de verdade e Firebase de verdade.
