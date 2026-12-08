# Monitoramento v0.7.28 (08/12/2026) · Profundidade, o relevo da Cwork (ITENS 918 a 922; 909 aprovado)

Regra do Elias (08/12 12:06): o que a Cwork tem se repete igual no Monitoramento. "Pode publicar, iniciar a próxima etapa" (12:06).

- Variáveis do relevo da Cwork (relevo.css v0.6.88): --rv-bg, --rv-bd, --rv-sh, --rv-shp, claro e escuro.
- Listas em cartões, só com CSS (nenhum DOM muda): em .lista e .sem-rows, as linhas ganham 12 px de folga dos lados; a primeira de cada grupo (primeira filha ou logo depois de algo que não é linha) arredonda em cima (10 px) com a luz fina, a última (última filha ou antes de algo que não é linha) arredonda embaixo com a sombra macia. Os títulos dos grupos (.gr) ficam no fundo.
- Botões com texto (.btn): pílula com relevo; .btn.pr dourado clarinho com o ícone na bolinha dourada; os outros com o ícone numa bolinha clara; .btn.cr continua com o texto vermelho; ao apertar descem 1 px. Filtros (.ddb) com relevo e canto de 10 px. Rodapé no fundo da tela.
- Semana: o gráfico (.sem) e os cartões do lado (.sem-card) com relevo; no celular o gráfico ganhou 12 px de folga e as barras dos dias continuam com 44 px (padding 10, vão 4).
- Tabelas: .tb-w "afundada" e o título das colunas com sombra, como na Cwork.
- ITEM 906 (faltou na 0.7.27): a marca de cor no começo das linhas da Semana virou a bolinha de 8 px.
- Os botões do mapa não mudaram: o ITEM 907 voltou como proposta nova (ITEM 923, maquete).
- Testes: t_v0728 novo (33 ok; com a v0.7.27, 23 falhas). Ajustado: t_v0631 (478: no celular a Semana é um cartão com 12 px de folga de cada lado). Suíte inteira: só as falhas antigas (t_v0616, t_v0714, t_v0716; t_v0711 falhou uma vez com a máquina cheia e passa sozinho). Os 4 testes RAIZ passam. Auditoria visual de 13 telas, celular e PC, claro e escuro: sem achado.
- Não provado: celular real; navegador sem :has() (Chrome antes da 105, Safari antes do 15.4): lá as linhas ficam sem o canto e a sombra do cartão, mas funcionam.
