/* Vértice Docs · Planilha (v0.6.176, 0.8.3b): escalas de cor e conjuntos de ícones da formatação condicional, como no Excel.
   Antes, as duas vinham do Excel, ficavam de fora (o relatório avisava) e sumiam ao salvar. Agora entram, aparecem na grade
   e voltam para o arquivo. Aqui ficam o modelo, a leitura e a gravação do XML, as cores e o desenho dos ícones.
   Regra { t: 'colorScale', fx, es: { pts: [{ t, v?, cor }] } }   (2 ou 3 pontos: min, meio, max)
   Regra { t: 'iconSet', fx, ic: { nome, pts: [{ t, v?, gte? }], rev?, semValor? } }   (3, 4 ou 5 ícones; pts[0] é o de baixo) */
import { atributos, desescapar, escapar } from './xlsx/xml.js';

const CFVO = new Set(['min', 'max', 'num', 'percent', 'percentile', 'formula']);
export const CONJUNTOS = {
  '3Arrows': ['seta-b', 'seta-l', 'seta-c'], '3ArrowsGray': ['seta-b-c', 'seta-l-c', 'seta-c-c'], '3Flags': ['bandeira-v', 'bandeira-a', 'bandeira-g'],
  '3TrafficLights1': ['bola-v', 'bola-a', 'bola-g'], '3TrafficLights2': ['sinal-v', 'sinal-a', 'sinal-g'], '3Signs': ['losango-v', 'triangulo-a', 'bola-g'],
  '3Symbols': ['x-v', 'exc-a', 'ok-g'], '3Symbols2': ['x-v-s', 'exc-a-s', 'ok-g-s'], '3Stars': ['estrela-0', 'estrela-1', 'estrela-2'], '3Triangles': ['tri-b', 'traco', 'tri-c'],
  '4Arrows': ['seta-b', 'seta-bl', 'seta-cl', 'seta-c'], '4ArrowsGray': ['seta-b-c', 'seta-bl-c', 'seta-cl-c', 'seta-c-c'], '4RedToBlack': ['bola-p', 'bola-c2', 'bola-c1', 'bola-v'],
  '4Rating': ['nivel-1', 'nivel-2', 'nivel-3', 'nivel-4'], '4TrafficLights': ['bola-p', 'bola-v', 'bola-a', 'bola-g'],
  '5Arrows': ['seta-b', 'seta-bl', 'seta-l', 'seta-cl', 'seta-c'], '5ArrowsGray': ['seta-b-c', 'seta-bl-c', 'seta-l-c', 'seta-cl-c', 'seta-c-c'],
  '5Rating': ['nivel-0', 'nivel-1', 'nivel-2', 'nivel-3', 'nivel-4'], '5Quarters': ['quarto-4', 'quarto-3', 'quarto-2', 'quarto-1', 'quarto-0'], '5Boxes': ['caixa-0', 'caixa-1', 'caixa-2', 'caixa-3', 'caixa-4'],
};
/* conjuntos que só existem no Excel 2010 em diante (vão no bloco x14 da aba) */
export const SO_X14 = new Set(['3Stars', '3Triangles', '5Boxes']);
export const NOMES_CONJUNTO = {
  '3Arrows': '3 setas coloridas', '3ArrowsGray': '3 setas cinza', '3Flags': '3 bandeiras', '3TrafficLights1': '3 sinais de trânsito', '3TrafficLights2': '3 sinais com moldura',
  '3Signs': '3 placas', '3Symbols': '3 símbolos em círculo', '3Symbols2': '3 símbolos', '3Stars': '3 estrelas', '3Triangles': '3 triângulos', '4Arrows': '4 setas coloridas',
  '4ArrowsGray': '4 setas cinza', '4RedToBlack': '4 do vermelho ao preto', '4Rating': '4 níveis', '4TrafficLights': '4 sinais de trânsito', '5Arrows': '5 setas coloridas',
  '5ArrowsGray': '5 setas cinza', '5Rating': '5 níveis', '5Quarters': '5 quartos', '5Boxes': '5 caixas',
};
export const ESCALAS_PRONTAS = [
  ['Verde, amarelo e vermelho', ['#63be7b', '#ffeb84', '#f8696b']], ['Vermelho, amarelo e verde', ['#f8696b', '#ffeb84', '#63be7b']],
  ['Verde e branco', ['#fcfcff', '#63be7b']], ['Vermelho e branco', ['#fcfcff', '#f8696b']], ['Azul, branco e vermelho', ['#5a8ac6', '#fcfcff', '#f8696b']],
];
export const novaEscala = (cores) => ({ pts: cores.length === 3 ? [{ t: 'min', cor: cores[0] }, { t: 'percentile', v: 50, cor: cores[1] }, { t: 'max', cor: cores[2] }] : [{ t: 'min', cor: cores[0] }, { t: 'max', cor: cores[1] }] });
export const novosIcones = (nome = '3Arrows') => { const n = (CONJUNTOS[nome] || CONJUNTOS['3Arrows']).length; return { nome, pts: Array.from({ length: n }, (_, i) => ({ t: 'percent', v: Math.round(i * 100 / n) })) }; };

const sim = (v) => v === '1' || v === 'true';
/** As figuras do conjunto da regra, da de baixo para a de cima (com as escolhidas uma a uma). */
export const figurasDe = (ic) => (ic && ic.cus && ic.cus.length === ic.pts.length ? ic.cus : CONJUNTOS[ic && ic.nome]);
const cfIcone = (f) => { for (const [s, l] of Object.entries(CONJUNTOS)) { const i = l.indexOf(f); if (i >= 0) return `<x14:cfIcon iconSet="${s}" iconId="${i}"/>`; } return '<x14:cfIcon iconSet="NoIcons" iconId="0"/>'; };
const valorCfvo = (f, conv, nomeAba, lin) => { if (f == null || f === '') return undefined; const ff = desescapar(String(f)).trim(); return /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(ff) ? +ff : conv(ff, nomeAba, lin); };
function lerCfvos(dentro, x14, conv, nomeAba, lin) {
  const rx = x14 ? /<x14:cfvo\b([^>]*?)(?:\/>|>([\s\S]*?)<\/x14:cfvo>)/g : /<cfvo\b([^>]*?)(?:\/>|>[\s\S]*?<\/cfvo>)/g;
  return [...String(dentro || '').matchAll(rx)].map((m) => {
    const a = atributos(m[1]), t = CFVO.has(a.type) ? a.type : 'percent', o = { t };
    if (t !== 'min' && t !== 'max') { const v = valorCfvo(x14 ? (/<xm:f>([\s\S]*?)<\/xm:f>/.exec(m[2] || '') || [])[1] : a.val, conv, nomeAba, lin); if (v !== undefined) o.v = v; }
    if (a.gte === '0' || a.gte === 'false') o.gte = 0;
    return o;
  });
}
/** <colorScale> da regra → es (ou null) */
export function lerEscala(dentro, corFn, conv, nomeAba, lin) {
  const m = /<colorScale\b[^>]*>([\s\S]*?)<\/colorScale>/.exec(dentro || '');
  if (!m) return null;
  const pts = lerCfvos(m[1], false, conv, nomeAba, lin);
  const cores = [...m[1].matchAll(/<color\b[^>]*>/g)].map((c) => corFn(c[0].replace(/\/?>$/, '/>'), 'color'));
  if (pts.length < 2 || pts.length > 3 || cores.length !== pts.length || cores.some((c) => !c)) return null;
  return { pts: pts.map((p, i) => ({ ...p, cor: cores[i] })) };
}
/** <iconSet> (ou <x14:iconSet>) da regra → ic (ou null; ícones escolhidos um a um, do Excel 2010, ficam de fora) */
export function lerIcones(dentro, x14, conv, nomeAba, lin) {
  const m = (x14 ? /<x14:iconSet\b([^>]*?)(?:\/>|>([\s\S]*?)<\/x14:iconSet>)/ : /<iconSet\b([^>]*?)(?:\/>|>([\s\S]*?)<\/iconSet>)/).exec(dentro || '');
  if (!m) return null;
  const a = atributos(m[1]), nome = a.iconSet || '3TrafficLights1';
  if (!CONJUNTOS[nome]) return null;
  const pts = lerCfvos(m[2], x14, conv, nomeAba, lin);
  if (pts.length !== CONJUNTOS[nome].length) return null;
  const ic = { nome, pts };
  /* v0.6.292: ícones escolhidos um a um (Excel 2010): cus[i] = figura do app, '' = sem ícone */
  if (sim(a.custom)) { const l = [...String(m[2] || '').matchAll(/<x14:cfIcon\b([^>]*)>/g)].map((x) => { const q = atributos(x[1]), s = CONJUNTOS[q.iconSet]; return q.iconSet === 'NoIcons' ? '' : s && s[+q.iconId]; }); if (l.length !== pts.length || l.some((x) => x == null)) return null; ic.cus = l; }
  if (a.reverse === '1' || a.reverse === 'true') ic.rev = 1;
  if (a.showValue === '0' || a.showValue === 'false') ic.semValor = 1;
  return ic;
}
const argb = (h) => 'FF' + String(h || '#000000').replace('#', '').slice(0, 6).toUpperCase();
const cfvoXml = (o, porPrefixos, x14) => {
  const v = o.v == null ? '' : typeof o.v === 'number' ? String(o.v) : porPrefixos(String(o.v));
  const gte = o.gte === 0 ? ' gte="0"' : '';
  if (x14) return v !== '' ? `<x14:cfvo type="${o.t}"${gte}><xm:f>${escapar(v)}</xm:f></x14:cfvo>` : `<x14:cfvo type="${o.t}"${gte}/>`;
  return `<cfvo type="${o.t}"${v !== '' ? ` val="${escapar(v, true)}"` : ''}${gte}/>`;
};
export const gravarEscala = (r, prio, porPrefixos) => `<cfRule type="colorScale" priority="${prio}"><colorScale>${r.es.pts.map((p) => cfvoXml(p, porPrefixos)).join('')}${r.es.pts.map((p) => `<color rgb="${argb(p.cor)}"/>`).join('')}</colorScale></cfRule>`;
/** [regra comum ou '', bloco x14 ou ''] */
export function gravarIcones(r, prio, porPrefixos, escaparFx, ns) {
  const ic = r.ic, at = `${ic.rev ? ' reverse="1"' : ''}${ic.semValor ? ' showValue="0"' : ''}`;
  if (!SO_X14.has(ic.nome) && !ic.cus) return [`<cfRule type="iconSet" priority="${prio}"><iconSet${ic.nome !== '3TrafficLights1' ? ` iconSet="${ic.nome}"` : ''}${at}>${ic.pts.map((p) => cfvoXml(p, porPrefixos)).join('')}</iconSet></cfRule>`, ''];
  const id = `{EFC1C000-0176-4000-8000-${String(prio).padStart(12, '0')}}`;
  return ['', `<x14:conditionalFormatting xmlns:xm="${ns}"><x14:cfRule type="iconSet" priority="${prio}" id="${id}"><x14:iconSet iconSet="${ic.nome}"${ic.cus ? ' custom="1"' : ''}${at}>${ic.pts.map((p) => cfvoXml(p, porPrefixos, true)).join('')}${ic.cus ? ic.cus.map(cfIcone).join('') : ''}</x14:iconSet></x14:cfRule><xm:sqref>${escaparFx(r.fx)}</xm:sqref></x14:conditionalFormatting>`];
}

/* ---------- cores e ícones da célula ---------- */
const rgb = (h) => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
/** cor da escala para v, com os limites já calculados (lim[i] de cada ponto) */
export function corNaEscala(es, lim, v) {
  const p = es.pts;
  if (v <= lim[0]) return p[0].cor;
  if (v >= lim[lim.length - 1]) return p[p.length - 1].cor;
  let i = 0; while (i < lim.length - 2 && v > lim[i + 1]) i++;
  const a = lim[i], b = lim[i + 1], f = b === a ? 1 : (v - a) / (b - a), x = rgb(p[i].cor), y = rgb(p[i + 1].cor);
  return hex(x.map((c, k) => c + (y[k] - c) * f));
}
/** número do ícone (0 = o de baixo) para v, com os limites já calculados */
export function iconeNaEscala(ic, lim, v) {
  let k = 0;
  for (let i = 1; i < ic.pts.length; i++) if (ic.pts[i].gte === 0 ? v > lim[i] : v >= lim[i]) k = i;
  return ic.rev ? ic.pts.length - 1 - k : k;
}

/* ---------- desenho dos ícones (canvas; também serve para a amostra) ---------- */
const COR = { v: '#e0392b', a: '#f2b600', g: '#20a34a', c: '#808080', p: '#222222', c1: '#9a9a9a', c2: '#e88b80' };
/** desenha o ícone (nome da figura de CONJUNTOS) num quadrado de lado s, com o canto em (x, y) */
export function desenharIcone(ctx, fig, x, y, s) {
  const [forma, cor0] = fig.split('-'), cx = x + s / 2, cy = y + s / 2, r = s * 0.42;
  const corDe = (k) => COR[k] || COR.c;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const bola = (cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); };
  if (forma === 'seta') {
    const dir = { c: -90, cl: -45, l: 0, bl: 45, b: 90 }[cor0] ?? 0, cinza = fig.endsWith('-c') && fig.split('-').length > 2;
    const cor = cinza ? COR.c : cor0 === 'c' ? COR.g : cor0 === 'b' ? COR.v : COR.a;
    ctx.translate(cx, cy); ctx.rotate(dir * Math.PI / 180); ctx.fillStyle = cor; ctx.beginPath();
    ctx.moveTo(r, 0); ctx.lineTo(0, -r); ctx.lineTo(0, -r * 0.4); ctx.lineTo(-r, -r * 0.4); ctx.lineTo(-r, r * 0.4); ctx.lineTo(0, r * 0.4); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
  } else if (forma === 'bola' || forma === 'sinal') {
    if (forma === 'sinal') { ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2); ctx.fill(); }
    bola(corDe(cor0));
  } else if (forma === 'bandeira') {
    ctx.strokeStyle = '#555'; ctx.lineWidth = Math.max(1, s / 14); ctx.beginPath(); ctx.moveTo(x + s * 0.25, y + s * 0.12); ctx.lineTo(x + s * 0.25, y + s * 0.9); ctx.stroke();
    ctx.fillStyle = corDe(cor0); ctx.beginPath(); ctx.moveTo(x + s * 0.27, y + s * 0.14); ctx.lineTo(x + s * 0.85, y + s * 0.32); ctx.lineTo(x + s * 0.27, y + s * 0.5); ctx.closePath(); ctx.fill();
  } else if (forma === 'losango') {
    ctx.fillStyle = corDe(cor0); ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fill();
  } else if (forma === 'triangulo' || forma === 'tri') {
    const baixo = cor0 === 'b', cor = forma === 'tri' ? (baixo ? COR.v : COR.g) : corDe(cor0);
    ctx.fillStyle = cor; ctx.beginPath();
    if (baixo) { ctx.moveTo(cx - r, cy - r * 0.6); ctx.lineTo(cx + r, cy - r * 0.6); ctx.lineTo(cx, cy + r * 0.8); } else { ctx.moveTo(cx, cy - r * 0.8); ctx.lineTo(cx + r, cy + r * 0.6); ctx.lineTo(cx - r, cy + r * 0.6); }
    ctx.closePath(); ctx.fill();
  } else if (forma === 'traco') {
    ctx.fillStyle = COR.a; ctx.fillRect(cx - r, cy - s * 0.08, 2 * r, s * 0.16);
  } else if (forma === 'x' || forma === 'exc' || forma === 'ok') {
    const solto = fig.endsWith('-s'), cor = corDe(cor0);
    if (!solto) bola(cor);
    ctx.strokeStyle = solto ? cor : '#fff'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = Math.max(1.2, s / 7); const q = r * 0.5;
    ctx.beginPath();
    if (forma === 'x') { ctx.moveTo(cx - q, cy - q); ctx.lineTo(cx + q, cy + q); ctx.moveTo(cx + q, cy - q); ctx.lineTo(cx - q, cy + q); ctx.stroke(); }
    else if (forma === 'ok') { ctx.moveTo(cx - q, cy); ctx.lineTo(cx - q * 0.2, cy + q * 0.8); ctx.lineTo(cx + q, cy - q * 0.7); ctx.stroke(); }
    else { ctx.moveTo(cx, cy - q); ctx.lineTo(cx, cy + q * 0.25); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy + q * 0.75, ctx.lineWidth * 0.55, 0, Math.PI * 2); ctx.fill(); }
  } else if (forma === 'estrela') {
    const cheia = +cor0; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = cheia === 2 ? COR.a : '#fff'; ctx.fill(); ctx.strokeStyle = COR.a; ctx.lineWidth = Math.max(1, s / 14); ctx.stroke();
    if (cheia === 1) { ctx.save(); ctx.clip(); ctx.fillStyle = COR.a; ctx.fillRect(x, y, s / 2, s); ctx.restore(); }
  } else if (forma === 'nivel') {
    const n = +cor0; for (let i = 0; i < 4; i++) { const h = s * (0.25 + i * 0.18); ctx.fillStyle = i < n ? '#2f6fd1' : '#c9d3e0'; ctx.fillRect(x + s * (0.1 + i * 0.21), y + s * 0.92 - h, s * 0.16, h); }
  } else if (forma === 'quarto') {
    const q = +cor0; bola('#fff'); ctx.strokeStyle = '#555'; ctx.lineWidth = Math.max(1, s / 14); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    if (q) { ctx.fillStyle = '#555'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + q * Math.PI / 2); ctx.closePath(); ctx.fill(); }
  } else if (forma === 'caixa') {
    const n = +cor0; for (let i = 0; i < 4; i++) { ctx.fillStyle = i < n ? '#2f6fd1' : '#c9d3e0'; ctx.fillRect(x + s * (0.12 + (i % 2) * 0.4), y + s * (0.12 + Math.floor(i / 2) * 0.4), s * 0.34, s * 0.34); }
  } else bola(COR.c);
  ctx.restore();
}

/** v0.6.177 (0.8.3c, impressão e PDF): o ícone como uma figurinha (SVG com a imagem do desenho), guardada por figura */
const SVG_ICONE = new Map();
export function svgDoIcone(fig, tam = 48) {
  if (SVG_ICONE.has(fig)) return SVG_ICONE.get(fig);
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d'); if (!ctx) return null;
  desenharIcone(ctx, fig, 0, 0, tam);
  const url = cv.toDataURL('image/png');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${tam} ${tam}" width="${tam}" height="${tam}"><image href="${url}" xlink:href="${url}" x="0" y="0" width="${tam}" height="${tam}"/></svg>`;
  SVG_ICONE.set(fig, svg);
  return svg;
}
