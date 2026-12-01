/* Abertura da família (ITENS 559 a 575) · gera os ícones PNG do ícone C (selo azul-noite, borda e símbolo dourados).
   Uso: SIMBOLO=broto|pino|tri SAIDA=<pasta estaticos> NODE_PATH=$(npm root -g) node icones.js */
const { chromium } = require('playwright'); const path = require('path');
const SV = {
  broto: '<path d="M24 44V24" stroke="#d9b46a" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="#d9b46a"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="#d9b46a"/>',
  tri: '<path d="M24 7 6 40h36z" fill="none" stroke="#d9b46a" stroke-width="3.4" stroke-linejoin="round"/>',
  pino: '<path d="M24 43s-13-11-13-22a13 13 0 0 1 26 0c0 11-13 22-13 22z" fill="none" stroke="#d9b46a" stroke-width="3.4" stroke-linejoin="round"/><circle cx="24" cy="21" r="4.5" fill="none" stroke="#d9b46a" stroke-width="3.4"/>' };
const S = SV[process.env.SIMBOLO || 'broto'], OUT = path.resolve(process.env.SAIDA);
/* any: selo de cantos arredondados, fundo transparente · maskable e apple: fundo cheio (o sistema corta), selo dentro da zona segura */
const pecas = [
  ['icon-192.png', 192, false], ['icon-512.png', 512, false], ['icon-maskable-512.png', 512, true], ['apple-touch-icon.png', 180, true]];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [nome, t, cheio] of pecas) {
    const lado = cheio ? Math.round(t * 0.62) : t, borda = Math.max(2, Math.round(lado * 0.035)), raio = Math.round(lado * 0.24), sim = Math.round(lado * 0.56);
    await p.setViewportSize({ width: t, height: t });
    await p.setContent('<html><body style="margin:0;background:transparent"><div id="i" style="width:' + t + 'px;height:' + t + 'px;display:flex;align-items:center;justify-content:center;background:' + (cheio ? '#121524' : 'transparent') + '"><div style="width:' + lado + 'px;height:' + lado + 'px;box-sizing:border-box;border-radius:' + raio + 'px;background:#121524;border:' + borda + 'px solid #d9b46a;display:flex;align-items:center;justify-content:center"><svg width="' + sim + '" height="' + sim + '" viewBox="0 0 48 48">' + S + '</svg></div></div></body></html>');
    await p.locator('#i').screenshot({ path: path.join(OUT, nome), omitBackground: true });
  }
  await b.close(); console.log('ícones ' + (process.env.SIMBOLO || 'broto') + ' em ' + OUT);
})();
