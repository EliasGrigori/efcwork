import { chromium } from 'playwright';
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const c = await nav.newContext({ viewport: { width: 1366, height: 860 } });
await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await c.newPage();
await p.goto('http://localhost:8731/#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Item um'); await p.keyboard.press('Enter'); await p.keyboard.type('Item dois'); await p.keyboard.press('Control+a');
for (const [m, cmd] of [['marcadoresDoc', 'formatar.novoMarcador'], ['numeradaDoc', 'formatar.novoFormatoNumero'], ['niveisDoc', 'formatar.novaListaNiveis'], ['numeradaDoc', 'formatar.valorNumeracao']]) {
  await p.click('.tab:has-text("Página Inicial")'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(300);
  await p.evaluate((cmd) => {
    globalThis.__r = null;
    const el = document.querySelector(`.rb-lista [data-cmd="${cmd}"]`);
    el.addEventListener('click', () => { const t = performance.now(); const ob = new MutationObserver(() => { const j = document.querySelector('.janela'); if (j) { ob.disconnect(); const tj = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => { globalThis.__r = { aparece: Math.round(tj - t), pinta: Math.round(performance.now() - t) }; })); } }); ob.observe(document.body, { childList: true, subtree: true }); }, { capture: true, once: true });
  }, cmd);
  await p.click(`.rb-lista [data-cmd="${cmd}"]`);
  await p.waitForFunction(() => globalThis.__r, null, { timeout: 5000 }).catch(() => {});
  const abrir = await p.evaluate(() => globalThis.__r);
  if (!abrir) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); continue; }
  if (cmd === 'formatar.novoMarcador') await p.click('[data-simbolo="★"]');
  if (cmd === 'formatar.novoFormatoNumero') await p.fill('[data-campo="antes"]', 'Etapa ');
  if (cmd === 'formatar.novaListaNiveis') { await p.click('[data-nivel="1"]'); await p.fill('[data-campo="antes"]', 'Parte '); }
  await p.evaluate(() => {
    globalThis.__a = null;
    const antes = [...document.querySelectorAll('.dc-texto .dc-p')].map((x) => x.getAttribute('data-marcador')).join('|');
    document.querySelector('[data-janela-ok]').addEventListener('click', () => { const t = performance.now(); const ver = () => { const agora = [...document.querySelectorAll('.dc-texto .dc-p')].map((x) => x.getAttribute('data-marcador')).join('|'); if (agora !== antes) requestAnimationFrame(() => { globalThis.__a = Math.round(performance.now() - t); }); else if (performance.now() - t < 3000) requestAnimationFrame(ver); }; ver(); }, { capture: true, once: true });
  });
  await p.click('[data-janela-ok]');
  await p.waitForFunction(() => globalThis.__a != null, null, { timeout: 5000 }).catch(() => {});
  console.log(cmd, 'abrir', abrir, 'aplicar até pintar a folha (ms):', await p.evaluate(() => globalThis.__a));
  await p.waitForTimeout(400);
}
await nav.close();
