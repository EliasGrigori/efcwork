/* v0.6.88 (varredura CQ de 01/12): Enter e Tab andam como no Excel.
   1) Enter dentro de uma seleção de várias células anda só lá dentro (Enter desce pela coluna e passa para a
      próxima; Tab vai pela linha e passa para a de baixo; Shift volta). A seleção continua.
   2) Tab, Tab, Enter volta para a coluna onde começaram os Tabs, na linha de baixo.
   Contas puras: Planilha.jsx só chama. */

const tamFaixa = (f) => (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1);

/* posição da célula na ordem de passeio: Enter vai por coluna; Tab vai por linha */
function indiceNa(f, l, c, porLinha) {
  const alt = f.l2 - f.l1 + 1, larg = f.c2 - f.c1 + 1;
  return porLinha ? (l - f.l1) * larg + (c - f.c1) : (c - f.c1) * alt + (l - f.l1);
}
function celulaDe(f, i, porLinha) {
  const alt = f.l2 - f.l1 + 1, larg = f.c2 - f.c1 + 1;
  return porLinha ? { l: f.l1 + Math.floor(i / larg), c: f.c1 + (i % larg) } : { l: f.l1 + (i % alt), c: f.c1 + Math.floor(i / alt) };
}

/* A seleção pede o passeio por dentro? Uma célula só (ou só a mescla da célula ativa) não pede. */
export function andaDentro(faixas, ativa, mescla = null) {
  if (!faixas || !faixas.length) return false;
  if (faixas.length > 1) return true;
  const f = faixas[0];
  if (tamFaixa(f) <= 1) return false;
  if (mescla && mescla.l1 === f.l1 && mescla.l2 === f.l2 && mescla.c1 === f.c1 && mescla.c2 === f.c2) return false;
  return f.l1 <= ativa.l && ativa.l <= f.l2 && f.c1 <= ativa.c && ativa.c <= f.c2;
}

/* Próxima célula ativa dentro da seleção.
   dl = +1/-1 (Enter/Shift+Enter) ou dc = +1/-1 (Tab/Shift+Tab). visivel(l, c) pula linhas e colunas ocultas.
   No fim da última faixa volta para o começo da primeira (como o Excel). Devolve null se nada está visível. */
export function proximaNaSelecao(faixas, ativa, dl, dc, visivel = () => true) {
  const porLinha = !!dc;
  const passo = (dl || dc) < 0 ? -1 : 1;
  let fi = faixas.findIndex((f) => f.l1 <= ativa.l && ativa.l <= f.l2 && f.c1 <= ativa.c && ativa.c <= f.c2);
  if (fi < 0) fi = faixas.length - 1;
  let i = indiceNa(faixas[fi], ativa.l, ativa.c, porLinha);
  const total = faixas.reduce((n, f) => n + tamFaixa(f), 0);
  for (let k = 0; k < Math.min(total, 200000); k++) {
    i += passo;
    if (i >= tamFaixa(faixas[fi])) { fi = (fi + 1) % faixas.length; i = 0; }
    else if (i < 0) { fi = (fi - 1 + faixas.length) % faixas.length; i = tamFaixa(faixas[fi]) - 1; }
    const cel = celulaDe(faixas[fi], i, porLinha);
    if (visivel(cel.l, cel.c)) return cel;
  }
  return null;
}

/* Marca do Tab: guarda a coluna de partida. Vale enquanto a célula ativa for a que o último Tab deixou. */
export function marcarTab(marca, ativa) {
  if (marca && marca.chegou && marca.chegou.l === ativa.l && marca.chegou.c === ativa.c) return { ...marca, chegou: null };
  return { l: ativa.l, c0: ativa.c, chegou: null };
}
/* Enter depois de Tab: quantas colunas voltar. null = andar normal. */
export function colunasDeVolta(marca, ativa) {
  if (!marca || !marca.chegou || marca.chegou.l !== ativa.l || marca.chegou.c !== ativa.c) return null;
  return marca.c0 - ativa.c;
}
