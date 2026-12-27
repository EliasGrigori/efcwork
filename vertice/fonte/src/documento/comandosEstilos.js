/* Vértice Docs · Documento (v0.6.156, 0.7.7c): Estilos como no Word (galeria com os estilos rápidos, painel ao lado, Criar, Modificar,
   Atualizar para Corresponder à Seleção, Excluir, Inspetor, Gerenciar e Aplicar Estilos) e a aba Design (Temas, Cores, Fontes, Conjunto
   de Estilos, Espaçamento entre Parágrafos, Definir como Padrão, Cor da Página e Bordas da Página). Carrega no primeiro uso. */
import { porPPr, porRPr } from './docx/propsXml.js';
import { idNormal, garantirTitulo } from './partesDoc.js';
import * as F from './formatar.js';
import * as S from './estilosDoc.js';
import * as T from './temasDoc.js';
import { gravarConjuntoPessoal } from './conjuntosEstilo.js';
import { TextSelection, SelectionRange } from 'prosemirror-state';
import { SelecaoVarios } from './comandosLocalizar.js';
import { chaveBusca } from './buscaDoc.js';

export const CHAVE_PADRAO = 'vertice-padrao-docx';
const CM = 72 / 2.54;
const hex = (c) => String(c || '').replace('#', '').toUpperCase();

export function acoesEstilos({ ctx, pars, trechos, estado }) {
  const v = () => ctx.view, E = () => ctx.E();
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const estilos = () => ctx.parte('word/styles.xml') || '';
  const salvarEstilos = (x, rotulo) => { if (x === estilos()) return false; ctx.mudarParte('word/styles.xml', x); if (ctx.refazer) ctx.refazer(); if (ctx.gravarAgora) ctx.gravarAgora(rotulo); return true; };

  /* ---------- aplicar ---------- */
  function aplicarId(id, vinc) {
    if (!pode()) return true;
    const st = S.listaDeEstilos(estilos()).find((s) => s.id === id); if (!st) return aviso('Este estilo não está mais no documento.');
    /* v0.6.212 (0.8.14c): estilo vinculado com só um pedaço do parágrafo escolhido vale como estilo de caractere, como no Word */
    const sel = v().state.selection, pedaco = vinc && st.tipo === 'paragraph' && !sel.empty && sel.$from.sameParent(sel.$to) && (sel.from > sel.$from.start() || sel.to < sel.$from.end());
    if (pedaco) { const g = S.garantirVinculo(estilos(), id); if (g.vinculo) { if (g.xml !== estilos()) { ctx.mudarParte('word/styles.xml', g.xml); if (ctx.refazer) ctx.refazer(); } return trechos((rPr) => porRPr(rPr, 'w:rStyle', `<w:rStyle w:val="${g.vinculo}"/>`)); } }
    if (st.tipo === 'character') return trechos((rPr) => porRPr(rPr, 'w:rStyle', `<w:rStyle w:val="${id}"/>`));
    return pars(F.ESTILO(id, idNormal(estilos())));
  }
  function rapido(nome, vinc) {
    if (!pode()) return true;
    const h = /^heading (\d)$/i.exec(nome);
    let x = estilos(), id;
    if (h) { const g = garantirTitulo(x, Number(h[1])); x = g.xml; id = g.id; } else { const g = S.garantirRapido(x, nome, idNormal(x)); x = g.xml; id = g.id; }
    if (!id) return aviso('Este estilo não está no documento.');
    if (x !== estilos()) ctx.mudarParte('word/styles.xml', x);
    return aplicarId(id, vinc);
  }

  /* ---------- Criar e Modificar ---------- */
  function formatoDe(f, r) {
    return { fonte: r.fonte || '', pt: r.pt || 11, negrito: !!r.negrito, italico: !!r.italico, sublinhado: !!r.sublinhado, cor: r.cor || '', alin: f ? ({ both: 'both', center: 'center', right: 'right', end: 'right' }[f.alin] || 'left') : 'left',
      entre: f && f.linha && f.linha.tipo === 'auto' ? Math.round(f.linha.mult * 100) / 100 : 1, antes: f ? f.antes || 0 : 0, depois: f ? f.depois || 0 : 0, esq: f ? Math.round((f.esq || 0) / CM * 100) / 100 : 0, primeira: f ? Math.round((f.primeira || 0) / CM * 100) / 100 : 0 };
  }
  const opcoes = () => S.listaDeEstilos(estilos()).filter((s) => !s.oculto || s.rapido).map((s) => ({ id: s.id, pt: s.pt, tipo: s.tipo }));
  function janelaNovo() {
    const e = estado(), x = estilos(), ids = new Set(S.listaDeEstilos(x).map((s) => s.pt));
    let n = 1; while (ids.has('Estilo' + n)) n++;
    const base = (e.par && e.par.estilo) || idNormal(x);
    if (ctx.aoJanela) ctx.aoJanela('estiloDoc', { modo: 'novo', nome: 'Estilo' + n, tipo: 'paragraph', base, prox: '', rapido: true, ...formatoDe(e.par, e.trecho || {}), estilos: opcoes() });
    return true;
  }
  function janelaModificar(id) {
    const st = S.listaDeEstilos(estilos()).find((s) => s.id === id); if (!st) return aviso('Este estilo não está mais no documento.');
    const pf = E().paragrafo(st.tipo === 'paragraph' ? `<w:pPr><w:pStyle w:val="${id}"/></w:pPr>` : '', { semNumero: true });
    const r = st.tipo === 'character' ? E().trecho(pf.r, `<w:rPr><w:rStyle w:val="${id}"/></w:rPr>`) : pf.r;
    if (ctx.aoJanela) ctx.aoJanela('estiloDoc', { modo: 'modificar', id, nome: st.pt, nomeWord: st.nome, tipo: st.tipo, base: st.base, prox: st.prox, rapido: st.rapido, proprio: st.proprio, ...formatoDe(st.tipo === 'paragraph' ? pf.p : null, r), estilos: opcoes() });
    return true;
  }
  function salvar(o) {
    if (!pode() || !o) return true;
    const x = estilos(), lista = S.listaDeEstilos(x);
    const nome = String(o.nome || '').trim(); if (!nome) return aviso('Dê um nome ao estilo.');
    if (o.modo === 'novo' && lista.some((s) => s.pt.toLowerCase() === nome.toLowerCase() || s.nome.toLowerCase() === nome.toLowerCase())) return aviso('Já existe um estilo com este nome.');
    const velho = o.modo === 'modificar' ? lista.find((s) => s.id === o.id) : null;
    const id = velho ? velho.id : S.idLivre(x, nome);
    const props = velho ? S.propsDoEstilo(velho) : { pPr: '', rPr: '' };
    let rPr = props.rPr, pPr = props.pPr;
    const pt = Number(String(o.pt).replace(',', '.'));
    if (o.fonte) rPr = porRPr(rPr, 'w:rFonts', `<w:rFonts w:ascii="${o.fonte}" w:hAnsi="${o.fonte}" w:cs="${o.fonte}"/>`);
    if (pt > 0) { rPr = porRPr(rPr, 'w:sz', `<w:sz w:val="${Math.round(pt * 2)}"/>`); rPr = porRPr(rPr, 'w:szCs', `<w:szCs w:val="${Math.round(pt * 2)}"/>`); }
    rPr = porRPr(rPr, 'w:b', o.negrito ? '<w:b/>' : '<w:b w:val="0"/>'); rPr = porRPr(rPr, 'w:i', o.italico ? '<w:i/>' : '<w:i w:val="0"/>');
    rPr = porRPr(rPr, 'w:u', o.sublinhado ? '<w:u w:val="single"/>' : null);
    rPr = porRPr(rPr, 'w:color', o.cor ? `<w:color w:val="${hex(o.cor)}"/>` : null);
    if (o.tipo !== 'character') {
      pPr = porPPr(pPr, 'w:jc', o.alin && o.alin !== 'left' ? `<w:jc w:val="${o.alin}"/>` : null);
      pPr = porPPr(pPr, 'w:spacing', `<w:spacing w:before="${Math.round((Number(o.antes) || 0) * 20)}" w:after="${Math.round((Number(o.depois) || 0) * 20)}" w:line="${Math.round((Number(String(o.entre).replace(',', '.')) || 1) * 240)}" w:lineRule="auto"/>`);
      const esq = Number(String(o.esq).replace(',', '.')) || 0, pri = Number(String(o.primeira).replace(',', '.')) || 0;
      pPr = porPPr(pPr, 'w:ind', esq || pri ? `<w:ind w:left="${Math.round(esq * CM * 20)}"${pri > 0 ? ` w:firstLine="${Math.round(pri * CM * 20)}"` : pri < 0 ? ` w:hanging="${Math.round(-pri * CM * 20)}"` : ''}/>` : null);
    }
    const nomeWord = velho && !velho.proprio ? velho.nome : nome;
    const novoX = S.comEstilo(x, { id, nome: nomeWord, tipo: o.tipo === 'character' ? 'character' : 'paragraph', base: o.base || (o.tipo === 'character' ? '' : idNormal(x)), prox: o.prox || '', rapido: !!o.rapido, rPr, pPr, proprio: velho ? velho.proprio : true });
    if (o.modo === 'novo') { ctx.mudarParte('word/styles.xml', novoX); aplicarId(id); if (ctx.refazer) ctx.refazer(); } /* primeiro o texto, depois grava (gravar antes desfaz a mudança do texto quando o Documento recarrega) */
    else salvarEstilos(novoX, 'Modificar Estilo');
    return aviso(o.modo === 'novo' ? `Estilo "${nome}" criado e aplicado.` : `Estilo "${S.nomePt(nomeWord)}" modificado: tudo que usa ele mudou junto.`);
  }

  /* ---------- Atualizar para Corresponder à Seleção ---------- */
  const FICA_P = new Set(['w:pStyle', 'w:numPr', 'w:sectPr', 'w:rPr', 'w:pPrChange']);
  const filhosDe = (x, raiz) => [...String(x || '').replace(new RegExp(`^<${raiz}>|</${raiz}>$`, 'g'), '').matchAll(/<(w:\w+)\b[^>]*?(?:\/>|>[\s\S]*?<\/\1>)/g)].map((m) => [m[1], m[0]]);
  function atualizar(id) {
    if (!pode()) return true;
    const x = estilos(), st = S.listaDeEstilos(x).find((s) => s.id === id); if (!st) return true;
    const s = v().state, par = s.selection.$from.parent, primeiro = par.firstChild && par.firstChild.isText ? par.firstChild : null;
    const rDireto = primeiro ? ((primeiro.marks.find((m) => m.type.name === 'formato') || {}).attrs || {}).rPr || '' : '';
    const rSem = porRPr(porRPr(rDireto, 'w:rStyle', null), 'w:lang', null);
    const pSem = st.tipo === 'paragraph' ? filhosDe(par.attrs.pPr, 'w:pPr').filter(([n]) => !FICA_P.has(n)).map(([, el]) => el).join('') : '';
    const props = S.propsDoEstilo(st);
    const pPr = pSem ? S.juntar(props.pPr, `<w:pPr>${pSem}</w:pPr>`, 'w:pPr') : props.pPr, rPr = rSem ? S.juntar(props.rPr, rSem, 'w:rPr') : props.rPr;
    let el = st.xml.replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, '').replace(/<w:rPr>[\s\S]*?<\/w:rPr>/, '');
    el = el.replace('</w:style>', (st.tipo === 'paragraph' ? pPr : '') + rPr + '</w:style>');
    ctx.mudarParte('word/styles.xml', x.replace(st.xml, el));
    /* o parágrafo deixa de ter o formato direto que foi para o estilo */
    const tiraR = new Set(filhosDe(rSem, 'w:rPr').map(([, e]) => e));
    if (st.tipo === 'paragraph') pars((p) => filhosDe(p, 'w:pPr').filter(([n]) => FICA_P.has(n)).length ? `<w:pPr>${filhosDe(p, 'w:pPr').filter(([n]) => FICA_P.has(n)).map(([, e]) => e).join('')}</w:pPr>` : '');
    if (tiraR.size) trechos((r) => { const fica = filhosDe(r, 'w:rPr').filter(([, e]) => !tiraR.has(e)).map(([, e]) => e).join(''); return fica ? `<w:rPr>${fica}</w:rPr>` : ''; });
    if (ctx.refazer) ctx.refazer(); if (ctx.gravarAgora) ctx.gravarAgora('Atualizar Estilo');
    return aviso(`"${st.pt}" agora tem o formato da seleção.`);
  }

  /* ---------- Excluir ---------- */
  function excluir(id) {
    if (!pode()) return true;
    const x = estilos(), st = S.listaDeEstilos(x).find((s) => s.id === id);
    if (!S.podeExcluir(st)) return aviso('Os estilos do Word (Normal, Títulos e os da galeria) não podem ser excluídos.');
    const tr = v().state.tr;
    v().state.doc.descendants((n, pos) => {
      if (n.type.name === 'paragrafo' && new RegExp(`<w:pStyle w:val="${id}"/>`).test(n.attrs.pPr || '')) tr.setNodeMarkup(pos, null, { ...n.attrs, pPr: porPPr(n.attrs.pPr, 'w:pStyle', null) });
      if (n.isText) { const m = n.marks.find((k) => k.type.name === 'formato'); if (m && m.attrs.rPr.includes(`<w:rStyle w:val="${id}"/>`)) { const r = porRPr(m.attrs.rPr, 'w:rStyle', null); tr.removeMark(pos, pos + n.nodeSize, m); if (r) tr.addMark(pos, pos + n.nodeSize, m.type.create({ ...m.attrs, rPr: r })); } }
      return true;
    });
    ctx.mudarParte('word/styles.xml', S.semEstilo(x, id));
    if (tr.docChanged) v().dispatch(tr);
    if (ctx.refazer) ctx.refazer(); if (ctx.gravarAgora) ctx.gravarAgora('Excluir Estilo');
    return aviso(`Estilo "${st.pt}" excluído; o texto dele voltou ao Normal.`);
  }

  /* ---------- Limpar (Inspetor) ---------- */
  const limparPar = () => (pode() ? pars((p) => { const fica = filhosDe(p, 'w:pPr').filter(([n]) => FICA_P.has(n)).map(([, e]) => e).join(''); return fica ? `<w:pPr>${fica}</w:pPr>` : ''; }) : true);
  const limparCar = () => (pode() ? trechos((r) => { const fica = filhosDe(r, 'w:rPr').filter(([n]) => n === 'w:rStyle' || n === 'w:lang').map(([, e]) => e).join(''); return fica ? `<w:rPr>${fica}</w:rPr>` : ''; }) : true);
  const limparEstiloCar = () => (pode() ? trechos((r) => porRPr(r, 'w:rStyle', null)) : true);

  /* ---------- Design ---------- */
  const tema = () => ctx.parte('word/theme/theme1.xml') || '';
  function mudarTema(f, rotulo) {
    if (!pode()) return true;
    const t = tema(); if (!t) return aviso('Este documento não tem tema (veio de um programa que não grava o tema do Office).');
    const n = f(t); if (n === t) return true;
    ctx.mudarParte('word/theme/theme1.xml', n); if (ctx.refazer) ctx.refazer(); if (ctx.gravarAgora) ctx.gravarAgora(rotulo);
    return true;
  }
  function conjunto(nome) {
    if (!pode()) return true;
    let x = estilos(); for (const n of [1, 2, 3]) x = garantirTitulo(x, n).xml;
    salvarEstilos(T.comConjunto(x, nome), 'Conjunto de Estilos');
    return aviso(`Conjunto de Estilos "${nome}": os Títulos 1, 2 e 3 mudaram.`);
  }
  /* v0.6.206: Salvar como um Novo Conjunto de Estilos (fica neste aparelho, como os modelos pessoais) */
  function salvarConjunto(nome) {
    let x = estilos(); for (const n of [1, 2, 3]) x = garantirTitulo(x, n).xml;
    const par = (n) => { const st = S.listaDeEstilos(x).find((s) => s.nome.toLowerCase() === 'heading ' + n); const e = st ? st.xml : ''; return [(/<w:pPr>[\s\S]*?<\/w:pPr>/.exec(e) || ['<w:pPr></w:pPr>'])[0], (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(e) || ['<w:rPr></w:rPr>'])[0]]; };
    const gravar = (n) => { const t = String(n || '').trim().slice(0, 60); if (!t) return; if (T.CONJUNTOS[t]) { aviso(`"${t}" já é um conjunto do Word; escolha outro nome.`); return; } if (!gravarConjuntoPessoal({ nome: t, h1: par(1), h2: par(2), h3: par(3), quando: Date.now() })) { aviso('O aparelho não deixou guardar o conjunto.'); return; } aviso(`Conjunto "${t}" salvo neste aparelho: aparece em Personalizado na galeria da aba Design.`); };
    if (nome) { gravar(nome); return true; }
    if (ctx.aoPerguntar) ctx.aoPerguntar({ titulo: 'Salvar como um Novo Conjunto de Estilos', campo: 'Nome do conjunto', valor: 'Meu conjunto', confirmar: 'Salvar', max: 60, aoConfirmar: gravar });
    return true;
  }
  function espacamento(k) { if (!pode()) return true; salvarEstilos(T.comEspacamento(estilos(), k, idNormal(estilos())), 'Espaçamento entre Parágrafos'); return true; }
  function padrao() {
    const dados = { estilos: estilos(), tema: tema(), quando: Date.now() };
    try { localStorage.setItem(CHAVE_PADRAO, JSON.stringify(dados)); } catch { return aviso('O aparelho não deixou guardar o padrão.'); }
    return aviso('Pronto: os documentos novos deste aparelho vão nascer com estes estilos, cores e fontes.');
  }
  function corPagina(c) {
    if (!pode() || !ctx.mudarAntes) return true;
    const cor = hex(c);
    ctx.mudarAntes((a) => { const sem = a.replace(/<w:background\b[^>]*\/>|<w:background\b[^>]*>[\s\S]*?<\/w:background>/, ''); return cor ? sem.replace(/(<w:document\b[^>]*>)/, `$1<w:background w:color="${cor}"/>`) : sem; }, 'Cor da Página');
    const st = ctx.parte('word/settings.xml') || '';
    if (cor && st && !/<w:displayBackgroundShape\/>/.test(st)) ctx.mudarParte('word/settings.xml', st.replace(/(<w:settings\b[^>]*>)/, '$1<w:displayBackgroundShape/>'));
    const raiz = v().dom.closest('[data-documento]'); if (raiz) raiz.querySelectorAll('.dc-folha').forEach((f) => { f.style.background = cor ? '#' + cor : ''; });
    return true;
  }
  /* v0.6.212 (0.8.14c): Selecionar Todas as Ocorrências e Remover da Galeria de Estilos (o menu de cada estilo no painel) */
  function ocorrencias(id) {
    const x = estilos(), st = S.listaDeEstilos(x).find((s) => s.id === id), normal = idNormal(x), achados = [];
    if (!st) return achados;
    v().state.doc.descendants((n, pos) => {
      if (st.tipo === 'character') { if (n.isText && n.marks.some((k) => (k.attrs && k.attrs.rPr || '').includes(`<w:rStyle w:val="${id}"/>`))) { const u = achados[achados.length - 1]; if (u && u.ate === pos) u.ate = pos + n.nodeSize; else achados.push({ de: pos, ate: pos + n.nodeSize }); } return true; }
      if (n.type.name !== 'paragrafo') return true;
      const m = /<w:pStyle w:val="([^"]*)"/.exec(n.attrs.pPr || ''); if ((m ? m[1] : normal) === id) achados.push({ de: pos + 1, ate: pos + n.nodeSize - 1 });
      return false;
    });
    return achados;
  }
  function selecionarTodas(id) {
    const ac = ocorrencias(id), d = v().state.doc; if (!ac.length) return aviso('Nenhum trecho usa este estilo.');
    const tr = v().state.tr;
    if (ac.length === 1) tr.setSelection(TextSelection.create(d, ac[0].de, ac[0].ate));
    else tr.setSelection(new SelecaoVarios(ac.map((a) => new SelectionRange(d.resolve(a.de), d.resolve(a.ate))))).setMeta(chaveBusca, { achados: ac, estilo: 'selecao', atual: -1 });
    v().dispatch(tr.scrollIntoView()); v().focus();
    return aviso(`${ac.length} ${ac.length === 1 ? 'ocorrência escolhida' : 'ocorrências escolhidas'}.`);
  }
  function removerGaleria(id) {
    if (!pode()) return true;
    const x = estilos(), st = S.listaDeEstilos(x).find((s) => s.id === id); if (!st || !st.rapido) return true;
    salvarEstilos(x.replace(st.xml, st.xml.replace(/<w:qFormat\/>/, '')), 'Remover da Galeria de Estilos');
    return aviso(`${st.pt} saiu da galeria de Estilos (continua no documento).`);
  }
  const janelaBordasPagina = () => { if (ctx.aoAtalho) ctx.aoAtalho('paragrafo.bordasSombreamento|pagina'); return true; };

  return {
    'estilos.rapido': (a) => { const [nome, vinc] = String(a || 'Normal').split('|'); return rapido(nome, vinc === 'vinc'); },
    'estilos.aplicar': (a) => { const [id, vinc] = String(a || '').split('|'); return aplicarId(id, vinc === 'vinc'); },
    'estilos.selecionarTodas': (id) => selecionarTodas(id),
    'estilos.removerGaleria': (id) => removerGaleria(id),
    'estilos.painel': () => { if (ctx.aoJanela) ctx.aoJanela('painelEstilos'); return true; },
    'estilos.novo': () => janelaNovo(),
    'estilos.modificar': (id) => janelaModificar(id || (estado().par || {}).estilo || idNormal(estilos())),
    'estilos.salvar': (a) => salvar(json(a)),
    'estilos.atualizar': (id) => atualizar(id || (estado().par || {}).estilo || idNormal(estilos())),
    'estilos.excluir': (id) => excluir(id),
    'estilos.gerenciar': () => { if (ctx.aoJanela) ctx.aoJanela('gerenciarEstilos', { estilos: S.listaDeEstilos(estilos()).map((s) => ({ id: s.id, pt: s.pt, tipo: s.tipo, rapido: s.rapido, podeExcluir: S.podeExcluir(s) })) }); return true; },
    'estilos.aplicarJanela': () => { if (ctx.aoJanela) ctx.aoJanela('aplicarEstilos', { estilos: opcoes(), atual: (estado().par || {}).estilo || idNormal(estilos()) }); return true; },
    'estilos.limparPar': () => limparPar(),
    'estilos.limparCar': () => limparCar(),
    'estilos.limparEstiloCar': () => limparEstiloCar(),
    'design.tema': (n) => mudarTema((t) => T.comTema(t, n), 'Tema'),
    'design.cores': (n) => mudarTema((t) => T.comCores(t, n), 'Cores do Tema'),
    'design.fontes': (n) => mudarTema((t) => T.comFontes(t, n), 'Fontes do Tema'),
    'design.efeitos': (n) => { const r = mudarTema((t) => T.comEfeitos(t, n), 'Efeitos do Tema'); const v = ctx.view; if (v && v.props.nodeViews) { const nv = { ...v.props.nodeViews }; if (nv.__redesenhar) delete nv.__redesenhar; else nv.__redesenhar = () => null; v.setProps({ nodeViews: nv }); } return r; }, /* v0.6.169 (0.8.1a): as formas se desenham de novo com o efeito novo */
    'design.conjunto': (n) => conjunto(n),
    'design.redefinirConjunto': () => conjunto('Padrão (Word 2013+)'), /* v0.6.206 */
    'design.salvarConjunto': (n) => salvarConjunto(n),
    'design.espacamento': (k) => espacamento(k),
    'design.padrao': () => padrao(),
    'design.corPagina': (c) => corPagina(c || ''),
    'design.bordasPagina': () => janelaBordasPagina(),
  };
}
