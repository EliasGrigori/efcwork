/* Vértice Docs v0.6.216 (0.8.16a, revisão geral do Documento, PC): os defeitos que a varredura achou, corrigidos. Numeração "1)" e
   "a)" (dava erro e nada acontecia), Inserir › Texto de Arquivo sem o "Escolher arquivo" no pé da tela, o painel Acessibilidade
   legível no tema escuro e a R50 (34 px) nas janelas que estavam menores. Dados inventados. Falha na v0.6.215.
   Uso: node scripts/testar-revisao-geral-pc-doc.mjs <endereço ou pasta> */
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
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'revisao-geral-pc-'));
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

/* R50: o que se toca abaixo do mínimo (34 px no PC e 44 no celular; a linha da caixinha de marcar com 28 no PC) dentro de raiz */
const pequenos = (pg, sel, cel) => pg.evaluate(([sel, cel]) => {
  const l = [];
  for (const raiz of document.querySelectorAll(sel)) for (const el of raiz.querySelectorAll('button, [role=button], [role=tab], select, input:not([type=hidden]):not([type=file]), textarea')) {
    const r0 = el.getBoundingClientRect(); if (r0.width < 1 || r0.height < 1 || r0.bottom <= 0 || r0.top >= innerHeight || getComputedStyle(el).visibility === 'hidden') continue;
    let alvo = el; if (el.matches('input[type=checkbox], input[type=radio]')) { const lb = el.closest('label'); if (lb) alvo = lb; }
    const h = Math.round(alvo.getBoundingClientRect().height), min = cel ? 44 : alvo !== el ? 28 : 34;
    if (h < min) l.push(`${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('data-campo') || el.tagName).trim().slice(0, 20)}=${h}`);
  }
  return l;
}, [sel, cel]);
const janela = async (aba, cmd, menu) => { await p.keyboard.press('Escape'); await espera(150); await p.click(`.tabs .tab:has-text("${aba}")`); await espera(250); if (menu) { await p.click(`.ribbon [data-menu-faixa="${menu}"]`); await espera(200); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); } else await p.click(`.ribbon [data-cmd="${cmd}"]`); await espera(500); };
const fechar = async () => { for (let i = 0; i < 3 && (await p.$('.janela')); i++) { await p.keyboard.press('Escape'); await espera(250); } };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Coletar a amostra'); await p.keyboard.press('Enter'); await p.keyboard.type('Lacrar o frasco'); await p.keyboard.press('Enter'); await p.keyboard.type('Enviar ao laboratório'); await espera(300);

await caso('Numeração "1)" vira lista numerada com o parêntese (antes dava erro e nada acontecia)', async () => {
  await noParagrafo('Coletar'); await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+End');
  await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await espera(200);
  await p.click('.rb-lista-it[data-cmd="formatar.numerada|decimal|%1)"]'); await espera(500);
  const m = await p.$$eval('.dc-texto > .dc-p', (l) => l.slice(0, 3).map((e) => (e.querySelector('.dc-num, [data-num]') || {}).textContent || getComputedStyle(e, '::before').content));
  certo(m.length === 3 && m.every((x, i) => String(x).replace(/["\s]/g, '').startsWith(`${i + 1})`)) && !erros.length, JSON.stringify({ m, erros: erros.slice(0, 1) }));
});
await caso('Numeração "a)" também funciona e o Word salvo tem o formato %1) em letras', async () => {
  await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await espera(200); await p.click('.rb-lista-it[data-cmd="formatar.numerada|lowerLetter|%1)"]'); await espera(500);
  await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'num.docx'); await d.saveAs(arq); const x = xmlDe(arq, 'word/numbering.xml');
  certo(/<w:numFmt w:val="lowerLetter"\/>\s*<w:lvlText w:val="%1\)"\/>/.test(x) && !erros.length, x.slice(0, 200));
});
await caso('Inserir › Texto de Arquivo não deixa o "Escolher arquivo" aparecer no pé da tela, nem depois de cancelar', async () => {
  await aba('Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), p.click('.ribbon [data-cmd="inserir.textoArquivo"]')]);
  const vis1 = await p.$$eval('input[type=file]', (l) => l.filter((x) => x.offsetParent).length);
  await p.evaluate(() => { for (const i of document.querySelectorAll('input[data-texto-arquivo]')) i.dispatchEvent(new Event('cancel')); }); await espera(200);
  const sobra = await p.$$eval('input[data-texto-arquivo]', (l) => l.length);
  certo(!!fc && vis1 === 0 && sobra === 0, JSON.stringify({ fc: !!fc, vis1, sobra }));
});
await caso('Acessibilidade no tema escuro: a mensagem "nenhum problema" é legível (contraste 4,5 ou mais)', async () => {
  await p.click('[data-tema-botao]'); await espera(400);
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.acessibilidade"]'); await espera(700);
  const c = await p.$eval('[data-acess-ok]', (el) => { const cor = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number); const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }; const s = getComputedStyle(el); const a = lum(cor(s.color)), b = lum(cor(s.backgroundColor)); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10; }).catch(() => 0);
  await p.click('[data-painel-acessibilidade] [aria-label^="Fechar"]').catch(() => {}); await p.click('[data-tema-botao]'); await espera(300);
  certo(c >= 4.5, String(c));
});
const JANELAS = [['Arquivo', 'ferramentas.personalizarFaixa'], ['Arquivo', 'ferramentas.personalizarTeclado'], ['Layout', 'pagina.maisColunas', 'colunasDoc'], ['Referências', 'referencias.gerenciarFontes'], ['Correspondências', 'mala.etiquetas'], ['Revisão', 'revisao.opcoes', null], ['Revisão', 'revisao.comparar', 'compararDoc'], ['Design', 'design.marcaPersonalizada', 'marcaDaguaDoc'], ['Inserir', 'inserir.icone'], ['Inserir', 'inserir.smartArt'], ['Inserir', 'inserir.grafico'], ['Inserir', 'inserir.dataHora']];
await caso('R50: as janelas que estavam abaixo de 34 px (Personalizar a Faixa e o Teclado, Colunas, Gerenciador de Fontes, Etiquetas, Opções de Controle de Alterações, Comparar, Marca d\'água, Ícones, SmartArt, Gráfico, Data e Hora)', async () => {
  const ruins = [];
  for (const [ab, cmd, menu] of JANELAS) {
    try { await janela(ab, cmd, menu); } catch { try { await fechar(); await p.click(`.tabs .tab:has-text("${ab}")`); await p.evaluate((c) => document.querySelector(`[data-cmd="${c}"]`)?.click(), cmd); await espera(500); } catch { /* segue */ } }
    if (!(await p.$('.janela'))) { ruins.push(cmd + ': não abriu'); continue; }
    const l = await pequenos(p, '.janela', false); if (l.length) ruins.push(cmd + ': ' + l.slice(0, 3).join(', '));
    await fechar();
  }
  certo(!ruins.length, ruins.join(' | '));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
