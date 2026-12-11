/* Vértice Docs — v0.6.183 (0.8.5): dentro do Cwork, a tela Pastas usa as pastas e as permissões do Cwork (decisão do Elias, 11/12):
   só as que a pessoa lê; criar e mudar pasta é no Cwork; lançar só onde ela salva.
   O Cwork é simulado por uma página de teste no mesmo endereço (rota do Playwright), com a porta CworkPonteVertice.
   Uso: node scripts/testar-pastas-cwork.mjs <endereço>. Dados inventados (semente). Na v0.6.181 os casos falham (Pastas era "em breve"). */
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
</script><iframe id="vt" src="${BASE}?em=cwork#/pastas" style="width:1366px;height:768px;border:0"></iframe></body>` }));
page.on('pageerror', (e) => erros.push(String(e)));
await page.goto(MOLDURA); const f = await (await page.waitForSelector('#vt')).contentFrame();
await f.waitForSelector('[data-pst]', { timeout: 15000 }); await espera(600);
const abas = () => f.locator('.int-abas [role=tab]').allInnerTexts().then((l) => l.map((t) => t.replace(/\d+/g, '').trim()));
await caso('1. a tela Pastas mostra as pastas do Cwork que a pessoa lê, com o aviso de onde se cria; sem Nova pasta', async () => {
  const l = await f.locator('tr.pst-linha .c-nome b').allInnerTexts();
  certo(JSON.stringify(l) === JSON.stringify(['Etiquetas', 'Formulários', 'Fluxogramas', 'POPs e procedimentos']), 'pastas: ' + l.join(', '));
  certo(await f.locator('[data-pst-cwork]').count() === 1, 'sem o aviso do Cwork');
  certo(!(await f.locator('[data-pst-nova], [data-pst-renomear]').count()), 'dá para criar ou renomear dentro do Cwork');
});
await caso('2. Lançar na pasta só oferece as pastas onde a pessoa salva (Formulários fica de fora)', async () => {
  await f.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await f.waitForSelector('.wk-main'); await espera(1000);
  await f.locator('.tabs .tab:has-text("Arquivo")').first().click(); await espera(250);
  await f.locator('[data-cmd="arquivo.lancar"]').first().click(); await f.waitForSelector('[data-lc-pasta]');
  const op = await f.locator('[data-lc-pasta] option').allInnerTexts(); await f.locator('.janela [aria-label="Fechar"]').first().click();
  certo(op.length === 3 && !op.some((o) => /Formulários|Fichas/.test(o)), 'opções: ' + op.join(', '));
});
await caso('3. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nPastas dentro do Cwork: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
