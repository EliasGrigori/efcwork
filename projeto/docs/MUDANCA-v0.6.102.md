# Cwork v0.6.102 · Rateios, varredura versão 2 (ITENS 1034 a 1038), aprovados em 20/12/2026

Página `aprovacao-rateios-1034-a-1038.html`: os 5 itens Passa; "Pode publicar e iniciar a próxima etapa". O Vértice e o Monitoramento não foram mexidos. Firebase: nada novo.

## O que mudou
1. **ITEM 1034** A tabela mostra uma parte por vez: Pendentes, Com solicitação, Canceladas e Todos (botão no começo da barra; abre na última escolhida; a escolha fica no aparelho). O filtro Situação saiu. A coluna Rateio segue a parte mostrada (em Todos, como antes). O link do Início ("amostra enviada sem solicitação de compra") abre em Pendentes sem guardar a escolha. `rateio.js`
2. **ITEM 1035** Emitir solicitação: a nota da O.S foi para o ícone ao lado de "3 · O.S das remessas". `rateio.js`; o ícone de informação agora também funciona no nome de um passo (`lanca.js`, `lanca.css`).
3. **ITEM 1036** Emitir solicitação: a nota do fim foi para o ícone ao lado do título (Campo e água e Calibração, cada uma com a sua). `rateio.js`
4. **ITEM 1037** Escolher quais, no celular: o nome e a linha de baixo inteiros. `rateio.css`
5. **ITEM 1038** O nome da página passou a ser "Rateios", igual ao menu. `rateio.js`

## Testes
- Novo `t_v06102.js`: 33 ok (PC e celular).
- Teste que ficou velho e foi consertado: `t_v0617` (abria em todas as linhas e usava o filtro Situação; agora vê Todos e usa a parte Pendentes; trocar de parte não é filtro, então o selo continua "no total").
- Bateria: 139 de 139 (t_v0686v fora, depende do Vértice); t_v0634 falhou só com vários testes ao mesmo tempo e passa sozinho.
- Medidor estrito: 0 defeitos, 88 ajustes (igual à v0.6.101).
