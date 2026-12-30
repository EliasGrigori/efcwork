/* Vértice Docs · Documento (v0.6.109): imagem e desenho do Word dentro da linha.
   Imagem "alinhada com o texto" (wp:inline) ocupa o tamanho dela na linha. Desenho "flutuante" (wp:anchor: na frente ou atrás
   do texto, sem quebra) NÃO ocupa lugar na linha: antes ele virava um bloco laranja do tamanho do desenho e empurrava a folha
   (a cadeia de custódia ia de 1 para 4 folhas). A imagem flutuante presa à coluna e ao parágrafo aparece no lugar dela;
   formas (linhas, retângulos) e o que é preso à página ainda não são desenhados. */
import { corDoAutor, revOculta, revMarcada } from './revisaoModo.js';
import { filhos, textoVisivel } from './docx/xmlBruto.js';
import { elementoXml, desenhosDe, semTextoDasCaixas, lerFigura, cssDaFigura, bordaAparte, cssBorda, xNaColuna, yDaFigura, zDaFigura, QUEBRA_FLUTUA, geometriaFig, caixaGirada } from './figura.js';
import { elementoEquacao, ehEquacaoXml } from './equacaoMml.js'; /* v0.6.165 */
import { ehAsia, elementoAsia } from './asiaDoc.js'; /* v0.6.169 */
const EMU = 12700;
/* v0.6.134 (0.7.3d): o desenho das formas (formasDoc.js) carrega só quando o documento tem forma ou ao inserir a 1ª; até lá, o desenho de antes */
let FORMAS = null;
export const registrarFormas = (m) => { FORMAS = m; };
export const formasCarregadas = () => FORMAS;
let PARTES_DOC = null; /* v0.6.169 (0.8.1a): as partes do documento (o tema, para os efeitos do Design › Efeitos) */
export const registrarPartesDoc = (f) => { PARTES_DOC = f; };
const temaDoDoc = () => { const l = PARTES_DOC && PARTES_DOC(); const t = l && l.find((p) => p.nome === 'word/theme/theme1.xml'); return (t && t.texto) || ''; };
const elementoGrupo = (...a) => { if (FORMAS.definirTemaFormas) FORMAS.definirTemaFormas(temaDoDoc()); return FORMAS.elementoGrupo(...a); }; /* v0.6.263: o grupo também com as cores do tema do documento */
const elementoForma = (...a) => { if (!FORMAS) return null; if (FORMAS.definirTemaFormas) FORMAS.definirTemaFormas(temaDoDoc()); return FORMAS.elementoForma(...a); };
/* v0.6.136 (0.7.3f): o desenho do gráfico (graficoDoc.js) também só carrega quando o documento tem gráfico ou ao inserir o 1º */
let GRAF = null, SART = null, TINTA = null;
export const registrarGraficos = (m) => { GRAF = m; };
export const registrarSmartArt = (m) => { SART = m; }; /* v0.6.167 (0.8.0c): o SmartArt (smartArtVista.js) */
export const registrarTinta = (m) => { TINTA = m; }; /* v0.6.168 (0.8.0d): a tinta e a Tela de Desenho (tintaVista.js) */
function elementoGrafico(doc, bruto, w, h, caixaDeTexto = null, imagem = null) {
  const tela = FORMAS && /<wpc:wpc\b/.test(bruto) && /<(?:wps:wsp|pic:pic|wpg:grpSp)\b/.test(bruto) && elementoXml(bruto, 'wpc:wpc');
  if (tela) { /* v0.6.263: a Tela de Desenho com formas, textos e fotos (só a tinta aparecia) */
    const g = elementoGrupo(doc, `<wpg:wgp>${bruto.slice(tela.dentroIni, tela.dentroFim)}</wpg:wgp>`, w, h, caixaDeTexto, imagem), t = /<w14:contentPart\b/.test(bruto) && TINTA && TINTA.elemento(doc, bruto, w, h);
    g.classList.add('dc-tela'); if (t) for (const x of [...t.children]) g.appendChild(x); return g;
  }
  if (/<w14:contentPart\b|<wpc:wpc\b/.test(bruto)) { /* v0.6.168: a tinta (do Word ou nossa) e a Tela de Desenho */
    const e = TINTA && TINTA.elemento(doc, bruto, w, h);
    if (e) return e;
    const v = doc.createElement('div'); v.className = 'dc-tinta-caixa'; v.style.cssText = `position:relative;width:${w}pt;height:${h}pt`; return v;
  }
  if (/<dgm:relIds\b/.test(bruto)) { /* v0.6.167: o SmartArt, pelo desenho pronto (o nosso ou o do Word) */
    const e = SART && SART.elemento(doc, bruto, w, h);
    if (e) return e;
    const v = doc.createElement('div'); v.className = 'dc-smartart'; v.style.cssText = `position:relative;width:${w}pt;height:${h}pt;background:#f2f4f6;border:1px dashed #b9c0c8`; return v;
  }
  if (!GRAF || !/drawingml\/2006\/chart"|<cx:chart\b/.test(bruto)) return null;
  const d = doc.createElement('div');
  d.className = 'dc-grafico';
  d.setAttribute('data-forma', 'grafico');
  d.style.cssText = `position:relative;width:${w}pt;height:${h}pt;line-height:normal;overflow:hidden;background:#fff`;
  const svg = GRAF.svg(bruto, w, h); if (!svg && /<pic:pic\b/.test(bruto)) return null; /* v0.6.255: sem desenho, vale a foto que o Word guardou */
  if (svg) { d.innerHTML = svg; const s = d.firstElementChild; if (s) { s.setAttribute('width', '100%'); s.setAttribute('height', '100%'); s.style.display = 'block'; } }
  return d;
}

export const ehFlutuante = (bruto) => { const b = semTextoDasCaixas(bruto); return /<wp:anchor\b/.test(b) && !/<wp:inline\b/.test(b); }; /* v0.6.263: figura na linha dentro da caixa flutuante */
/* v0.6.131 (0.7.3a): a imagem "alinhada com o texto" (wp:inline com pic:pic) é a que se seleciona e muda de tamanho */
export const ehImagemEditavel = (bruto) => /<wp:(inline|anchor)\b/.test(bruto || '') && /<pic:pic\b|<wps:wsp\b|<wpg:wgp\b|<cx?:chart\b|<dgm:relIds\b|<w14:contentPart\b|<wpc:wpc\b/.test(bruto || ''); /* v0.6.168: e a tinta e a Tela */ /* v0.6.167: e o SmartArt */ /* v0.6.136: e o gráfico */ /* v0.6.133: a flutuante também; v0.6.134: e a forma; v0.6.135: e o grupo */
export const ehGrupoDoc = (bruto) => /<wpg:wgp\b/.test(semTextoDasCaixas(bruto));
export const ehForma = (bruto) => { const b = semTextoDasCaixas(bruto); return /<wps:wsp\b/.test(b) && !/<pic:pic\b|<wpg:wgp\b/.test(b); };
/** o tamanho em EMU (12700 por ponto, 360000 por cm) */
export const tamanhoEmu = (bruto) => { const m = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto || ''); return m ? { cx: +m[1], cy: +m[2] } : null; };
/** troca o tamanho no wp:extent e no a:ext da figura */
export const comTamanhoEmu = (bruto, cx, cy) => bruto.replace(/(<wp:extent )cx="\d+" cy="\d+"/, `$1cx="${Math.round(cx)}" cy="${Math.round(cy)}"`).replace(/(<a:ext )cx="\d+" cy="\d+"/, `$1cx="${Math.round(cx)}" cy="${Math.round(cy)}"`);
const ENT = { '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };
/** a descrição (Texto Alternativo) do wp:docPr */
export const altDe = (bruto) => ((/<wp:docPr\b[^>]*\sdescr="([^"]*)"/.exec(bruto || '') || [])[1] || '').replace(/&(quot|apos|lt|gt|amp);/g, (m) => ENT[m]);

/** o elemento do desenho; imagem(bruto) devolve o endereço da figura (ou null).
    v0.6.133 (0.7.3c): opc.yRel = o alto da imagem presa à folha, em pt a partir do alto do parágrafo (o editor calcula pelas folhas) */
/** v0.6.298: a figura inserida ou excluída com o Controlar Alterações: some ou ganha contorno conforme o modo, igual ao texto (no editor quem decide é o CSS) */
export const revDaFigura = (bruto) => { const m = /^<w:(ins|del)\b[^>]*>(<w:del\b[^>]*>)?/.exec(bruto || ''); return m ? { t: m[2] ? 'del' : m[1], autor: ((/\sw:author="([^"]*)"/.exec(m[2] || m[0]) || [])[1] || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') } : null; };
export function elementoDoDesenho(doc, bruto, imagem, caixaDeTexto = null, opc = {}) {
  const e = desenhoSemRevisao(doc, bruto, imagem, caixaDeTexto, opc), r = e && revDaFigura(bruto); if (!r) return e;
  if (opc.editor) { e.classList.add('dc-rev', 'dc-rev-' + r.t); e.style.setProperty('--rev-cor', corDoAutor(r.autor)); return e; }
  if (revOculta(r.t)) { const s = doc.createElement('span'); s.style.display = 'none'; s.appendChild(e); return s; }
  if (revMarcada()) { e.style.outline = (r.t === 'del' ? '2px dashed ' : '1.5px solid ') + corDoAutor(r.autor); if (r.t === 'del') e.style.opacity = '.5'; } return e;
}
function desenhoSemRevisao(doc, bruto, imagem, caixaDeTexto = null, opc = {}) {
  if (ehEquacaoXml(bruto)) return elementoEquacao(doc, bruto); /* v0.6.165 (0.8.0a): a equação do Word */
  const vs = desenhosDe(bruto); /* v0.6.263: caixa, forma, foto ou objeto em VML */
  if (vs) { if (!vs.length) return null; if (vs.length > 1) { const s = doc.createElement('span'); s.className = 'dc-varios'; for (const v of vs) { const e = elementoDoDesenho(doc, v, imagem, caixaDeTexto, opc); if (e) s.appendChild(e); } return s; } [bruto] = vs; }
  if (/^<w:(?:hyperlink|sdt)\b/.test(bruto) && /<w:drawing\b/.test(bruto)) { /* v0.6.263: link (ou controle) com texto e figura juntos: só a figura aparecia */
    const h0 = filhos(bruto)[0], link = h0.nome === 'w:hyperlink', h = link ? h0 : filhos(bruto, h0.dentroIni, h0.dentroFim).find((x) => x.nome === 'w:sdtContent') || h0, rs = filhos(bruto, h.dentroIni, h.dentroFim).map((r) => bruto.slice(r.ini, r.fim));
    if (rs.some((r) => textoVisivel(r))) { const s = doc.createElement('span'); if (link) { s.className = 'dc-link'; s.style.cssText = 'color:#0563c1'; } for (const r of rs) { const t = textoVisivel(r), e = /<w:drawing\b/.test(r) ? elementoDoDesenho(doc, r, imagem, caixaDeTexto, opc) : null; if (t) { const x = doc.createElement('span'); if (link) x.style.textDecoration = 'underline'; x.textContent = t; s.appendChild(x); } if (e) s.appendChild(e); } return s; }
  }
  if (ehAsia(bruto)) return elementoAsia(doc, bruto); /* v0.6.169 (0.8.1a): Guia Fonético e Circundar Caracteres do Word, só para ver */
  const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto);
  if (!ext) return null;
  const [w, h] = [ext[1] / EMU, ext[2] / EMU];
  const fig = lerFigura(bruto);
  if (!ehFlutuante(bruto) && fig && fig.tipo === 'grafico') { const ge = elementoGrafico(doc, bruto, w, h, caixaDeTexto, imagem); if (ge) { ge.classList.add('dc-img'); ge.style.display = 'inline-block'; ge.style.verticalAlign = 'baseline'; return ge; } } /* v0.6.136 */
  if (!ehFlutuante(bruto) && fig && fig.tipo === 'forma') { /* v0.6.134: forma alinhada com o texto */
    const fe = elementoForma(doc, bruto, w, h, caixaDeTexto);
    if (fe) { fe.classList.add('dc-img'); fe.style.display = 'inline-block'; fe.style.verticalAlign = 'baseline'; if (fig.rot) fe.style.transform = `rotate(${fig.rot}deg)`; return fe; }
  }
  if (!ehFlutuante(bruto) && fig && fig.tipo === 'grupo' && FORMAS) { /* v0.6.263: grupo alinhado com o texto (aparecia só um quadrado cinza) */
    const ge = elementoGrupo(doc, bruto, w, h, caixaDeTexto, imagem);
    if (ge) { ge.classList.add('dc-img'); ge.style.display = 'inline-block'; ge.style.verticalAlign = 'baseline'; if (fig.rot) ge.style.transform = `rotate(${fig.rot}deg)`; return ge; }
  }
  if (!ehFlutuante(bruto)) {
    const src = imagem && imagem(bruto);
    const b = doc.createElement(src ? 'img' : 'span');
    b.className = 'dc-img';
    if (src) { b.src = src; b.alt = altDe(bruto); b.draggable = false; } /* v0.6.131: o Texto Alternativo */
    const g = fig && fig.rot ? caixaGirada(fig) : null; /* (crítico) girada: ocupa o retângulo girado na linha, sem cobrir o texto */
    b.style.cssText = `display:inline-block;vertical-align:baseline;${fig ? cssDaFigura(fig) : `width:${w}pt;height:${h}pt`};${src ? '' : 'background:#e6e2d6'}${g ? `;margin:${((g.h - fig.h) / 2).toFixed(2)}pt ${((g.w - fig.w) / 2).toFixed(2)}pt` : ''}`; /* v0.6.133: corte, cores, borda, girar */
    return b;
  }
  const ancora = doc.createElement('span');
  ancora.className = 'dc-ancora';
  ancora.style.cssText = 'display:inline-block;position:relative;width:0;height:0;vertical-align:top;overflow:visible';
  const src = fig && fig.tipo === 'imagem' && !/<wpg:wgp\b/.test(semTextoDasCaixas(bruto)) && imagem && imagem(bruto);
  if (src && /<wp:docPr\b[^>]*\shidden="(1|true)"/.test(bruto)) { ancora.setAttribute('data-oculto', ''); return ancora; } /* v0.6.135: oculta no Painel de Seleção */
  if (src) return imagemFlutuante(doc, ancora, fig, src, bruto, opc);
  if (fig && fig.tipo === 'grafico') { const ge = elementoGrafico(doc, bruto, w, h, caixaDeTexto, imagem); if (ge) return imagemFlutuante(doc, ancora, fig, null, bruto, opc, ge); } /* v0.6.136: o gráfico flutuante */
  if (fig && (fig.tipo === 'forma' || (fig.tipo === 'grupo' && FORMAS))) { /* v0.6.134 (0.7.3d): a forma flutuante, posta como a imagem (quebra, posição, ordem, giro); v0.6.135: e o grupo */
    if (/<wp:docPr\b[^>]*\shidden="(1|true)"/.test(bruto)) { ancora.setAttribute('data-oculto', ''); return ancora; } /* Painel de Seleção › Ocultar */
    const fe = fig.tipo === 'grupo' ? elementoGrupo(doc, bruto, w, h, caixaDeTexto, imagem) : elementoForma(doc, bruto, w, h, caixaDeTexto);
    if (fe) return imagemFlutuante(doc, ancora, fig, null, bruto, opc, fe);
  }
  const pos = (eixo) => { const m = new RegExp(`<wp:position${eixo} relativeFrom="(\\w+)">\\s*<wp:posOffset>(-?\\d+)</wp:posOffset>`).exec(bruto); return m ? { de: m[1], v: Number(m[2]) / EMU } : null; };
  const ph = pos('H'), pv = pos('V');
  if (ph && pv && /<wps:wsp\b/.test(bruto) && ['column', 'margin', 'character'].includes(ph.de) && ['paragraph', 'line'].includes(pv.de)) {
    const f = formaDoWord(doc, bruto, w, h, caixaDeTexto);
    if (f) { f.style.left = ph.v + 'pt'; f.style.top = pv.v + 'pt'; ancora.appendChild(f); }
  }
  return ancora;
}

/* v0.6.133 (0.7.3c): a imagem flutuante. Quadrado, Comprimido, Através e Superior e Inferior viram "float" do navegador (o texto
   contorna o retângulo da imagem, pelo lado maior); Atrás e Na Frente do Texto ficam por cima (ou por baixo) do texto, sem mexer nas
   linhas. A posição vem da margem (não do recuo do parágrafo). */
function imagemFlutuante(doc, ancora, f, src, bruto, opc, conteudo = null) {
  const G = geometriaFig(), x = xNaColuna(f), yf = yDaFigura(f);
  let y = yf.de === 'paragrafo' ? yf.y : opc.yRel != null ? opc.yRel : yf.y - (G.cab || 0); /* sem o yRel: é o cabeçalho (começa na distância do cabeçalho) */
  let img = conteudo;
  if (!img) {
    img = doc.createElement('img');
    img.className = 'dc-img'; img.src = src; img.alt = altDe(bruto); img.draggable = false;
    img.style.cssText = `display:block;${cssDaFigura(f, f.w, f.h, true, bordaAparte(f))}`;
  } else img.classList.add('dc-img'); /* v0.6.134: a forma (o conteúdo já desenhado) */
  const caixa = doc.createElement('span');
  caixa.className = 'dc-flut';
  caixa.setAttribute('data-quebra', f.quebra);
  /* (crítico) girada: a caixa (com as alças) gira junto com a imagem; o texto contorna o retângulo girado */
  caixa.style.cssText = `display:block;position:relative;line-height:0;font-size:0;width:${f.w}pt;height:${f.h}pt;z-index:${zDaFigura(f)}${f.rot ? `;transform:rotate(${f.rot}deg)` : ''}${!conteudo && bordaAparte(f) ? ';' + cssBorda(f) : ''}`; /* v0.6.143 (Grok 10): a borda na caixa, fora dos filtros da imagem */
  const gz = caixaGirada(f), mx = (gz.w - f.w) / 2, my = (gz.h - f.h) / 2;
  caixa.appendChild(img);
  caixa.dataset.x = x.toFixed(2); caixa.dataset.y = y.toFixed(2); caixa.dataset.vf = yf.de; caixa.dataset.yf = (yf.de === 'paragrafo' ? y : yf.y).toFixed(2); /* para arrastar: x da margem e y no quadro dela */
  if (!QUEBRA_FLUTUA.has(f.quebra)) {
    caixa.style.position = 'absolute'; caixa.style.left = x + 'pt'; caixa.style.top = y + 'pt'; /* o giro é em volta do centro, como no Word */
    ancora.style.cssText = 'display:inline;position:static';
    ancora.appendChild(caixa);
    return ancora;
  }
  ancora.style.cssText = 'display:inline';
  ancora.classList.add('dc-ancora-flut');
  const d = f.dist;
  y = Math.max(0, y); /* acima do parágrafo não dá para contornar (o float começa na linha da âncora): L-46 */
  const espEsq = x - mx, espDir = G.largura - x - f.w - mx;
  const lado = f.quebra === 'superior' || f.lado === 'right' ? 'left' : f.lado === 'left' ? 'right' : espDir >= espEsq ? 'left' : 'right';
  y -= my;
  if (y - d.t > 0.5) { const sp = doc.createElement('span'); sp.className = 'dc-flut-esp'; sp.style.cssText = `float:${lado};width:0;height:${(y - d.t).toFixed(2)}pt`; ancora.appendChild(sp); }
  const fora = doc.createElement('span');
  fora.className = 'dc-flut-fora';
  const vert = `margin-top:${d.t}pt;margin-bottom:${d.b}pt`;
  if (f.quebra === 'superior') {
    fora.style.cssText = `display:block;float:left;clear:left;${vert};width:calc(100% + var(--dc-esq, 0pt) + var(--dc-dir, 0pt));margin-left:calc(-1 * var(--dc-esq, 0pt));height:${gz.h}pt;line-height:0`;
    caixa.style.marginLeft = x + 'pt'; caixa.style.marginTop = my + 'pt';
  } else if (lado === 'left') fora.style.cssText = `display:block;float:left;clear:left;${vert};margin-left:calc(${(x - mx).toFixed(2)}pt - var(--dc-esq, 0pt));margin-right:${d.r}pt;line-height:0;width:${gz.w}pt;height:${gz.h}pt`;
  else fora.style.cssText = `display:block;float:right;clear:right;${vert};margin-right:calc(100% + var(--dc-esq, 0pt) - ${(x + f.w + mx).toFixed(2)}pt);margin-left:${d.l}pt;line-height:0;width:${gz.w}pt;height:${gz.h}pt`;
  if (f.quebra !== 'superior' && (mx || my)) caixa.style.margin = `${my}pt ${mx}pt`;
  fora.appendChild(caixa);
  ancora.appendChild(fora);
  return ancora;
}

/* v0.6.120 (S1 da v0.6.120): caixa de texto e linha do Word (wps), presas à coluna e ao parágrafo. Só a 1ª escolha (mc:Choice). */
const CORES_TEMA = { lt1: '#ffffff', bg1: '#ffffff', dk1: '#000000', tx1: '#000000', lt2: '#e7e6e6', dk2: '#44546a' };
function corDe(xml) {
  if (!xml || /<a:noFill\/>/.test(xml)) return null;
  const s = /<a:srgbClr val="([0-9A-Fa-f]{6})"/.exec(xml); if (s) return '#' + s[1];
  const t = /<a:schemeClr val="(\w+)"/.exec(xml); if (t) return CORES_TEMA[t[1]] || '#000000';
  const p = /<a:prstClr val="(\w+)"/.exec(xml); if (p) return p[1] === 'white' ? '#ffffff' : '#000000';
  return null;
}
function formaDoWord(doc, bruto, w, h, caixaDeTexto) {
  const ch = (/<mc:Choice\b[\s\S]*?<\/mc:Choice>/.exec(bruto) || [bruto])[0];
  const spPr = (/<wps:spPr\b[\s\S]*?<\/wps:spPr>/.exec(ch) || [''])[0];
  const prst = (/<a:prstGeom prst="(\w+)"/.exec(spPr) || [])[1];
  const ln = (/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/.exec(spPr) || [''])[0];
  const lnRef = /<a:lnRef idx="(\d+)"/.exec(ch);
  const espessura = (Number((/<a:ln w="(\d+)"/.exec(ln) || [])[1]) || 9525) / 12700;
  const corLinha = ln && /<a:noFill\/>/.test(ln) ? null : corDe(ln) || (lnRef && lnRef[1] !== '0' ? '#000000' : null);
  const d = doc.createElement('div');
  d.className = 'dc-forma';
  if (prst === 'line' || prst === 'straightConnector1') {
    if (!corLinha || (w > 0 && h > 0)) return null; /* linha inclinada ainda não */
    d.style.cssText = `position:absolute;pointer-events:none;width:${w || 0}pt;height:${h || 0}pt;${h ? 'border-left' : 'border-top'}:${espessura}pt solid ${corLinha}`;
    return d;
  }
  const tx = /<w:txbxContent>([\s\S]*?)<\/w:txbxContent>/.exec(ch);
  if (prst !== 'rect' && !tx) return null;
  const fundo = corDe((/<wps:spPr\b[^>]*>([\s\S]*?)(?:<a:ln\b|<\/wps:spPr>)/.exec(spPr) || [])[1] || '');
  const ins = (k, pad) => (Number((new RegExp(`${k}="(\\d+)"`).exec((/<wps:bodyPr\b[^>]*>/.exec(ch) || [''])[0]) || [])[1]) ?? pad) / 12700;
  const [l, t, r, b] = [ins('lIns', 91440), ins('tIns', 45720), ins('rIns', 91440), ins('bIns', 45720)];
  d.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;width:${w}pt;height:${h}pt;padding:${t}pt ${r}pt ${b}pt ${l}pt;overflow:visible;`
    + (fundo ? `background:${fundo};` : '') + (corLinha ? `border:${espessura}pt solid ${corLinha};` : '');
  if (tx && caixaDeTexto) d.appendChild(caixaDeTexto(tx[1], Math.max(10, w - l - r - (corLinha ? 2 * espessura : 0))));
  return d;
}
