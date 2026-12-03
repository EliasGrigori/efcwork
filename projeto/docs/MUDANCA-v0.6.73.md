# Cwork v0.6.73 · o desenho dos talhões na nuvem (com o Monitoramento v0.7.7)

Data: 03/12/2026. Detalhes, decisões e provas: `MUDANCA-v0.7.7.md` (no fonte do Monitoramento; cópia aqui ao lado).

- `src/monitora.js`: a porta passa à versão 4 (recurso `'desenho'`). `desenho(id, campos, uid)` grava em `sv2_talhoes` só os campos
  do desenho (geo… e pivoGeo), em nome de quem está no Cwork, e registra na Auditoria (`desenho_talhao`). Recusa com `code`:
  `sem-acesso`, `outra-pessoa`, `so-lider` (não é o Administrador nem o Líder ★ com Coletas liberado, como nas regras [R8]),
  `campo-fora`, `grande` (mais de 800 mil caracteres), `not-found`. `usuario()` passa a dizer `desenha`.
- `src/monliga.js`: o ícone com a forma desenha o `geo` de qualquer talhão (todos os pedaços); depois a fatia da parte; depois o
  alfinete. O botão ganha `data-forma`.
- `src/base.js`: VERSAO 0.6.73.
- `tools/auditoria/efcwork.json`: o passo "Novo talhão com a parte escolhida" do medidor (já falhava na v0.6.72) fecha a
  confirmação e o formulário antes de abrir o Novo talhão.
- Teste novo: `tools/testes/t_v0673.js` (20 conferências; na v0.6.72 para logo na porta).
- Regras do Firestore: nenhuma mudança. `GUIA-SIMULADOR-v0.6.73.md` tem 3 testes que só conferem a regra de talhões que já vale.
