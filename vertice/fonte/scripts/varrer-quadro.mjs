/* Vértice Docs (0.8.19, revisão geral do Quadro): a mesma varredura do Documento e da Planilha (varrer-doc.mjs, varrer-planilha.mjs), no Quadro. Em cada aba da faixa,
   clica em cada botão e nos itens dos menus e confere: erro no console, janela fora da tela ou com rolagem, Esc que não fecha e a R50
   (34 px no PC, 44 no celular). Uso: node scripts/varrer-quadro.mjs <endereço> <pasta> [claro|escuro] [cel]. TODOS=1 para todos os
   itens dos menus; FOTOS=1 para fotos. Dados inventados. */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
const BASE = process.argv[2], PASTA = process.argv[3], TEMA = process.argv[4] || 'claro', CEL = process.argv[5] === 'cel';
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1366, height: 768 }, hasTouch: CEL, isMobile: CEL, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript((cel) => { window.print = () => {}; window.open = () => null; if (cel) globalThis.EFC_CEL_ABAS = true; }, CEL);
const p = await ctx.newPage(); p.setDefaultTimeout(4000);
let erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/favicon|net::|Failed to load resource/.test(m.text())) erros.push(m.text().slice(0, 200)); });
p.on('dialog', (d) => d.dismiss().catch(() => {}));
const e = (ms) => p.waitForTimeout(ms);
const FORA = /^(arquivo\.(fechar|exportar|imprimir|novaRevisao|cancelar|lancar|lixeira|interno|compartilhar|baixar|abrir|recuperar)|exibir\.(novaJanela|leitura|foco|tela|faixa|menu|tema|layout|painel|relevo|mesa|area)|app\.|macro|exibir\.gravarMacro|editar\.(colar|recortar|copiar)|ditar|ler|revisao\.lerVoz)/;
const achados = [], jaPainel = new Set();
const anotar = (onde, cmd, tipo, det) => { achados.push({ onde, cmd, tipo, det }); console.log(`- [${onde}] ${cmd}: ${tipo} — ${det}`); };
async function abrirDoc() {
  for (let i = 0; i < 3; i++) { try { await p.goto(BASE + '#/postits'); await p.click('[data-novo=postits]', { timeout: 15000 }); await p.waitForSelector('.qd-mundo', { timeout: 15000 }); break; } catch { await e(500); } } await e(600);
  if (TEMA === 'escuro') { const t = await p.evaluate(() => document.body.dataset.theme); if (t !== 'dark') { await p.click('[data-tema-botao]'); await e(400); } }
  const novo = async (t) => { await p.locator('[data-cmd="inserir.postit"]').first().click().catch(() => {}); const ta = p.locator('textarea.qd-edita'); await ta.waitFor({ timeout: 5000 }).catch(() => {}); await ta.fill(t).catch(() => {}); await ta.press('Control+Enter').catch(() => {}); await e(150); };
  await p.click('.tabs .tab:has-text("Inserir")').catch(() => {}); for (const t of ['Coletar amostra', 'Lacrar frasco', 'Enviar ao laboratório']) await novo(t); await p.locator('.qi-postit').first().click().catch(() => {}); await e(200);

}
async function medir(onde, cmd) {
  await e(450);
  const r = await p.evaluate((cel) => {
    const js = [...document.querySelectorAll('.janela')].filter((j) => j.offsetParent);
    const pn = [...document.querySelectorAll('.dc-painel-rev, .pl-painel, .wk-painel, aside[class*=painel], [class*=-painel-]:is(aside, section)')].filter((x) => x.offsetParent && !x.closest('.ribbon'));
    const out = { janelas: js.length, paineis: pn.length, problemas: [] };
    const W = innerWidth, H = innerHeight;
    const pequenos = (raiz) => {
      const l = [];
      for (const el of raiz.querySelectorAll('button, [role=button], [role=tab], select, input:not([type=hidden]):not([type=file]), textarea')) {
        const r0 = el.getBoundingClientRect(); if (r0.width < 1 || r0.height < 1 || r0.bottom <= 0 || r0.top >= H) continue;
        if (getComputedStyle(el).visibility === 'hidden' || el.closest('[data-alvo-livre], .ProseMirror, .pl-cv, .qd-mundo')) continue;
        let alvo = el; if (el.matches('input[type=checkbox], input[type=radio]')) { const lb = el.closest('label'); if (lb) alvo = lb; }
        const r2 = alvo.getBoundingClientRect(), min = cel ? 44 : (alvo !== el || el.closest('[role=menu], .rb-lista')) ? 28 : 34;
        if (Math.round(r2.height) < min) l.push(`${(el.getAttribute('aria-label') || el.title || el.textContent || el.getAttribute('data-campo') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 22)}=${Math.round(r2.height)}`);
      }
      return l;
    };
    for (const j of js) {
      const b = j.getBoundingClientRect(), c = j.querySelector('.janela-c');
      if (b.top < -1 || b.left < -1 || b.bottom > H + 1 || b.right > W + 1) out.problemas.push(['fora da tela', `${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`]);
      if (c && c.scrollHeight > c.clientHeight + 4 && !cel) out.problemas.push(['rola por dentro', `${c.scrollHeight} > ${c.clientHeight}`]);
      if (c && c.scrollWidth > c.clientWidth + 4) out.problemas.push(['rola para o lado', `${c.scrollWidth} > ${c.clientWidth}`]);
      const peq = pequenos(j); if (peq.length) out.problemas.push([`controle pequeno (<${cel ? 44 : 34})`, peq.length + ': ' + peq.slice(0, 5).join('; ')]);
      out.titulo = (j.querySelector('h2, .janela-tit, header b') || {}).textContent || '';
    }
    for (const x of pn) { const peq = pequenos(x); if (peq.length) out.problemas.push([`painel: controle pequeno (<${cel ? 44 : 34})`, (x.getAttribute('aria-label') || '') + ' ' + peq.length + ': ' + peq.slice(0, 5).join('; ')]); const b = x.getBoundingClientRect(); if (b.right > W + 1 || b.left < -1) out.problemas.push(['painel fora da tela', x.getAttribute('aria-label') || '']); }
    return out;
  }, CEL);
  if (process.env.FOTOS && (r.janelas || r.paineis)) { const n = String(cmd).replace(/[^A-Za-z0-9.]+/g, '_').slice(0, 60); await p.screenshot({ path: `${PASTA}/f-${TEMA}${CEL ? '-cel' : ''}-${n}.png` }).catch(() => {}); }
  for (const [t, d] of r.problemas) { const k = t + d.replace(/\d+/g, '#'); if (t.startsWith('painel') && jaPainel.has(k)) continue; jaPainel.add(k); anotar(onde, cmd, t, `${r.titulo}: ${d}`); }
  if (r.paineis && !r.janelas) { await p.evaluate(() => { for (const x of document.querySelectorAll('.dc-painel-rev, .pl-painel, .wk-painel, aside[class*=painel], [class*=-painel-]:is(aside, section)')) for (const b of x.querySelectorAll('button[aria-label^="Fechar"], button[title="Fechar"], .dc-painel-x')) { b.click(); break; } }); await e(250); }
  if (r.janelas) {
    await p.keyboard.press('Escape'); await e(350);
    const ainda = await p.evaluate(() => [...document.querySelectorAll('.janela')].filter((j) => j.offsetParent).length);
    if (ainda >= r.janelas) { anotar(onde, cmd, 'Esc não fecha', r.titulo); for (let i = 0; i < 3 && (await p.$('.janela .janela-x, .janela [aria-label="Fechar"]')); i++) await p.click('.janela .janela-x, .janela [aria-label="Fechar"]').catch(() => {}); await p.keyboard.press('Escape'); }
  }
  return r;
}
const visto = new Set();
await abrirDoc();
const abas = await p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim())); console.log('abas: ' + abas.join(' | '));
for (const aba of abas) {
  if (process.env.ABAS && !process.env.ABAS.split(',').includes(aba)) continue;
  if (aba === 'Arquivo' && false) continue;
  await p.click(`.tabs .tab:has-text("${aba}")`).catch(() => {}); await e(400);
  const cmds = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.filter((x) => x.offsetParent && !x.disabled).map((x) => x.getAttribute('data-cmd') ? ['c', x.getAttribute('data-cmd')] : ['m', x.getAttribute('data-menu-faixa')]));
  for (const [t, id] of cmds) {
    const chave = t + id; if (visto.has(chave) || FORA.test(id)) continue; visto.add(chave);
    erros = [];
    try {
      await p.click(`.tabs .tab:has-text("${aba}")`).catch(() => {});
      if (t === 'c') { await p.click(`.ribbon [data-cmd="${id}"]`, { timeout: 2000 }); await medir(aba, id); }
      else {
        await p.click(`.ribbon [data-menu-faixa="${id}"]`, { timeout: 2000 }); await e(300);
        const its = await p.$$eval('.rb-lista-it[data-cmd]', (l) => l.filter((x) => !x.disabled).map((x) => x.getAttribute('data-cmd')));
        await p.keyboard.press('Escape'); await e(150);
        const fora = await p.$('.rb-lista'); if (fora) anotar(aba, id, 'menu não fecha no Esc', '');
        for (const it of its.filter((x) => (process.env.TODOS || /(janela|Janela|dialogo|opcoes|Opcoes|configurar|personalizar|propriedades|painel|mais|Mais|…|\.inserir|novo|layout|formatar\.(janela|bordas)|textoAlt|legenda|indice|sumario|marca)/.test(x)) && !FORA.test(x)).slice(0, process.env.TODOS ? 40 : 6)) {
          if (visto.has('i' + it)) continue; visto.add('i' + it);
          erros = [];
          await p.click(`.ribbon [data-menu-faixa="${id}"]`, { timeout: 2000 }); await e(250);
          await p.click(`.rb-lista-it[data-cmd="${it}"]`, { timeout: 2000 }); await medir(aba, it);
          if (erros.length) anotar(aba, it, 'erro no console', erros[0]);
          await p.keyboard.press('Escape').catch(() => {});
        }
      }
      if (erros.length) anotar(aba, id, 'erro no console', erros[0]);
    } catch (x) { anotar(aba, id, 'não deu para clicar', String(x.message).split('\n')[0].slice(0, 120)); await p.keyboard.press('Escape').catch(() => {}); }
    if (!(await p.$('.qd-mundo'))) { anotar(aba, id, 'saiu do quadro', p.url()); await abrirDoc(); }
  }
}
writeFileSync(`${PASTA}/varredura-quadro-${TEMA}${CEL ? '-cel' : ''}.json`, JSON.stringify(achados, null, 1));
console.log(`comandos vistos: ${visto.size}; achados: ${achados.length}`);
await nav.close();
