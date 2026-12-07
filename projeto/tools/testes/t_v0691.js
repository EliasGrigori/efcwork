/* EFCwork v0.6.91 · varredura versão 2 · Documentos (ITENS 841 a 853), aprovados pelo Elias em 07/12/2026.
   Confere no app de verdade, com dados INVENTADOS (tools/visual/v0841/semear-doc.js: só nomes de teste): sem as caixinhas de número (os números no
   ícone de informação, cada um na sua linha), Tabela | Calendário com a peça das abas, calendário sem caixinha, botões dos Impressos pelo nome,
   grupo e últimas entregas sem caixa, nomes dos campos numa linha, avisos azul e amarelo sem caixa, "Preenchido em", sem "·" sobrando.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0691.js   (EFC_DIST=<pasta>; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path');
const semear = require('../visual/v0841/semear-doc.js');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL;
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const fim = async (b, er) => { await b.close(); if (er && er.length) { falhas++; console.log('  FALHA  erros no console: ' + er.slice(0, 3).join(' | ')); } console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
  const p = await ctx.newPage(); const er = [];
  p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(semear); await esp(p, 1200);
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 100); } };
  const vai = async h => { await fecha(); await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 250); };
  const toca = async sel => { const el = await p.$(sel); if (!el) return false; if (CEL) await el.tap(); else await el.click(); await esp(p, 400); return true; };
  const info = () => p.evaluate(() => [...document.querySelectorAll('.cs-ct .ci-pn > div')].map(d => ({ rot: (d.querySelector('span') || {}).textContent || '', val: (d.querySelector('b') || {}).textContent || '', c: d.className })));
  console.log('Documentos, varredura versão 2 (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => VERSAO.localeCompare('0.6.91', 'en', { numeric: true }) >= 0), 'versão 0.6.91 ou seguinte'); /* v0.6.92: não envelhece a cada versão */
  const acha = (l, r) => l.find(x => x.rot === r) || {};
  /* 841 e 842 */
  await vai('#/documentos/documentos');
  conf(await p.evaluate(() => !document.querySelector('.cs-ct .dc-kps') && !document.querySelector('.cs-ct .kps')), '841 Documentos sem as caixinhas de número');
  await toca('.cs-ct .ci-i'); let ls = await info();
  conf(acha(ls, 'Ativos').val === '8' && acha(ls, 'Desativado').val === '1', '842 "Ativos 8" e "Desativado 1" em linhas separadas');
  conf(!ls.some(x => /·/.test(x.rot)), '842 nenhum nome com "·" junto');
  conf(acha(ls, 'Vencidos').val === '2' && /cr/.test(acha(ls, 'Vencidos').c), '841 ícone: Vencidos 2, em vermelho');
  conf(acha(ls, 'Vencem em 15 dias').val === '3' && /wa/.test(acha(ls, 'Vencem em 15 dias').c), '841 ícone: Vencem em 15 dias 3, em amarelo');
  conf(acha(ls, 'Sem data').val === '1' && acha(ls, 'Em dia').val === '2', '841 ícone: Sem data 1, Em dia 2');
  await p.keyboard.press('Escape'); await esp(p, 200);
  await vai('#/documentos/caixas');
  conf(await p.evaluate(() => !document.querySelector('.cs-ct .kps')), '841 Caixas d’água sem as caixinhas de número');
  await toca('.cs-ct .ci-i'); ls = await info();
  conf(acha(ls, 'Caixas ativas').val === '4' && acha(ls, 'Vencida').val === '1' && acha(ls, 'Vence em 15 dias').val === '1' && acha(ls, 'Sem data').val === '1' && acha(ls, 'Em dia').val === '1', '841 ícone das caixas: 4 ativas, 1 vencida, 1 vence, 1 sem data, 1 em dia');
  await p.keyboard.press('Escape'); await esp(p, 200);
  /* 843 e 844 */
  await vai('#/documentos/documentos');
  const vs = await p.evaluate(() => { const v = document.querySelector('.dc-vs'), on = v.querySelector('button.on'), off = v.querySelector('button:not(.on)'); const s = getComputedStyle(v); return { trilho: s.backgroundColor, bb: s.borderBottomWidth, on: getComputedStyle(on).backgroundColor, off: getComputedStyle(off).backgroundColor, onbb: getComputedStyle(on).borderBottomWidth }; });
  conf(!/rgba\(0, 0, 0, 0\)/.test(vs.trilho) && vs.bb === '0px' && !/rgba\(0, 0, 0, 0\)/.test(vs.on) && /rgba\(0, 0, 0, 0\)/.test(vs.off) && vs.onbb === '0px', '843 Tabela | Calendário com a peça das abas (sem o traço embaixo)');
  await p.click('[data-act="dc-vista"][data-v="cal"]'); await esp(p, 500);
  const dd = await p.evaluate(() => { const d = document.querySelector('.dc-d:not(.hj):not(.fora)'), h = document.querySelector('.dc-d.hj'); return { d: getComputedStyle(d).borderTopColor, bg: getComputedStyle(d).backgroundColor, h: h ? getComputedStyle(h).borderTopColor : '' }; });
  conf(/rgba\(0, 0, 0, 0\)/.test(dd.d) && /rgba\(0, 0, 0, 0\)/.test(dd.bg), '844 dias do calendário sem caixinha');
  conf(dd.h && !/rgba\(0, 0, 0, 0\)/.test(dd.h), '844 hoje com o contorno');
  await p.click('[data-act="dc-vista"][data-v="tab"]'); await esp(p, 400);
  /* 845 */
  await vai('#/documentos/impressos');
  const bi = await p.evaluate(() => [...document.querySelectorAll('.cs-ct .ip-acs .bt')].filter(b => getComputedStyle(b).display !== 'none').map(b => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), r: Math.round(r.right), t: Math.round(r.top), h: Math.round(r.height) }; }));
  conf(bi.length >= 2 && bi.every(x => x.w < (CEL ? 390 : 1280) * 0.42), '845 botões dos Impressos com a largura do nome (' + JSON.stringify(bi) + ')');
  conf(bi.length >= 2 && bi.every(x => x.t === bi[0].t && x.h === bi[0].h), '845 na mesma linha e altura');
  /* 846, 847, 848 */
  await vai('#/documentos/documentos'); await p.evaluate(() => dcAbreDoc('d1')); await esp(p, 700);
  conf(await p.evaluate(() => getComputedStyle(document.querySelector('#gv .dc-gp')).borderTopWidth === '0px'), '846 o grupo sem caixa');
  conf(await p.evaluate(() => { const u = document.querySelector('#gv .dc-ul'), i = document.querySelector('#gv .dc-uli'); return getComputedStyle(u).borderLeftWidth === '0px' && getComputedStyle(i).borderBottomWidth === '1px'; }), '847 últimas entregas em linhas, sem caixa');
  conf(await p.evaluate(() => { const dt = [...document.querySelectorAll('#gv .gv-fl dt')].find(x => x.textContent === 'Último preenchimento'); return !!dt && dt.getBoundingClientRect().height < parseFloat(getComputedStyle(dt).lineHeight) * 1.5; }), '848 "Último preenchimento" numa linha só');
  /* 849 e 851 */
  await p.click('#gv [data-act="dc-lancar"]'); await esp(p, 700);
  conf(await p.evaluate(() => { const a = document.querySelector('#gv .fm-av:not(.wa):not(.cr)'); const s = getComputedStyle(a); return /rgba\(0, 0, 0, 0\)/.test(s.backgroundColor) && s.borderTopWidth === '0px'; }), '849 aviso azul sem caixa');
  const al = await p.evaluate(() => { const r = [...document.querySelectorAll('#gv .fm-c')].map(c => ({ t: c.querySelector('.fm-r') && c.querySelector('.fm-r').firstChild.nodeValue, i: c.querySelector('input,select,.dd-b') })); const d = r.find(x => x.t === 'Preenchido em'), q = r.find(x => /Quem entregou/.test(x.t || '')); return d && q && d.i && q.i ? [Math.round(d.i.getBoundingClientRect().top), Math.round(q.i.getBoundingClientRect().top), Math.round(d.i.getBoundingClientRect().height), Math.round(q.i.getBoundingClientRect().height)] : null; });
  conf(al && al[0] === al[1] && Math.abs(al[2] - al[3]) <= 1, '851 "Preenchido em" e "Quem entregou" na mesma linha e altura (' + JSON.stringify(al) + ')');
  /* 850 */
  await vai('#/documentos/impressos'); await p.evaluate(() => ipAbre('ip2')); await esp(p, 700);
  conf(await p.evaluate(() => { const a = document.querySelector('#gv .fm-av.wa'); if (!a) return false; const s = getComputedStyle(a); return /rgba\(0, 0, 0, 0\)/.test(s.backgroundColor) && s.borderTopWidth === '0px' && /Ainda sem cópia/.test(a.textContent); }), '850 aviso amarelo sem caixa');
  /* 852 */
  await vai('#/documentos/caixas'); await p.evaluate(() => dcAbreCaixa('c3')); await esp(p, 700);
  conf(await p.evaluate(() => document.querySelector('#gv .gv-det').textContent === 'Caixa d’água'), '852 "Caixa d’água" sem o "·" sobrando');
  for (const a of ['documentos', 'caixas', 'historico', 'impressos']) { await vai('#/documentos/' + a); conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado em ' + a); }
  await fim(b, er);
})();
