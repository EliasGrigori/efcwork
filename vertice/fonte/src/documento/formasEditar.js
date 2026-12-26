/* Vértice Docs · Documento (v0.6.134, 0.7.3d): Inserir › Formas e Caixa de Texto e a aba Formato da Forma, como no Word.
   Monta o XML da forma (wps:wsp dentro de wp:anchor, no mc:AlternateContent como o Word grava), desenha a forma arrastando na
   folha e muda preenchimento, contorno, setas, estilo, texto (direção, alinhamento, margens) e a geometria (Alterar Forma).
   Carrega só no uso; não importa o ProseMirror (a NodeSelection vem do editor). */
import { lerForma, carregarFormas, ehLinha } from './formasDoc.js';
import { lerFigura, elementoXml, textoDaCaixaXml } from './figura.js';
import { gradientePronto, gradFillXml, comSombra, comBrilho, comBisel } from './efeitosForma.js';

const EMU = 12700;
const NS = { wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006', w: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cor = (hex) => (hex && /^#?[0-9A-Fa-f]{6}$/.test(hex) ? `<a:srgbClr val="${hex.replace('#', '').toUpperCase()}"/>` : null);

/* ---- os modelos prontos de Caixa de Texto (nossos, no espírito dos do Word) ---- */
export const MODELOS_CAIXA = [
  { k: 'simples', nome: 'Caixa de Texto Simples', w: 144, h: 72, fundo: 'FFFFFF', linha: '000000', lw: 0.75, texto: [['Digite o texto aqui.', {}]] },
  { k: 'citacao', nome: 'Citação', w: 300, h: 78, fundo: 'FFF8E1', linha: null, texto: [['“Escreva aqui uma frase importante do documento.”', { i: 1, pt: 14, cor: '7F6000' }], ['— Nome de quem disse', { pt: 10, cor: '595959' }]] },
  { k: 'destaque', nome: 'Destaque', w: 300, h: 66, fundo: 'DEEAF6', linha: null, texto: [['Destaque', { b: 1, pt: 12, cor: '1F4E79' }], ['Um resumo curto do que o leitor não pode deixar de ver.', { pt: 10, cor: '1F4E79' }]] },
  { k: 'atencao', nome: 'Atenção', w: 300, h: 66, fundo: 'FFF2CC', linha: 'BF9000', lw: 1, texto: [['ATENÇÃO', { b: 1, pt: 11, cor: '7F6000' }], ['Use luvas e óculos ao manusear o produto.', { pt: 10 }]] },
  { k: 'naoConforme', nome: 'Não Conformidade', w: 300, h: 66, fundo: 'FBE4E4', linha: 'C00000', lw: 1, texto: [['NÃO CONFORME', { b: 1, pt: 11, cor: 'C00000' }], ['Descreva o desvio e a ação tomada.', { pt: 10 }]] },
  { k: 'barraLateral', nome: 'Barra Lateral', w: 150, h: 300, fundo: 'F2F2F2', linha: null, texto: [['Título da barra', { b: 1, pt: 12, cor: '2E6E3C' }], ['Use a barra lateral para notas, definições ou contatos que acompanham o texto.', { pt: 10 }]], direita: true },
  { k: 'titulo', nome: 'Caixa com Título', w: 300, h: 96, fundo: 'FFFFFF', linha: '2E6E3C', lw: 1.5, texto: [['Título da caixa', { b: 1, pt: 12, cor: '2E6E3C' }], ['Texto da caixa. Clique duas vezes para escrever.', { pt: 10 }]] },
  { k: 'nota', nome: 'Nota', w: 300, h: 40, fundo: null, linha: null, texto: [['Nota: escreva aqui uma observação curta.', { i: 1, pt: 9, cor: '595959' }]] },
];

const paragrafo = ([t, o]) => {
  const rpr = [o.b ? '<w:b/>' : '', o.i ? '<w:i/>' : '', o.cor ? `<w:color w:val="${o.cor}"/>` : '', o.pt ? `<w:sz w:val="${Math.round(o.pt * 2)}"/>` : ''].join('');
  return `<w:p><w:pPr><w:spacing w:after="60"/></w:pPr><w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(t)}</w:t></w:r></w:p>`;
};

/** o XML de uma forma flutuante nova. prst: a forma do Word; x e y (pt, da margem e do alto do parágrafo); caixa: Caixa de Texto */
export function xmlForma({ prst = 'rect', w = 72, h = 72, x = 0, y = 0, z = 251659264, id = 1, caixa = false, modelo = null, flipH = false, flipV = false, setas = null }) {
  /* como no Word: a forma desenhada fica Na Frente do Texto; a caixa pronta entra com o texto em volta (Quadrado) */
  const linha = ehLinha(prst);
  const m = modelo && MODELOS_CAIXA.find((k) => k.k === modelo);
  const nome = caixa || m ? `Caixa de Texto ${id}` : linha ? `Conector ${id}` : `Forma ${id}`;
  let preench, contorno, estilo;
  if (caixa || m) {
    const fundo = m ? m.fundo : 'FFFFFF', ln = m ? m.linha : '000000', lw = m && m.lw ? m.lw : 0.75;
    preench = fundo ? `<a:solidFill>${cor(fundo)}</a:solidFill>` : '<a:noFill/>';
    contorno = ln ? `<a:ln w="${Math.round(lw * EMU)}"><a:solidFill>${cor(ln)}</a:solidFill></a:ln>` : '<a:ln><a:noFill/></a:ln>';
    estilo = '';
  } else if (linha) {
    preench = '';
    contorno = `<a:ln w="9525"><a:solidFill><a:schemeClr val="accent1"/></a:solidFill>${setas === 'fim' || setas === 'ambas' ? '' : ''}${setas === 'inicio' || setas === 'ambas' ? '<a:headEnd type="triangle"/>' : ''}${setas === 'fim' || setas === 'ambas' ? '<a:tailEnd type="triangle"/>' : ''}</a:ln>`;
    estilo = '<wps:style><a:lnRef idx="1"><a:schemeClr val="accent1"/></a:lnRef><a:fillRef idx="0"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="tx1"/></a:fontRef></wps:style>';
  } else {
    /* como o Word 365: preenchida com a cor 1 do tema e contorno mais escuro, texto branco */
    preench = '<a:solidFill><a:schemeClr val="accent1"/></a:solidFill>';
    contorno = '<a:ln w="12700"><a:solidFill><a:schemeClr val="accent1"><a:shade val="50000"/></a:schemeClr></a:solidFill></a:ln>';
    estilo = '<wps:style><a:lnRef idx="2"><a:schemeClr val="accent1"><a:shade val="50000"/></a:schemeClr></a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></wps:style>';
  }
  const cx = Math.round(w * EMU), cy = Math.round(h * EMU);
  const texto = caixa || m ? `<wps:txbx><w:txbxContent>${m ? m.texto.map(paragrafo).join('') : '<w:p/>'}</w:txbxContent></wps:txbx>` : '';
  const corpo = linha ? '<wps:bodyPr/>' : `<wps:bodyPr rot="0" spcFirstLastPara="0" vertOverflow="overflow" horzOverflow="overflow" vert="horz" wrap="square" lIns="91440" tIns="45720" rIns="91440" bIns="45720" numCol="1" spcCol="0" rtlCol="0" anchor="${caixa || m ? 't' : 'ctr'}" anchorCtr="0"><a:noAutofit/></wps:bodyPr>`;
  const xf = `<a:xfrm${flipH ? ' flipH="1"' : ''}${flipV ? ' flipV="1"' : ''}><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`;
  return `<w:r><mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wps="${NS.wps}" Requires="wps"><w:drawing><wp:anchor xmlns:wp="${NS.wp}" distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="${z}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">`
    + '<wp:simplePos x="0" y="0"/>'
    + `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`
    + `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>${m ? '<wp:wrapSquare wrapText="bothSides"/>' : '<wp:wrapNone/>'}<wp:docPr id="${id}" name="${esc(nome)}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp>${caixa || m ? '<wps:cNvSpPr txBox="1"/>' : linha ? '<wps:cNvCnPr/>' : '<wps:cNvSpPr/>'}`
    + `<wps:spPr>${xf}<a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>${preench}${contorno}</wps:spPr>${estilo}${texto}${corpo}</wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice></mc:AlternateContent></w:r>`;
}

/* ---- mudanças no spPr e no bodyPr da forma ---- */
const RE_SPPR = /<wps:spPr\b([^>]*?)\/>|<wps:spPr\b([^>]*)>([\s\S]*?)<\/wps:spPr>/;
function comSpPr(bruto, f) { return bruto.replace(RE_SPPR, (m, a1, a2, d) => `<wps:spPr${a1 != null ? a1 : a2}>${f(d || '')}</wps:spPr>`); }
const RE_LN = /<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/;
const RE_FILL = /<a:(?:noFill|solidFill|gradFill|blipFill|pattFill|grpFill)\b[^>]*?(?:\/>|>[\s\S]*?<\/a:(?:solidFill|gradFill|blipFill|pattFill)>)/;
/** o preenchimento depois da geometria, antes do contorno (a ordem do spPr) */
function porFundo(d, el) {
  const sem = d.replace(RE_LN, (x) => '\u0000' + x).split('\u0000');
  const antes = sem[0].replace(RE_FILL, ''), ln = sem.slice(1).join('');
  const m = /(<\/a:prstGeom>|<a:prstGeom\b[^>]*\/>|<\/a:custGeom>)/.exec(antes);
  return (m ? antes.slice(0, m.index + m[0].length) + el + antes.slice(m.index + m[0].length) : el + antes) + ln;
}
function porLinha(d, f) {
  const atual = (RE_LN.exec(d) || [''])[0];
  const novo = f(atual);
  if (atual) return d.replace(RE_LN, novo);
  const m = /<a:effectLst\b|<a:scene3d\b|<a:sp3d\b|<a:extLst\b/.exec(d);
  return m ? d.slice(0, m.index) + novo + d.slice(m.index) : d + novo;
}
/** v0.6.158 (0.7.7e): Gradiente (k: 'claro:baixo'..., 'nenhum') e Efeitos de Forma (sombra, brilho, bisel) */
export function comEfeitoForma(bruto, tipo, k) {
  if (tipo === 'gradiente') {
    const f = lerForma(bruto), base = f && f.fundo ? f.fundo.cor.replace('#', '') : '4472C4';
    if (k === 'nenhum') return comPreenchimento(bruto, base);
    const g = gradientePronto(k, base);
    return g ? comSpPr(bruto, (d) => porFundo(d, gradFillXml(g))) : bruto;
  }
  const f = { sombra: comSombra, brilho: comBrilho, bisel: comBisel }[tipo];
  return f ? comSpPr(bruto, (d) => f(d, k)) : bruto;
}
export const comPreenchimento = (bruto, hex) => comSpPr(bruto, (d) => porFundo(d, hex ? `<a:solidFill>${cor(hex)}</a:solidFill>` : '<a:noFill/>'));
/** contorno: { cor ('' = sem contorno), w (pt), traco, setas: 'nenhuma' | 'inicio' | 'fim' | 'ambas' } (só o que vier) */
export function comContorno(bruto, o) {
  const f = lerForma(bruto) || {}, at = f.linha;
  return comSpPr(bruto, (d) => porLinha(d, () => {
    if (o.cor === '') return '<a:ln><a:noFill/></a:ln>';
    const c = o.cor || (at ? at.cor : '#000000'), w = o.w != null ? o.w : at ? at.w : 0.75, tr = o.traco || (at ? at.traco : 'solid');
    const setas = o.setas || (at ? (at.inicio !== 'none' && at.fim !== 'none' ? 'ambas' : at.inicio !== 'none' ? 'inicio' : at.fim !== 'none' ? 'fim' : 'nenhuma') : 'nenhuma');
    return `<a:ln w="${Math.round(w * EMU)}"><a:solidFill>${cor(c)}</a:solidFill>${tr !== 'solid' ? `<a:prstDash val="${tr}"/>` : ''}${setas === 'inicio' || setas === 'ambas' ? '<a:headEnd type="triangle"/>' : ''}${setas === 'fim' || setas === 'ambas' ? '<a:tailEnd type="triangle"/>' : ''}</a:ln>`;
  }));
}
/** Estilos de Forma: a cor do tema (accent1 a accent6, dk1) em três jeitos: cheio, só contorno e claro */
export const CORES_ESTILO = [['dk1', '000000', 'Preto'], ['accent1', '4472C4', 'Azul'], ['accent2', 'ED7D31', 'Laranja'], ['accent3', 'A5A5A5', 'Cinza'], ['accent4', 'FFC000', 'Ouro'], ['accent5', '5B9BD5', 'Azul-claro'], ['accent6', '70AD47', 'Verde']];
export function comEstiloForma(bruto, k) {
  const [cr, tipo] = String(k).split(':'), c = CORES_ESTILO.find((x) => x[0] === cr) || CORES_ESTILO[1], hex = c[1];
  const esc2 = { cheio: [hex, escurecer(hex, 0.5), 'FFFFFF'], contorno: ['FFFFFF', hex, '000000'], claro: [clarear(hex, 0.8), hex, escurecer(hex, 0.6)] }[tipo] || [hex, escurecer(hex, 0.5), 'FFFFFF'];
  let b = comPreenchimento(bruto, esc2[0]);
  b = comContorno(b, { cor: esc2[1], w: 1 });
  return comCorTexto(b, esc2[2]);
}
const escurecer = (hex, k) => [0, 2, 4].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('').toUpperCase();
const clarear = (hex, k) => [0, 2, 4].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('').toUpperCase();
/** a cor do texto da forma (o fontRef do estilo; sem estilo, um novo) */
export function comCorTexto(bruto, hex) {
  if (/<wps:style>/.test(bruto)) return bruto.replace(/<a:fontRef\b([^>]*)>[\s\S]*?<\/a:fontRef>|<a:fontRef\b([^>]*)\/>/, (m, a1, a2) => `<a:fontRef${a1 != null ? a1 : a2}>${cor(hex)}</a:fontRef>`);
  return bruto.replace(/<\/wps:spPr>/, `</wps:spPr><wps:style><a:lnRef idx="0"><a:schemeClr val="accent1"/></a:lnRef><a:fillRef idx="0"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="0"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor">${cor(hex)}</a:fontRef></wps:style>`);
}
/** Alterar Forma: a geometria nova (os ajustes voltam ao padrão) */
export const comGeometria = (bruto, prst) => comSpPr(bruto, (d) => d.replace(/<a:prstGeom\b[^>]*?(?:\/>|>[\s\S]*?<\/a:prstGeom>)|<a:custGeom\b[\s\S]*?<\/a:custGeom>/, `<a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>`));
/** atributos do wps:bodyPr: anchor (t, ctr, b), vert (horz, vert, vert270), lIns... (pt) */
export function comCorpoTexto(bruto, at) {
  return bruto.replace(/<wps:bodyPr\b([^>]*?)(\/?)>/, (m, a, fecha) => {
    let s = a;
    for (const [k, v] of Object.entries(at)) {
      const val = /Ins$/.test(k) ? String(Math.round(v * EMU)) : String(v);
      s = new RegExp(`\\s${k}="`).test(s) ? s.replace(new RegExp(`\\s${k}="[^"]*"`), ` ${k}="${val}"`) : s + ` ${k}="${val}"`;
    }
    return `<wps:bodyPr${s}${fecha}>`;
  });
}
/** põe o lugar do texto (wps:txbx) na forma que não tem */
export const comTexto = (bruto) => (/<wps:txbx\b/.test(bruto) ? bruto : bruto.replace(/<wps:bodyPr\b/, `<wps:txbx><w:txbxContent>${/<wps:cNvSpPr\b[^>]*txBox="1"/.test(bruto) ? '<w:p/>' : '<w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p>'}</w:txbxContent></wps:txbx><wps:bodyPr`)); /* na forma, o texto centralizado, como no Word */
/** troca os parágrafos de dentro (o XML de cada um) */
export const comParagrafos = (bruto, xml) => { const e = elementoXml(bruto, 'w:txbxContent'); return e ? bruto.slice(0, e.ini) + `<w:txbxContent>${xml || '<w:p/>'}</w:txbxContent>` + bruto.slice(e.fim) : bruto; }; /* v0.6.263: caixa com outra caixa dentro perdia o resto */

/** os dados para o painel Formatar Forma */
export function dadosForma(bruto) {
  const f = lerForma(bruto), g = lerFigura(bruto);
  if (!f) return null;
  return { prst: f.prst, fundo: f.fundo ? f.fundo.cor : '', alfa: f.fundo ? f.fundo.alfa : 1, linha: f.linha ? { cor: f.linha.cor, w: f.linha.w, traco: f.linha.traco } : null, ancora: f.ancoraTexto, vert: f.vert, ins: f.ins, texto: f.texto != null, linhaSo: ehLinha(f.prst), w: g.w, h: g.h, rot: g.rot, grad: f.grad ? { tipo: f.grad.tipo, ang: f.grad.ang, cores: [f.grad.paradas[0].cor, f.grad.paradas[f.grad.paradas.length - 1].cor] } : null };
}
/** o OK do painel: { fundo ('' sem), alfa, linha: { cor ('' sem), w, traco }, ancora, vert, ins } */
export function comPainel(bruto, d) {
  let b = bruto;
  if (d.fundo !== undefined) b = comPreenchimento(b, d.fundo);
  if (d.grad && d.grad.cores && d.grad.cores.every((c) => /^#?[0-9A-Fa-f]{6}$/.test(c))) b = comSpPr(b, (x) => porFundo(x, gradFillXml(d.grad))); /* v0.6.158: Gradiente no Formatar Forma */
  if (d.fundo && d.alfa != null && d.alfa < 1) b = b.replace(/(<wps:spPr\b[\s\S]*?<a:solidFill>\s*<a:srgbClr val="[0-9A-Fa-f]{6}")\/>/, `$1><a:alpha val="${Math.round(d.alfa * 100000)}"/></a:srgbClr>`);
  if (d.linha) b = comContorno(b, d.linha);
  const corpo = {};
  if (d.ancora) corpo.anchor = d.ancora;
  if (d.vert) corpo.vert = d.vert;
  if (d.ins) Object.assign(corpo, { lIns: d.ins.l, tIns: d.ins.t, rIns: d.ins.r, bIns: d.ins.b });
  return Object.keys(corpo).length ? comCorpoTexto(b, corpo) : b;
}

/* ---- desenhar a forma arrastando na folha (como no Word: a cruz, arrasta, solta; um clique faz uma de 2,54 cm) ---- */
/** ed: { view, papel(), podeEditar(), escala(), aviso(msg), esquema, NodeSelection, proximoId(), maiorZ() } */
export function desenhar(ed, prst, opc = {}) {
  const papel = ed.papel(), view = ed.view, doc = papel.ownerDocument;
  if (!ed.podeEditar()) return Promise.resolve(false);
  return carregarFormas().then(() => new Promise((fim) => {
    papel.classList.add('dc-desenhando');
    const linha = ehLinha(prst);
    let ini = null, cx = null;
    const ret = doc.createElement('div'); ret.className = 'dc-forma-previa' + (linha ? ' linha' : '');
    const sair = (ok) => { papel.classList.remove('dc-desenhando'); ret.remove(); papel.removeEventListener('pointerdown', baixo, true); doc.removeEventListener('pointermove', move, true); doc.removeEventListener('pointerup', cima, true); doc.removeEventListener('keydown', tecla, true); fim(ok); };
    const tecla = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); sair(false); } };
    const ponto = (ev) => { const r = papel.getBoundingClientRect(), k = ed.escala(); return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k, cx: ev.clientX, cy: ev.clientY }; };
    function baixo(ev) {
      if (ev.button > 0) return;
      if (!ev.target.closest('.dc-folha, .dc-texto, .dc-papel') && ev.target !== papel) return;
      ev.preventDefault(); ev.stopPropagation();
      ini = ponto(ev); cx = ini;
      papel.appendChild(ret); desenharPrevia(ev.shiftKey);
    }
    function desenharPrevia(shift) {
      let w = cx.x - ini.x, h = cx.y - ini.y;
      if (shift && !linha) { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; }
      ret.style.cssText = linha ? `left:${ini.x}px;top:${ini.y}px;width:${Math.hypot(w, h)}px;transform:rotate(${Math.atan2(h, w)}rad)` : `left:${Math.min(ini.x, ini.x + w)}px;top:${Math.min(ini.y, ini.y + h)}px;width:${Math.abs(w)}px;height:${Math.abs(h)}px`;
      return { w, h };
    }
    function move(ev) { if (!ini) return; ev.preventDefault(); cx = ponto(ev); desenharPrevia(ev.shiftKey); }
    function cima(ev) {
      if (!ini) return;
      ev.preventDefault();
      cx = ponto(ev);
      let { w, h } = desenharPrevia(ev.shiftKey);
      const px = 4 / 3, clique = Math.abs(w) < 4 && Math.abs(h) < 4;
      let wPt = Math.abs(w) / px, hPt = Math.abs(h) / px;
      if (clique) { wPt = opc.w || 72; hPt = linha ? 0 : opc.h || 72; w = wPt * px; h = hPt * px; }
      const flipH = linha && w < 0, flipV = linha && h < 0;
      const esq = Math.min(ini.cx, ini.cx + w * ed.escala()), topo = Math.min(ini.cy, ini.cy + h * ed.escala());
      sair(true);
      colocar(ed, { prst, wPt: Math.max(linha ? 0 : 6, wPt), hPt: Math.max(linha ? 0 : 6, hPt), esq, topo, flipH, flipV, ...opc });
    }
    papel.addEventListener('pointerdown', baixo, true);
    doc.addEventListener('pointermove', move, true);
    doc.addEventListener('pointerup', cima, true);
    doc.addEventListener('keydown', tecla, true);
    /* (crítico) sem aviso: a cruz no lugar do cursor já diz o que fazer, como no Word */
  }));
}

/** põe a forma no parágrafo que está no ponto (esq, topo: na tela), na mesma posição em que foi desenhada */
export function colocar(ed, { prst, wPt, hPt, esq, topo, flipH = false, flipV = false, caixa = false, modelo = null, setas = null, xml = null }) { /* v0.6.167: xml({ x, y, z, id }) = o XML pronto (o WordArt) */
  const view = ed.view, k = ed.escala() * (4 / 3);
  const alvo = view.posAtCoords({ left: esq, top: topo }) || { pos: view.state.selection.from };
  const $p = view.state.doc.resolve(Math.min(alvo.pos, view.state.doc.content.size));
  let ini = $p.depth ? $p.start($p.depth) : 1;
  /* o parágrafo de verdade (não a célula de tabela) e o desenho dele na tela */
  let dep = $p.depth;
  while (dep > 0 && $p.node(dep).type.name !== 'paragrafo') dep--;
  if (dep > 0) ini = $p.start(dep);
  const pDom = view.nodeDOM(ini - 1) || view.dom.firstElementChild;
  const rp = pDom.getBoundingClientRect(), rt = view.dom.getBoundingClientRect();
  const x = (esq - rt.left) / k, y = (topo - rp.top) / k;
  const no = ed.esquema.nodes.ilhaInline.create({ bruto: xml ? xml({ x, y, z: ed.maiorZ() + 1024, id: ed.proximoId() }) : xmlForma({ prst, w: wPt, h: hPt, x, y, z: ed.maiorZ() + 1024, id: ed.proximoId(), caixa, modelo, flipH, flipV, setas }), nome: 'w:r', texto: '' });
  const tr = view.state.tr.insert(ini, no);
  view.dispatch(tr.setSelection(ed.NodeSelection.create(tr.doc, ini)).scrollIntoView());
  view.focus();
  return true;
}

/* ---- escrever dentro da forma (o editor passa as peças dele em I; o ProseMirror pequeno é o do cabeçalho, abrirEdicao) ---- */
export async function editarTexto(I, pos) {
  const { view, doc, alvo, ctx, PX } = I;
  if (!I.podeEditar()) return false;
  if (I.estado()) fecharTexto(I);
  const { abrirEdicao } = await I.carregar();
  let n = view.state.doc.nodeAt(pos);
  if (!n || !I.ehForma(n.attrs.bruto)) return false;
  if (/<wps:linkedTxbx\b/.test(n.attrs.bruto)) { if (I.aviso) I.aviso('Esta caixa recebe o texto de outra (caixas ligadas): escreva na primeira caixa.'); return false; } /* v0.6.157 */
  if (!/<wps:txbx\b/.test(n.attrs.bruto)) { view.dispatch(view.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: comTexto(n.attrs.bruto) })); n = view.state.doc.nodeAt(pos); }
  if (!(view.state.selection.node && view.state.selection.from === pos)) view.dispatch(view.state.tr.setSelection(I.NodeSelection.create(view.state.doc, pos))); /* (crítico) a aba Formato da Forma continua à vista */
  const dom = view.nodeDOM(pos), t = dom && dom.querySelector('.dc-forma-texto');
  if (!t) return false;
  const papel = alvo.parentElement, k = papel.offsetWidth ? papel.getBoundingClientRect().width / papel.offsetWidth : 1;
  const rt = t.getBoundingClientRect(), rp = papel.getBoundingClientRect(), wPt = rt.width / k / PX;
  const box = doc.createElement('div');
  box.className = 'dc-forma-edicao';
  box.style.cssText = `left:${(rt.left - rp.left) / k}px;top:${(rt.top - rp.top) / k}px;width:${rt.width / k}px;min-height:${rt.height / k}px;color:${getComputedStyle(t).color};justify-content:${getComputedStyle(t).justifyContent}`; /* (crítico) no meio fica no meio também ao escrever */
  papel.appendChild(box); t.style.visibility = 'hidden'; t.setAttribute('data-escrevendo', '');
  const dentro = textoDaCaixaXml(n.attrs.bruto) || '';
  const blocos = I.lerCabecalho(`<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${dentro}</w:hdr>`);
  const vista = abrirEdicao(I.deps(), { doc, raiz: box, blocos, E: I.E(), largura: wPt, imagem: I.imagem(), numero: () => '1', css: I.cssDoParagrafo, teclas: I.cmds.teclas, editavel: () => I.podeEditar(), aoSair: () => fecharTexto(I), aoMudar: () => I.informar() });
  vista.view.dom.setAttribute('aria-label', 'Texto da forma');
  const fora = (ev) => { if (!box.contains(ev.target) && !ev.target.closest('.ribbon, .rb-lista, .janela, .topbar, header')) fecharTexto(I); };
  doc.addEventListener('pointerdown', fora, true);
  I.guardar({ pos, box, t, vista, fora, F: { fecharTexto } });
  ctx.view = vista.view;
  vista.view.focus();
  I.informar();
  return true;
}
/** fecha a escrita dentro da forma e grava os parágrafos no w:txbxContent (um passo no Desfazer) */
export function fecharTexto(I) {
  const e = I.estado();
  if (!e) return false;
  const { view, doc, ctx } = I, { pos, box, t, vista, fora } = e;
  I.guardar(null); ctx.view = view;
  doc.removeEventListener('pointerdown', fora, true);
  const blocos = vista.blocos(), mudou = vista.mudou();
  vista.destruir(); box.remove(); t.style.visibility = ''; t.removeAttribute('data-escrevendo');
  const n = view.state.doc.nodeAt(pos);
  if (mudou && n && I.ehForma(n.attrs.bruto)) {
    const xml = blocos.map((b) => (b.tipo === 'p' ? I.paragrafoXml(b) : b.bruto)).join('');
    view.dispatch(view.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: comParagrafos(n.attrs.bruto, xml) }));
  }
  view.focus(); I.informar();
  return true;
}
