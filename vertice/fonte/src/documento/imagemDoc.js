/* Vértice Docs · Documento (v0.6.131, 0.7.3a): Inserir › Imagens e Formato da Imagem, como no Word.
   A imagem vai "alinhada com o texto" (wp:inline), num trecho (w:r) que o editor guarda como ilha; o arquivo vai para word/media
   com a ligação em word/_rels/document.xml.rels. Carrega só quando se insere ou formata uma imagem. */
import { escapar as esc } from './docx/xmlBruto.js';

const escapar = (s) => esc(String(s)).replace(/"/g, '&quot;'); /* vai dentro de atributo: a aspa também */

const TIPOS = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_ORIGINAL = 25 * 1024 * 1024;
const LADO_MAX = 1600; /* px: foto maior é reduzida (o documento não fica pesado) */
const MAX_CHARS = 500000; /* o mesmo limite das imagens da Planilha (cerca de 370 KB) */
export const EMU_PT = 12700, EMU_CM = 360000;

const abrir = (url) => new Promise((ok, erro) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => erro(new Error('Não consegui abrir essa imagem.')); im.src = url; });

/** lê a foto ou o desenho do aparelho: { b64, ext ('png' | 'jpeg'), w, h (px, do que fica guardado), nome }.
    PNG continua PNG (guarda o fundo transparente); o resto, ou o que não couber, vira JPEG (o Word abre os dois) */
export async function lerImagemDoc(file) {
  if (!file || !TIPOS.includes(file.type)) throw new Error('Use uma imagem PNG, JPG, WebP ou GIF.');
  if (file.size > MAX_ORIGINAL) throw new Error('A imagem é grande demais (até 25 MB).');
  const url = URL.createObjectURL(file);
  let im;
  try { im = await abrir(url); } finally { URL.revokeObjectURL(url); }
  const w0 = im.naturalWidth, h0 = im.naturalHeight;
  if (!w0 || !h0) throw new Error('Não consegui abrir essa imagem.');
  const nome = String(file.name || 'Imagem').replace(/\.[^.]+$/, '').slice(0, 80);
  let k = Math.min(1, LADO_MAX / Math.max(w0, h0));
  const cv = document.createElement('canvas');
  for (let volta = 0; volta < 12; volta++) {
    cv.width = Math.max(1, Math.round(w0 * k)); cv.height = Math.max(1, Math.round(h0 * k));
    const x = cv.getContext('2d');
    x.clearRect(0, 0, cv.width, cv.height);
    if (file.type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); }
    x.drawImage(im, 0, 0, cv.width, cv.height);
    const tentativas = file.type === 'image/jpeg' ? [['image/jpeg', 0.86], ['image/jpeg', 0.7]] : [['image/png'], ['image/jpeg', 0.8]];
    for (const [tipo, q] of tentativas) {
      if (tipo === 'image/jpeg' && file.type !== 'image/jpeg') { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.globalCompositeOperation = 'source-over'; }
      let src = '';
      try { src = cv.toDataURL(tipo, q); } catch { src = ''; }
      if (src.startsWith('data:' + tipo) && src.length <= MAX_CHARS) return { b64: src.slice(src.indexOf(',') + 1), ext: tipo === 'image/png' ? 'png' : 'jpeg', w: cv.width, h: cv.height, nome };
    }
    k *= 0.8;
  }
  throw new Error('Não consegui deixar a imagem pequena o bastante. Tente uma menor.');
}

/** o tamanho natural (96 ppp: 1 px = 0,75 pt), reduzido para caber na largura do texto, como o Word faz: { cx, cy } em EMU */
export function ajustar(wPx, hPx, larguraPt) {
  let w = wPx * 0.75, h = hPx * 0.75;
  if (w > larguraPt) { h *= larguraPt / w; w = larguraPt; }
  return { cx: Math.round(w * EMU_PT), cy: Math.round(h * EMU_PT) };
}

const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, xml) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: xml } : p)) : [...partes, { nome, texto: xml }]);
const RELS = 'word/_rels/document.xml.rels';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/** o arquivo em word/media/imagemN.ext, o tipo no [Content_Types].xml e a ligação nos rels do documento: { partes, rId } */
export function comMidiaDoc(partes, b64, ext, prefixo = 'rIdImg') {
  const nomes = new Set(partes.map((p) => p.nome));
  let n = 1;
  while (nomes.has(`word/media/imagem${n}.${ext}`)) n++;
  let novas = [...partes, { nome: `word/media/imagem${n}.${ext}`, b64 }];
  const ct = texto(novas, '[Content_Types].xml');
  if (ct && !new RegExp(`Extension="${ext}"`, 'i').test(ct)) novas = comParte(novas, '[Content_Types].xml', ct.replace(/<\/Types>\s*$/, `<Default Extension="${ext}" ContentType="image/${ext}"/></Types>`));
  const rels = texto(novas, RELS) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
  let k = 1;
  while (ids.has(prefixo + k)) k++;
  novas = comParte(novas, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${prefixo}${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imagem${n}.${ext}"/></Relationships>`));
  return { partes: novas, rId: prefixo + k };
}

const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main', NS_PIC = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
const NS_WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
/** o trecho com a imagem alinhada com o texto, como o Word grava (os prefixos ficam no próprio trecho: o documento pode não ter) */
export function trechoImagem({ rId, cx, cy, id, nome = 'Imagem', descr = '', titulo = '' }) {
  const n = escapar(`Imagem ${id}`), arq = escapar(nome);
  return `<w:r><w:drawing><wp:inline xmlns:wp="${NS_WP}" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>`
    + `<wp:docPr id="${id}" name="${n}" descr="${escapar(descr)}"${titulo ? ` title="${escapar(titulo)}"` : ''}/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="${NS_A}" noChangeAspect="1"/></wp:cNvGraphicFramePr>`
    + `<a:graphic xmlns:a="${NS_A}"><a:graphicData uri="${NS_PIC}"><pic:pic xmlns:pic="${NS_PIC}"><pic:nvPicPr><pic:cNvPr id="0" name="${arq}"/><pic:cNvPicPr/></pic:nvPicPr>`
    + `<pic:blipFill><a:blip xmlns:r="${NS_R}" r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`
    + `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

/** troca a figura (Alterar Imagem): a ligação nova no a:blip */
export const comEmbed = (bruto, rId) => bruto.replace(/(<a:blip\b[^>]*\br:embed=")[^"]*"/, `$1${rId}"`);

const DECORATIVA = '{C183D7F6-B498-43B3-948B-1728B52AA6E4}';
/** Texto Alternativo: a descrição no wp:docPr e "decorativa" (o adec:decorative do Word 365) */
export function comAlt(bruto, descr, decorativa) {
  return bruto.replace(/<wp:docPr\b([^>]*?)(\/>|>([\s\S]*?)<\/wp:docPr>)/, (m, attrs) => {
    const a = /\sdescr="/.test(attrs) ? attrs.replace(/\sdescr="[^"]*"/, decorativa ? '' : ` descr="${escapar(descr)}"`) : attrs + (decorativa ? '' : ` descr="${escapar(descr)}"`);
    return decorativa ? `<wp:docPr${a}><a:extLst xmlns:a="${NS_A}"><a:ext uri="${DECORATIVA}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst></wp:docPr>` : `<wp:docPr${a}/>`;
  });
}
export const ehDecorativa = (bruto) => /<adec:decorative\b[^>]*val="1"/.test(bruto || '');

/** v0.6.132 (0.7.3b): a Linha de Assinatura do Word desenhada: o X, a linha, o nome, o cargo e o e-mail embaixo.
    Fica numa imagem PNG (no Word, a linha de assinatura também é uma figura); { b64, wPt, hPt }.
    v0.6.215 (0.8.15c): assinada (d.assinado = { nome, data }), a assinatura vai em cima da linha (a rubrica desenhada, rub, ou o nome
    em letra de mão), a data à direita (se d.mostrarData) e "Assinado por" embaixo, como no Word. */
export function desenharAssinatura({ signatario, cargo = '', email = '', assinado = null, mostrarData = true }, rub = null) {
  const linhas = [signatario, cargo, email].map((x) => String(x || '').trim()).filter(Boolean);
  if (assinado) linhas.push('Assinado por: ' + String(assinado.nome || '').trim());
  const K = 4, wPt = 200, topo = assinado ? 22 : 0, hPt = 48 + topo + linhas.length * 15; /* 4 px por ponto: nítida no zoom e na impressão */
  const cv = document.createElement('canvas');
  cv.width = wPt * K; cv.height = hPt * K;
  const x = cv.getContext('2d');
  x.scale(K, K);
  x.fillStyle = '#fff'; x.fillRect(0, 0, wPt, hPt);
  x.fillStyle = '#000'; x.strokeStyle = '#000';
  x.font = '400 22px Calibri, Carlito, Arial, sans-serif'; x.textBaseline = 'alphabetic';
  x.fillText('X', 1, 38 + topo); /* (crítico) o X e o nome na margem do texto */
  if (assinado) {
    const cx0 = 22, larg = wPt - 26 - (mostrarData ? 52 : 0), alt = 38 + topo - 4;
    if (rub && rub.width) { const f = Math.min(larg / rub.width, alt / rub.height, 1.5); x.drawImage(rub, cx0, 40 + topo - rub.height * f, rub.width * f, rub.height * f); }
    else { x.fillStyle = '#1d3a8a'; let t = String(assinado.nome || '').trim(), pt = 24; x.font = `italic 400 ${pt}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive`; while (x.measureText(t).width > larg && pt > 12) { pt -= 1; x.font = `italic 400 ${pt}px "Segoe Script", "Brush Script MT", "Lucida Handwriting", cursive`; } x.fillText(t, cx0, 38 + topo); x.fillStyle = '#000'; }
    if (mostrarData && assinado.data) { const dt = new Date(assinado.data); const p2 = (n) => String(n).padStart(2, '0'); x.font = '400 10px Calibri, Carlito, Arial, sans-serif'; const t = `${p2(dt.getDate())}/${p2(dt.getMonth() + 1)}/${dt.getFullYear()}`; x.fillText(t, wPt - 4 - x.measureText(t).width, 38 + topo); }
  }
  x.lineWidth = 1; x.beginPath(); x.moveTo(0, 43.5 + topo); x.lineTo(wPt - 2, 43.5 + topo); x.stroke();
  linhas.forEach((t, i) => {
    x.font = `${i === 0 ? 600 : 400} 11px Calibri, Carlito, Arial, sans-serif`;
    let s2 = t;
    while (x.measureText(s2).width > wPt - 8 && s2.length > 4) s2 = s2.slice(0, -2) + '…';
    x.fillText(s2, 1, 58 + topo + i * 15);
  });
  const src = cv.toDataURL('image/png');
  return { b64: src.slice(src.indexOf(',') + 1), wPt, hPt };
}
/** v0.6.215: os dados da Linha de Assinatura ficam no título da figura (wp:docPr title), para Assinar e Configurar depois */
export const MARCA_ASSINATURA = 'VerticeAssinatura:';
export const tituloAssinatura = (d) => MARCA_ASSINATURA + encodeURIComponent(JSON.stringify(d));
export function dadosDaAssinatura(bruto) {
  const m = /<wp:docPr\b[^>]*\btitle="VerticeAssinatura:([^"]*)"/.exec(bruto || '');
  if (!m) return null;
  try { return JSON.parse(decodeURIComponent(m[1])); } catch { return null; }
}

/** v0.6.133 (0.7.3c): Compactar Imagens, como no Word: a resolução pelo tamanho que a imagem ocupa na folha (ppp; 0 = mantém)
    e, se pedido, apaga as áreas cortadas (o corte vira a figura e o a:srcRect sai). brutos: as imagens escolhidas; url(bruto): a figura.
    Devolve { partes, brutos, antes, depois } (bytes das figuras mexidas). A figura só troca se ficar menor. */
export async function compactarImagens(partes, brutos, { ppp = 150, cortadas = true } = {}, url, todos = brutos) {
  const embed = (x2) => (/r:embed="([^"]+)"/.exec(x2) || [])[1];
  const rels = texto(partes, RELS);
  const alvoDe = (id) => { const m = new RegExp(`<Relationship\\b[^>]*\\bId="${id}"[^>]*\\bTarget="([^"]+)"`).exec(rels) || new RegExp(`<Relationship\\b[^>]*\\bTarget="([^"]+)"[^>]*\\bId="${id}"`).exec(rels); return m ? 'word/' + m[1].replace(/^\.\//, '').replace(/^\/word\//, '') : null; };
  let novas = partes, antes = 0, depois = 0;
  const saida = [...brutos], feitas = new Map();
  for (let i = 0; i < brutos.length; i++) {
    const b = brutos[i], id = (/r:embed="([^"]+)"/.exec(b) || [])[1], nome = id && alvoDe(id), p = nome && novas.find((x) => x.nome === nome && x.b64);
    if (!p) continue;
    if (feitas.has(id)) continue; /* a mesma figura já foi compactada (outra imagem que usa a mesma) */
    const ext = /\.png$/i.test(nome) ? 'png' : /\.jpe?g$/i.test(nome) ? 'jpeg' : null;
    if (!ext) continue;
    const src = (/<a:srcRect\b[^>]*>/.exec(b) || [''])[0], frac = (k) => Number((new RegExp(`\\b${k}="(-?\\d+)"`).exec(src) || [])[1] || 0) / 100000;
    const c = { l: frac('l'), t: frac('t'), r: frac('r'), b: frac('b') }, comCorteAqui = cortadas && (c.l || c.t || c.r || c.b);
    const ext0 = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(b);
    if (!ext0) continue;
    let im;
    try { im = await abrir(url(b)); } catch { continue; }
    const W = im.naturalWidth, H = im.naturalHeight;
    const sx = comCorteAqui ? W * c.l : 0, sy = comCorteAqui ? H * c.t : 0, sw = comCorteAqui ? W * (1 - c.l - c.r) : W, sh = comCorteAqui ? H * (1 - c.t - c.b) : H;
    /* a parte que aparece mede (extent) polegadas; com o corte mantido, a figura inteira mede mais */
    const polW = ext0[1] / 914400 / (comCorteAqui ? 1 : Math.max(0.01, 1 - c.l - c.r)), polH = ext0[2] / 914400 / (comCorteAqui ? 1 : Math.max(0.01, 1 - c.t - c.b));
    const k = ppp > 0 ? Math.min(1, (polW * ppp) / sw, (polH * ppp) / sh) : 1;
    if (k >= 0.999 && !comCorteAqui) continue;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(sw * k)); cv.height = Math.max(1, Math.round(sh * k));
    const x = cv.getContext('2d');
    if (ext === 'jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); }
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    const dados = cv.toDataURL(ext === 'png' ? 'image/png' : 'image/jpeg', 0.85), b64 = dados.slice(dados.indexOf(',') + 1);
    const t0 = Math.floor(p.b64.length * 3 / 4), t1 = Math.floor(b64.length * 3 / 4);
    if (t1 >= t0 && !comCorteAqui) continue;
    antes += t0; depois += t1;
    const usos = todos.filter((x2) => embed(x2) === id).length, nossos = brutos.filter((x2) => embed(x2) === id).length;
    const outros = usos > 1 && (usos > nossos || comCorteAqui);
    const semCorte = (x2) => x2.replace(/<a:srcRect\b[^>]*\/>|<a:srcRect\b[^>]*>[\s\S]*?<\/a:srcRect>/, '');
    /* a figura nova vai numa parte nova (a tela troca a imagem); a velha sai do pacote se mais nada usa */
    const r = comMidiaDoc(novas, b64, ext);
    novas = r.partes;
    saida[i] = comCorteAqui ? semCorte(comEmbed(b, r.rId)) : comEmbed(b, r.rId);
    if (!outros && usos <= 1) {
      const outrosRels = novas.filter((x2) => /_rels\/.*\.rels$/.test(x2.nome) && x2.nome !== RELS && x2.texto && x2.texto.includes(nome.replace(/^word\//, '')));
      if (!outrosRels.length) {
        novas = novas.filter((x2) => x2.nome !== nome).map((x2) => (x2.nome === RELS ? { nome: RELS, texto: x2.texto.replace(new RegExp(`<Relationship\\b[^>]*\\bId="${id}"[^>]*/>`), '') } : x2));
      }
    }
  }
  return { partes: novas, brutos: saida, antes, depois };
}
