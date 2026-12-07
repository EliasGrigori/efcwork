/* Fotos do congelamento em dois níveis (ITENS 821 em diante). App de verdade (v0.6.88 montado), dados INVENTADOS (semear.js),
   cabeçalho padrão já aprovado (proposta-cab) por cima nos dois lados; o NOVO acrescenta proposta-cong. Só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-cong.js <dist> <saida> <semear.js> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, SEM] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const semear = require(path.resolve(SEM));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
(async () => {
  const b = await chromium.launch(); const erros = [], med = {};
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    for (const novo of [false, true]) {
      const pre = novo ? 'n' : 'h';
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
      const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
      p.on('pageerror', e => erros.push(vp + pre + ': ' + e.message));
      await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
      await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
      await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
      await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
      for (const f of ['proposta-cab.css', 'proposta-cong.css']) await p.addStyleTag({ path: path.join(__dirname, f) });
      for (const f of ['proposta-cab.js', 'proposta-cong.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
      await p.evaluate(n => { pcCab(true); if (n) pcCong(true); }, novo); await esp(p, 300);
      const foto = async (nome, clip) => { try { await p.screenshot({ path: path.join(OUT, `${pre}-${nome}-${vp}.png`), ...(clip ? { clip } : {}) }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
      const vai = async hash => { await p.keyboard.press('Escape').catch(() => {}); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 1000); await p.evaluate(() => { scrollTo(0, 0); document.querySelectorAll('.tb-w').forEach(x => { x.scrollTop = 0; x.scrollLeft = 0; }); }); await esp(p, 300); };
      const desce = async dy => {
        if (cel) await p.evaluate(d => scrollBy(0, d), dy);
        else { await p.mouse.move(w * 0.6, h * 0.8); await p.mouse.wheel(0, dy); }
        await esp(p, 300);
      };
      for (const [nome, hash] of [['amostras', '#/coletas/amostras'], ['agua', '#/coletas/agua'], ['envio', '#/coletas/envio'], ['inicio', '#/inicio']]) {
        await vai(hash); await foto(`${nome}-q0`);
        for (let i = 1; i <= 5; i++) { await desce(cel ? 110 : 140); await foto(`${nome}-q${i}`); }
        med[`${pre}-${nome}-${vp}`] = await p.evaluate(() => { const a = document.querySelector('.cs-abas'), th = document.querySelector('.cg-th.on') || document.querySelector('.cs-ct .tb-t thead'); return { y: Math.round(scrollY), abas: a ? Math.round(a.getBoundingClientRect().bottom) : null, th: th ? Math.round(th.getBoundingClientRect().top) : null }; });
      }
      if (novo) {
        /* o nome encolhendo (só o topo) */
        await vai('#/coletas/amostras'); const clip = { x: 0, y: 0, width: w, height: cel ? 360 : 260 };
        await foto('encolhe-q0', clip); await p.evaluate(() => scrollBy(0, 40)); for (let i = 1; i <= 3; i++) { await esp(p, 50); await foto('encolhe-q' + i, clip); } await esp(p, 250); await foto('encolhe-q4', clip);
        await p.evaluate(() => scrollTo(0, 0)); await esp(p, 300); await foto('encolhe-q5', clip);
        /* a tabela rolando para o lado com o título preso */
        await vai('#/coletas/amostras'); await desce(cel ? 420 : 400); await foto('lado-q0');
        for (let i = 1; i <= 4; i++) { await p.evaluate(() => { const x = document.querySelector('.cs-ct .tb-w'); x.scrollLeft += 90; }); await esp(p, 250); await foto('lado-q' + i); }
        /* tocar no título preso abre o menu da coluna de verdade */
        await p.evaluate(() => { const x = document.querySelector('.cs-ct .tb-w'); x.scrollLeft = 0; }); await esp(p, 250);
        const alvo = await p.$('.cg-th.on th:nth-child(2)'); if (alvo) { await alvo.click(); await esp(p, 500); med['menu-' + vp] = await p.evaluate(() => !!document.querySelector('.tb-mn, .tb-menu, [class*="tb-cm"]:not([hidden])')); await foto('menu'); await p.keyboard.press('Escape'); await esp(p, 300); } else erros.push(vp + ': sem título preso para tocar');
        /* tema claro */
        await vai('#/coletas/amostras'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); await desce(cel ? 420 : 400); await foto('claro'); await p.evaluate(() => csTrocaTema('escuro'));
      }
      await ctx.close();
    }
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify({ erros, med }, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10)); console.log(JSON.stringify(med, null, 0));
})();
