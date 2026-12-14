/* Vértice Docs — v0.6.201 (etapa 0.8.11, R52): o botão direito do Documento como no Word 365 (texto, tabela e imagem) com a
   minibarra de formatação; Shift + botão direito deixa o menu do navegador. Uso: node scripts/testar-menu-doc-word.mjs <endereço>.
   Dados inventados. Na v0.6.200 falha. */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await espera(300); };
const itens = () => p.$$eval('.pl-menu:not(.pl-menu-sub) .pl-menu-l > button > span', (s) => s.map((x) => x.textContent.trim()));
const fechar = async () => { await p.keyboard.press('Escape'); await espera(250); };
const pasta = mkdtempSync(join(tmpdir(), 'menu-doc-'));
const png = join(pasta, 'foto.png');
execFileSync('python3', ['-c', "import sys\nfrom PIL import Image\nImage.new('RGB',(300,200),'#2e6e3c').save(sys.argv[1])", png]);
const noTexto = (i, k = 0.3) => p.evaluate(([i, k]) => { const el = document.querySelectorAll('.dc-texto .dc-p')[i]; const r = el.getBoundingClientRect(); return { x: r.x + Math.min(r.width, 300) * k, y: r.y + r.height / 2 }; }, [i, k]);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(500);
await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção do pomar'); await p.keyboard.press('Enter'); await p.keyboard.type('Notas de campo do talhão'); await espera(400);

await caso('Botão direito no texto: os itens do Word, as Opções de Colagem com 3 ícones e a minibarra em cima', async () => {
  await p.keyboard.press('Shift+Home'); await espera(200);
  const q = await noTexto(1); await p.mouse.click(q.x, q.y, { button: 'right' }); await p.waitForSelector('.pl-menu');
  igual((await itens()).join('|'), 'Recortar|Copiar|Fonte…|Parágrafo…|Marcadores|Numeração|Estilos|Sinônimos…|Link|Novo Comentário');
  igual(await p.locator('.pl-menu .pl-menu-icones button').count(), 3, 'Opções de Colagem');
  certo(await p.locator('[data-minibarra-doc]').count() === 1, 'minibarra');
});
await caso('Minibarra: Negrito no trecho escolhido', async () => {
  await p.click('[data-minibarra-doc] [data-mini="formatar.negrito"]'); await espera(300);
  await aba('Página Inicial'); igual(await p.locator('.ribbon [data-cmd="formatar.negrito"]').first().getAttribute('aria-pressed'), 'true');
});
await caso('Botão direito fora do trecho leva o cursor para lá (como no Word)', async () => {
  const q = await noTexto(0, 0.02); await p.mouse.click(q.x, q.y, { button: 'right' }); await p.waitForSelector('.pl-menu'); await fechar();
  await p.keyboard.type('X'); await espera(300);
  const t0 = await p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => x.textContent).join(' / ')); certo(t0.startsWith('X') || t0.startsWith('RX'), 'o X foi para o começo do 1º parágrafo: ' + t0);
  await p.keyboard.press('Backspace');
});
await caso('Fonte… abre a janela Fonte; Esc fecha só o menu', async () => {
  const q = await noTexto(0); await p.mouse.click(q.x, q.y, { button: 'right' }); await p.waitForSelector('.pl-menu');
  await p.click('.pl-menu button:has-text("Fonte…")'); await p.waitForSelector('.janela'); certo(/Fonte/.test(await p.locator('.janela').first().innerText()), 'janela Fonte'); await fechar();
  igual(await p.locator('.pl-menu').count(), 0);
});
await caso('Na tabela: Inserir, Excluir, Mesclar Células, Bordas e Propriedades da Tabela', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-q="3x2"]'); await espera(500);
  const r = await p.evaluate(() => { const td = document.querySelector('.dc-texto table td'); const b = td.getBoundingClientRect(); return { x: b.x + 10, y: b.y + b.height / 2 }; });
  await p.mouse.click(r.x, r.y, { button: 'right' }); await p.waitForSelector('.pl-menu');
  const l = await itens(); for (const n of ['Inserir', 'Excluir', 'Mesclar Células', 'Bordas', 'Propriedades da Tabela…']) certo(l.includes(n), 'falta ' + n + ': ' + l.join('|'));
  await p.locator('.pl-menu button:has-text("Inserir")').first().hover(); await espera(300);
  await p.click('.pl-menu-sub button:has-text("Inserir Linhas Abaixo")'); await espera(400);
  igual(await p.$$eval('.dc-texto table tr', (t) => t.length), 3, 'linha nova');
});
await caso('Na imagem: Texto Alternativo, Quebra de Texto Automática, Inserir Legenda e Tamanho e Posição', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End');
  await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(png); await espera(900);
  const r = await p.evaluate(() => { const b = document.querySelector('.dc-texto img.dc-img').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
  await p.mouse.click(r.x, r.y); await espera(200); await p.mouse.click(r.x, r.y, { button: 'right' }); await p.waitForSelector('.pl-menu');
  const l = await itens(); for (const n of ['Alterar Imagem', 'Texto Alternativo…', 'Quebra de Texto Automática', 'Inserir Legenda…', 'Tamanho e Posição…']) certo(l.includes(n), 'falta ' + n + ': ' + l.join('|'));
  await p.click('.pl-menu button:has-text("Texto Alternativo…")'); await p.waitForSelector('.janela'); await fechar();
});
await caso('Shift + botão direito não abre o menu do Vértice (fica o do navegador, com a ortografia)', async () => {
  const q = await noTexto(0); await p.keyboard.down('Shift'); await p.mouse.click(q.x, q.y, { button: 'right' }); await p.keyboard.up('Shift'); await espera(300);
  igual(await p.locator('.pl-menu').count(), 0);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
