/* Vértice Docs · Documento (v0.6.301): as notas de rodapé, as notas de fim e os comentários vão junto quando o texto é copiado.
   No Word eles moram fora do texto (footnotes.xml, endnotes.xml, comments.xml) e o texto só guarda a marca com o número. Aqui a nota (ou o
   comentário, com as respostas, o autor, a data e o "resolvido") ganha um número livre no documento de chegada e entra na parte dele.
   Só textos, sem tela. */
import { comNota, idNotaLivre, lerNotas, tipoNota } from './notasXml.js';
import { COM, comComentario, comResolvido, idLivre, lerComentarios, paraIdLivre } from './comentariosXml.js';
import { filhos } from './docx/xmlBruto.js';

const tx = (ps, n) => (ps.find((p) => p.nome === n) || {}).texto || '', at = (x, a) => (new RegExp(`\\s${a}="([^"]*)"`).exec(x) || [])[1];
const elemento = (xml, nome, id) => (new RegExp(`<${nome}\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</${nome}>`).exec(xml) || [''])[0];
const RUN = (el, ids) => new RegExp(`<w:r\\b[^>]*>(?:(?!</w:r>)[\\s\\S])*?<w:${el}\\b[^>]*\\sw:id="${ids}"[^>]*/>(?:(?!</w:r>)[\\s\\S])*?</w:r>`, 'g');
export const temNotaOuComentario = (x) => /<w:(?:footnoteReference|endnoteReference|commentReference)\b/.test(x);

/** os números das notas e dos comentários que o texto usa: { f, e, c } (o comentário só conta com a marca do fim, como no Word) */
export function idsUsados(xml) {
  const q = (el) => [...new Set([...String(xml).matchAll(new RegExp(`<w:${el}\\b[^>]*\\sw:id="(\\d+)"`, 'g'))].map((m) => m[1]))];
  return { f: q('footnoteReference'), e: q('endnoteReference'), c: q('commentReference') };
}

/** o lugar do começo do texto do primeiro parágrafo (depois do w:pPr) */
function comecoDoTexto(x) {
  const i = x.search(/<w:p[\s>]/); if (i < 0) return -1; const p = filhos(x.slice(i))[0]; if (!p) return -1;
  const d = filhos(x.slice(i), p.dentroIni, p.dentroFim)[0]; return i + (d && d.nome === 'w:pPr' ? d.fim : p.dentroIni);
}

/** separa o que vai junto. dest: partes de chegada; troca(nota XML, parte de onde veio) → XML com as ligações novas; so: { f, e, c } com os números
    que ganham número novo (os outros ficam como estão). Devolve { corpo, itens }: o corpo já com os números novos */
export function separarNotas(dest, origem, corpo0, { troca = (x) => x, so = null } = {}) {
  let corpo = corpo0; const itens = [], usa = idsUsados(corpo);
  for (const t of ['f', 'e']) {
    const T = tipoNota(t), el = T.ref.slice(2), xml = tx(origem, T.parte); let livre = +idNotaLivre(dest, t, so ? corpo : '');
    for (const id of usa[t]) {
      if (so && !so[t].has(id)) continue; const n = elemento(xml, T.nota, id);
      if (!n || /\sw:type="(?:separator|continuation)/.test(n.slice(0, n.indexOf('>')))) { corpo = corpo.replace(RUN(el, id), ''); continue; }
      const novo = String(livre++); itens.push({ t, id, novo, xml: troca(limpa(n), T.parte) }); corpo = corpo.replace(new RegExp(`(<w:${el}\\b[^>]*\\sw:id=")${id}"`, 'g'), `$1\u0002${novo}"`);
    }
  }
  const cs = lerComentarios(origem), xml = tx(origem, COM); let livre = +idLivre(dest, so ? corpo : '');
  for (const id of usa.c) {
    if (so && !so.c.has(id)) continue; const c = cs.find((x) => x.id === id), n = c && elemento(xml, 'w:comment', id);
    if (!n) { corpo = corpo.replace(RUN('commentReference', id), ''); continue; }
    const novo = String(livre++); itens.push({ t: 'c', id, novo, c, xml: troca(limpa(n), COM) }); corpo = corpo.replace(new RegExp(`(<w:comment(?:RangeStart|RangeEnd|Reference)\\b[^>]*\\sw:id=")${id}"`, 'g'), `$1\u0002${novo}"`);
    if (!new RegExp(`<w:commentRangeStart\\b[^>]*w:id="\u0002${novo}"`).test(corpo)) { const i = comecoDoTexto(corpo); if (i >= 0) corpo = corpo.slice(0, i) + `<w:commentRangeStart w:id="\u0002${novo}"/>` + corpo.slice(i); } /* copiou do meio para o fim: o comentário fica no pedaço copiado */
  }
  const ficam = so ? new Set(usa.c.filter((id) => !so.c.has(id))) : new Set(); /* o começo ou o fim de um comentário que não veio */
  corpo = corpo.replace(/<w:commentRange(?:Start|End)\b[^>]*\sw:id="([^"]*)"[^>]*\/>/g, (m, id) => (id[0] === '\u0002' || ficam.has(id) ? m : '')).replace(/\u0002/g, '');
  return { corpo, itens };
}
const limpa = (n) => n.replace(/\s\w+:(?:paraId|textId)="[^"]*"/g, '').replace(/<w:sectPr\b[\s\S]*?<\/w:sectPr>/g, '');

/** o que o pedaço usa (wp:, a:, r:...) tem de estar declarado no começo da parte */
function comNomes(xml, raiz, pedaco, deOnde) {
  const abre = (new RegExp(`<${raiz}\\b[^>]*>`).exec(xml) || [''])[0], la = (new RegExp(`<${raiz}\\b[^>]*>`).exec(deOnde) || [''])[0]; let x = '';
  for (const p of new Set([...pedaco.matchAll(/[<\s]([A-Za-z][\w]*):[A-Za-z]/g)].map((m) => m[1]))) if (p !== 'xmlns' && p !== 'xml' && !abre.includes(`xmlns:${p}="`) && !new RegExp(`xmlns:${p}="`).test(pedaco)) { const u = at(la, 'xmlns:' + p); if (u) x += ` xmlns:${p}="${u}"`; }
  return x ? xml.replace(abre, abre.replace(/\s*\/?>$/, (f) => x + f)) : xml;
}

/** põe as notas e os comentários nas partes de chegada */
export function porNotas(partes, origem, itens) {
  let ps = partes; const novo = new Map(itens.filter((i) => i.t === 'c').map((i) => [i.id, i.novo]));
  const troca = (parte, raiz, el, i) => { const x = tx(ps, parte), velho = elemento(x, el, i.novo), dentro = i.xml.slice(i.xml.indexOf('>') + 1, i.xml.lastIndexOf('</')); if (!velho) return; const n = velho.slice(0, velho.indexOf('>') + 1) + i.dentro(dentro, velho) + `</${el}>`; ps = ps.map((p) => (p.nome === parte ? { nome: parte, texto: comNomes(x.replace(velho, () => n), raiz, n, tx(origem, parte)) } : p)); };
  for (const i of itens.filter((x) => x.t !== 'c')) { const T = tipoNota(i.t); ps = comNota(ps, i.t, i.novo, ''); troca(T.parte, T.raiz, T.nota, { ...i, dentro: (d) => d }); }
  const cs = itens.filter((x) => x.t === 'c').sort((a, b) => !!a.c.pai - !!b.c.pai);
  for (const i of cs) {
    const paraId = paraIdLivre(ps, +i.novo * 7919 + Date.now() % 1e6);
    ps = comComentario(ps, { id: i.novo, autor: i.c.autor, iniciais: i.c.iniciais, data: i.c.data, texto: '', paraId, pai: i.c.pai ? novo.get(i.c.pai) || null : null });
    troca(COM, 'w:comments', 'w:comment', { ...i, dentro: (d, velho) => { const l = filhos(d), u = l.filter((p) => p.nome === 'w:p').pop(); if (!u) return velho.slice(velho.indexOf('>') + 1, velho.lastIndexOf('</')); return d.slice(0, u.ini) + d.slice(u.ini).replace(/^<w:p\b/, `<w:p w14:paraId="${paraId}" w14:textId="77777777"`); } });
    if (i.c.resolvido && !i.c.pai) ps = comResolvido(ps, i.novo, true);
  }
  for (const i of cs) if (i.c.resolvido && !i.c.pai) ps = comResolvido(ps, i.novo, true); /* as respostas seguem o de cima */
  return ps;
}

/** no mesmo documento: a nota que ainda está no texto vira outra nota igual (duas marcas não podem dividir a mesma); a que foi recortada volta com o número dela */
export function renovarNotas(partes, corpo, noTexto) {
  const usa = idsUsados(corpo), so = {}; for (const k of ['f', 'e', 'c']) so[k] = new Set(usa[k].filter((id) => noTexto[k].includes(id)));
  const s = separarNotas(partes, partes, corpo, { so });
  return { partes: s.itens.length ? porNotas(partes, partes, s.itens) : partes, corpo: s.corpo };
}
export { lerNotas };
