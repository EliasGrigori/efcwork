/* EFCwork v0.6.100 · Inspeções, varredura versão 2 (ITENS 1017 a 1026), aprovados pelo Elias em 17/12/2026.
   App de verdade (?demo=1) com dados INVENTADOS (tools/visual/v1017/semear-insp.js: só nomes e textos de teste). PC e celular.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v06100.js   (EFC_DIST=<pasta>) */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const sem = require(path.join(RAIZ, 'tools', 'visual', 'v1017', 'semear-insp.js'));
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
    if (!cel) conf(await p.evaluate(() => VERSAO.localeCompare('0.6.100', 'en', { numeric: true }) >= 0), 'versão 0.6.100 ou seguinte');
    await p.evaluate(sem); await esp(p, 400);
    const vai = async a => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 120); } await p.evaluate(a => { location.hash = '#/inspecoes/' + a; }, a); await esp(p, 900); };
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 150); } const d = await p.$('text=Descartar'); if (d) { await d.click(); await esp(p, 300); } };
    const semFundo = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return (c.backgroundColor === 'rgba(0, 0, 0, 0)' || c.backgroundColor === 'transparent') && parseFloat(c.paddingLeft) === 0; }, sel);
    /* Cloro */
    await vai('cloro');
    conf(await semFundo('.cl-af .hd em') === true, 'ITEM 1017: o número do A fazer sem caixinha' + q);
    if (cel) { const r = await p.evaluate(() => { const li = [...document.querySelectorAll('.cl-li')].find(x => /BT 06/.test(x.textContent)); if (!li) return null; const b = li.querySelector('.tx b'), bt = li.querySelector('.bt'); return { inteiro: b.scrollWidth <= b.clientWidth + 1, abaixo: bt.getBoundingClientRect().top > b.getBoundingClientRect().bottom - 2 }; });
      conf(r && r.inteiro && r.abaixo, 'ITEM 1018: no celular, o nome do A fazer inteiro e os botões embaixo ' + JSON.stringify(r)); }
    await p.click('[data-act="cl-nova"]'); await esp(p, 700);
    const nv = await p.evaluate(() => { const g = document.getElementById('gv'), t = g.textContent; const ft = [...g.querySelectorAll('.cl-fb .bt')].map(x => ({ t: x.textContent.trim(), svg: !!x.querySelector('svg'), cam: !!x.querySelector('svg circle[r="3.4"]') })); return { txt: /Fotografe o clorímetro/.test([...g.querySelectorAll('small, .cl-nt')].map(x => x.textContent).join(' ')), dica: !!g.querySelector('.cl-p [data-act="fm-dica"]'), ft }; });
    conf(nv.dica && !nv.txt, 'ITEM 1019: Nova verificação sem o texto embaixo da Foto, com o ícone de informação' + q);
    conf(nv.ft.length === 2 && nv.ft[0].cam && nv.ft[1].svg && !nv.ft[1].cam, 'ITEM 1020: Tirar foto com a câmera e Galeria com a imagem ' + JSON.stringify(nv.ft) + q);
    await p.click('#gv .cl-p [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => { const d = document.querySelector('#gv .fm-dica'); return !!d && !d.hidden && /Fotografe o clorímetro/.test(d.textContent); }), 'ITEM 1019: tocar no ícone mostra a explicação' + q);
    await p.click('#gv .cl-p [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => document.querySelector('#gv .fm-dica').hidden), 'ITEM 1019: tocar de novo esconde' + q);
    await fecha(); await vai('cloro'); await p.click('[data-act="cl-bebs"]'); await esp(p, 700);
    conf(await p.evaluate(() => { const g = document.getElementById('gv'); return !/Para mudar a situação/.test((g.querySelector('.gv-b, .gv-corpo') || g).innerText.split('BT 06').pop()) || !!g.querySelector('.gv-cab .ci-i, [data-act="gv-aj"]'); }), 'ITEM 1019: a nota de Bebedouros no ícone de informação' + q);
    /* Apontamentos */
    await fecha(); await vai('apontamentos');
    const ap = await p.evaluate(() => ({ tb: !!document.querySelector('.tb[data-tb="ap-lista"]'), cards: !!document.querySelector('.ap-cards'), linhas: document.querySelectorAll('.tb[data-tb="ap-lista"] tbody tr:not(.tb-gr):not(.tb-esq)').length, aba: (document.querySelector('[data-act="tb-parte"]') || {}).textContent || '',
      bts: [...document.querySelectorAll('.cs-acts .bt')].map(x => { const r = x.getBoundingClientRect(); return [x.textContent.trim(), Math.round(r.top), Math.round(r.width)]; }), urg: !!document.querySelector('[data-act="ap-f-urg"]') }));
    conf(ap.tb && !ap.cards && !ap.urg, 'ITEM 1022: a tabela padrão, sem cartões e sem o botão do urgente' + q);
    conf(/Em aberto/.test(ap.aba) && ap.linhas === 4, 'ITEM 1022: abre na parte Em aberto, com os 4 em aberto (' + ap.aba.trim() + ' · ' + ap.linhas + ')' + q);
    if (cel) conf(new Set(ap.bts.map(x => x[1])).size === 1 && ap.bts[0][2] <= 56 && ap.bts[1][2] <= 56, 'ITEM 1021: no celular, Pareto e Setores só com ícone e os três na mesma linha ' + JSON.stringify(ap.bts));
    else conf(ap.bts.map(x => x[0]).join('|') === 'Pareto|Setores|Novo apontamento', 'ITEM 1021: no PC os nomes continuam' + q);
    await p.click('[data-act="tb-parte"]'); await esp(p, 350);
    const pd = await p.evaluate(() => [...document.querySelectorAll('.tb-pdd li')].map(l => l.getAttribute('data-v') + (l.querySelector('.tb-pd-al, .al, i.cr, .bola') ? '!' : '')));
    conf(pd.map(x => x.replace('!', '')).join(',') === 'ab,res,np,*', 'ITEM 1022: as partes Em aberto, Resolvidos, Não procede e Todos (' + pd.join(',') + ')' + q);
    await p.click('.tb-pdd li[data-v="*"]'); await esp(p, 700);
    const td = await p.evaluate(() => ({ n: document.querySelectorAll('.tb[data-tb="ap-lista"] tbody tr:not(.tb-gr):not(.tb-esq)').length, aba: (document.querySelector('[data-act="tb-parte"]') || {}).textContent, dd: !!document.querySelector('.tb-pdd') }));
    conf(td.n === 6, 'ITEM 1022: Todos mostra os 6' + q);
    await p.evaluate(() => document.querySelector('.tb[data-tb="ap-lista"] tbody tr:not(.tb-gr):not(.tb-esq)').click()); await esp(p, 600);
    conf(await p.evaluate(() => !!document.querySelector('#gv') && /Apontamento de teste/.test(document.getElementById('gv').textContent)), 'ITEM 1022: tocar na linha abre o apontamento' + q);
    await fecha(); await vai('apontamentos'); await p.click('[data-act="ap-novo"]'); await esp(p, 700);
    const an = await p.evaluate(() => { const g = document.getElementById('gv'); return { foto: /Fotografe o problema/.test([...g.querySelectorAll('small')].map(x => x.textContent).join(' ')), gd: !!g.querySelector('.ap-gd'), dicas: g.querySelectorAll('.cl-p [data-act="fm-dica"]').length, gal: [...g.querySelectorAll('.ap-fot .bt, .ap-fot label')].map(x => !!x.querySelector('svg')) }; });
    conf(!an.foto && !an.gd && an.dicas === 2, 'ITEM 1019: Novo apontamento sem texto embaixo da Foto e da Gravidade, com 2 ícones ' + JSON.stringify(an) + q);
    await fecha(); await vai('apontamentos'); await p.click('[data-act="ap-pareto"]'); await esp(p, 700);
    if (cel) conf(await p.evaluate(() => [...document.querySelectorAll('.ap-pn')].every(x => x.scrollWidth <= x.clientWidth + 1)), 'ITEM 1023: no celular, os nomes do Pareto inteiros');
    await fecha(); await vai('apontamentos'); await p.click('[data-act="ap-setores"]'); await esp(p, 700);
    conf(await p.evaluate(() => !/Se deixar em branco/.test([...document.querySelectorAll('#gv .av, #gv .lc-av, #gv .fm-av')].map(x => x.textContent).join(' '))), 'ITEM 1019: a nota de Setores no ícone de informação' + q);
    /* Auditoria */
    await fecha(); await vai('auditoria');
    const au = await p.evaluate(() => ({ agb: document.querySelectorAll('.au-agb').length, dd: document.querySelectorAll('.au-bar [data-dd="au:a"], .au-bar [data-dd="au:o"]').length, rnc: !!document.querySelector('.cs-acts [data-dd="au:rnc"]'), aba: (document.querySelector('[data-act="tb-parte"]') || {}).textContent || '' }));
    conf(au.agb === 1 && au.dd === 0, 'ITEM 1024: um botão só para Agrupar e Dentro, painel fechado' + q);
    conf(!au.rnc && /RNC-TESTE-01/.test(au.aba), 'ITEM 1026: a RNC escolhida está na aba, não no topo (' + au.aba.trim() + ')' + q);
    conf(await semFundo('.au-bk .hd em') === true && await p.evaluate(() => { const h = document.querySelector('.au-bk .au-hic'); return !!h && h.querySelectorAll('.bt.ic-so').length === 2 && !!h.querySelector('[data-act="au-apr"]'); }), 'ITEM 1025: no grupo, número sem caixinha e Apresentar como ícone junto do imprimir' + q);
    await p.click('[data-act="au-ag"]'); await esp(p, 400);
    conf(await p.evaluate(() => document.querySelectorAll('.au-agp [data-dd="au:a"], .au-agp [data-dd="au:o"]').length) === 2, 'ITEM 1024: tocar abre o painel com Agrupar e Dentro' + q);
    await p.keyboard.press('Escape'); await esp(p, 400);
    conf(await p.evaluate(() => !document.querySelector('.au-agp')), 'ITEM 1024: Esc fecha o painel' + q);
    await p.click('[data-act="tb-parte"]'); await esp(p, 350);
    const rs = await p.evaluate(() => [...document.querySelectorAll('.tb-pdd li')].map(l => l.textContent.trim()));
    conf(rs.length === 2 && /RNC-TESTE-01/.test(rs[0]) && /RNC-TESTE-00 · Fechada/.test(rs[1]), 'ITEM 1026: a aba lista as RNCs, sem Todos (' + rs.join(' | ') + ')' + q);
    await p.click('.tb-pdd li[data-v="r2"]'); await esp(p, 600);
    conf(await p.evaluate(() => /RNC-TESTE-00/.test(document.querySelector('.cs-ph').textContent + (document.querySelector('[data-act="tb-parte"]') || {}).textContent)), 'ITEM 1026: escolher a RNC na aba abre ela' + q);
    await p.reload(); await esp(p, 1200); await p.evaluate(() => { location.hash = '#/inspecoes/auditoria'; }); await esp(p, 900);
    conf(/RNC-TESTE-00/.test(await p.evaluate(() => (document.querySelector('[data-act="tb-parte"]') || {}).textContent || '')), 'ITEM 1026: abre na última RNC escolhida' + q);
    conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolagem para o lado' + q);
    conf(er.length === 0, 'nenhum erro de JavaScript' + q + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await b.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
