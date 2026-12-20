/* Vértice Docs v0.6.209 (0.8.13c): Personalizar a Faixa de Opções (W520) e Exportar como Imagem (W011), no Documento, como no Word.
   Esconde guia e grupo, cria Nova Guia com Novo Grupo e comandos, renomeia, muda a ordem, Redefinir; vale depois de abrir de novo e não
   mexe na Planilha. Exportar como Imagem: a página do cursor em PNG (150 ppp) e todas num .zip. Dados inventados.
   Uso: node scripts/testar-faixa-pessoal-imagem-doc.mjs <endereço>. Na v0.6.208 falha. */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1600, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const pasta = mkdtempSync(join(tmpdir(), 'faixa-img-'));
const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await espera(300); };
const abas = () => p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim()));
const abrir = async () => { await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600); await p.click('.dc-texto'); };
const janela = async () => { await aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.personalizarFaixa"]'); await p.waitForSelector('[data-janela-faixa]'); };
await abrir();
await p.keyboard.type('Relatório da inspeção do pomar'); for (let i = 0; i < 45; i++) await p.keyboard.press('Enter'); await p.keyboard.type('Segunda página');

await caso('Arquivo tem Exportar como Imagem e o grupo Opções (Personalizar a Faixa e Personalizar Teclado)', async () => {
  await aba('Arquivo');
  certo(await p.locator('.ribbon [data-menu-faixa="exportarImagemDoc"]').count() === 1, 'Exportar como Imagem');
  const o = await p.$$eval('.rb-g[aria-label="Opções"] [data-cmd]', (l) => l.map((x) => x.textContent.trim()));
  certo(o.join('|') === 'Opções|Personalizar a Faixa de Opções…|Personalizar Teclado…', o.join('|')); /* v0.6.214 (aprovado pelo Elias em 20/12): o Opções (janela do Word) entrou no grupo */
});
let antes;
await caso('Esconder a guia Desenhar e o grupo Editor da Página Inicial', async () => {
  antes = await abas(); await janela();
  await p.uncheck('[data-pf-ver="desenhar"]'); await p.click('[data-pf-aba="inicio"]'); await p.uncheck('[data-pf-ver-grupo="Editor"]');
  await p.click('[data-janela-ok]'); await espera(500);
  const d = await abas(); certo(!d.includes('Desenhar') && antes.includes('Desenhar'), d.join(','));
  await aba('Página Inicial'); certo(await p.locator('.rb-g[aria-label="Editor"]').count() === 0, 'Editor escondido');
});
await caso('Nova Guia "Inspeção" com o grupo "Campo" e três comandos, logo depois da Página Inicial; o comando funciona', async () => {
  await janela(); await p.click('[data-pf-aba="inicio"]'); await p.click('[data-faixa-nova-guia]');
  await p.fill('[data-campo="nomeFaixa"]', 'Inspeção'); await p.click('[data-pf-aba^="minha"]'); await p.fill('[data-campo="nomeFaixa"]', 'Inspeção'); await p.click('[data-faixa-renomear]');
  await p.click('[data-pf-grupo="Novo Grupo"]'); await p.fill('[data-campo="nomeFaixa"]', 'Campo'); await p.click('[data-faixa-renomear]');
  for (const [b, id] of [['negrito', 'formatar.negrito'], ['contar palavras', 'revisao.contarPalavras'], ['tabela', 'inserir.tabela']]) { await p.fill('[data-campo="buscaFaixa"]', b); await p.click(`[data-pf-cmd="${id}"]`); await p.click('[data-faixa-adicionar]'); }
  certo(await p.locator('[data-pf-item]').count() === 3, 'três comandos');
  await p.click('[data-janela-ok]'); await espera(500);
  const d = await abas(); certo(d[d.indexOf('Página Inicial') + 1] === 'Inspeção', d.join(','));
  await aba('Inspeção'); const g = await p.$$eval('.rb-g[aria-label="Campo"] [data-cmd]', (l) => l.map((x) => x.getAttribute('data-cmd')));
  certo(g.join('|') === 'formatar.negrito|revisao.contarPalavras|inserir.tabela', g.join('|'));
  await p.click('.ribbon [data-cmd="revisao.contarPalavras"]'); await p.waitForSelector('.janela'); await p.keyboard.press('Escape');
});
await caso('Descer a guia Inspeção a põe depois do Inserir', async () => {
  await janela(); await p.click('[data-pf-aba^="minha"]'); await p.click('[data-faixa-descer]'); await p.click('[data-janela-ok]'); await espera(500);
  const d = await abas(); certo(d[d.indexOf('Inserir') + 1] === 'Inspeção', d.join(','));
});
await caso('Depois de abrir de novo continua; a Planilha não muda', async () => {
  await abrir(); const d = await abas(); certo(d.includes('Inspeção') && !d.includes('Desenhar'), d.join(','));
  await p.goto(BASE + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-grade, canvas'); await espera(800);
  const pl = await abas(); certo(!pl.includes('Inspeção'), pl.join(','));
});
await caso('Redefinir volta a faixa do Word', async () => {
  await abrir(); await janela(); await p.click('[data-faixa-redefinir]'); await p.click('[data-janela-ok]'); await espera(500);
  const d = await abas(); certo(JSON.stringify(d) === JSON.stringify(antes), d.join(','));
});
const baixa = async (id) => { await aba('Arquivo'); await p.click('.ribbon [data-menu-faixa="exportarImagemDoc"]'); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click(`.rb-lista [data-cmd="${id}"]`)]); const arq = join(pasta, d.suggestedFilename()); await d.saveAs(arq); return arq; };
await caso('Exportar como Imagem › Esta Página: PNG do tamanho do A4 a 150 ppp, sem o cursor', async () => {
  await p.keyboard.type('Relatório da inspeção do pomar'); await p.keyboard.press('Enter'); await p.keyboard.type('Segunda linha');
  const arq = await baixa('arquivo.exportarImagemDoc|atual');
  const r = execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\ni=Image.open(sys.argv[1]).convert("L")\nw,h=i.size\nprint(w,h,sum(1 for x in i.getdata() if x<128))', arq], { encoding: 'utf8' }).trim().split(' ').map(Number);
  certo(Math.abs(r[0] - 1240) < 12 && Math.abs(r[1] - 1754) < 12 && r[2] > 500, r.join(' '));
  return arq.split('/').pop() + ' ' + r[0] + 'x' + r[1];
});
await caso('Exportar como Imagem › Todas as Páginas: um .zip com um PNG por página', async () => {
  await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('End'); for (let i = 0; i < 45; i++) await p.keyboard.press('Enter'); await p.keyboard.type('Segunda página'); await espera(500);
  const arq = await baixa('arquivo.exportarImagemDoc|todas');
  const r = execFileSync('python3', ['-c', 'import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1])\nprint("|".join(z.namelist()))', arq], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  certo(r.split('|').length >= 2 && r.includes('página 1.png') && r.includes('página 2.png'), r);
  return r;
});
await caso('sem erro na página', async () => { certo(erros.length === 0, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
