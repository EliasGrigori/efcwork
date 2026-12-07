/* Fotos HOJE x NOVO do cabeçalho padrão (ITENS 813 em diante). App de verdade (v0.6.88 montado, igual ao no ar),
   dados INVENTADOS (semear.js da v0.6.88); o NOVO é a maquete proposta-cab.css/js por cima, só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-cab.js <dist> <saida> <semear.js> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, SEM] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const semear = require(path.resolve(SEM));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const TELAS = [['agua', '#/coletas/agua'], ['amostras', '#/coletas/amostras'], ['prog', '#/coletas/programacao'], ['envio', '#/coletas/envio'], ['cad', '#/coletas/cadastros'],
  ['inicio', '#/inicio'], ['almox', '#/almox/materiais'], ['contagem', '#/almox/contagem'], ['cloro', '#/inspecoes/cloro'], ['docs', '#/documentos/documentos'], ['nc', '#/qualidade/nc'], ['pessoas', '#/adm/pessoas'], ['empresa', '#/adm/empresa']];
(async () => {
  const b = await chromium.launch(); const erros = [], info = {};
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message));
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    await p.addStyleTag({ path: path.join(__dirname, 'proposta-cab.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-cab.js') });
    const foto = async (nome, clip) => { try { await p.screenshot({ path: path.join(OUT, `${nome}-${vp}.png`), clip: clip || { x: 0, y: 0, width: w, height: cel ? 600 : 420 } }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const vai = async hash => { await p.keyboard.press('Escape').catch(() => {}); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 900); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 250); };
    for (const novo of [false, true]) {
      await p.evaluate(l => pcCab(l), novo); const pre = novo ? 'n' : 'h';
      for (const [nome, hash] of TELAS) {
        await vai(hash); await foto(`${pre}-${nome}`);
        if (novo) {
          const y = await p.evaluate(() => { const a = document.querySelector('.cs-ct .cs-abas') || document.querySelector('.cs-ct .cs-ph'); const r = a.getBoundingClientRect(); return Math.round(r.top + scrollY); });
          info[nome + '-' + vp] = y;
          const tem = await p.evaluate(() => pcCabAbre());
          if (tem) { await esp(p, 250); await foto(`n-${nome}-aberto`); await p.evaluate(() => document.querySelectorAll('.ci-pn').forEach(x => x.remove())); }
        } else {
          info['h-' + nome + '-' + vp] = await p.evaluate(() => { const a = document.querySelector('.cs-ct .cs-abas') || document.querySelector('.cs-ct .cs-ph'); return Math.round(a.getBoundingClientRect().top + scrollY); });
        }
      }
      /* trocando entre as 5 abas de Coletas: quadros para a animação (mesmo recorte) */
      for (let i = 0; i < 5; i++) { await vai(TELAS[i][1]); await foto(`${pre}-troca-q${i}`); }
    }
    /* o ícone abrindo (quadros) */
    await p.evaluate(() => pcCab(true)); await vai('#/coletas/envio');
    const bt = await p.$('.cs-ct .ci-i'); const r = await bt.boundingBox();
    const clip = { x: 0, y: Math.max(0, r.y - 70), width: w, height: cel ? 330 : 300 };
    await foto('n-abre-q0', clip);
    if (cel) await p.tap('.cs-ct .ci-i'); else { await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await esp(p, 80); await p.mouse.down(); await p.mouse.up(); }
    for (let i = 1; i <= 3; i++) { await esp(p, 45); await foto('n-abre-q' + i, clip); }
    await esp(p, 300); await foto('n-abre-q4', clip);
    await p.keyboard.press('Escape'); await esp(p, 200); await foto('n-abre-q5', clip);
    /* tema claro, uma tela */
    await vai('#/coletas/amostras'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); await foto('n-amostras-claro');
    await p.evaluate(() => pcCab(false)); await esp(p, 300); await foto('h-amostras-claro'); await p.evaluate(() => csTrocaTema('escuro'));
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'info.json'), JSON.stringify({ erros, info }, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10)); console.log(JSON.stringify(info));
})();
