# Cwork v0.6.88 · Varredura "sem cara de IA" de Coletas (ITENS 768 a 796 aprovados em 06/12; conferência com os ITENS 797 a 812)

PRONTA, NÃO PUBLICADA. Publicar só com "pode publicar" e a regra de publicação segura. Firebase: nada a mudar.

As peças são as mesmas no app inteiro: o que muda em Coletas muda em todas as áreas que usam a peça.

1. **ITEM 797 Botões com texto:** pílula, principal em dourado clarinho, comuns no relevo, ícone numa bolinha de tamanho único, largura pelo nome, 34 px no PC e 40 px no toque (`--btn`; os campos seguem `--campo`). Nomes curtos: Nova, Avulsa, Plano, Novo (nome inteiro no `title`).
2. **ITEM 798 Número:** bolinha `.cs-bdg` no canto (Enviar, Acompanhamento).
3. **ITEM 799 Só ícone com relevo**, raio 10, desce 1 px ao apertar.
4. **ITEM 800 X avermelhado** em fechar e cancelar (`ic('x')` ganha a classe `ic-x`).
5. **ITEM 801 Prazos da água** com relógio.
6. **ITEM 802 Topo:** total inteiro sem centavos, só a setinha, janelinha (z-index 14, abaixo da `.cs-topo`, 15) que rola junto.
7. **ITEM 803 Etiqueta vermelha** com bolinha. 8. **ITEM 804 Barra de baixo** sem bolha, só o quadradinho com relevo.
9. **ITEM 805 Abas internas** em faixa, peça clara que escorrega (250 ms; continua andando entre redesenhos).
10. **ITEM 806 Busca** com fundo embaçado. 11. **ITEM 807 Listas de escolha** com destaque que escorrega (`--hl-y/--hl-h`).
12. **ITEM 808 Segurar para cancelar:** ponta ondulada que mexe (clip-path com onda por quadro), 1 s, anel, texto "Cancelada"; clique só vale se armado.
13. **ITEM 809 Linha do tempo** fina. 14. **ITEM 810 Tabela** afundada, de ponta a ponta, divisórias, largura por arrasto (mínimo 48, dois cliques ajustam, `cw-larg` no aparelho).
15. **ITEM 811 Gaveta no PC** por cima da página. 16. **ITEM 812 Defeito** da lista do Enviar amostras (`.fm-pkl>*{flex-shrink:0}`).

Arquivos: `src/relevo.css` e `src/relevo.js` novos (em `tools/montar.py` depois de `moderno`); `agua.js`, `programacao.js`, `cadcol.js`, `base.js` (VERSAO), `fluidez.js`, `tabela.js`, `analise.js`, `auapres.js`, `auditoria.js`, `lanca.js`, `kit.js`, `restaurar.js` e os CSS de toque. Teste novo `tools/testes/t_v0688.js` (54 no PC, 54 no celular). Fotos e página: `tools/visual/v0788`.
Resultados: bateria 126/127 (t_v0686v esgota o tempo, velho, depende do Vértice); `medir.js --estrito` 0 defeitos, 89 ajustes; `t_html_seg` ok.
Não provado: celular de verdade e Firebase de verdade.
