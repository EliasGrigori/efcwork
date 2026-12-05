/* Fotos da página de aprovação da v0.6.85 (código do talhão livre): o app de verdade, HOJE (0.6.84) e PROPOSTA (0.6.85).
   Dados inventados (demonstração). Uso: NODE_PATH=$(npm root -g) node cap.js <dist-hoje> <dist-proposta> <pasta-saída> */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const [HOJE, PROP, OUT] = process.argv.slice(2).map(x => path.resolve(x)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const serve = dir => http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork') ? path.join(dir, u.slice(8)) : ''; if (f && (f.endsWith('/') || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
async function roda(dist, rot, b) {
  const s = serve(dist); await new Promise(r => s.listen(0, r)); const base = 'http://localhost:' + s.address().port;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
  const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  await p.evaluate(async () => { const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }, { prefixo: 'JD', nome: 'Fazenda Jardim Teste', unidade: 'matriz', numero: '10' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }] });
    await D('sv2_talhoes', 'T1', { codigo: 'JD08TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO', variedade: 'TAINUNG', pivo: 'Pivô Teste' });
    await D('sv2_talhoes', 'T2', { codigo: 'TX03 (0.1)', ativo: true, hectares: 2, cultura: 'ACEROLA', pivo: '' }); });
  await esp(p, 300); await p.evaluate(() => ir('coletas', 'cadastros')); await esp(p, 700);
  const tira = n => p.screenshot({ path: path.join(OUT, n + '-' + rot + '.png') });
  const fecha = () => p.evaluate(() => { S.fm = null; if (S.gv) gvFecharSo(); });
  const novo = async cod => { await fecha(); await p.evaluate(() => { S.ccVista = 'talhoes'; ccNovo(); }); await esp(p, 500); await p.fill('#gv [data-fm="codigo"]', cod); await p.fill('#gv [data-fm="hectares"]', '2,5'); await esp(p, 1300); await p.click('#gv [data-act="cc-ok"]'); await esp(p, 800); };
  const topo = () => p.evaluate(() => { const m = document.querySelector('#gv .fm-msg'); if (m && m.scrollIntoView) m.scrollIntoView({ block: 'center' }); });
  /* 731 e 735: código livre no cadastro */
  await novo('Área velha 3.1'); await topo(); await esp(p, 300); await tira('731-cadastro-livre');
  /* 732: repetido */
  await novo('tx03  (0.1)'); await topo(); await esp(p, 300); await tira('732-repetido');
  /* 734: troca */
  await fecha(); await p.evaluate(() => ccAbre('talhoes', 'T1')); await esp(p, 450); await p.click('#gv [data-act="cc-editar"]'); await esp(p, 500); await p.click('#gv [data-act="tc-abre"]'); await esp(p, 500);
  await p.fill('#gv [data-fm="novo"]', 'JD0823522 (1.0)'); await p.fill('#gv [data-fm="motivo"]', 'nome do talhão'); await esp(p, 300);
  await p.click('#gv [data-dd="tc:modo"] .dd-b'); await esp(p, 300); await p.click('#gv [data-dd="tc:modo"] li[data-v="tudo"]'); await esp(p, 300);
  await p.click('#gv [data-act="tc-ver"]'); await esp(p, 900); await tira('734-troca');
  await ctx.close(); s.close();
}
(async () => { const b = await chromium.launch(); await roda(HOJE, 'hoje', b); await roda(PROP, 'proposta', b); await b.close(); console.log('fotos em', OUT); })().catch(e => { console.error(e); process.exit(1); });
