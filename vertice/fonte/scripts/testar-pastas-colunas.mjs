/* Vértice Docs v0.6.224 (0.8.21; V223-S1 e V223-S2): menu da coluna na lista de Pastas (Em uso, Arquivadas, Excluídas) e "Abrir do Word"
   no botão Novo e no Início; o vencido com bolinha (R53). PC e celular (CEL=1). Dados inventados. Falha na v0.6.223.
   Uso: node scripts/testar-pastas-colunas.mjs <endereço> */
import { chromium } from 'playwright';
import { abrirCheio } from './layout/encher.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', CEL = process.env.CEL === '1', MIN = CEL ? 44 : 34;
const POP = new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { page: p, erros, ir } = await abrirCheio(nav, BASE, { cel: CEL });
p.setDefaultTimeout(6000);
let ok = 0, falhas = 0; const espera = (ms) => p.waitForTimeout(ms), certo = (c, m) => { if (!c) throw new Error(m); };
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ': ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0].slice(0, 240)}`); } await p.keyboard.press('Escape').catch(() => {}); await espera(300); };
const nomes = () => p.locator('[data-efl-tabela^="pastas-"] tr.pst-linha .c-nome b').allInnerTexts();
const col = async (id) => { await p.locator(`th [data-col-menu=${id}]`).click(); await p.waitForSelector('.col-menu'); await espera(300); };

await caso('Em uso: ordenar por nome e por quantidade de lançamentos', async () => {
  await ir('pastas'); const antes = await nomes(); certo(antes.length === 5, 'pastas: ' + antes);
  await col('nome'); await p.click('.col-op'); await espera(300); const l = await nomes(); certo(JSON.stringify(l) === JSON.stringify([...l].sort((a, b) => a.localeCompare(b, 'pt-BR'))) && l.length === 5, 'A a Z: ' + l); await p.click('.col-op'); await p.click('.col-op'); await p.keyboard.press('Escape'); await espera(300);
  await col('qt'); await p.click('.col-op'); await p.click('.col-op'); await espera(300); const q = await nomes(); certo(q[0] === 'Treinamentos', 'maior primeiro: ' + q); await p.click('.col-op'); await p.keyboard.press('Escape'); await espera(200);
  certo(JSON.stringify(await nomes()) === JSON.stringify(antes), 'a ordem padrão não voltou');
});
await caso('Em uso: filtrar, contar o filtrado, sem resultado e limpar', async () => {
  await col('nome'); await p.fill('.col-bs input', 'form'); await espera(300); certo(JSON.stringify(await nomes()) === '["Formulários"]', String(await nomes()));
  certo(/1\s+pasta · total filtrado/.test(await p.locator('[data-cont]').innerText()), await p.locator('[data-cont]').innerText());
  await p.fill('.col-bs input', 'zzz'); await espera(300); certo(/Nenhuma pasta com esse filtro/.test(await p.locator('.tb-vazio').innerText()), 'vazio: ' + await p.locator('.tb-vazio').innerText());
  await p.keyboard.press('Escape'); await espera(200); await p.locator('.efl-ferramentas button').click(); await espera(300); certo((await nomes()).length === 5, 'não limpou');
});
await caso('Lançamentos: filtro de número (de 1 em diante)', async () => {
  await col('qt'); await p.locator('.col-nr input').first().fill('1'); await espera(400); const l = await nomes(); certo(JSON.stringify(l) === '["Treinamentos"]', String(l)); await p.click('.col-limpa'); await espera(200);
});
await caso('Cada aba tem o seu filtro; Arquivadas e Excluídas também têm o menu', async () => {
  await col('codigo'); await p.fill('.col-bs input', 'tre'); await espera(200); await p.keyboard.press('Escape'); await espera(200);
  await p.click('[data-pst-aba=arq]'); await espera(300); certo((await nomes()).length === 1, 'Arquivadas herdou o filtro'); certo(await p.locator('th [data-col-menu]').count() === 4, 'menus em Arquivadas');
  await p.click('[data-pst-aba=exc]'); await espera(300); certo(await p.locator('th [data-col-menu]').count() === 4, 'menus em Excluídas');
  await col('motivo'); await p.fill('.col-bs input', 'teste'); await espera(300); certo((await nomes()).length === 1, 'filtro do motivo'); await p.fill('.col-bs input', ''); await p.keyboard.press('Escape'); await espera(200);
  await p.click('[data-pst-aba=uso]'); await espera(300); certo((await nomes()).length === 1, 'Em uso perdeu o filtro'); await p.locator('.efl-ferramentas button').click(); await espera(200);
});
await caso('Títulos inteiros' + (CEL ? '' : '; em Excluídas a data aparece uma vez só'), async () => {
  const c = await p.evaluate(() => [...document.querySelectorAll('th .col-thr')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent)); certo(!c.length, 'cortado: ' + c);
  if (!CEL) { await p.click('[data-pst-aba=exc]'); await espera(200); certo(!(await p.locator('.pst-linha.excluida .so-cel').first().isVisible()), 'data repetida embaixo do nome'); }
});
await caso('Vencido: bolinha vermelha, sem caixa (R53)', async () => {
  await ir(''); const m = await p.locator('.ext-avisos .efl-pilula.cr').first().evaluate((x) => { const c = getComputedStyle(x), a = getComputedStyle(x, '::before'); return [c.backgroundColor, a.display, a.width, a.backgroundColor === c.color]; });
  certo(m[0] === 'rgba(0, 0, 0, 0)' && m[1] !== 'none' && parseFloat(m[2]) >= 7 && m[3], JSON.stringify(m));
});
const abriu = async () => { await p.waitForSelector('.dc-texto .dc-p', { timeout: 20000 }); await espera(500); };
await caso('Início: Abrir do Word cria um documento novo com o conteúdo', async () => {
  await ir(''); certo(await p.locator('.pg-inicio [data-abrir-word]').isVisible(), 'sem o botão');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.pg-inicio [data-abrir-word]')]); await fc.setFiles(POP); await abriu();
});
await caso(`Novo: Abrir do Word (${MIN} px) cria um documento novo; o menu fecha`, async () => {
  await ir(''); const raiz = CEL ? '.gaveta' : '.rail'; if (CEL) { await p.click('.topbar button >> nth=0'); await p.waitForSelector('.gaveta'); await espera(400); }
  await p.click(raiz + ' .novo-drive-b'); await espera(300);
  const h = await p.evaluate(() => [...document.querySelectorAll('.novo-drive-m button')].map((x) => Math.round(x.getBoundingClientRect().height))); certo(h.length === 5 && h.every((x) => x >= MIN), 'alturas: ' + h);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-novo-word]')]); certo(await p.locator('.novo-drive-m').count() === 0, 'o menu ficou aberto'); await fc.setFiles(POP); await abriu();
  certo(await p.locator('[data-word-arquivo-novo]').count() === 0, 'sobrou o campo de arquivo'); await ir('docx'); await espera(300); const n = await p.locator('tr.arq .c-nome b').allInnerTexts(); certo(n.filter((x) => /pop-teste/i.test(x)).length >= 2, 'na lista: ' + n);
});
await caso('Arquivo que não é Word: avisa e não cria nada', async () => {
  await ir(''); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.pg-inicio [data-abrir-word]')]); await fc.setFiles({ name: 'errado.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('nada') }); await p.waitForSelector('.toast:has-text("Não deu para abrir")');
});
await caso('sem erros no console', async () => { const l = erros.filter((x) => !/serviceWorker/.test(x)); certo(!l.length, l.slice(0, 2).join(' | ')); });
await nav.close(); console.log(`\n${ok} ok, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
