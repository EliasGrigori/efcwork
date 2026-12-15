/* EFCwork v0.6.98 · Impressos com documento renovado no Vértice (ITENS 1006 OPÇÃO 1, 1007 e 1008), aprovados pelo Elias em 14/12/2026.
   Confere no app de verdade (?demo=1) com três PDFs do Vértice INVENTADOS (só nomes de teste), gravados na coleção vtd_arquivos da demonstração.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0698.js   (EFC_DIST=<pasta>; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path');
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
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  console.log('Impressos com documento renovado (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => VERSAO.localeCompare('0.6.98', 'en', { numeric: true }) >= 0), 'versão 0.6.98 ou seguinte');
  /* três PDFs do Vértice: A renovado por B; C sem renovação */
  const modo = await p.evaluate(async () => {
    const ag = n => new Date(Date.now() - n * 864e5).toISOString(), u = S.user;
    const doc = (id, nome, codigo, dias, extra) => ({ v: 1, id: id, ficha: Object.assign({ id: id, nome: nome, codigo: codigo, tipo: 'pdf', status: 'vigente', pastaNome: 'Fichas e custódias', alteradoPor: 'Pessoa Teste' }, extra || {}),
      versao: 1, versaoPartes: 1, pasta: 'Fichas e custódias', partes: 0, partesDe: u.id, bytes: 1000, porId: u.id, porNome: 'Pessoa Teste', em: ag(dias) });
    const l = [doc('vtA', 'Certificado de teste A', 'EXT-T01', 40, { substituido: { em: ag(3), por: 'Pessoa Teste', novo: 'vtB' } }), doc('vtB', 'Certificado de teste A', 'EXT-T01', 3, { renovaDe: 'vtA' }), doc('vtC', 'Ficha de teste B', 'FIC-T02', 10)];
    for (const d of l) await Data.col('vtd_arquivos').set(d.id, d);
    try { await ivLer(true); } catch (e) { /* sem a porta na demonstração */ }
    if (S.ivDocs.length >= 3) return 'nuvem da demonstração';
    S.ivDocs = l.map(vtnResumo); S._ivLido = Date.now(); S._ivErro = ''; window.ivLer = async () => {}; return 'lista posta na memória';
  });
  console.log('  (lista do Vértice: ' + modo + ')');
  const r = await p.evaluate(() => { const a = S.ivDocs.find(x => x.id === 'vtA'), b = S.ivDocs.find(x => x.id === 'vtB'); return { sub: a && a.substituido, ren: b && b.renovaDe }; });
  conf(r.sub && r.sub.novo === 'vtB' && r.sub.por === 'Pessoa Teste' && r.ren === 'vtA', 'o resumo do Vértice traz a renovação (substituido no antigo, renovaDe no novo)');

  /* 1006 OPÇÃO 1 */
  await p.evaluate(() => { localStorage.setItem('cw-tbparte-ip-docs', '"Fichas e custódias"'); delete S.tb['ip-docs']; location.hash = '#/documentos/impressos'; }); await esp(p, 900);
  const lin = () => p.evaluate(() => [...document.querySelectorAll('.tb[data-tb="ip-docs"] tbody tr[data-act="tb-lin"]')].map(t => t.getAttribute('data-id')).sort().join(','));
  conf(await lin() === 'vt:vtB,vt:vtC', '1006 a pasta mostra só o vigente (o renovado e a outra ficha), sem o antigo (' + await lin() + ')');
  await p.evaluate(() => tbPdEscolhe('ip-docs', '\u0001obs')); await esp(p, 500);
  conf(await lin() === 'vt:vtA', '1006 OPÇÃO 1: o antigo está em Obsoletos');
  conf(await p.evaluate(() => /Substituído/.test(document.querySelector('.tb[data-tb="ip-docs"] tbody tr[data-id="vt:vtA"]').textContent)), '1006 a situação do antigo é "Substituído"');
  await p.evaluate(() => tbPdEscolhe('ip-docs', 'Fichas e custódias')); await esp(p, 400);
  conf(await p.evaluate(() => /Vigente/.test(document.querySelector('.tb[data-tb="ip-docs"] tbody tr[data-id="vt:vtB"]').textContent)), '1006 o novo continua "Vigente"');

  /* 1007 */
  await p.evaluate(() => ivAbre('vtA')); await esp(p, 800);
  const ga = await p.evaluate(() => { const g = document.getElementById('gv'), dt = [...g.querySelectorAll('.gv-fl dt')]; const vg = dt.find(x => x.textContent === 'Vigente');
    return { pill: (g.querySelector('.gv-tx .pill') || {}).textContent, av: (g.querySelector('.fm-av') || {}).textContent || '', vig: vg ? vg.nextElementSibling.textContent : '', imp: !!g.querySelector('[data-act="iv-imprimir"]'), troca: !!g.querySelector('[data-act="iv-trocar"]'), bx: !!g.querySelector('.gv-pe [data-act="iv-baixar"]'), vbt: !!g.querySelector('[data-act="iv-vigente"][data-id="vtB"]') }; });
  conf(ga.pill === 'Substituído', '1007 o antigo tem o selo "Substituído"');
  conf(/Substituído em \d\d\/\d\d\/\d{4} por Pessoa Teste: este PDF não imprime mais\. Use o vigente\./.test(ga.av), '1007 o aviso vermelho diz quando, quem e que não imprime (' + ga.av + ')');
  conf(/^EXT-T01 · Certificado de teste A \(\d\d\/\d\d\/\d{4}\)$/.test(ga.vig), '1007 a linha "Vigente" mostra o novo (' + ga.vig + ')');
  conf(!ga.imp && !ga.troca && ga.bx && ga.vbt, '1007 sem Imprimir e sem o lápis; com Baixar e "Abrir o vigente"');
  conf(await p.evaluate(async () => (await ivImprimir('vtA')) === false), '1007 o antigo não imprime nem chamado direto');
  const bt = await p.$('#gv [data-act="iv-vigente"]'); if (CEL) await bt.tap(); else await bt.click(); await esp(p, 800);
  const gb = await p.evaluate(() => { const g = document.getElementById('gv'), dt = [...g.querySelectorAll('.gv-fl dt')].find(x => x.textContent === 'Renova'); return { ren: dt ? dt.nextElementSibling.textContent : '', imp: !!g.querySelector('[data-act="iv-imprimir"]'), pill: (g.querySelector('.gv-tx .pill') || {}).textContent }; });
  conf(/^EXT-T01 · Certificado de teste A de \d\d\/\d\d\/\d{4}$/.test(gb.ren) && gb.imp && gb.pill === 'Vértice', '"Abrir o vigente" abre o novo, com a linha "Renova" e o Imprimir (' + gb.ren + ')');

  /* 1008 */
  const k = await p.evaluate(() => { const d = ktDoc('vtA'), t = trDocDe('vtA'), c = ktDoc('vtC');
    const ciclo = (() => { const a = S.ivDocs.find(x => x.id === 'vtA'), s0 = a.substituido; S.ivDocs.find(x => x.id === 'vtB').substituido = { em: '', por: '', novo: 'vtA' }; const v = ivVigente('vtA'); S.ivDocs.find(x => x.id === 'vtB').substituido = null; return v; })();
    return { kit: d && d.id, trein: t && t._vtId, outro: c && c.id, sem: ivVigente('vtZ'), ciclo }; });
  conf(k.kit === 'vtB', '1008 o papel do kit ligado ao antigo imprime o vigente');
  conf(k.trein === 'vtB', '1008 o documento do treinamento ligado ao antigo abre o vigente');
  conf(k.outro === 'vtC' && k.sem === 'vtZ', '1008 sem renovação (ou fora da lista) vale o que está ligado');
  conf(k.ciclo === 'vtB', '1008 uma renovação em círculo não trava (para no último que não repete)');
  await p.keyboard.press('Escape'); await esp(p, 300);
  conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado');
  await fim(b, er);
})();
