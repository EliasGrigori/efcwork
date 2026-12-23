/* Vértice Docs v0.6.236: notas de fim que não cabem criam folha nova também no documento com seções, e as notas (de rodapé e de fim) saem na
   impressão e no PDF (antes só na tela). Dados inventados. Uso: node scripts/_rodar.mjs testar-notas-fim   (FOTOS=<pasta>) */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { const r = document.querySelector('.dc-imprimir'); window.__imp = [...r.querySelectorAll('.dc-pg')].map((e) => ({ t: e.textContent, n: [...e.querySelectorAll('.dc-nt')].map((x) => x.textContent.slice(0, 40)) })); }; });
let p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'grok-v06230-'));
const SO = (process.env.SO || '').split(',').filter(Boolean);
const foto = async (nome) => { if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome.split(' ')[0]}-${ok + falhas}.png` }).catch(() => {}); }; /* FOTOS=<pasta> guarda a tela no fim de cada caso */
const caso = async (nome, f) => { if (SO.length && !SO.some((x) => nome.startsWith(x))) return; try { const i = await f(); ok++; await foto(nome); console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await foto(nome); await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(400); };
async function novo() { await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); }
async function salvar() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrir(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2200); await p.waitForSelector('.dc-texto');
}

const pilula = () => p.evaluate(() => (document.querySelector('.sb-doc, .statusbar, .status') || document.body).textContent.match(/P[áa]gina (\d+) de (\d+)/)?.slice(1, 3).join('/'));
const FAZ = new URL('./apoio-teste/notasFimDocx.py', import.meta.url).pathname;
const tela = () => p.evaluate(() => { const fs = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect()), esc = fs[0].width / (document.querySelector('.dc-folha').offsetWidth || fs[0].width); return { folhas: fs.length, notas: [...document.querySelectorAll('.dc-nt')].map((n) => { const b = n.getBoundingClientRect(), k = fs.findIndex((f) => b.top >= f.top + 20 * esc && b.bottom <= f.bottom - 40 * esc && b.left >= f.left && b.right <= f.right); return k; }), papel: Math.round(fs.at(-1).width / fs.at(-1).height * 100) }; });
const imprimir = async () => { await aba('Arquivo'); await p.locator('.ribbon [data-cmd="arquivo.imprimir"]').first().click(); await espera(900); await p.locator('.janela .btn.primary').last().click({ timeout: 1500 }).catch(() => {}); await espera(900); const r = await p.evaluate(() => window.__imp); await p.evaluate(() => dispatchEvent(new Event('afterprint'))); await p.keyboard.press('Escape'); await aba('Página Inicial'); return r; };
for (const [qual, nome] of [['sec', 'com seções (a segunda deitada)'], ['uma', 'sem seções']]) {
  const arq = join(pasta, qual + '.docx'); execFileSync('python3', [FAZ, arq, qual]);
  await caso(`${nome}: 40 notas de fim; as que não cabem vão para folhas novas, todas dentro da folha`, async () => { await novo(); await abrir(arq); const r = await tela(); certo(r.notas.length === 40 && r.notas.every((k) => k >= 0) && new Set(r.notas).size >= 2 && Math.max(...r.notas) === r.folhas - 1 && r.notas.every((k, i) => !i || k >= r.notas[i - 1]), JSON.stringify(r)); certo((await pilula()).endsWith('/' + r.folhas), 'barra de status ' + await pilula() + ' folhas ' + r.folhas); if (qual === 'sec') certo(r.papel > 100, 'a folha nova não é deitada: ' + r.papel);
    if (process.env.FOTOS) { await p.evaluate(() => document.querySelectorAll('.dc-nt')[14].scrollIntoView({ block: 'center' })); await espera(400); await p.screenshot({ path: `${process.env.FOTOS}/notas-fim-${qual}.png` }); } return `${r.folhas} folhas`; });
  await caso(`${nome}: a impressão e o PDF levam as notas, nas mesmas folhas da tela`, async () => { const r = await tela(), i = await imprimir(); certo(i && i.length === r.folhas && i.reduce((s, x) => s + x.n.length, 0) === 40, JSON.stringify((i || []).map((x) => x.n.length)) + ' ' + r.folhas); certo(i.every((x, k) => x.n.length === r.notas.filter((q) => q === k).length), 'folha diferente'); return i.map((x) => x.n.length).join(' + '); });
}
await caso('apagar o texto com notas volta a menos folhas', async () => { const n = (await tela()).folhas; await p.click('.dc-texto > *'); await p.keyboard.press('Control+Home'); await p.keyboard.down('Shift'); for (let i = 0; i < 34; i++) await p.keyboard.press('ArrowDown'); await p.keyboard.up('Shift'); await p.keyboard.press('Delete'); await espera(900); const r = await tela(); certo(r.folhas < n && r.notas.length < 10, JSON.stringify(r)); });
await caso('sem erro na página', async () => certo(!erros.length, erros.join(' | ')));
console.log(`testar-notas-fim: ${ok} ok, ${falhas} falha(s)`); await nav.close(); srv.fechar(); process.exit(falhas ? 1 : 0);
