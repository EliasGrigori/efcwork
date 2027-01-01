/* Vértice Docs · Quadro · o Kanban no PDF, na impressão e na imagem (v0.6.329, D-326 e D-327). O cartão sai como na tela: o papel da cor e da textura dele, a etiqueta,
   o título, a letra escolhida, o texto inteiro, quem responde, o prazo, a nota GUT, os comentários e quem iniciou ou concluiu. Antes saía um cartão branco com uma faixa de
   lado, sem título nem etiqueta, e o texto parava na 6ª linha sem avisar. Kanban comprido vira várias folhas (antes encolhia tudo para caber numa só).
   As medidas são as do kanban.css. */
import { COR, listaItens, porColuna, noKanban } from './modelo.js';
import { resumoTarefa, hojeISO, concluida } from './tarefa.js';
import { FONTE, COR_TEXTO, carregarImagens, fontesProntas, marcaDemo, quebrarTexto } from './desenho.js';
import { etiquetaDo } from './etiquetas.js';
import { linhasAndamento } from './fluxoKanban.js';
import { tituloDe } from './postit.js';
import { respostasDe } from './comentario.js';
import { escalaDo, familiaCss } from './fontesQ.js';
import { desenharPostitTextura, desenharPecasTextura, marcaDaLinha, texturaDo } from './texturas.js';

const M = 24, COL = 280, ESP = 16, PAD = 10, CARD = COL - 2 * PAD - 2, CAB = 44, GAP = 10, TOPO = 34, COLS_FOLHA = 6, PROP = 0.64;
const CINZA = '#3d434a', cabecas = () => { try { return getComputedStyle(document.documentElement).getPropertyValue('--fh') || FONTE; } catch { return FONTE; } };
const totalCom = (it) => (it.nota ? 1 : 0) + respostasDe(it).length;

/** as medidas de um cartão: { it, h, x0, w, tit, linhas, pe: [[peça]], and } */
export function medirCartao(ctx, c, it, { hoje = hojeISO(), coments = totalCom } = {}) {
  const tex = texturaDo(it) || 'liso', semBorda = ['dobrado', 'amassado', 'rasgado'].includes(tex), b = semBorda ? 0 : 1, pauta = tex === 'pautado', x0 = b + (pauta ? 34 : 12), w = CARD - x0 - 12 - b;
  const fs = pauta ? 14 : 15 * escalaDo(it), lh = pauta ? 18.2 : fs * 1.4, fonte = `${it.fonte && it.fonte.i ? 'italic ' : ''}${it.fonte && it.fonte.n ? '700 ' : ''}${fs}px ${familiaCss(it, FONTE)}`, fTit = `700 13.5px ${familiaCss(it, FONTE)}`;
  let y = b + 22, tit = null; const t = tituloDe(it);
  if (t) { ctx.font = fTit; const ls = quebrarTexto(ctx, t, w); tit = { ls, y, fio: y + ls.length * 17.55 + 4 }; y += ls.length * 17.55 + 10; }
  ctx.font = fonte; const ls = quebrarTexto(ctx, it.texto || '', w), yt = y - (pauta ? 4.8 : 0); y = yt + Math.max(1, ls.length) * lh;
  /* o rodapé: peças lado a lado, na linha de baixo quando não cabem */
  const r = resumoTarefa(c, it, hoje), nc = coments(it), pecas = []; ctx.font = `600 12.5px ${FONTE}`; const lg = (s, f = `600 12.5px ${FONTE}`) => { ctx.font = f; return ctx.measureText(s).width; };
  if (r && r.resp) pecas.push({ k: 'resp', t: r.resp, w: Math.min(w, 19 + lg(r.resp)) });
  if (r && r.prazo) { const tx = r.vencida ? 'Vencido ' + r.prazo : r.prazo; pecas.push({ k: 'prazo', t: tx, venc: r.vencida, ok: r.concluida, w: 15 + lg(tx, `500 12.5px ${FONTE}`) }); }
  if (r && r.gut > 0) pecas.push({ k: 'gut', t: 'GUT ' + r.gut, nivel: { alta: 3, media: 2, baixa: 1 }[r.nivel] || 0, w: 19 + lg('GUT ' + r.gut) });
  if (nc > 0) pecas.push({ k: 'com', t: String(nc), w: 18 + lg(String(nc)) });
  let pe = null; if (pecas.length) { const lin = [[]]; let u = 0; for (const p of pecas) { if (lin[lin.length - 1].length && u + 12 + p.w > w) { lin.push([]); u = 0; } u += (lin[lin.length - 1].length ? 12 : 0) + p.w; lin[lin.length - 1].push(p); } pe = { y: y + 9, lin }; y += 17 + lin.length * 18 + (lin.length - 1) * 6 - 2; }
  const qs = linhasAndamento(it); let and = null; if (qs.length) { and = { y: y + (pe ? 5 : 7), fio: !pe, qs }; y += (pe ? 5 : 14) + qs.length * 16 + (qs.length - 1) * 3 - 2; }
  return { it, tex, b, x0, w, tit, fTit, linhas: { ls, y: yt, lh, fs, fonte }, pe, and, h: Math.ceil(y + 10 + b) };
}

/* ícones pequenos do rodapé, no mesmo desenho da tela */
function icone(ctx, k, x, y, cor) {
  ctx.save(); ctx.strokeStyle = cor; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (k === 'pessoa') { ctx.arc(x + 6.5, y + 4, 2.6, 0, Math.PI * 2); ctx.moveTo(x + 1.5, y + 12); ctx.bezierCurveTo(x + 1.5, y + 7.6, x + 11.5, y + 7.6, x + 11.5, y + 12); } else if (k === 'certo') { ctx.lineWidth = 1.7; ctx.moveTo(x + 2, y + 7); ctx.lineTo(x + 5, y + 10); ctx.lineTo(x + 11, y + 3.5); } else { ctx.moveTo(x + 1.5, y + 2); ctx.lineTo(x + 12, y + 2); ctx.lineTo(x + 12, y + 9.5); ctx.lineTo(x + 6, y + 9.5); ctx.lineTo(x + 3.4, y + 12); ctx.lineTo(x + 3.4, y + 9.5); ctx.lineTo(x + 1.5, y + 9.5); ctx.closePath(); }
  ctx.stroke(); ctx.restore();
}
const corta = (ctx, t, w) => { let s = String(t); if (ctx.measureText(s).width <= w) return s; while (s.length > 1 && ctx.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };

function desenharCartao(ctx, c, m, x, y, { codigos, imagens }) {
  const it = m.it, cor = COR[it.cor] || COR.amarelo, papel = { ...it, tipo: 'postit', x, y, w: CARD, h: m.h }, X = x + m.x0, W = m.w;
  if (it.tipo !== 'postit') delete papel.tex;
  ctx.save(); desenharPostitTextura(ctx, papel, cor, imagens, escalaDo(it)); ctx.restore();
  if (it.tipo === 'processo') { ctx.strokeStyle = 'rgba(31,35,40,.35)'; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, CARD + 1, m.h + 1); }
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; const eti = etiquetaDo(c, it);
  if (eti) { ctx.fillStyle = eti.cor; ctx.beginPath(); ctx.arc(x + m.b + 16, y + m.b + 12.5, 4, 0, Math.PI * 2); ctx.fill(); ctx.font = `600 12px ${FONTE}`; ctx.fillStyle = CINZA; ctx.fillText(corta(ctx, eti.nome, CARD - 110), x + m.b + 25, y + m.b + 16.5); }
  if (codigos && it.cod) { ctx.font = `600 11px ${FONTE}`; ctx.fillStyle = 'rgba(31,35,40,.6)'; ctx.textAlign = eti ? 'right' : 'left'; ctx.fillText(it.cod, eti ? x + CARD - 12 - (m.tex === 'clipe' ? 30 : 0) : X, y + m.b + 16); ctx.textAlign = 'left'; }
  if (m.tit) { ctx.font = m.fTit; ctx.fillStyle = COR_TEXTO; m.tit.ls.forEach((l, i) => ctx.fillText(l, X, y + m.tit.y + i * 17.55 + 13.2)); ctx.fillStyle = 'rgba(31,35,40,.16)'; ctx.fillRect(X, y + m.tit.fio, W, 1); }
  const L = m.linhas; ctx.font = L.fonte; L.ls.forEach((l, i) => { const yb = y + L.y + i * L.lh + L.lh / 2 + L.fs * 0.33; if (m.tex === 'destaque' && l.trim()) marcaDaLinha(ctx, X, yb, ctx.measureText(l).width, L.fs); ctx.font = L.fonte; ctx.fillStyle = (it.fonte && it.fonte.cor) || COR_TEXTO; ctx.fillText(l, X, yb); if (it.fonte && it.fonte.s && l.trim()) ctx.fillRect(X, yb + 2, ctx.measureText(l).width, 1.2); });
  ctx.fillStyle = COR_TEXTO; if (m.pe || (m.and && m.and.fio)) { ctx.fillStyle = 'rgba(0,0,0,.10)'; ctx.fillRect(X - 2, y + (m.pe || m.and).y, W + 4, 1); }
  if (m.pe) m.pe.lin.forEach((lin, i) => {
    let px = X; const yb = y + m.pe.y + 8 + i * 24 + 13;
    for (const p of lin) {
      if (p.k === 'com') px = X + W - p.w; ctx.font = `600 12.5px ${FONTE}`; ctx.fillStyle = CINZA;
      if (p.k === 'resp') { icone(ctx, 'pessoa', px, yb - 11, CINZA); ctx.fillText(corta(ctx, p.t, W - 19), px + 19, yb); }
      if (p.k === 'prazo') { const cr = p.venc ? '#b42318' : p.ok ? '#067647' : '#667085'; ctx.fillStyle = cr; ctx.beginPath(); ctx.arc(px + 4, yb - 4.3, 4, 0, Math.PI * 2); ctx.fill(); ctx.font = `500 12.5px ${FONTE}`; ctx.fillStyle = p.venc ? '#b42318' : '#344054'; ctx.fillText(p.t, px + 15, yb); }
      if (p.k === 'gut') { [[0, 7, 5], [5.5, 4, 8], [11, 0, 12]].forEach(([a, b2, h], n) => { ctx.fillStyle = n < p.nivel ? 'rgba(31,35,40,.85)' : 'rgba(31,35,40,.22)'; ctx.fillRect(px + a, yb - 11 + b2, 3, h); }); ctx.fillStyle = CINZA; ctx.fillText(p.t, px + 19, yb); }
      if (p.k === 'com') { icone(ctx, 'balao', px, yb - 11, CINZA); ctx.fillText(p.t, px + 18, yb); }
      px += p.w + 12;
    }
  });
  if (m.and) m.and.qs.forEach((l, i) => { const yb = y + m.and.y + (m.and.fio ? 7 : 0) + i * 19 + 12, fim = l.tipo === 'fim', cr = fim ? '#14653a' : CINZA; icone(ctx, fim ? 'certo' : 'pessoa', X, yb - 10.5, cr); ctx.font = `${fim ? 600 : 400} 12px ${FONTE}`; ctx.fillStyle = cr; ctx.fillText(corta(ctx, l.texto, W - 19), X + 19, yb); });
  ctx.save(); desenharPecasTextura(ctx, papel, cor); ctx.restore();
}

/** As folhas: [{ W, H, cols: [{ k, n, resto, cards: [{ m, y }] }] }]. inteira = tudo numa só (imagem). ctx só mede. */
export function folhasDoKanban(ctx, c, { inteira = false, hoje = hojeISO(), coments } = {}) {
  const por = porColuna(c), cols = c.colunas.map((k) => ({ k, ms: (por[k.id] || []).map((it) => medirCartao(ctx, c, it, { hoje, coments })) })), larg = (n) => 2 * M + n * COL + (n - 1) * ESP, alt = (l) => M + TOPO + CAB + Math.max(70, ...l.map((q) => q.ms.reduce((s, m) => s + m.h + GAP, 0))) + PAD + M;
  const monta = (l, W, H, ini = null) => ({ W, H, cols: l.map((q, i) => { let y = M + TOPO + CAB; const de = ini ? ini[i][0] : 0, ate = ini ? ini[i][1] : q.ms.length; return { k: q.k, n: q.ms.length, resto: de > 0, vazia: ini && de >= ate && q.ms.length > 0, cards: q.ms.slice(de, ate).map((m) => { const r = { m, y }; y += m.h + GAP; return r; }) }; }) });
  if (inteira) return [monta(cols, larg(cols.length), alt(cols))];
  const passo = cols.length <= COLS_FOLHA + 1 ? cols.length : Math.ceil(cols.length / Math.ceil(cols.length / COLS_FOLHA)), out = [];
  for (let g = 0; g < cols.length; g += passo) {
    const l = cols.slice(g, g + passo), W = larg(Math.max(3, passo)), Hp = W * PROP, H = alt(l); if (H <= Hp * 1.35) { out.push(monta(l, W, H)); continue; }
    const pos = l.map(() => 0); while (l.some((q, i) => pos[i] < q.ms.length)) { const ini = l.map((q, i) => { const de = pos[i]; let y = M + TOPO + CAB, a = de; while (a < q.ms.length && (a === de || y + q.ms[a].h <= Hp - M - PAD)) { y += q.ms[a].h + GAP; a++; } pos[i] = a; return [de, a]; }), maior = Math.max(...l.map((q, i) => q.ms.slice(...ini[i]).reduce((s, m) => s + m.h + GAP, 0))); out.push(monta(l, W, Math.max(Math.min(Hp, 300), M + TOPO + CAB + maior - GAP + PAD + M), ini)); }
  }
  return out;
}

function desenharFolha(ctx, c, f, op) {
  const fh = cabecas(), todos = listaItens(c).filter((i) => noKanban(c, i)), fim = c.colunas.length > 1 ? c.colunas[c.colunas.length - 1] : null, feitos = fim ? (porColuna(c)[fim.id] || []).length : 0, venc = todos.filter((i) => { const r = resumoTarefa(c, i, op.hoje); return r && r.vencida && !concluida(c, i); }).length;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, f.W, f.H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let x = M + 2; ctx.font = `600 17px ${fh}`; ctx.fillStyle = COR_TEXTO; const t = todos.length === 1 ? '1 post-it' : todos.length + ' post-its'; ctx.fillText(t, x, M + 14); x += ctx.measureText(t).width + 14;
  if (fim && todos.length) { const pct = Math.round((feitos / todos.length) * 100); ctx.fillStyle = '#e4e7ec'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, M + 5, 180, 6, 3) : ctx.rect(x, M + 5, 180, 6); ctx.fill(); if (pct) { ctx.fillStyle = '#9a6a1b'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, M + 5, Math.max(6, 1.8 * pct), 6, 3) : ctx.rect(x, M + 5, 1.8 * pct, 6); ctx.fill(); } x += 194; ctx.font = `400 14px ${FONTE}`; ctx.fillStyle = '#475467'; const s = `${feitos} de ${todos.length} em “${fim.nome}” · ${pct}%`; ctx.fillText(s, x, M + 13); x += ctx.measureText(s).width + 16; }
  if (venc && x < f.W - 120) { ctx.fillStyle = '#b42318'; ctx.beginPath(); ctx.arc(x + 4, M + 8.5, 4, 0, Math.PI * 2); ctx.fill(); ctx.font = `400 14px ${FONTE}`; ctx.fillText(venc === 1 ? '1 vencido' : venc + ' vencidos', x + 14, M + 13); }
  f.cols.forEach((q, i) => {
    if (q.vazia) return; const cx = M + i * (COL + ESP), y0 = M + TOPO - 8, fimY = q.cards.length ? q.cards[q.cards.length - 1].y + q.cards[q.cards.length - 1].m.h + PAD : y0 + 120;
    ctx.fillStyle = '#f4f5f7'; ctx.strokeStyle = '#e4e7ec'; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx + 0.5, y0 + 0.5, COL - 1, fimY - y0, 10); else ctx.rect(cx + 0.5, y0 + 0.5, COL - 1, fimY - y0); ctx.fill(); ctx.stroke();
    ctx.font = `600 17px ${fh}`; ctx.fillStyle = COR_TEXTO; const nome = corta(ctx, q.k.nome, COL - (q.resto ? 150 : 90)); ctx.fillText(nome, cx + 15, y0 + 32); const wn = ctx.measureText(nome).width; ctx.font = `600 13px ${FONTE}`; ctx.fillStyle = '#667085'; ctx.fillText(String(q.n) + (q.resto ? ' · continuação' : ''), cx + 22 + wn, y0 + 31.5);
    for (const { m, y } of q.cards) desenharCartao(ctx, c, m, cx + PAD + 1, y, op);
    if (!q.n) { ctx.font = `400 13px ${FONTE}`; ctx.fillStyle = '#98a2b3'; ctx.textAlign = 'center'; ctx.fillText('Nada aqui.', cx + COL / 2, y0 + 82); ctx.textAlign = 'left'; }
  });
  if (op.demo) marcaDemo(ctx);
}

/** Os desenhos prontos: um para a imagem (inteira) ou um por folha. */
export async function canvasesDoKanban(c, { escala = 2, demo = false, codigos = true, inteira = false, coments } = {}) {
  await fontesProntas(c); try { await document.fonts.load(`600 17px ${cabecas()}`); } catch { /* a letra do título fica a de sempre */ }
  const med = document.createElement('canvas').getContext('2d'), hoje = hojeISO(), imagens = await carregarImagens(c);
  return folhasDoKanban(med, c, { inteira, hoje, coments }).map((f) => {
    const e = Math.max(0.2, Math.min(escala, 16000 / f.H, 16000 / f.W)), cv = document.createElement('canvas'); cv.width = Math.ceil(f.W * e); cv.height = Math.ceil(f.H * e); const ctx = cv.getContext('2d'); ctx.scale(e, e); desenharFolha(ctx, c, f, { codigos, demo, imagens, hoje }); return cv;
  });
}
