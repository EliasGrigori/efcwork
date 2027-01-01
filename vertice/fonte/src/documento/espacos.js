/* Vértice Docs · Documento (v0.6.325, D-285 e D-286): o espaço antes e depois do parágrafo, um lugar só para a folha, a célula da tabela, a caixa de texto,
   o cabeçalho, o rodapé e as notas. Entre dois parágrafos vale o maior dos dois (a soma, com doNotUseHTMLParagraphAutoSpacing); o contextual some entre
   parágrafos do mesmo estilo; o automático (o "Automático" do Word, comum no texto colado da internet) some na lista e no começo da célula. Sem DOM. */
/** o depois de a e o antes de b (f dos dois parágrafos; null = não é parágrafo) */
export function lados(a, b) {
  let depois = (a && a.depois) || 0, antes = (b && b.antes) || 0;
  if (a && b && a.estilo === b.estilo) { if (a.contextual) depois = 0; if (b.contextual) antes = 0; }
  if (a && b && a.numId && a.numId !== '0' && (a.base ?? a.numId) === (b.base ?? b.numId)) { if (a.depoisAuto) depois = 0; if (b.antesAuto) antes = 0; }
  return { depois, antes };
}
/** o mesmo, com os blocos medidos (o controle tem o formato do 1º e o do último parágrafo de dentro) */
export const ladosDe = (a, b) => lados({ ...(a.fFim || a.f), depois: a.depois }, { ...b.f, antes: b.antes });
/** o espaço entre os dois */
export function entre(a, b, somar = false) { const { depois, antes } = lados(a, b); return somar ? depois + antes : Math.max(depois, antes); }
/** os espaços de uma fila de blocos (célula, caixa, cabeçalho): [{ cima, baixo }], baixo só no último */
export function daFila(fs, somar = false) {
  const n = fs.length;
  return fs.map((f, i) => ({ cima: i ? entre(fs[i - 1], f, somar) : f && !f.antesAuto ? f.antes || 0 : 0, baixo: i === n - 1 && f ? f.depois || 0 : 0 }));
}
/** põe os espaços nos elementos já desenhados: itens = [{ el, f }] */
export function porEspacos(itens, somar = false) { daFila(itens.map((x) => x.f || null), somar).forEach((v, i) => { const s = itens[i].el.style; s.marginTop = v.cima + 'pt'; s.marginBottom = v.baixo + 'pt'; }); }
/** dentro de um controle (sumário, seção repetida): os espaços de fora ficam com a conta das folhas. Devolve o formato do último parágrafo */
export function porEspacosNoBloco(itens, somar = false) { if (!itens.length) return null; porEspacos(itens, somar); const u = itens[itens.length - 1]; itens[0].el.style.marginTop = '0'; u.el.style.marginBottom = '0'; return u.f || { depois: 0 }; }
