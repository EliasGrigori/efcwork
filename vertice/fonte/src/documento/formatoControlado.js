/* Vértice Docs · Documento (v0.6.230, Grok 145.6): Controlar Alterações na formatação, como no Word. Com o controle ligado, mudar a
   letra (negrito, cor, tamanho...) guarda no trecho como era antes (<w:rPrChange>), e mudar o parágrafo (alinhamento, recuo, estilo...)
   guarda no parágrafo (<w:pPrChange>). Aceitar, Rejeitar, o Painel de Revisão e a gravação no Word já entendiam essas marcas.
   O que a própria pessoa acabou de inserir não ganha marca de formatação (o Word também não põe). */
import { ReplaceStep } from 'prosemirror-transform';
import { porRPr } from './docx/propsXml.js';

const RX = /<w:rPrChange\b[^>]*\/>|<w:rPrChange\b[^>]*>[\s\S]*?<\/w:rPrChange>/g, RXP = /<w:pPrChange\b[^>]*\/>|<w:pPrChange\b[^>]*>[\s\S]*?<\/w:pPrChange>/g;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const miolo = (x, t) => (new RegExp(`^<w:${t}\\b[^>]*>([\\s\\S]*)</w:${t}>$`).exec(x || '') || ['', ''])[1];
const rLimpo = (r) => miolo((r || '').replace(RX, ''), 'rPr');
/** o que o Word guarda do parágrafo antigo: sem a letra da marca ¶ e sem a seção */
const pLimpo = (p) => miolo((p || '').replace(RXP, '').replace(/<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>/, '').replace(/<w:sectPr\b[\s\S]*?<\/w:sectPr>/, ''), 'pPr');
const rAntes = (r) => { const m = /<w:rPrChange\b[^>]*>([\s\S]*?)<\/w:rPrChange>/.exec(r || ''); return m ? miolo(m[1], 'rPr') : null; };
const pAntes = (p) => { const m = /<w:pPrChange\b[^>]*>([\s\S]*?)<\/w:pPrChange>/.exec(p || ''); return m ? miolo(m[1], 'pPr') : null; };

/* v0.6.299: para o Comparar: a letra e o parágrafo de agora com o de antes guardado dentro (ou null quando são iguais). quem: { id, autor, data } */
const semRuido = (x) => x.replace(/<w:(?:lang|noProof|webHidden)\b[^>]*\/>/g, '').replace(/\sw:(?:hint|rsid\w*)="[^"]*"/g, '').replace(/<w:(?:ins|del)\b[^>]*\/>/g, '');
const deQuem = (q) => `w:id="${q.id}" w:author="${esc(q.autor)}" w:date="${q.data}"`;
export function letraMudou(antes, agora, q) { const a = rLimpo(antes), b = rLimpo(agora); if (semRuido(a) === semRuido(b)) return null; return porRPr((agora || '').replace(RX, ''), 'w:rPrChange', `<w:rPrChange ${deQuem(q)}><w:rPr>${a}</w:rPr></w:rPrChange>`); }
export function paragrafoMudou(antes, agora, q) { const a = pLimpo(antes), b = pLimpo(agora); if (semRuido(a) === semRuido(b)) return null; const c = `<w:pPrChange ${deQuem(q)}><w:pPr>${a}</w:pPr></w:pPrChange>`, s = (agora || '').replace(RXP, ''); return s ? s.replace(/<\/w:pPr>$|\/>$/, (x) => (x[0] === '/' ? '>' : '') + c + '</w:pPr>') : `<w:pPr>${c}</w:pPr>`; }

/** Põe as marcas numa transação nova (tr), comparando o documento de antes e o de agora. Devolve true se marcou algo. */
export function marcarFormatacao({ trs, velho, novo, tr, autor, data, novoId }) {
  const faixas = [];
  for (const t of trs) for (const st of t.steps) { if (st instanceof ReplaceStep) return false; if (st.from != null && st.to > st.from) faixas.push([st.from, st.to]); else if (st.pos != null) faixas.push([st.pos, st.pos + 1]); }
  if (!faixas.length || velho.content.size !== novo.content.size) return false;
  const F = novo.type.schema.marks.formato, quem = `w:author="${esc(autor)}" w:date="${data}"`, visto = new Set();
  const deF = (n) => (n.marks || []).find((m) => m.type === F);
  for (const [a, b] of faixas) novo.nodesBetween(a, b, (n, pos) => {
    if (visto.has(pos)) return true;
    visto.add(pos);
    if (n.type.name === 'paragrafo') {
      const o = velho.nodeAt(pos);
      if (o && o.type === n.type && o.attrs.pPr !== n.attrs.pPr) {
        const antes = pAntes(o.attrs.pPr) ?? pLimpo(o.attrs.pPr), agora = pLimpo(n.attrs.pPr), base = (n.attrs.pPr || '').replace(RXP, '');
        const pPr = antes === agora ? base : base ? base.replace(/<\/w:pPr>$|\/>$/, (x) => (x[0] === '/' ? '>' : '') + `<w:pPrChange w:id="${novoId()}" ${quem}><w:pPr>${antes}</w:pPr></w:pPrChange></w:pPr>`) : `<w:pPr><w:pPrChange w:id="${novoId()}" ${quem}><w:pPr>${antes}</w:pPr></w:pPrChange></w:pPr>`;
        if (pPr !== n.attrs.pPr) tr.setNodeMarkup(pos, null, { ...n.attrs, pPr });
      }
      return true;
    }
    if (!n.isText) return true;
    const rev = n.marks.find((m) => m.type.name === 'revisao');
    if (rev && rev.attrs.t === 'ins' && rev.attrs.autor === autor) return false;
    const m1 = deF(n), r1 = m1 ? m1.attrs.rPr : '';
    velho.nodesBetween(pos, pos + n.nodeSize, (o, p0) => {
      if (!o.isText) return true;
      const de = Math.max(pos, p0), ate = Math.min(pos + n.nodeSize, p0 + o.nodeSize), m0 = deF(o), r0 = m0 ? m0.attrs.rPr : '';
      if (ate <= de || r0 === r1) return false;
      const antes = rAntes(r0) ?? rLimpo(r0), agora = rLimpo(r1);
      const semMarca = r1.replace(RX, '').replace(/^<w:rPr><\/w:rPr>$/, '');
      const rPr = antes === agora ? semMarca : porRPr(semMarca, 'w:rPrChange', `<w:rPrChange w:id="${novoId()}" ${quem}><w:rPr>${antes}</w:rPr></w:rPrChange>`);
      if (rPr === r1) return false;
      if (rPr) tr.addMark(de, ate, F.create({ rPr, css: m1 ? m1.attrs.css : '' })); else tr.removeMark(de, ate, F);
      return false;
    });
    return false;
  });
  return tr.docChanged;
}
