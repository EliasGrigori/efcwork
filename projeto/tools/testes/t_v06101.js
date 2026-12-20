/* EFCwork v0.6.101 · Início, varredura versão 2 (ITENS 1027 a 1033), aprovados pelo Elias em 19/12/2026.
   App de verdade (?demo=1) com dados INVENTADOS (tools/visual/v1027/semear-ini.js: só nomes e textos de teste). PC e celular.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v06101.js   (EFC_DIST=<pasta>) */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const sem = require(path.join(RAIZ, 'tools', 'visual', 'v1027', 'semear-ini.js'));
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
(async () => {
  const b = await chromium.launch();
  for (const cel of [false, true]) { const q = cel ? ' (celular)' : ' (PC)';
    const ctx = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); const er = [];
    p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
    await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    if (!cel) conf(await p.evaluate(() => VERSAO.localeCompare('0.6.101', 'en', { numeric: true }) >= 0), 'versão 0.6.101 ou seguinte');
    const vai = async r => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 120); } const d = await p.$('text=Descartar'); if (d) { await d.click(); await esp(p, 300); } await p.evaluate(r => { location.hash = '#/' + r; }, r); await esp(p, 800); };
    const temAtalhos = () => p.evaluate(() => [...document.querySelectorAll('.cs-ct .pn .hd h3')].some(h => h.textContent.trim() === 'Atalhos'));
    /* 1033: primeiro acesso, sem atalhos */
    await vai('inicio');
    conf(!(await temAtalhos()) && !(await p.evaluate(() => /As telas que você abrir/.test(document.querySelector('.cs-ct').textContent))), 'ITEM 1033: sem nenhum atalho, o painel Atalhos some' + q);
    await p.evaluate(sem); await esp(p, 400);
    for (const r of ['coletas/amostras', 'inspecoes/apontamentos', 'documentos', 'inspecoes/apontamentos']) await vai(r);
    await vai('inicio');
    conf(await temAtalhos(), 'ITEM 1033: depois de abrir telas, o painel Atalhos aparece' + q);
    const st = await p.evaluate(() => { const C = e => e ? getComputedStyle(e) : null, raiz = getComputedStyle(document.documentElement), cor = v => { const d = document.createElement('i'); d.style.color = 'var(' + v + ')'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; };
      const semFundo = c => !!c && (c.backgroundColor === 'rgba(0, 0, 0, 0)' || c.backgroundColor === 'transparent');
      const atn = document.querySelector('.mo-atn.cr'), ems = [...document.querySelectorAll('.ini-gr .pn .hd em')], dia = document.querySelector('.mo-dia'), hj = document.querySelector('.mo-dia.hj b');
      return { atn: !!atn && semFundo(C(atn)) && parseFloat(C(atn).paddingLeft) === 0 && C(atn).color === cor('--cr'), ems: ems.length >= 3 && ems.every(e => semFundo(C(e)) && parseFloat(C(e).paddingLeft) === 0), nEms: ems.length,
        dia: !!dia && semFundo(C(dia)) && parseFloat(C(dia).borderTopWidth) === 0, hj: !!hj && C(hj).color === cor('--aTx') }; });
    conf(st.atn, 'ITEM 1027: Pede atenção com o número sem caixinha, na cor do aviso' + q);
    conf(st.ems, 'ITEM 1028: total ao lado do nome dos painéis sem caixinha (' + st.nEms + ' painéis)' + q);
    conf(st.dia && st.hj, 'ITEM 1029: Próximas coletas com o dia sem caixinha e hoje em dourado' + q);
    if (cel) { const r = await p.evaluate(() => { const li = document.querySelector('.tf-li[data-id="t2"]'); if (!li) return null; const b = li.querySelector('.tx b'), pl = li.querySelector('.pill'); return { inteiro: b.scrollWidth <= b.clientWidth + 1, linhas: Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight)), pill: !!pl && pl.getBoundingClientRect().left > b.getBoundingClientRect().left, lat: document.documentElement.scrollWidth > innerWidth + 1 }; });
      conf(r && r.inteiro && r.linhas >= 2 && r.pill && !r.lat, 'ITEM 1030: no celular, o nome da tarefa inteiro e a situação à direita ' + JSON.stringify(r)); }
    else conf(await p.evaluate(() => { const b = document.querySelector('.tf-li[data-id="t2"] .tx b'); return !!b && getComputedStyle(b).whiteSpace === 'nowrap'; }), 'ITEM 1030: no PC não muda (uma linha)');
    const pl = await p.evaluate(() => { const t = id => { const l = document.querySelector('.tf-li[data-id="' + id + '"]'); return l ? (l.querySelector('.pill') || { textContent: '' }).textContent.trim() : null; }; return { t8: t('t8'), t5: t('t5'), t1: t('t1'), t3: t('t3') }; });
    conf(pl.t8 === '' && pl.t5 === 'no prazo' && pl.t1 === 'vencida' && pl.t3 === 'em andamento', 'ITEM 1031: sem prazo sem pílula; as outras continuam ' + JSON.stringify(pl) + q);
    /* 1032 */
    await p.click('[data-act="tf-nova"]'); await esp(p, 700);
    conf(await p.evaluate(() => !document.querySelector('#gv [data-act="fm-dica"]')), 'ITEM 1032: sem rotina, sem o ícone ao lado de Repete' + q);
    await p.evaluate(() => { S.fm.repete = 'semanal'; gvDesenha(true); }); await esp(p, 500);
    const f1 = await p.evaluate(() => { const g = document.getElementById('gv'), d = g.querySelector('.fm-dica'); return { av: !!g.querySelector('.fm-av'), ico: !!g.querySelector('.fm-r [data-act="fm-dica"]'), esc: !!d && d.hidden, txt: d ? d.textContent : '' }; });
    conf(!f1.av && f1.ico && f1.esc && /a próxima será em/.test(f1.txt), 'ITEM 1032: com rotina, a explicação fica atrás do ícone ao lado de Repete' + q);
    await p.click('#gv .fm-r [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => !document.querySelector('#gv .fm-dica').hidden), 'ITEM 1032: tocar no ícone mostra a explicação' + q);
    await p.click('#gv .fm-r [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => document.querySelector('#gv .fm-dica').hidden), 'ITEM 1032: tocar de novo esconde' + q);
    await p.fill('#gv [data-fm="titulo"]', 'Rotina de teste nova'); await p.click('#gv [data-act="tf-ed-ok"]'); await esp(p, 800);
    conf(await p.evaluate(() => (S.tarefas || []).some(t => t.titulo === 'Rotina de teste nova' && t.repete === 'semanal')), 'a rotina continua sendo criada' + q);
    conf(er.length === 0, 'sem erros na página' + q + (er.length ? ' ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})();
