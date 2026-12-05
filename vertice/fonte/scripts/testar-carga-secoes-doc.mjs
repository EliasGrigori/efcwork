/* Vértice Docs v0.6.142 (S1 das v0.6.138 a v0.6.141 e S2 da v0.6.139): o motor de seções e colunas, os Controles de Conteúdo e a senha da
   proteção não baixam ao abrir um Documento simples; baixam no primeiro uso e funcionam; documento do Word com seções abre já com o motor.
   E no celular os campos do Configurar Página mostram o número. Falha na v0.6.141. Uso: node scripts/testar-carga-secoes-doc.mjs <endereço ou pasta> */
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
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const baixados = new Map();
const ouvir = (pg) => pg.on('response', async (r) => { if (/\/assets\/[^/]+\.js$/.test(r.url())) { try { baixados.set(r.url(), await r.text()); } catch { /* */ } } });
ouvir(p);
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const tem = (marca) => [...baixados.values()].some((t) => t.includes(marca));
const MOTOR = 'motor-de-secoes-e-colunas', CONTROLES = 'Clique ou toque aqui para inserir o texto.', SENHA = 'rsaAES';
const pasta = mkdtempSync(join(tmpdir(), 'carga-sec-'));

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(800);
await p.click('.dc-texto'); for (let i = 0; i < 30; i++) { await p.keyboard.type(`${i + 1}. Conferir a temperatura da câmara fria no começo e no fim do turno e anotar na planilha de controle.`); await p.keyboard.press('Enter'); }

await caso('ao abrir um Documento simples, o motor de colunas, os Controles e a senha não baixam', async () => {
  certo(baixados.size > 0, 'nada baixado?');
  certo(!tem(MOTOR) && !tem(CONTROLES) && !tem(SENHA), JSON.stringify({ motor: tem(MOTOR), controles: tem(CONTROLES), senha: tem(SENHA) }));
});

await caso('Colunas › Duas: o motor baixa no uso e o texto vai para duas colunas', async () => {
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="colunasDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="pagina.colunas|duas"]'); await espera(1500);
  const direita = await p.$$eval('.dc-texto > .dc-p', (l) => { const x0 = l[0].getBoundingClientRect().left; return l.filter((d) => d.getBoundingClientRect().left > x0 + 150).length; });
  certo(tem(MOTOR) && direita > 2, JSON.stringify({ motor: tem(MOTOR), direita }));
});

await caso('Desenvolvedor › Texto Simples: os Controles baixam no uso e o controle entra', async () => {
  await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.texto"]'); await espera(1200);
  const n = await p.$$eval('.dc-texto .dc-cc', (l) => l.length);
  certo(tem(CONTROLES) && n === 1, JSON.stringify({ c: tem(CONTROLES), n }));
});

await caso('Restringir Edição: a senha baixa no uso e protege', async () => {
  certo(!tem(SENHA), 'a senha já tinha baixado');
  await p.click('.ribbon [data-cmd="dev.restringir"]'); await p.waitForSelector('[data-janela-restringir]');
  await p.selectOption('[data-campo="edit"]', 'readOnly'); await p.fill('[data-campo="senha1"]', 'abc'); await p.fill('[data-campo="senha2"]', 'abc'); await p.click('[data-janela-ok]');
  const t0 = Date.now(); while (Date.now() - t0 < 20000 && (await p.$eval('.dc-texto', (e) => e.getAttribute('contenteditable'))) !== 'false') await espera(250);
  const prot = await p.$eval('.dc-texto', (e) => e.getAttribute('contenteditable'));
  certo(tem(SENHA) && prot === 'false', JSON.stringify({ senha: tem(SENHA), prot }));
});

await caso('um Word com seções e colunas abre já desenhado em colunas (o motor vem antes de desenhar)', async () => {
  const arq = join(pasta, 'colunas.docx');
  execFileSync('python3', ['-c', `import sys,docx
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
d=docx.Document()
for i in range(24): d.add_paragraph(f'{i+1}. Item do procedimento inventado com texto bastante para ocupar duas ou tres linhas na coluna estreita.')
sp=d.sections[0]._sectPr; c=sp.find(qn('w:cols'))
if c is None: c=OxmlElement('w:cols'); sp.append(c)
c.set(qn('w:num'),'2'); c.set(qn('w:space'),'708')
d.save(sys.argv[1])`, arq]);
  const p2 = await ctx.newPage(); await p2.goto(BASE + '#/docx'); await p2.waitForSelector('[data-abrir-word]');
  await p2.setInputFiles('[data-word-arquivo]', arq); await p2.waitForSelector('.dc-texto .dc-p'); await p2.waitForTimeout(1500);
  const direita = await p2.$$eval('.dc-texto > .dc-p', (l) => { const x0 = l[0].getBoundingClientRect().left; return l.filter((d) => d.getBoundingClientRect().left > x0 + 150).length; });
  await p2.close();
  certo(direita > 3, String(direita));
});

await caso('no celular, os campos do Configurar Página mostram o número (largura de pelo menos 90 px)', async () => {
  const c2 = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await c2.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c2.newPage(); await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto[contenteditable=true]');
  if (!(await q.$('.tab:has-text("Layout")'))) await q.click('button:has-text("Abas")');
  await q.click('.tab:has-text("Layout")'); await q.click('.ribbon [data-menu-faixa="margensDoc"]'); await q.waitForTimeout(300); await q.click('.rb-lista [data-cmd="pagina.configurar|margens"]'); await q.waitForSelector('[data-janela-pagina]');
  const w = await q.$$eval('[data-janela-pagina] .dc-num-c input', (l) => l.map((i) => Math.round(i.getBoundingClientRect().width)));
  await c2.close();
  certo(w.length >= 6 && Math.min(...w) >= 90, JSON.stringify(w));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falha(s)`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
