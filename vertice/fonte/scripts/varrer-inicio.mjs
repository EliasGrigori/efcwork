/* Vértice Docs (0.8.20, revisão geral da tela inicial e das Pastas): varredura das telas que não têm faixa (Início, listas, Documentos
   internos e externos, Pastas, pasta aberta, Lixeira), do menu e das janelas do app. Em cada tela mede e depois clica em um botão de cada tipo:
   erro no console, janela, menu ou gaveta fora da tela, rolagem, texto cortado sem dica, Esc que não fecha e a R50 (34 px no PC, 44 no celular).
   Uso: node scripts/varrer-inicio.mjs <endereço> <pasta> [claro|escuro] [cel]. LARG=1024 muda a largura do PC. Dados inventados. */
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { abrirCheio } from './layout/encher.mjs';
const BASE = process.argv[2], PASTA = process.argv[3], TEMA = process.argv[4] || 'claro', CEL = process.argv[5] === 'cel';
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { page: p, erros, ir } = await abrirCheio(nav, BASE, { tema: TEMA, cel: CEL, w: +process.env.LARG || 1366 });
p.setDefaultTimeout(3000); p.on('dialog', (d) => d.dismiss().catch(() => {}));
if (erros.length) console.log('na preparação: ' + erros.slice(0, 3).join(' | ')); erros.length = 0;
const e = (ms) => p.waitForTimeout(ms);
const achados = [], ja = new Set(); let n = 0, clicados = 0;
const anotar = (onde, cmd, tipo, det) => { const k = [tipo, det.replace(/\d+/g, '#')].join('|'); if (ja.has(k)) return; ja.add(k); achados.push({ onde, cmd, tipo, det }); console.log(`- [${onde}] ${cmd}: ${tipo}: ${det}`); };
const SOLTOS = '.janela, .side.gv-lista, .novo-drive-m, .col-menu, [class*="menu-col"], .efl-menu, [role=menu], [role=dialog], nav.gaveta';
async function medir(onde, cmd) {
  await e(400);
  const r = await p.evaluate(([cel, SOLTOS]) => {
    const W = innerWidth, H = innerHeight, out = { sol: 0, pr: [] };
    const vis = (x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(x).visibility !== 'hidden'; };
    const nome = (el) => (el.getAttribute('aria-label') || el.title || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 26);
    if (document.querySelector('.ribbon')) return out; /* abriu um arquivo: é das outras varreduras */
    const peq = [];
    for (const el of document.querySelectorAll('button, a[href], [role=button], [role=tab], select, input:not([type=hidden]):not([type=file]), textarea, summary')) {
      if (!vis(el) || el.closest('.so-leitor')) continue; let alvo = el, min = cel ? 44 : 34;
      if (el.matches('input[type=checkbox], input[type=radio]')) { const lb = el.closest('label'); if (lb) { alvo = lb; min = cel ? 44 : 28; } }
      if (el.closest('.col-bs, .col-nr label')) alvo = el.closest('.col-bs, .col-nr label'); /* a caixa em volta do campo é o que se toca */
      const b = alvo.getBoundingClientRect(); if (b.bottom <= 0 || b.top >= H) continue;
      if (Math.round(b.height) < min || Math.round(b.width) < min - 6) peq.push(`${el.className.toString().split(' ').slice(0, 2).join('.')} "${nome(el)}"=${Math.round(b.width)}x${Math.round(b.height)}`);
    }
    for (const x of new Set(peq)) out.pr.push(['pequeno', x]);
    for (const x of document.querySelectorAll(SOLTOS)) { if (!vis(x)) continue; out.sol++;
      const b = x.getBoundingClientRect(); if (b.top < -1 || b.left < -1 || b.bottom > H + 1 || b.right > W + 1) out.pr.push(['fora da tela', `${x.className} ${Math.round(b.left)},${Math.round(b.top)} ${Math.round(b.width)}x${Math.round(b.height)}`]);
      for (const c of [x, ...x.querySelectorAll('.janela-c, .gv-corpo')]) { if (c.scrollWidth > c.clientWidth + 3) out.pr.push(['rola para o lado', `${c.className} ${c.scrollWidth} > ${c.clientWidth}`]); if (!cel && /auto|scroll|hidden/.test(getComputedStyle(c).overflowY) && c.scrollHeight > c.clientHeight + 4 && c.clientHeight) out.pr.push(['rola por dentro', `${c.className} ${c.scrollHeight} > ${c.clientHeight}`]); } }
    if (document.documentElement.scrollWidth > W + 1) out.pr.push(['a tela rola para o lado', `${document.documentElement.scrollWidth} > ${W}`]);
    for (const c of document.querySelectorAll('.pagina, .efl-tabela-rola, .int-abas')) if (vis(c) && c.scrollWidth > c.clientWidth + 3) out.pr.push(['parte rola para o lado', `${c.className} ${c.scrollWidth} > ${c.clientWidth}`]);
    for (const c of document.querySelectorAll('.wk-main *, .rail *, .side *, .janela *, nav *')) { const s = getComputedStyle(c); if (!c.children.length && c.textContent.trim() && vis(c) && !c.closest('.so-leitor') && c.scrollWidth > c.clientWidth + 1 && s.overflowX !== 'visible' && !c.closest('[title], [data-dica]')) out.pr.push(['texto cortado sem dica', `${c.className || c.parentElement.className} "${c.textContent.trim().slice(0, 40)}"`]); }
    return out;
  }, [CEL, SOLTOS]);
  for (const [t, d] of r.pr) anotar(onde, cmd, t, d);
  for (let i = erros.length - 1; i >= 0; i--) if (/serviceWorker/.test(erros[i])) erros.splice(i, 1); /* o teste bloqueia o service worker */
  if (erros.length) { anotar(onde, cmd, 'erro no console', erros[0].slice(0, 200)); erros.length = 0; }
  return r.sol;
}
const foto = (nome) => p.screenshot({ path: `${PASTA}/${String(++n).padStart(3, '0')}-${TEMA}${CEL ? '-cel' : ''}-${nome.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 50)}.png` });
/* não clicar: sai da tela ou abre arquivo */
const FORA = /^(Mudar para o tema|Esconder menu|Recolher|Instalar)|janela nova/i;
const TELAS = [['', 'Início'], ['planilha', 'Planilhas'], ['docx', 'Documentos'], ['postits', 'Quadros'], ['internos', 'Internos'], ['externos', 'Externos'], ['pastas', 'Pastas'], ['pastas/p-tre', 'Pasta aberta'], ['pastas/nao-existe', 'Pasta que não existe'], ['lixeira', 'Lixeira']];
const vistos = new Set();
for (const [rota, nome] of TELAS) {
  await ir(rota); const base = await medir(nome, 'tela'); await foto(nome);
  const marcar = () => p.evaluate(() => { let i = 0; const l = []; for (const b of document.querySelectorAll('.app button, .app [role=tab]')) { if (!b.offsetParent || b.disabled || b.closest('.janela')) continue; b.setAttribute('data-vr', ++i);
    const tr = b.closest('tr'), rot = (b.getAttribute('aria-label') || b.textContent || '').trim(); l.push([i, (tr ? 'linha:' : '') + (tr ? (b.className + '|' + rot.split(':')[0]) : [...b.attributes].filter((a) => /^data-(?!vr|dica|ext-aviso)/.test(a.name)).map((a) => a.name + '=' + a.value).join(',') + '|' + rot.slice(0, 40)), rot]); } return l; });
  for (const [, chave, rot] of await marcar()) {
    const k = (/linha:abre/.test(chave) ? 'abre' : (/\.|menu|linha/.test(chave) ? nome + chave : chave)); if (vistos.has(k) || FORA.test(rot) || /linha:abre/.test(chave)) continue; vistos.add(k);
    await ir(rota); const m = (await marcar()).find((x) => x[1] === chave); if (!m) continue;
    try {
      await p.click(`[data-vr="${m[0]}"]`); clicados++; const sol = await medir(nome, rot.slice(0, 40) || chave);
      const saiu = await p.evaluate((r) => location.hash !== '#/' + r, rota);
      if (sol > base) { await foto(nome + '-' + (rot || chave)); await p.keyboard.press('Escape'); await e(350); const d = await p.evaluate((S) => [...document.querySelectorAll(S)].filter((x) => x.getBoundingClientRect().width).length, SOLTOS); if (d >= sol) { anotar(nome, rot.slice(0, 40), 'Esc não fecha', chave.slice(0, 80)); await p.reload(); await e(700); } }
      else if (!saiu) await foto(nome + '-' + (rot || chave));
    } catch (x) { anotar(nome, rot.slice(0, 40), 'não deu para clicar', String(x.message).split('\n')[0].slice(0, 120)); await p.reload(); await e(700); }
  }
}
writeFileSync(`${PASTA}/varredura-inicio-${TEMA}${CEL ? '-cel' : ''}.json`, JSON.stringify(achados, null, 1));
console.log(`clicados: ${clicados}; achados: ${achados.length}; fotos: ${n}`);
await nav.close();
