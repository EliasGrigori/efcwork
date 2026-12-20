/* Vértice Docs v0.6.214 (0.8.15b): Arquivo › Novo como a página Novo do Word (Documento em branco, busca, Em Destaque e Pessoal) e
   Arquivo › Opções como a janela do Word (categorias à esquerda; nome e iniciais, o que aparece na tela, ortografia ao digitar e os
   botões para as janelas das outras opções). Dados inventados. Falha na v0.6.213.
   Uso: node scripts/testar-novo-opcoes-doc.mjs <endereço ou pasta> */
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
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'novo-opcoes-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta, .ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.innerText.replace(/​/g, '').replace(/\n+$/, '')));
const estiloP = (texto, props) => p.evaluate(([t, props]) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; const c = getComputedStyle(el); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); }, [texto, props]);
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, Math.max(0, u.data.length - 1)); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolherParagrafos(a, b) {
  await p.evaluate(([a, b]) => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const x = ps.find((e) => e.textContent.includes(a)), y = ps.find((e) => e.textContent.includes(b)); const g = document.createRange(); g.setStart(x.firstChild.nodeType === 3 ? x.firstChild : x, 0); const tw = document.createTreeWalker(y, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) u = n; g.setEnd(u, u.data.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); document.querySelector('.dc-texto').focus(); }, [a, b]);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(200);
}

const opcoes = async () => { await aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.opcoesDoc"]'); await p.waitForSelector('[data-janela-opcoes-doc]'); await espera(250); };
const okJ = async () => { await p.click('.janela:has([data-janela-opcoes-doc]) [data-janela-ok]'); await espera(500); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.evaluate(() => { localStorage.removeItem('efcdocs-ortografia'); });
await p.click('.dc-texto'); await p.keyboard.type('Texto do documento atual'); await espera(300);

await caso('Arquivo › Novo abre a página Novo: Documento em branco em destaque, a busca e as abas Em Destaque e Pessoal', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.novo"]'); await p.waitForSelector('[data-janela-novo]');
  const r = await p.evaluate(() => ({ primeiro: document.querySelector('[data-janela-novo] .dc-novo-topo [data-novo-modelo]').getAttribute('data-novo-modelo'), busca: !!document.querySelector('[data-novo-busca]'), abas: [...document.querySelectorAll('[data-janela-novo] .rg-seg button')].map((b) => b.textContent.replace(/\s*\(\d+\)/, '')), modelos: document.querySelectorAll('[data-janela-novo] .dc-novo-lista:not(.dc-novo-topo) [data-novo-modelo]').length }));
  certo(r.primeiro === 'branco' && r.busca && r.abas.join('|') === 'Em Destaque|Pessoal' && r.modelos >= 3, JSON.stringify(r));
});
await caso('a busca acha só o que tem o nome ("ata" mostra a Ata de reunião)', async () => {
  await p.fill('[data-novo-busca]', 'ata de'); await espera(200);
  const l = await p.$$eval('[data-janela-novo] .dc-novo-lista:not(.dc-novo-topo) b', (x) => x.map((e) => e.textContent));
  certo(l.length === 1 && /Ata de reunião/.test(l[0]), l.join('|'));
});
await caso('escolher a Ata e Criar abre um documento novo a partir do modelo', async () => {
  await p.click('[data-janela-novo] .dc-novo-lista:not(.dc-novo-topo) button'); await p.click('.janela:has([data-janela-novo]) [data-janela-ok]');
  await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]');
  const t = await p.$eval('.dc-texto', (e) => e.textContent);
  certo(/ATA/i.test(t) && !t.includes('Texto do documento atual'), t.slice(0, 80));
});
await caso('Documento em branco também sai da página Novo (dois cliques)', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.novo"]'); await p.waitForSelector('[data-janela-novo]');
  await p.dblclick('[data-novo-modelo="branco"]'); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]');
  const t = (await p.$eval('.dc-texto', (e) => e.textContent)).replace(/\u200b/g, '').trim();
  certo(t === '', t.slice(0, 60));
});
await caso('Arquivo › Opções: a janela com as 8 categorias do Word, na ordem', async () => {
  await opcoes();
  const c = await p.$$eval('[data-op-cat]', (l) => l.map((x) => x.textContent));
  certo(c.join('|') === 'Geral|Exibir|Revisão de Texto|Salvar|Idioma|Acessibilidade|Avançado|Personalizar Faixa de Opções', c.join('|'));
});
await caso('Geral: o Nome de usuário vale nos comentários e as Iniciais acompanham', async () => {
  await p.fill('[data-op="nome"]', 'Bia Teste'); await espera(100);
  const ini = await p.$eval('[data-op="iniciais"]', (e) => e.value);
  await okJ();
  await p.click('.dc-texto'); await p.keyboard.type('Trecho comentado'); await p.keyboard.press('Shift+Home');
  await aba('Revisão'); await p.click('.ribbon [data-cmd="editar.comentar"]'); await espera(400);
  const pede = !!(await p.$('[data-com-nome]')); await p.keyboard.type('Ok'); await p.keyboard.press('Control+Enter'); await espera(500);
  const autor = await p.$eval('.dc-bal .dc-bal-nomes b', (e) => e.textContent).catch(() => '');
  certo(ini === 'BT' && !pede && autor === 'Bia Teste', JSON.stringify({ ini, pede, autor }));
});
await caso('Exibir: Régua e Marcas de formatação ligam no OK e a janela mostra o que está ligado', async () => {
  await opcoes(); await p.click('[data-op-cat="exibir"]'); await p.check('[data-op="regua"]'); await p.check('[data-op="marcas"]'); await okJ();
  const regua = !!(await p.$('[data-regua="h"]'));
  await opcoes(); await p.click('[data-op-cat="exibir"]');
  const v = await p.evaluate(() => ['regua', 'marcas', 'grade'].map((k) => document.querySelector(`[data-op="${k}"]`).checked));
  await p.uncheck('[data-op="regua"]'); await p.uncheck('[data-op="marcas"]'); await okJ();
  certo(regua && v.join() === 'true,true,false' && !(await p.$('[data-regua="h"]')), JSON.stringify({ regua, v }));
});
await caso('Revisão de Texto: desmarcar Verificar ortografia ao digitar fica guardado', async () => {
  await opcoes(); await p.click('[data-op-cat="revisao"]'); const antes = await p.$eval('[data-op="ortografia"]', (e) => e.checked);
  await p.uncheck('[data-op="ortografia"]'); await okJ();
  const g = await p.evaluate(() => localStorage.getItem('efcdocs-ortografia'));
  await opcoes(); await p.click('[data-op-cat="revisao"]'); await p.check('[data-op="ortografia"]'); await okJ();
  certo(antes === true && g === '0', JSON.stringify({ antes, g }));
});
await caso('os botões abrem as janelas das opções (AutoCorreção, Personalizar a Faixa)', async () => {
  await opcoes(); await p.click('[data-op-cat="revisao"]'); await p.click('[data-op-abrir="revisao.autocorrecao"]'); await espera(600);
  const auto = !(await p.$('[data-janela-opcoes-doc]')) && (await p.$$('.janela')).length === 1;
  await p.keyboard.press('Escape'); await espera(300);
  await opcoes(); await p.click('[data-op-cat="faixa"]'); await p.click('[data-op-abrir="ferramentas.personalizarFaixa"]'); await espera(600);
  const faixa = !!(await p.$('[data-janela-faixa]')); await p.keyboard.press('Escape');
  certo(auto && faixa, JSON.stringify({ auto, faixa }));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
