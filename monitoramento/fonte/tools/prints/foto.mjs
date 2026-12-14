/* Print do app de verdade (modo de demonstração) para a página de aprovação.
   Uso: node tools/prints/foto.mjs <pasta dist> <saida.png> <passos.json> [largura]
   passos: lista de { js: "código" } | { espera: ms } | { geo: "TD03", d: [dLat, dLon] } | { clica: "data-act" } | { rola: "seletor" } */
import fs from 'node:fs'; import { servir, navegador, contexto, abrir, noCentro } from '../../testes/_app.mjs';
const [dist, saida, passosArq, larg] = process.argv.slice(2); const passos = JSON.parse(fs.readFileSync(passosArq, 'utf8'));
const s = await servir(dist), b = await navegador();
const c = await contexto(b, { viewport: { width: +(larg || 390), height: 800 }, deviceScaleFactor: 2, permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } });
const p = await abrir(c, s.url);
for (const x of passos) {
  if (x.js) await p.evaluate(x.js); if (x.espera) await p.waitForTimeout(x.espera);
  if (x.geo) await noCentro(c, p, x.geo, ...(x.d || [0, 0]));
  if (x.clica) await p.evaluate(a => { const e = [...document.querySelectorAll('[data-act=' + a + ']')].filter(e => e.offsetParent).pop(); if (e) e.click(); }, x.clica);
  if (x.rola) await p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].filter(e => e.offsetParent).pop(); if (e) e.scrollIntoView({ block: 'center' }); }, x.rola);
  if (x.texto) console.log(await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 600)));
}
await p.waitForTimeout(500); await p.screenshot({ path: saida }); if (p.erros.length) console.log('ERROS', p.erros); await b.close(); s.fechar();
