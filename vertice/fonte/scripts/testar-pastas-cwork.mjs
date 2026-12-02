/* Vértice Docs — v0.6.99: dentro do Cwork, o Vértice mostra só as pastas que a pessoa lê (pastas() da porta do Cwork),
   só oferece guardar onde ela salva, e relê a lista quando chega 'cwork:usuario'.
   O Cwork é simulado por uma página de teste no mesmo endereço (rota do Playwright), com a porta CworkPonteVertice.
   Uso: node scripts/testar-pastas-cwork.mjs <endereço>. Dados inventados (semente). Na v0.6.98 os casos 1, 2 e 4 falham. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page } = await abrirSemeado(nav, BASE, { w: 1366, h: 768, tema: 'claro' });
const MOLDURA = BASE + 'moldura-de-teste.html';
await ctx.route(MOLDURA, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><body style="margin:0">
<script>
  window.PASTAS = [{ nome: 'Etiquetas', ler: true, editar: true, salvar: true }, { nome: 'Fichas e custódias', ler: false, editar: false, salvar: false },
    { nome: 'Formulários', ler: true, editar: true, salvar: false }, { nome: 'Fluxogramas', ler: true, editar: true, salvar: true }, { nome: 'POPs e procedimentos', ler: true, editar: true, salvar: true }];
  Object.defineProperty(window, 'CworkPonteVertice', { value: { versao: 1, recursos: ['usuario', 'evento', 'acesso', 'pastas'],
    usuario: () => ({ uid: 'teste-1', nome: 'Pessoa de teste', perfil: 'principal', estrela: false, acesso: 'completo', salvar: true }), pastas: () => window.PASTAS } });
</script><iframe id="vt" src="${BASE}?em=cwork#/internos" style="width:1366px;height:768px;border:0"></iframe></body>` }));
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(MOLDURA); const f = await (await page.waitForSelector('#vt')).contentFrame();
await f.waitForSelector('.int-abas', { timeout: 15000 }); await espera(600);
const abas = () => f.locator('.int-abas [role=tab]').allInnerTexts().then((l) => l.map((t) => t.replace(/\d+/g, '').trim()));
await caso('1. Documentos internos: a pasta que a pessoa não lê (Fichas e custódias) some, e os arquivos dela também', async () => {
  const a = await abas(); certo(!a.includes('Fichas e custódias'), 'abas: ' + a.join(', ')); certo(a.includes('Etiquetas'), 'sem Etiquetas');
  certo(!(await f.locator('text=FIC-010').count()), 'o arquivo da pasta escondida aparece');
  /* v0.6.101 (conserto da v0.6.99): o que a pessoa não pode ver não conta como filtro */
  certo(!/total filtrado/.test(await f.locator('body').innerText()), 'sem filtro nenhum, o cabeçalho diz "total filtrado"');
});
await caso('2. Documentos externos: só pastas que a pessoa lê; Importar PDF só oferece as pastas onde ela salva', async () => {
  await f.evaluate(() => { location.hash = '#/externos'; }); await f.waitForSelector('.int-abas'); await espera(500);
  const a = await abas(); certo(!a.includes('Fichas e custódias'), 'abas: ' + a.join(', '));
  await f.locator('[data-ext-importar]').click(); await f.waitForSelector('[data-ext-pasta]');
  const op = await f.locator('[data-ext-pasta] option').allInnerTexts(); await f.locator('.janela button:has-text("Cancelar"), .janela [aria-label="Fechar"]').first().click().catch(() => {});
  certo(!op.includes('Formulários') && !op.includes('Fichas e custódias') && op.includes('Etiquetas'), 'opções: ' + op.join(', '));
});
await caso('3. sem a lista do Cwork (pastas() vazia), tudo aparece como antes', async () => {
  await page.evaluate(() => { window.PASTAS = []; window.dispatchEvent(new Event('cwork:usuario')); }); await espera(500);
  await f.evaluate(() => { location.hash = '#/internos'; }); await f.waitForSelector('.int-abas'); await espera(500);
  const a = await abas(); certo(a.includes('Fichas e custódias'), 'abas: ' + a.join(', '));
});
await caso('4. chegou cwork:usuario com a pasta fechada de novo: some na hora', async () => {
  await page.evaluate(() => { window.PASTAS = [{ nome: 'Fichas e custódias', ler: false, editar: false, salvar: false }]; window.dispatchEvent(new Event('cwork:usuario')); }); await espera(600);
  const a = await abas(); certo(!a.includes('Fichas e custódias'), 'abas: ' + a.join(', '));
});
await caso('5. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nPastas do Cwork: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
