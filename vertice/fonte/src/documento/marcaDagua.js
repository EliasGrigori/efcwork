/* Vértice Docs · Documento (v0.6.130, 0.7.2d): Marca d'água.
   O Word guarda a marca d'água no cabeçalho, como uma forma VML centrada na margem e atrás do texto:
   texto (v:shape "PowerPlusWaterMarkObject" com v:textpath) ou imagem (v:shape "WordPictureWatermark" com v:imagedata).
   Aqui fica só o que o editor usa já ao abrir: achar, ler e desenhar. Criar e trocar ficam em cabecalhoRodape.js (só carrega ao usar). */

const ID = '(?:PowerPlusWaterMarkObject|WordPictureWatermark)';
/** o trecho (w:r) que leva a marca d'água; o (?!<w:r\b) garante o trecho mais perto da forma */
const TRECHO = new RegExp(`<w:r\\b(?:(?!<w:r\\b)[\\s\\S])*?<v:shape\\b[^>]*\\bid="${ID}[^"]*"[\\s\\S]*?<\\/w:r>`, 'g');

export const trechosDaMarca = (xml) => String(xml || '').match(TRECHO) || [];
export const semMarca = (xml) => String(xml || '').replace(TRECHO, '');

const atributo = (tag, nome) => { const m = new RegExp(`\\s${nome}="([^"]*)"`).exec(tag || ''); return m ? m[1] : ''; };
const desescapar = (s) => String(s || '').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const UNIDADE = { pt: 1, in: 72, cm: 72 / 2.54, mm: 72 / 25.4, px: 0.75, pc: 12 };
/** '527.85pt', '6.5in', '400px' → pt */
export function emPt(v) {
  const m = /^\s*(-?[\d.]+)\s*([a-z]*)\s*$/i.exec(String(v || ''));
  return m ? +m[1] * (UNIDADE[m[2].toLowerCase()] || 1) : 0;
}
const estilo = (s) => Object.fromEntries(String(s || '').split(';').map((x) => x.split(':')).filter((p) => p.length >= 2).map(([k, ...v]) => [k.trim().toLowerCase(), v.join(':').trim()]));
/** opacidade da VML: '.5', '0.5' ou '32768f' (fração de 65536) */
const opacidade = (v) => { if (!v) return 1; const f = /^([\d.]+)f$/.exec(v); return f ? +f[1] / 65536 : +v; };
/** cor da VML ('silver', '#c0c0c0', '#c0c0c0 [3212]') para o CSS */
const corCss = (v) => { const c = String(v || 'silver').trim().split(/\s/)[0]; return /^#?[0-9a-f]{6}$/i.test(c) ? (c[0] === '#' ? c : '#' + c) : c; };

/** a marca d'água do cabeçalho: { tipo: 'texto', texto, fonte, cor, opacidade, w, h, rot } | { tipo: 'imagem', rId, desbotar, w, h, rot } | null */
export function lerMarca(xml) {
  const trecho = trechosDaMarca(xml)[0];
  if (!trecho) return null;
  const achou = new RegExp(`<v:shape\\b[^>]*\\bid="${ID}[^"]*"[^>]*>`).exec(trecho), forma = achou ? achou[0] : '';
  const daForma = achou ? trecho.slice(achou.index) : trecho; /* o v:shapetype de antes também tem um v:textpath (sem o texto) */
  const st = estilo(desescapar(atributo(forma, 'style')));
  const base = { w: emPt(st.width), h: emPt(st.height), rot: +(st.rotation || 0) || 0 };
  const caminho = (/<v:textpath\b[^>]*>/.exec(daForma) || [])[0];
  if (caminho) {
    const fonte = (estilo(desescapar(atributo(caminho, 'style')))['font-family'] || 'Calibri').replace(/^["']|["']$/g, '');
    const preencher = (/<v:fill\b[^>]*>/.exec(daForma) || [])[0];
    return { tipo: 'texto', texto: desescapar(atributo(caminho, 'string')), fonte, cor: corCss(atributo(forma, 'fillcolor')), opacidade: opacidade(atributo(preencher, 'opacity')), ...base };
  }
  const img = (/<v:imagedata\b[^>]*>/.exec(daForma) || [])[0];
  if (img) return { tipo: 'imagem', rId: atributo(img, 'r:id'), desbotar: !!atributo(img, 'gain') || !!atributo(img, 'blacklevel'), ...base };
  return null;
}

/** desenha a marca d'água da folha: centrada na margem (como o Word), atrás do texto; imagem(bruto) resolve o r:embed */
export function desenharMarca(doc, m, pag, imagem) {
  if (!m || !(m.w > 0 && m.h > 0)) return null;
  const larg = pag.largura - pag.esq - pag.dir, alt = pag.altura - pag.cima - pag.baixo;
  const cx = pag.esq + larg / 2, cy = pag.cima + alt / 2;
  const el = doc.createElement('div');
  el.className = 'dc-marca';
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:absolute;left:${cx - m.w / 2}pt;top:${cy - m.h / 2}pt;width:${m.w}pt;height:${m.h}pt;transform:rotate(${m.rot}deg);pointer-events:none`;
  if (m.tipo === 'texto') {
    const NS = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(NS, 'svg'), t = doc.createElementNS(NS, 'text');
    /* a VML estica o texto até encher a forma (fitshape): textLength faz o mesmo */
    svg.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`); svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%');
    /* a altura da forma é a da linha (1,25 da letra): a letra fica com 0,8 da altura e a base a 0,78, com as maiúsculas no meio */
    t.setAttribute('x', String(m.w / 2)); t.setAttribute('y', String(m.h * 0.78)); t.setAttribute('text-anchor', 'middle');
    t.setAttribute('textLength', String(m.w)); t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    t.setAttribute('font-size', String(m.h * 0.8)); t.setAttribute('font-family', `"${m.fonte}", Calibri, Carlito, sans-serif`);
    t.setAttribute('fill', m.cor); t.setAttribute('fill-opacity', String(m.opacidade));
    t.textContent = m.texto;
    svg.appendChild(t); el.appendChild(svg);
  } else {
    const url = imagem ? imagem(`r:embed="${m.rId}"`) : null;
    if (!url) return null;
    const im = doc.createElement('img');
    im.src = url; im.alt = '';
    im.style.cssText = `display:block;width:100%;height:100%${m.desbotar ? ';filter:contrast(.3) brightness(1.7)' : ''}`;
    el.appendChild(im);
  }
  return el;
}

