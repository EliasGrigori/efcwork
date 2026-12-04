# Cwork v0.6.75 · trocar o código do talhão (04/12/2026; trilho completo, revisor novo) · APROVADA (04/12 04:14) e PUBLICADA

Página: aprovacao-cwork-v0.6.75-trocar-codigo.html (ITENS 667 a 676). Feita sem acompanhamento (ordem do Elias de 03/12 22:00 e
22:02: três etapas, escolher as recomendadas, não publicar). O pedido: "mudar o código (nome) do talhão no Cwork, TROCANDO EM TUDO
(amostras, planos de coleta, rateio, relatórios e o que guardar o código), com o antigo no histórico".

## O que faz
- Editar o talhão › botão Trocar (Líder ★ ou Administrador) › código novo + motivo › Conferir › Trocar o código.
- Muda sv2_talhoes.codigo (+codigosAntes), sv2_coletas.talhao (+talhaoAntes), sv2_prog.talhao e sv2_rodizio (areas, progs,
  liberadas, fechados). Rateio e relatórios são calculados das amostras. Monitoramento usa o número interno. Auditoria antiga fica.
- Fruta não enviada: identificação e rastreabilidade refeitas (antes no histórico); escrito à mão fica.
- Já enviada: `talhaoEnviado` guarda o código com que saiu; etiqueta e ficha da remessa usam ele.
- Recusa: código de outro (hoje ou antes), código com registros, pedido esperando que cite o talhão ou amostra dele, plano com
  anotação nos dois códigos, sem internet.
- Sobra (aparelho atrasado, EFClaudian): aviso no talhão; "Levar para o código novo" confirma antes e não apaga anotação de plano.
- Até 400 registros num lote; acima, vários; se o banco recusar o lote (permission-denied), lotes de 10; `trocaPendente` +
  "Terminar a troca".
- Junto: data do "Código anterior" no horário local.
- Sem regra nova no Firebase.

## Arquivos
- `src/talcod.js` (novo, prefixo tc; entra depois de cadcol.js), `src/cadcol.js`, `src/cadcol.css`.
- NA HORA DE PUBLICAR pelo repositório, aplicar também: VERSAO 0.6.75 (base.js e sw.js) e as três linhas de
  `tools/montar_sobre_publicado.py` (etiquetas.js: `talhao`; ponte.js: `p('talhao', ...)`; aguarem.js: `remNomeAm`).
- Aqui a versão foi montada por cima do index.html publicado (sem o repositório): o script recalcula o resumo da CSP.

## Revisor novo (sem a conversa): 1 bloqueante, 4 importantes, 4 detalhes
1. Bloqueante: envio retroativo esperando não era visto; a fruta que já estava no laboratório mudava de identificação. CORRIGIDO.
2. "Levar/Terminar" refazia etiqueta sem avisar. CORRIGIDO (confirmação com o aviso).
3. Plano com anotação nos dois códigos: a antiga sumia. CORRIGIDO (começo: recusa; sobra: guarda sem apagar).
4. Reimpressão de amostra enviada saía com o código novo. CORRIGIDO (`talhaoEnviado`).
5. Lote de 400 contra o limite de consultas das regras. TRATADO (queda para lotes de 10). NÃO PROVADO no Firebase real.
6. Trocar o prefixo muda de fazenda. CORRIGIDO com aviso; decisão do Elias no ITEM 675.
7 a 9. Sobra só vista nas amostras carregadas; app antigo pode criar talhão com código já usado; duas trocas ao mesmo tempo.
DISPENSADOS: ficam como limites.
A correção não passou por segunda revisão (uma por etapa).

## Provas
- tools/testes/t_v0675.js: 54 verificações, celular e computador. Revisor 1 a 4: os defeitos aparecem no build anterior aos
  consertos (provas do revisor) e somem no atual. Ponta a ponta com o Monitoramento: mesmo desenho e pivô com o código novo.
  t_v0674: 12 ok.
- NÃO PROVADO: Firebase real e limite de lote; impressão pelo Vértice; bateria completa, medidor e auditoria de rapidez do
  repositório (sem acesso); EFClaudian gravando o código antigo.

## Visto e não mexido (decisão do Elias)
- Fazenda cadastrada no Cwork não ganha `numero`; pela leitura do código, a rastreabilidade da fruta dela sairia com "undefined"
  (programacao.js, pgRastreio). Não rodado. ITEM 676.
- No computador, com a gaveta aberta, a aba "Cadastros" fica cortada (já na v0.6.74).
