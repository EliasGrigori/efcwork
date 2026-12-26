/* Vértice Docs · Documento (v0.6.153, 0.7.6e): os códigos de campo do Word na tela.
   Alt+F9 mostra o código de todos os campos ({ PAGE }, { DATE \@ "dd/MM/yyyy" }) no lugar do resultado; Shift+F9 só o campo do cursor.
   Os campos escondidos (XE do índice e TA do índice de autoridades) aparecem com o ¶ ligado, como no Word.
   Só muda a tela: o arquivo continua igual. */
import { Plugin, PluginKey } from 'prosemirror-state';
import { comSinal } from './blocosCom.js';
import { Decoration } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { desescapar } from './docx/xmlBruto.js';

export const CHAVE_CODIGOS = new PluginKey('codigosDeCampo');
const RE_PECA = /<w:fldChar\b[^>]*w:fldCharType="(begin|separate|end)"[^>]*\/?>|<w:instrText\b[^>]*>([^<]*)<\/w:instrText>|<w:instrText\b[^>]*\/>/g;
const travadoAttr = (s) => /\bw:fldLock="(1|true|on)"/.test(s || '');
/** campo escondido do Word (marca do índice remissivo, de autoridades, do sumário): só aparece com o ¶ */
export const ehEscondido = (instr) => /^\s*(XE|TA|TC|RD)\b/i.test(instr || '');

/** todos os campos do texto, em ordem: [{ ini, fim, tipo: 'simples'|'composto', instr, sep, travado, nivel }]
    ini e fim são as posições do editor; sep é onde começa o resultado (composto) */
const comCampo = comSinal((n) => n.type.name === 'ilhaInline' && (n.attrs.nome === 'w:fldSimple' || /<w:fldChar\b|<w:instrText\b/.test(n.attrs.bruto || ''))); /* v0.6.262 */
export function camposDoDoc(doc) {
  const out = [], pilha = [];
  comCampo(doc, (n, pos) => {
    if (n.type.name === 'ilhaBloco') return false;
    if (n.type.name !== 'ilhaInline') return true;
    const b = n.attrs.bruto || '';
    if (n.attrs.nome === 'w:fldSimple') {
      const m = /^<w:fldSimple\b[^>]*\sw:instr="([^"]*)"/.exec(b);
      out.push({ ini: pos, fim: pos + n.nodeSize, tipo: 'simples', instr: m ? desescapar(m[1]).trim() : '', sep: pos, travado: travadoAttr(/^<w:fldSimple\b[^>]*>/.exec(b)[0]), nivel: pilha.length });
      return false;
    }
    if (!/<w:fldChar\b|<w:instrText\b/.test(b)) return false;
    RE_PECA.lastIndex = 0; let m;
    while ((m = RE_PECA.exec(b))) {
      if (m[1] === 'begin') pilha.push({ ini: pos, tipo: 'composto', instr: '', sep: null, travado: travadoAttr(m[0]), nivel: pilha.length });
      else if (m[1] === 'separate') { if (pilha.length) pilha[pilha.length - 1].sep = pos + n.nodeSize; }
      else if (m[1] === 'end') { const c = pilha.pop(); if (c) { c.fim = pos + n.nodeSize; c.instr = c.instr.trim(); if (c.sep == null) c.sep = c.fim; out.push(c); } }
      else if (m[2] != null && pilha.length) pilha[pilha.length - 1].instr += desescapar(m[2]);
    }
    return false;
  });
  return out.sort((a, b) => a.ini - b.ini);
}
/** o campo em que o cursor está (o de dentro, se houver um dentro do outro), ou null */
export function campoNoCursor(doc, pos) {
  const l = camposDoDoc(doc).filter((c) => pos >= c.ini && pos <= c.fim);
  return l.sort((a, b) => b.nivel - a.nivel)[0] || null;
}

function etiqueta(doc, texto, classe) {
  const s = doc.createElement('span'); s.className = classe; s.textContent = '{ ' + texto + ' }'; s.setAttribute('contenteditable', 'false'); s.setAttribute('data-codigo', texto);
  return s;
}
function decoracoes(doc, est) {
  const ds = [];
  for (const c of camposDoDoc(doc)) {
    if (ehEscondido(c.instr)) { if (est.marcas) ds.push(Decoration.widget(c.ini, (v) => etiqueta(v.dom.ownerDocument, c.instr, 'dc-cod dc-cod-oculto'), { side: -1, key: 'e' + c.ini + c.instr })); continue; } /* só com o ¶: fora dele nem entra na tela */
    if (c.nivel > 0) continue; /* o campo de dentro aparece no código do de fora */
    if (!(est.todos !== est.um.has(c.ini))) continue;
    ds.push(Decoration.widget(c.ini, (v) => etiqueta(v.dom.ownerDocument, c.instr, 'dc-cod' + (c.travado ? ' dc-cod-travado' : '')), { side: -1, key: 'c' + c.ini + c.instr + c.travado }));
    if (c.tipo === 'simples') ds.push(Decoration.node(c.ini, c.fim, { class: 'dc-campo-oculto' }));
    else {
      doc.nodesBetween(c.ini, c.fim, (n, p) => { if (n.type.name === 'ilhaInline' && p >= c.ini && p < c.fim) ds.push(Decoration.node(p, p + n.nodeSize, { class: 'dc-campo-oculto' })); return true; });
      if (c.sep < c.fim) ds.push(Decoration.inline(c.sep, c.fim, { class: 'dc-campo-oculto' }));
    }
  }
  return criarDecos(doc, ds);
}

/** o estado da tela: { todos: Alt+F9 ligado, um: campos trocados com Shift+F9 (as posições de começo), marcas: o ¶ ligado } */
export const codigosDeCampo = new Plugin({
  key: CHAVE_CODIGOS,
  state: {
    init: (_, s) => { const est = { todos: false, um: new Set(), marcas: false }; return { ...est, deco: decoracoes(s.doc, est) }; },
    apply(tr, velho, _s, novo) {
      const m = tr.getMeta(CHAVE_CODIGOS);
      if (!m && !tr.docChanged) return velho;
      let est = { todos: velho.todos, um: velho.um, marcas: velho.marcas };
      if (tr.docChanged) est.um = new Set([...est.um].map((p) => tr.mapping.map(p)));
      if (m && m.todos != null) est = { ...est, todos: m.todos, um: new Set() };
      if (m && m.marcas != null) est = { ...est, marcas: m.marcas };
      if (m && m.trocar != null) { const um = new Set(est.um); if (um.has(m.trocar)) um.delete(m.trocar); else um.add(m.trocar); est = { ...est, um }; }
      return { ...est, deco: decoracoes(novo.doc, est) };
    },
  },
  props: { decorations: (s) => CHAVE_CODIGOS.getState(s).deco },
});
export const codigosLigados = (state) => { const e = CHAVE_CODIGOS.getState(state); return !!(e && e.todos); };

/* ---------- mudar o XML do campo ---------- */
/** trava (ou destrava) o campo: o atributo w:fldLock no fldSimple ou no começo do campo composto */
export const comTrava = (bruto, travar) => bruto.replace(/<w:fldSimple\b[^>]*?(?=\/?>)|<w:fldChar\b[^>]*w:fldCharType="begin"[^>]*?(?=\/?>)/, (t) => { const s = t.replace(/\s+w:fldLock="[^"]*"/, '').replace(/\s*\/$/, ''); return travar ? s + ' w:fldLock="1"' : s; });
