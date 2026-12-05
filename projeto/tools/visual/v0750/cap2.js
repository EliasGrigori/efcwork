/* Fotos do ITEM 752 (onde fica a escolha do tamanho da letra): o app de verdade com o controle NOVO desenhado por cima só para a foto,
   com as peças do próprio app (painel .pn, janela retrátil ddHTML, botão .bt.ic-so). Nada muda no app. Dados inventados.
   Uso: NODE_PATH=$(npm root -g) node cap2.js <raiz publicada> <pasta-saída> */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const [RAIZ, OUT] = process.argv.slice(2).map(x => path.resolve(x)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork') ? path.join(RAIZ, u.slice(8)) : ''; if (f && (f.endsWith('/') || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const OPC = "[['normal','Normal'],['grande','Grande'],['maior','Maior']]";
async function roda(b, base, vp) {
  const cel = vp === 'cel';
  const ctx = await b.newContext(Object.assign({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: cel ? 2 : 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }, cel ? { hasTouch: true, isMobile: true } : {}));
  const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 600);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  await p.evaluate(async () => { const D = (c, id, o) => Data.col(c).set(id, o); await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07', ativo: true }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }] });
    const cul = ['ACEROLA', 'ACEROLA', 'MAMÃO', 'MAMÃO', 'ACEROLA', 'CAJU']; for (let k = 0; k < 6; k++) await D('sv2_talhoes', 'T' + (k + 1), { codigo: 'TX010' + (k + 1), pivo: k < 3 ? 'PIVO 77' : '', hectares: 7 - k * 0.5, cultura: cul[k], variedade: k === 2 || k === 3 ? 'TAINUNG' : '', ativo: true }); });
  await p.evaluate(() => { S.ccVista = 'talhoes'; }); await esp(p, 300);
  const tira = n => p.screenshot({ path: path.join(OUT, n + '-' + vp + '.png') });
  /* OPÇÃO 1: Administração › Meu perfil ganha o painel "Tamanho da letra" */
  await p.evaluate(() => ir('adm', 'perfil')); await esp(p, 800);
  await p.evaluate(OPC => { const s = [...document.querySelectorAll('.adm-gr > section.pn')][1]; const n = document.createElement('div');
    n.innerHTML = '<section class="pn"><div class="hd"><h3>Tamanho da letra</h3></div><div class="cpo"><label class="cp">Neste aparelho' + ddHTML('fzx:tam', 'normal', eval(OPC)) + '</label></div></section>';
    s.parentNode.insertBefore(n.firstChild, s); }, OPC);
  await esp(p, 300); await p.evaluate(() => { const d = document.querySelector('[data-dd="fzx:tam"]'); d.scrollIntoView({ block: 'center' }); }); await esp(p, 300);
  await tira('lugar1-fechado');
  await p.click('[data-dd="fzx:tam"] .dd-b'); await esp(p, 400); await tira('lugar1-aberto');
  /* OPÇÃO 2: botão "Aa" ao lado da lua/sol, abre a mesma janela retrátil */
  await p.evaluate(() => ir('coletas', 'cadastros')); await esp(p, 800);
  await p.evaluate(OPC => { const t = document.querySelector('[data-act="cs-tema"]'); const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'bt ic-so fzx-aa'; bt.setAttribute('aria-label', 'Tamanho da letra');
    bt.innerHTML = '<span style="font:700 15px/1 var(--f);letter-spacing:-.2px">Aa</span>'; t.parentNode.insertBefore(bt, t); }, OPC);
  await esp(p, 300); await tira('lugar2-fechado');
  await p.evaluate(OPC => { const bt = document.querySelector('.fzx-aa'), r = bt.getBoundingClientRect(); const w = document.createElement('div');
    w.innerHTML = ddHTML('fzx:aa', 'normal', eval(OPC)); const dd = w.firstChild; dd.style.cssText = 'position:fixed;z-index:50;top:' + (r.bottom + 4) + 'px;left:' + Math.max(8, r.right - 200) + 'px;width:200px;height:0';
    dd.querySelector('.dd-b').style.visibility = 'hidden'; document.body.appendChild(dd); const l = dd.querySelector('.dd-l'); l.hidden = false; l.style.top = '0'; dd.querySelector('.dd-b').setAttribute('aria-expanded', 'true'); }, OPC);
  await esp(p, 400); await tira('lugar2-aberto');
  await ctx.close();
}
(async () => { await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port; const b = await chromium.launch();
  for (const v of ['cel', 'pc']) await roda(b, base, v); await b.close(); srv.close(); console.log('fotos em', OUT); })().catch(e => { console.error(e); process.exit(1); });
