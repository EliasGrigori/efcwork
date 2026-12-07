# Cwork v0.6.90 · Varredura versão 2 · Almoxarifado (ITENS 828 a 840), aprovados em 07/12/2026

Página de aprovação `aprovacao-almoxarifado-828-a-840.html` (fotos do app de verdade, v0.6.89, com dados inventados; a proposta era maquete por cima). Respostas de 07/12 08:06: todos PASSAM, 828 na OPÇÃO 1, e "Pode publicar e iniciar a próxima etapa". Publicada pela regra de publicação segura. Firebase: nada a mudar.

## O que mudou
1. **ITEM 828 (OPÇÃO 1)** Painel do Almoxarifado sem as 4 caixinhas de número: itens ativos, pedem atenção (amarelo), calibrações vencidas ou a vencer (vermelho se há vencida) e o valor em estoque (por último) ficam no ícone de informação ao lado do nome (`almox.js` `alPainelMeta`).
2. **ITEM 829** O aviso do Painel ("lote vencendo · solicitações pendentes") fica só o letreiro, sem caixa (`.al-aviso:not(.cg-av)`). Os avisos de contagem e calibração em andamento (links) continuam como estavam.
3. **ITEM 830** Calibração sem as 4 caixinhas: os números vão para o ícone de informação, junto com os passos (`calibracao.js` `cbNums` e `cbMeta`).
4. **ITEM 831** Ícone novo `med` (mostrador com ponteiro) no lugar do `eng` (que era igual ao sol do tema) em tudo que é de calibração e equipamento: botão Calibração, janela e cadastro do equipamento, Pedir calibração, aviso do Painel, solicitações de calibração, avisos do Início e o relatório do mês. A Administração e os Prazos/Setores continuam com os ícones deles.
5. **ITEM 832** Números do alto das janelas laterais (`.gv-kv`) sem caixinha, separados por linha fina. Vale para todas as janelas.
6. **ITEM 833** Linha de cima das janelas laterais só com o ícone e os botões; o texto pequeno (`sub`) desce inteiro para a linha da situação (`.gv-det`, com "·" quando há situação). Vale para todas as janelas e formulários.
7. **ITEM 834** DEFEITO: os botões − e + da quantidade (`lcPasso`) ficavam espremidos; agora são quadrados da altura do campo e o campo do número encolhe.
8. **ITEM 835** Valor fixo (`.fm-fixo`) com a cara dos outros campos, numa linha, mesma altura; na saída com um lote só: "L2400 · 7 L" e a validade ao lado do nome do campo ("vence 25/06/2027"). Vale também para as datas fixas da calibração e do rateio.
9. **ITEM 836** O botão de confirmar dos formulários (`lcPe`) ganha a bolinha com o visto. Vale para todos os formulários que usam esse rodapé.
10. **ITEM 837** Conversa: enviar é um botão de ícone (`envia`) ao lado do campo; "Nenhuma mensagem ainda…" e "Ninguém mais está nesta conversa…" saem; a explicação fica atrás do ícone de informação ao lado de "Conversa" (tocar mostra, tocar de novo esconde). O "Avisa no sino: …" continua quando há quem receba. Quem só pode ver continua lendo "Nenhuma mensagem ainda."
11. **ITEM 838** Listas das janelas (`.gv-lotes`: lotes, itens da solicitação, frascos abertos) em linhas com divisória fina, sem caixinha em cada linha.
12. **ITEM 839** Janelinha do ícone de informação: rótulos começam com maiúscula em todas as telas; "R$ … em estoque" vira "Valor em estoque" com só o valor (`cabpad.js` `hpLinhas`).
13. **ITEM 840** Textos sem "(s)", "(ns)", "(ões)" no Almoxarifado, na Calibração e na Contagem (`nPl` em `base.js`).

## Defeito achado e consertado antes de publicar
- O campo fixo novo ficava 2 px mais alto que os outros (borda somada à altura); pego pelo t_v0617 (Nº da solicitação e Data do rateio na mesma altura). Agora `box-sizing:border-box` e altura igual à do campo.

## Testes
- Novo `tools/testes/t_v0690.js`: 47 ok no PC e 47 no celular; na v0.6.89 no ar, 21 falhas.
- Atualizados às regras aprovadas (não dispensados): t_v020 e t_v033 (os números agora no ícone), t_v065, t_v0651 e t_v0655 (rótulos com maiúscula; Conversa com enviar de ícone e a ajuda no ícone), t_v0689 (aceita a versão seguinte).
- Bateria: 127 de 127 passam (t_v034, t_v0634, t_v0635f e t_v0671 falharam só com a máquina carregada e passaram sozinhos); o t_v0686v continua fora (depende do Vértice, já era assim).
- `medir.js --estrito`: 0 defeitos, 88 ajustes (igual à v0.6.89). `t_html_seg`: ok. Telas do Almoxarifado sem rolar para o lado e sem erro no console, no PC e no celular, claro e escuro.
- Ferramentas das fotos: `tools/visual/v0828` (semear-alm.js, cap-alm.js, cap-itens.js, proposta-alm.css/js, monta-alm.py).

Não provado: celular de verdade e Firebase de verdade.
