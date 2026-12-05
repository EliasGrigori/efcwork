/* Vértice Docs v0.6.147 (0.7.5d): Comparar, Combinar, Imprimir Marcações e Histórico de Versões, como no Word (W309, W310, W006,
   W019): a versão automática antes da primeira mudança, Salvar Versão Agora, Restaurar (a de antes fica guardada), Abrir cópia,
   Comparar com uma versão e com um Word (documento novo com inserido e excluído), Combinar (comentários dos dois), e o Imprimir
   com e sem marcações (folha de comentários). Falha na v0.6.146. Uso: node scripts/testar-comparar-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs.autor', 'Ana Lima'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'comparar-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const texto = () => p.$eval('.dc-texto', (e) => e.innerText.replace(/​/g, '').replace(/\s+/g, ' ').trim());
const revs = () => p.$$eval('.dc-texto .dc-rev', (l) => l.map((x) => x.getAttribute('data-rev') + ':' + x.textContent));
const titulo = () => p.$eval('.titulo-doc, [data-titulo-arquivo], h1', (e) => e.textContent).catch(() => '');
async function salvarWord(nome) {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, nome); await d.saveAs(arq); return arq;
}
async function fimDoTexto() { const ps = await p.$$('.dc-texto .dc-p'); const u = ps[ps.length - 1]; const b = await u.boundingBox(); await p.mouse.click(b.x + 4, b.y + b.height / 2); await p.keyboard.press('End'); }
const versoes = () => p.$$eval('[data-ver-item]', (l) => l.map((x) => x.textContent));

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
const docUrl = p.url();

await caso('Arquivo tem Histórico de Versões e Imprimir Marcações; a Revisão tem Comparar (Comparar e Combinar)', async () => {
  await aba('Arquivo'); const a = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await aba('Revisão'); await p.click('.ribbon [data-menu-faixa="compararDoc"]');
  const m = await p.$$eval('.rb-lista-it[data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd'))); await p.keyboard.press('Escape');
  certo(a.includes('arquivo.historicoVersoes') && a.includes('arquivo.imprimirMarcacoes') && m.includes('revisao.comparar') && m.includes('revisao.combinar'), JSON.stringify({ a: a.filter((x) => /vers|marca/i.test(x)), m }));
});

await caso('a primeira mudança faz uma versão automática (do que estava); Salvar Versão Agora guarda outra com o motivo', async () => {
  await p.click('.dc-texto'); await p.keyboard.type('Cloro residual de 1,2 mg/L na saída.'); await espera(900);
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.historicoVersoes"]'); await p.waitForSelector('[data-painel-versoes]');
  const v1 = await versoes();
  await p.fill('[data-ver-motivo]', 'Antes da auditoria'); await p.click('[data-ver-salvar]'); await espera(500);
  const v2 = await versoes();
  certo(v1.length === 1 && /automática/.test(v1[0]) && v2.length === 2 && /Antes da auditoria/.test(v2[0]) && /Ana Lima/.test(v2[0]), JSON.stringify({ v1, v2 }));
});

await caso('Restaurar volta o texto da versão e guarda a de antes no histórico', async () => {
  await fimDoTexto(); await p.keyboard.type(' Conferido.'); await espera(800);
  const antes = await texto();
  await p.click('[data-ver-item]:has-text("Antes da auditoria") [data-ver-restaurar]'); await espera(900);
  const depois = await texto(), v = await versoes();
  certo(/Conferido/.test(antes) && depois === 'Cloro residual de 1,2 mg/L na saída.' && /Antes de restaurar/.test(v[0]) && v.length === 3, JSON.stringify({ antes, depois, v: v.slice(0, 2) }));
});

await caso('Comparar uma versão com a atual abre um documento novo com o excluído e o inserido (Todas as Marcações)', async () => {
  await fimDoTexto(); for (let i = 0; i < 'saída.'.length; i++) await p.keyboard.press('Backspace');
  await p.keyboard.type('entrada da ETA.'); await espera(900);
  await p.click('[data-ver-item]:has-text("Antes da auditoria") [data-ver-comparar]');
  await p.waitForFunction((u) => location.href !== u, docUrl, { timeout: 15000 }); await p.waitForSelector('.dc-texto .dc-rev', { timeout: 15000 });
  const r = await revs(), modo = await p.$eval('.dc-texto', (e) => e.getAttribute('data-rev-modo'));
  certo(r.includes('del:saída') && r.some((x) => /^ins:entrada/.test(x)) && modo === 'todas', JSON.stringify({ r, modo }));
});

let arqA, arqB;
await caso('Comparar com um Word: original = arquivo .docx, revisado = este documento', async () => {
  await p.goto(docUrl); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(500);
  arqA = await salvarWord('original.docx');
  await fimDoTexto(); await p.keyboard.type(' Amostra 12.'); await espera(800);
  await aba('Revisão'); await p.click('.ribbon [data-menu-faixa="compararDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.comparar"]');
  await p.waitForSelector('[data-janela-comparar="comparar"]');
  await p.selectOption('[data-campo="original-tipo"]', 'arquivo'); await p.setInputFiles('[data-campo="original-arquivo"]', arqA);
  await p.click('[data-janela-ok]');
  await p.waitForFunction((u) => location.href !== u, docUrl, { timeout: 15000 }); await p.waitForSelector('.dc-texto .dc-rev', { timeout: 15000 });
  const r = await revs();
  certo(r.some((x) => /^ins:.*Amostra/.test(x)) && !r.some((x) => /^del:/.test(x)), JSON.stringify(r));
});

await caso('Combinar dois Word com comentários: o resultado tem os comentários dos dois', async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Registro de coleta.'); await espera(500);
  const r1 = await p.evaluate(() => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf('coleta'); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 6); const q = g.getBoundingClientRect(); return { x: q.left + 10, y: q.top + q.height / 2 }; } } return null; });
  await p.mouse.dblclick(r1.x, r1.y); await aba('Revisão'); await p.click('.ribbon [data-cmd="editar.comentar"]');
  await p.fill('[data-com-balao] [data-com-texto]', 'Comentário da Ana'); await p.click('[data-com-balao] [data-com-publicar]'); await espera(500);
  arqA = await salvarWord('a.docx');
  await aba('Revisão'); await p.click('[data-com-balao] [data-com-excluir]'); await espera(300);
  await p.mouse.dblclick(r1.x - 40, r1.y); await p.click('.ribbon [data-cmd="editar.comentar"]');
  await p.fill('[data-com-balao] [data-com-texto]', 'Comentário do Rui'); await p.click('[data-com-balao] [data-com-publicar]'); await espera(500);
  arqB = await salvarWord('b.docx'); const aqui = p.url();
  await aba('Revisão'); await p.click('.ribbon [data-menu-faixa="compararDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.combinar"]');
  await p.waitForSelector('[data-janela-comparar="combinar"]');
  await p.selectOption('[data-campo="original-tipo"]', 'arquivo'); await p.setInputFiles('[data-campo="original-arquivo"]', arqA);
  await p.selectOption('[data-campo="revisado-tipo"]', 'arquivo'); await p.setInputFiles('[data-campo="revisado-arquivo"]', arqB);
  await p.click('[data-janela-ok]');
  await p.waitForFunction((u) => location.href !== u, aqui, { timeout: 15000 }); await p.waitForSelector('[data-com-balao]', { timeout: 15000 }); await espera(500);
  const b = await p.$$eval('[data-com-balao] .dc-bal-txt', (l) => l.map((x) => x.textContent).sort());
  certo(b.join('|') === 'Comentário da Ana|Comentário do Rui', JSON.stringify(b));
});

await caso('Imprimir Marcações ligado: sai com a folha dos comentários; desligado: sem a folha e sem o texto excluído', async () => {
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.controlar"]'); await espera(300);
  await fimDoTexto(); await p.keyboard.press('Backspace'); await espera(400);
  await p.click('.ribbon [data-cx="exibirRevDoc"]'); await p.click('[data-valor="revisao.exibir|todas"]'); await espera(400);
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(1200);
  const com = await p.evaluate(() => ({ folhas: document.querySelectorAll('.dc-imprimir .dc-pg').length, coms: document.querySelectorAll('.dc-imprimir .dc-pg-coms').length, txt: document.querySelector('.dc-imprimir').textContent }));
  await p.click('.ribbon [data-cmd="arquivo.imprimirMarcacoes"]'); await espera(300);
  const desl = await p.$eval('.ribbon [data-cmd="arquivo.imprimirMarcacoes"]', (b) => b.getAttribute('aria-pressed'));
  await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(1200);
  const sem = await p.evaluate(() => { const r = document.querySelector('.dc-imprimir'); const vis = [...r.querySelectorAll('span')].filter((s) => getComputedStyle(s).display !== 'none' && s.style.display !== 'none').map((s) => s.textContent).join(''); return { coms: r.querySelectorAll('.dc-pg-coms').length, txt: vis }; });
  await p.click('.ribbon [data-cmd="arquivo.imprimirMarcacoes"]');
  certo(com.coms === 1 && /Comentário/.test(com.txt) && desl !== 'true' && sem.coms === 0 && /coleta/.test(sem.txt) && !/coleta\./.test(sem.txt), JSON.stringify({ com: { ...com, txt: com.txt.slice(0, 80) }, desl, sem: { ...sem, txt: sem.txt.slice(0, 80) } }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
void py; void titulo;
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
