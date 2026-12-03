/* Vértice Docs · Documento (v0.6.107, 4ª parte da v0.7.0): edição como no Word.
   Link (Inserir › Link, Remover link, Ctrl+clique abre), Maiúsculas e minúsculas (Shift+F3), quebra de linha (Shift+Enter),
   mover parágrafo (Alt+Shift+↑/↓), pular de parágrafo (Ctrl+↑/↓) e Selecionar tudo.
   O link do Word é um <w:hyperlink r:id> no parágrafo e o endereço fica em word/_rels/document.xml.rels; o Vértice grava os dois. */
import { TextSelection, AllSelection } from 'prosemirror-state';
import { esquema } from './esquema.js';
import { escapar, desescapar } from './docx/xmlBruto.js';
import { estilosDoArquivo } from './partesDoc.js';

const REL_LINK = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink';

/** o estilo de caractere "Hyperlink" (azul sublinhado) do arquivo, ou acrescenta. Devolve { xml, id } */
export function garantirEstiloLink(xml) {
  const tem = [...String(xml || '').matchAll(/<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g)]
    .find((m) => /w:type="character"/.test(m[1]) && /<w:name w:val="Hyperlink"\/>/i.test(m[2]));
  if (tem) return { xml, id: /w:styleId="([^"]*)"/.exec(tem[1])[1] };
  const ids = new Set([...String(xml || '').matchAll(/w:styleId="([^"]*)"/g)].map((m) => m[1]).concat(estilosDoArquivo(xml).map((s) => s.id)));
  let id = 'Hyperlink', k = 1;
  while (ids.has(id)) id = 'Hyperlink' + k++;
  const def = `<w:style w:type="character" w:styleId="${id}"><w:name w:val="Hyperlink"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/><w:rPr><w:color w:val="0563C1" w:themeColor="hyperlink"/><w:u w:val="single"/></w:rPr></w:style>`;
  return { xml: String(xml).replace(/<\/w:styles>\s*$/, def + '</w:styles>'), id };
}

/** põe o endereço nas ligações do documento; devolve { xml, id } (reaproveita se o mesmo endereço já está lá) */
export function garantirRelLink(rels, url) {
  const alvo = escapar(url).replace(/"/g, '&quot;');
  const tem = new RegExp(`<Relationship [^>]*Id="([^"]+)"[^>]*Type="${REL_LINK.replace(/[./]/g, '\\$&')}"[^>]*Target="${alvo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).exec(rels)
    || new RegExp(`<Relationship [^>]*Type="${REL_LINK.replace(/[./]/g, '\\$&')}"[^>]*Target="${alvo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*Id="([^"]+)"`).exec(rels);
  if (tem) return { xml: rels, id: tem[1] };
  const id = 'rId' + (Math.max(0, ...[...rels.matchAll(/Id="rId(\d+)"/g)].map((m) => Number(m[1]))) + 1);
  return { xml: rels.replace('</Relationships>', `<Relationship Id="${id}" Type="${REL_LINK}" Target="${alvo}" TargetMode="External"/></Relationships>`), id };
}

/** o endereço de um link do Word (pelo r:id nas ligações, ou o w:anchor de um link interno) */
export function enderecoDoLink(bruto, rels) {
  const id = (/<w:hyperlink\b[^>]*\sr:id="([^"]+)"/.exec(bruto) || [])[1];
  if (id) { const m = new RegExp(`<Relationship [^>]*Id="${id}"[^>]*>`).exec(rels || ''); const t = m && /Target="([^"]*)"/.exec(m[0]); return t ? desescapar(t[1]) : ''; }
  const ancora = (/<w:hyperlink\b[^>]*\sw:anchor="([^"]+)"/.exec(bruto) || [])[1];
  return ancora ? '#' + ancora : '';
}
export const ehLink = (n) => n && n.type.name === 'ilhaInline' && n.attrs.nome === 'w:hyperlink';

/** endereço digitado: sem "http" vira https://; e-mail vira mailto: */
export function normalizarEndereco(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith('#')) return s;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return 'mailto:' + s;
  return 'https://' + s;
}

/* ---------- Maiúsculas e minúsculas ---------- */
const capitalizar = (t) => t.replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
export const CAIXAS = {
  frase: (t) => t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()),
  minusculas: (t) => t.toLowerCase(),
  maiusculas: (t) => t.toUpperCase(),
  palavras: (t) => capitalizar(t.toLowerCase()),
  alternar: (t) => [...t].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(''),
};
/** Shift+F3, como no Word: minúsculas, MAIÚSCULAS e Cada Palavra, em volta */
export function proximaCaixa(t) {
  if (t === t.toLowerCase()) return 'maiusculas';
  if (t === t.toUpperCase()) return 'palavras';
  return 'minusculas';
}
/** troca as letras da seleção (cada pedaço mantém a formatação dele) */
export function mudarCaixa(state, qual) {
  const { from, to, empty } = state.selection;
  if (empty) return null;
  const pedacos = [];
  state.doc.nodesBetween(from, to, (n, pos) => { if (n.isText) pedacos.push({ de: Math.max(from, pos), ate: Math.min(to, pos + n.nodeSize), n }); return true; });
  const texto = pedacos.map((p) => state.doc.textBetween(p.de, p.ate)).join('');
  const k = qual === 'ciclo' ? proximaCaixa(texto) : qual;
  const f = CAIXAS[k];
  if (!f) return null;
  /* a frase e as palavras olham o texto inteiro, para a 1ª letra de cada pedaço sair certa */
  const novo = f(texto);
  const tr = state.tr;
  let i = 0;
  for (const p of pedacos) {
    const len = p.ate - p.de, trecho = novo.slice(i, i + len); i += len;
    if (trecho !== state.doc.textBetween(p.de, p.ate)) tr.replaceWith(p.de, p.ate, esquema.text(trecho, p.n.marks));
  }
  return tr.setSelection(TextSelection.create(tr.doc, from, to));
}

/* ---------- teclado ---------- */
export const QUEBRA_LINHA_XML = '<w:r><w:br/></w:r>';
/** Shift+Enter: quebra de linha (o texto continua no mesmo parágrafo, na linha de baixo) */
export function quebraDeLinha(state) {
  if (state.selection.$from.parent.type.name !== 'paragrafo') return null;
  return state.tr.replaceSelectionWith(esquema.nodes.ilhaInline.create({ bruto: QUEBRA_LINHA_XML, nome: 'w:r', texto: '\n' }), false).scrollIntoView();
}
/** Alt+Shift+↑/↓: o parágrafo (ou os escolhidos) troca de lugar com o bloco de cima ou de baixo */
export function moverParagrafo(state, sentido) {
  const { $from, $to } = state.selection;
  if ($from.depth < 1) return null;
  const i0 = $from.index(0), i1 = $to.index(0), doc = state.doc;
  const vizinho = sentido < 0 ? i0 - 1 : i1 + 1;
  if (vizinho < 0 || vizinho >= doc.childCount) return null;
  const outro = doc.child(vizinho);
  if (outro.type.name === 'ilhaBloco' && outro.attrs.nome === 'w:sectPr') return null;
  let ini = 0; for (let i = 0; i < i0; i++) ini += doc.child(i).nodeSize;
  let fim = ini; for (let i = i0; i <= i1; i++) fim += doc.child(i).nodeSize;
  const tr = state.tr;
  if (sentido < 0) {
    const de = ini - outro.nodeSize;
    tr.delete(de, ini).insert(fim - outro.nodeSize, outro);
    return tr.setSelection(TextSelection.create(tr.doc, state.selection.from - outro.nodeSize, state.selection.to - outro.nodeSize)).scrollIntoView();
  }
  tr.delete(fim, fim + outro.nodeSize).insert(ini, outro);
  return tr.setSelection(TextSelection.create(tr.doc, state.selection.from + outro.nodeSize, state.selection.to + outro.nodeSize)).scrollIntoView();
}
/** Ctrl+↑/↓: vai para o começo do parágrafo (ou do de cima) / do de baixo */
export function pularParagrafo(state, sentido) {
  const { $head } = state.selection, doc = state.doc;
  const i = $head.index(0);
  const comeco = (k) => { let p = 0; for (let j = 0; j < k; j++) p += doc.child(j).nodeSize; return p; };
  let alvo = sentido < 0 ? ($head.parentOffset > 0 ? i : i - 1) : i + 1;
  while (alvo >= 0 && alvo < doc.childCount && doc.child(alvo).type.name !== 'paragrafo') alvo += sentido;
  if (alvo < 0 || alvo >= doc.childCount) return null;
  return state.tr.setSelection(TextSelection.create(doc, comeco(alvo) + 1)).scrollIntoView();
}
export const selecionarTudo = (state) => state.tr.setSelection(new AllSelection(state.doc));
