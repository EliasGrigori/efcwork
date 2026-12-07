/* Fotos da lista suspensa das partes (ITENS 854 em diante): app de verdade (v0.6.91, igual ao no ar) com dados INVENTADOS
   (v0841/semear-doc.js + semear-partes.js + a semente de teste da auditoria); a PROPOSTA é a maquete proposta-partes.css/js, só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-partes.js <dist> <saida> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const semDoc = require(path.join(__dirname, '../v0841/semear-doc.js')), semP = require(path.join(__dirname, 'semear-partes.js')), semAu = require(path.join(__dirname, '../../testes/au_semente.js'));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const erros = [];
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message));
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semDoc); await p.evaluate(semP); await semAu(p); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    await p.addStyleTag({ path: path.join(__dirname, 'proposta-partes.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-partes.js') });
    const vai = async hash => { await p.evaluate(() => pcPartes(null)); for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 80); } await p.evaluate(x => { location.hash = x; }, hash); await esp(p, 800); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 200); };
    const pp = async o => { await p.evaluate(x => pcPartes(x), o); await esp(p, 350); };
    const foto = async nome => { try { await p.screenshot({ path: path.join(OUT, nome + '-' + vp + '.png') }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const docs = async () => { await vai('#/documentos/documentos'); const t = await p.$('[data-act="dc-vista"][data-v="tab"]:not(.on)'); if (t) { await t.click(); await esp(p, 400); } };
    await docs(); await foto('h-docs'); await pp({ parte: 'Formulários' }); await foto('n-docs');
    await pp({ parte: 'Formulários', aberto: true }); await foto('n-abre-q1'); await pp({ parte: 'Formulários', aberto: true, hover: 'Regulatórios' }); await foto('n-abre-q2');
    await pp({ parte: 'Regulatórios' }); await foto('n-abre-q3'); await pp({ parte: 'Formulários' }); await foto('n-abre-q0');
    await pp({ parte: 'Todos' }); await foto('n-todos'); await pp({ parte: 'Todos', aberto: true, hover: 'Todos' }); await foto('n-todos-aberto');
    await pp({ parte: 'Regulatórios' }); await foto('n-lembra-q0');
    await vai('#/documentos/caixas'); await foto('h-caixas'); await pp({ parte: 'Ativas', semNome: 'Ativas' }); await foto('n-lembra-q1'); await foto('n-caixas');
    await pp({ parte: 'Ativas', semNome: 'Ativas', aberto: true }); await foto('n-caixas-aberto');
    await docs(); await pp({ parte: 'Regulatórios' }); await foto('n-lembra-q2');
    await vai('#/documentos/impressos'); await foto('h-imp'); await pp({ parte: 'Fichas', aberto: true }); await foto('n-imp-aberto'); await pp({ parte: 'Fichas' }); await foto('n-imp');
    await vai('#/qualidade/nc'); await foto('h-nc'); await pp({ parte: 'Abertas', aberto: true, extra: ['Vencidas', 'Abertas', 'Fechadas'] }); await foto('n-nc-aberto');
    await vai('#/qualidade/treinos'); await foto('h-tr'); await pp({ parte: 'Programados', aberto: true }); await foto('n-tr-aberto');
    await vai('#/adm/pessoas'); await foto('h-pes'); await pp({ parte: 'Com acesso', aberto: true }); await foto('n-pes-aberto');
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'erros.json'), JSON.stringify(erros, null, 1)); console.log('erros:', erros.length, erros.slice(0, 6));
})();
