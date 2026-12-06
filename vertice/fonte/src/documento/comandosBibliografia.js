/* Vértice Docs · Documento (v0.6.151, 0.7.6c): Referências › Citações e Bibliografia (Inserir Citação, Nova Fonte, Gerenciar Fontes,
   Estilo ABNT/APA/Vancouver, Bibliografia), como no Word. As fontes do documento vão no arquivo (customXml); a Lista Mestra fica no aparelho.
   Carrega no primeiro uso. */
import { textoVisivel, escapar } from './docx/xmlBruto.js';
import { esquema } from './esquema.js';
import { garantirTitulo } from './partesDoc.js';
import * as B from './bibliografiaXml.js';

const MESTRA = 'vertice-fontes-mestra';
export const lerMestra = () => { try { const l = JSON.parse(localStorage.getItem(MESTRA) || '[]'); return Array.isArray(l) ? l.slice(0, 500) : []; } catch { return []; } };
const gravarMestra = (l) => { try { localStorage.setItem(MESTRA, JSON.stringify(l.slice(0, 500))); return true; } catch { return false; } };

export function acoesBibliografia({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const doc = () => B.lerFontes(ctx.partes());
  const gravar = (fontes, estilo, rotulo) => { ctx.gravarPartes((p) => B.comFontes(p, fontes, estilo), rotulo); };
  /** as citações do texto, na ordem: [{ pos, n, tag, pagina }] */
  function citacoes() {
    const out = [];
    v().state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && B.ehCitacao(n.attrs.bruto)) { const c = B.lerCitacao(n.attrs.bruto); if (c) out.push({ pos, n, ...c }); return false; } return n.type.name !== 'ilhaInline'; });
    return out;
  }
  const citadas = () => [...new Set(citacoes().map((c) => c.tag))];
  const blocos = () => { const out = []; v().state.doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && B.ehBibliografia(n.attrs.bruto)) out.push({ n, pos }); }); return out; };
  const estiloTitulo = () => { const x = ctx.parte('word/styles.xml'), g = garantirTitulo(x, 1); if (g.xml !== x) ctx.mudarParte('word/styles.xml', g.xml); return g.id; };

  /** refaz o texto das citações e as bibliografias (estilo, números do Vancouver, fontes mudadas) */
  function atualizar(dado = null) { /* dado: { fontes, estilo } antes de gravar (o texto muda primeiro; gravar depois leva tudo junto) */
    const { fontes, estilo } = dado ? { ...doc(), ...dado } : doc(), cs = citacoes(), cit = [...new Set(cs.map((c) => c.tag))], nums = B.numeros(fontes, cit), por = new Map(fontes.map((f) => [f.tag, f]));
    const tr = v().state.tr; let mudou = 0;
    for (const c of cs) {
      const t = B.textoDaCitacao(por.get(c.tag), estilo, { pagina: c.pagina, numero: nums.get(c.tag) || 1 });
      const b = c.n.attrs.bruto.replace(/(<w:fldChar w:fldCharType="separate"\/><\/w:r>)[\s\S]*?(<w:r><w:fldChar w:fldCharType="end"\/>)/, `$1<w:r><w:rPr><w:noProof/></w:rPr><w:t xml:space="preserve">${escapar(t)}</w:t></w:r>$2`);
      if (b !== c.n.attrs.bruto) { tr.setNodeMarkup(c.pos, null, { ...c.n.attrs, bruto: b, texto: textoVisivel(b) }); mudou++; }
    }
    if (mudou) v().dispatch(tr);
    for (const x of blocos().reverse()) {
      const atual = v().state.doc.nodeAt(x.pos), tit = B.tituloDaBibliografia(atual.attrs.bruto);
      const novo = B.bibliografiaXml(fontes, estilo, { titulo: tit, estiloTitulo: (/<w:pStyle w:val="([^"]*)"\/>/.exec(atual.attrs.bruto) || [])[1] || estiloTitulo(), citadas: cit }, Number((/<w:id w:val="(\d+)"/.exec(atual.attrs.bruto) || [])[1]) || 1);
      if (novo !== atual.attrs.bruto) v().dispatch(v().state.tr.setNodeMarkup(x.pos, null, { ...atual.attrs, bruto: novo, texto: textoVisivel(novo) }));
    }
    return true;
  }
  function inserirCitacao(tag, pagina = '', dado = null) {
    if (!pode()) return true;
    const { fontes, estilo } = dado ? { ...doc(), ...dado } : doc(), f = fontes.find((x) => x.tag === tag);
    if (!f) return aviso('Esta fonte não está no documento.');
    const pg = String(pagina || '').replace(/[^\w\-–.,]/g, '').slice(0, 20);
    const xml = B.citacaoXml(tag, B.textoDaCitacao(f, estilo, { pagina: pg, numero: 1 }), pg, Date.now());
    const ilha = esquema.nodes.ilhaInline.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) });
    v().dispatch(v().state.tr.replaceSelectionWith(ilha, true).scrollIntoView());
    atualizar(dado); v().focus();
    return true;
  }
  function salvarFonte(o) {
    if (!o || !o.fonte) return true;
    const { fontes, estilo } = doc(), f = { ...o.fonte, autores: (o.fonte.autores || []).filter((a) => a && a.sobrenome) };
    if (!String(f.titulo || '').trim()) return aviso('A fonte precisa de um título.');
    const usadas = new Set([...fontes.map((x) => x.tag), ...lerMestra().map((x) => x.tag)].filter((t) => t !== f.tag));
    if (!f.tag || (!o.editar && usadas.has(f.tag))) f.tag = B.marcaNova(f, usadas);
    if (o.lista === 'mestra' || o.mestra !== false) { const m = lerMestra(); gravarMestra(m.some((x) => x.tag === f.tag) ? m.map((x) => (x.tag === f.tag ? f : x)) : [...m, f]); }
    if (o.lista === 'mestra') return true;
    if (!pode()) return true;
    const l = fontes.some((x) => x.tag === f.tag) ? fontes.map((x) => (x.tag === f.tag ? f : x)) : [...fontes, f];
    if (o.citar) inserirCitacao(f.tag, o.pagina, { fontes: l, estilo }); else atualizar({ fontes: l, estilo });
    gravar(l, estilo, o.editar ? 'Editar fonte' : 'Nova fonte');
    return true;
  }
  function copiar(o) {
    const { fontes, estilo } = doc();
    if (o.para === 'atual') { if (!pode()) return true; const f = lerMestra().find((x) => x.tag === o.tag); if (f && !fontes.some((x) => x.tag === f.tag)) { const l = [...fontes, f]; atualizar({ fontes: l, estilo }); gravar(l, estilo, 'Copiar fonte'); } }
    else { const f = fontes.find((x) => x.tag === o.tag), m = lerMestra(); if (f && !m.some((x) => x.tag === f.tag)) gravarMestra([...m, f]); }
    return true;
  }
  function excluir(o) {
    if (o.de === 'mestra') { gravarMestra(lerMestra().filter((x) => x.tag !== o.tag)); return true; }
    if (!pode()) return true;
    if (citadas().includes(o.tag)) return aviso('Esta fonte está citada no texto: apague a citação antes de excluir a fonte.');
    const { fontes, estilo } = doc(), l = fontes.filter((x) => x.tag !== o.tag); atualizar({ fontes: l, estilo }); gravar(l, estilo, 'Excluir fonte'); return true;
  }
  function estilo(nome) {
    if (!B.ESTILOS[nome] || !pode()) return true;
    const { fontes } = doc(); atualizar({ fontes, estilo: nome }); gravar(fontes, nome, 'Estilo da bibliografia');
    return aviso(`Estilo da bibliografia: ${B.ESTILOS[nome]}.`);
  }
  function bibliografia(titulo) {
    if (!pode()) return true;
    const { fontes, estilo: est } = doc(), st = v().state, idx = st.selection.$from.index(0), no = st.doc.child(idx);
    let ini = 0; for (let i = 0; i < idx; i++) ini += st.doc.child(i).nodeSize;
    const vazio = no.type.name === 'paragrafo' && no.childCount === 0;
    const xml = B.bibliografiaXml(fontes, est, { titulo, estiloTitulo: estiloTitulo(), citadas: citadas() }, Date.now());
    v().dispatch(st.tr.replaceWith(vazio ? ini : ini + no.nodeSize, ini + no.nodeSize, esquema.nodes.ilhaBloco.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) })).scrollIntoView());
    if (!fontes.length) aviso('Ainda não há fontes no documento: use Inserir Citação › Adicionar Nova Fonte.');
    return true;
  }
  const ler = () => { const d = doc(); return { atual: d.fontes, estilo: d.estilo, mestra: lerMestra(), citadas: citadas(), estilos: B.ESTILOS, tipos: B.TIPOS }; };
  return {
    'referencias.inserirCitacao': () => { if (ctx.aoJanela) ctx.aoJanela('citacao', { ler }); return true; },
    'referencias.aplicarCitacao': (a) => { const o = json(a); return o ? inserirCitacao(o.tag, o.pagina) : true; },
    'referencias.novaFonte': () => { if (ctx.aoJanela) ctx.aoJanela('fonte', { ler, citar: false }); return true; },
    'referencias.salvarFonte': (a) => salvarFonte(json(a)),
    'referencias.gerenciarFontes': () => { if (ctx.aoJanela) ctx.aoJanela('fontes', { ler }); return true; },
    'referencias.copiarFonte': (a) => { const o = json(a); return o ? copiar(o) : true; },
    'referencias.excluirFonte': (a) => { const o = json(a); return o ? excluir(o) : true; },
    'referencias.estiloABNT': () => estilo('ABNT'),
    'referencias.estiloAPA': () => estilo('APA'),
    'referencias.estiloVancouver': () => estilo('Vancouver'),
    'referencias.bibliografia': () => bibliografia('Bibliografia'),
    'referencias.referenciasBib': () => bibliografia('Referências'),
    'referencias.inserirBibliografia': () => bibliografia(''),
    'referencias.atualizarBibliografia': () => atualizar(),
  };
}
