/* EFCwork · monliga.js — v0.6.71 · o cadastro de talhão conversa com o Monitoramento (com o Monitoramento v0.7.5). Prefixo: ml.
   Pedido do Elias (02/12 06:5x): "no cwork eu fui cadastrar uma nova área, vai ter a sugestão perguntando se aquela área já tá
   dimensionada e, se eu disser que sim, ele vai me dar as sugestões de áreas que estão dimensionadas mas não têm um talhão
   cadastrado"; e um direcionador: o ícone com o formato da área que, ao tocar, pergunta se quer ir àquele talhão.
   Questionário de 03/12 10:3x (todas as recomendadas): Cwork e Monitoramento juntos; ao escolher a parte, o Cwork preenche o pivô
   e os hectares (dá para corrigir); o ícone fica na tabela de Talhões e no detalhe; talhão sem forma conhecida mostra o alfinete.
   - De onde vem: mon_pivos (o pivô do Monitoramento: centro, raioM e `partes [{k, rumo0, rumo1, tal}]` ou, no pivô da v0.7.4,
     `semTalhao [{k, rumo0, rumo1}]`). rumo0/rumo1: graus a partir do norte, no sentido do relógio; k: número da parte (0 = parte 1).
   - "Já está desenhado no Monitoramento?": só no Novo talhão, só para quem tem o Monitoramento e só se houver parte livre
     (sem `tal` e sem talhão com `monParte` apontando para ela). O talhão novo grava `monParte {pivoId, k}`; o Monitoramento,
     ao recebê-lo, dá a ele o desenho da parte sozinho.
   - Ícone: a forma da parte (quando o Cwork sabe: monParte ou `partes[].tal`) ou o alfinete; tocar pergunta e abre o
     Monitoramento no talhão (porta: `alvo`). Quem não tem o Monitoramento não vê ícone nem pergunta.
   - Sem as regras mon_* coladas no Firebase, a leitura de mon_pivos é recusada: sem pergunta e com o alfinete, nada quebra. */
S.monPivos = [];
const mlPode = () => typeof mnLiga === 'function' && mnLiga();
CS_CARGAS.push(() => {
  S.monPivos = []; if (!mlPode()) return;
  let off = null, vivo = true;
  /* revisor J: com um formulário aberto não redesenha (quem digita não perde o foco); a lista nova vale na próxima abertura */
  const muda = l => { S.monPivos = Array.isArray(l) ? l : []; if (S.rota && S.rota.area === 'coletas' && !S.fm) { try { render(); } catch (e) { console.error(e); } } };
  /* revisor I: erro (rede, regras ainda não coladas) tenta de novo em 15 s, como a porta */
  const liga = () => { if (!vivo || !mlPode()) return; try { off = Data.col('mon_pivos').watch(muda, { onError: () => { off = null; setTimeout(liga, 15000); } }); } catch (e) { console.warn('mon_pivos', e); setTimeout(liga, 15000); } };
  liga(); S._desl.push(() => { vivo = false; try { off && off(); } catch (e) {} });
});
const mlPartes = p => (Array.isArray(p && p.partes) ? p.partes : Array.isArray(p && p.semTalhao) ? p.semTalhao : []).filter(x => x && x.rumo0 != null && x.rumo1 != null);
const mlRaio = p => +((p && (p.raioM || p.raio)) || 0);
const mlHa = (p, x) => { const R = mlRaio(p), g = Math.max(0, Math.min(360, (+x.rumo1) - (+x.rumo0))); return R > 0 ? Math.round(Math.PI * R * R * g / 360 / 100) / 100 : 0; };
const mlPivo = id => (S.monPivos || []).find(p => p.id === id) || null;
/* as partes que ainda não têm talhão: o Novo talhão oferece estas */
function mlLivres(semId) {
  const r = [], tl = S.talhoes || [];
  (S.monPivos || []).slice().sort((a, b) => cmpTxt(a.nome, b.nome)).forEach(p => {
    if (!p.centro || !(mlRaio(p) > 0)) return;
    mlPartes(p).forEach(x => {
      if (x.tal) return;
      if (tl.some(t => t.id !== semId && t.monParte && t.monParte.pivoId === p.id && +t.monParte.k === +x.k)) return;
      r.push({ id: p.id + '|' + x.k, p: p, x: x, ha: mlHa(p, x), rot: (p.nome || 'Pivô') + ' · parte ' + (+x.k + 1) + ' · ' + numBR(mlHa(p, x)) + ' ha' });
    });
  });
  return r;
}
const mlParte = ref => { const i = String(ref || '').lastIndexOf('|'); if (i < 0) return null; const p = mlPivo(ref.slice(0, i)), k = +ref.slice(i + 1); const x = p && mlPartes(p).find(y => +y.k === k); return p && x ? { p: p, x: x } : null; };
/* o bloco do formulário (cadcol.js, Novo talhão) */
function mlPerguntaHTML(f) {
  if (!mlPode() || f.id) return '';
  const l = mlLivres(); if (!l.length && !f.mparte) return '';
  return lcBl('Já está desenhado no Monitoramento?', ddHTML('cc:mparte', f.mparte || '', [['', 'Não']].concat(l.map(x => [x.id, 'Sim · ' + x.rot])))) +
    (f.mparte ? '<p class="ag-dc">O talhão ganha o desenho desta parte no Monitoramento. O pivô vem do desenho; confira os hectares.</p>' : '');
}
function mlEscolhe(f, v) {
  const antes = mlParte(f.mparte); f.mparte = v || '';
  if (antes && f.pivo === (antes.p.nome || '') && f.hectares === numBR(mlHa(antes.p, antes.x))) { f.pivo = ''; f.hectares = ''; } /* revisor L: o que veio da parte anterior sai */
  const a = mlParte(f.mparte); if (!a) { f.mparte = ''; return; }
  f.pivo = a.p.nome || ''; f.hectares = numBR(mlHa(a.p, a.x));
}
/* ao cadastrar: a parte escolhida ainda está livre? devolve o monParte ou o texto do erro */
function mlConfere(f) {
  if (!f.mparte) return { ok: null };
  if (!mlLivres().some(x => x.id === f.mparte)) return { erro: 'Esta parte do pivô já ganhou um talhão. Escolha outra em "Já está desenhado no Monitoramento?" ou responda Não.' };
  const a = mlParte(f.mparte); return { ok: { pivoId: a.p.id, k: +a.x.k }, pivo: a.p.nome || '' };
}
/* ---------- o ícone com a forma ---------- */
function mlFormaDe(t) {
  if (!t) return null;
  if (t.monParte && t.monParte.pivoId) { const p = mlPivo(t.monParte.pivoId), x = p && mlPartes(p).find(y => +y.k === +t.monParte.k); if (x) return { p: p, x: x }; }
  for (const p of (S.monPivos || [])) { const x = mlPartes(p).find(y => y.tal === t.id); if (x) return { p: p, x: x }; }
  return null;
}
/* a fatia do pivô desenhada no quadradinho (norte para cima), do tamanho da caixa */
function mlFatiaSVG(x) {
  const a0 = +x.rumo0, g = Math.max(1, Math.min(360, (+x.rumo1) - a0)), pts = g >= 359.9 ? [] : [[0, 0]];
  const passos = Math.max(2, Math.ceil(g / 10)); for (let i = 0; i <= passos; i++) { const r = (a0 + g * i / passos) * Math.PI / 180; pts.push([Math.sin(r), -Math.cos(r)]); }
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), mx = Math.min.apply(null, xs), my = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - mx || 1, h = Math.max.apply(null, ys) - my || 1, s = 16 / Math.max(w, h);
  const ox = 2 + (16 - w * s) / 2, oy = 2 + (16 - h * s) / 2;
  const caminho = pts.map((q, i) => (i ? 'L' : 'M') + (ox + (q[0] - mx) * s).toFixed(1) + ' ' + (oy + (q[1] - my) * s).toFixed(1)).join(' ') + 'Z';
  return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + esc(caminho) + '" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
}
/* v0.6.73 · o desenho do talhão (geo, gravado pelo Monitoramento: polilinha do Google com 6 casas; vários pedaços separados por espaço) */
function mlAneis(g) {
  if (typeof g !== 'string' || !g) return [];
  return g.split(' ').filter(Boolean).map(str => {
    if (!/^[\x3f-\x7e]+$/.test(str)) return null; const pts = []; let i = 0, la = 0, lo = 0;
    const um = () => { let r = 0, f = 1, c; do { if (i >= str.length) return null; c = str.charCodeAt(i++) - 63; r += (c & 31) * f; f *= 32; } while (c >= 32); return r % 2 ? -(r + 1) / 2 : r / 2; };
    while (i < str.length) { const a = um(), o = um(); if (a == null || o == null) return null; la += a; lo += o; pts.push([la / 1e6, lo / 1e6]); }
    return pts.length >= 3 && pts.every(q => Math.abs(q[0]) <= 90 && Math.abs(q[1]) <= 180) ? pts : null;
  }).filter(Boolean);
}
/* a forma desenhada no quadradinho (norte para cima), cada pedaço um contorno, do tamanho da caixa */
function mlGeoSVG(an) {
  const k = Math.cos(an[0][0][0] * Math.PI / 180), xy = an.map(A => A.map(q => [q[1] * k, -q[0]])), tudo = [].concat.apply([], xy);
  const xs = tudo.map(q => q[0]), ys = tudo.map(q => q[1]), mx = Math.min.apply(null, xs), my = Math.min.apply(null, ys), w = Math.max.apply(null, xs) - mx || 1e-9, h = Math.max.apply(null, ys) - my || 1e-9, s = 16 / Math.max(w, h);
  const ox = 2 + (16 - w * s) / 2, oy = 2 + (16 - h * s) / 2;
  return '<svg viewBox="0 0 20 20" aria-hidden="true">' + xy.map(A => '<path d="' + esc(A.map((q, i) => (i ? 'L' : 'M') + (ox + (q[0] - mx) * s).toFixed(1) + ' ' + (oy + (q[1] - my) * s).toFixed(1)).join(' ') + 'Z') + '" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>').join('') + '</svg>';
}
/* v0.6.73: o desenho vale primeiro (inclusive o feito à mão num talhão que veio de uma parte); sem desenho, a fatia da parte; sem nada, o alfinete */
const mlForma = t => { const an = mlAneis(t && t.geo); if (an.length) return { tipo: 'geo', svg: mlGeoSVG(an) }; const f = mlFormaDe(t); return f ? { tipo: 'parte', svg: mlFatiaSVG(f.x) } : { tipo: 'alfinete', svg: '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICS.monitora + '</svg>' }; };
const mlIconeSVG = t => mlForma(t).svg;
/* o botão (tabela e detalhe); só para quem tem o Monitoramento */
const mlBotao = t => mlPode() && t ? '<button type="button" class="bt ic-so ml-ir" data-act="ml-ir" data-id="' + esc(t.id) + '" data-forma="' + mlForma(t).tipo + '" title="Ir a este talhão no Monitoramento" aria-label="Ir ao ' + esc(t.codigo || 'talhão') + ' no Monitoramento">' + mlIconeSVG(t) + '</button>' : '';
function mlIr(id) {
  const t = (S.talhoes || []).find(x => x.id === id); if (!t || !mlPode()) return;
  csConfirma({ titulo: 'Ir a este talhão no Monitoramento?', texto: 'O Monitoramento abre no ' + (t.codigo || 'talhão') + '.', sim: 'Ir ao talhão', nao: 'Ficar aqui' }, () => mnIrTalhao(t.id));
}
/* na fase de captura: o toque no ícone não abre o detalhe da linha */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="ml-ir"]'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); mlIr(b.getAttribute('data-id'));
}, true);
