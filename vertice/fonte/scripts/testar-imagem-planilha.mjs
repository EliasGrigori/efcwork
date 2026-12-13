/* Vértice Docs — v0.6.191 (etapa 0.8.7, F136): a janela Imagem da Planilha com Tamanho, Cortar, Girar, Moldura e
   Texto alternativo; a prévia muda na hora; a grade mostra igual depois do OK; Desfazer volta; a lixeira fica no canto
   de cima; no celular, uma coluna só e tudo que se toca com 44 px. Uso: node scripts/testar-imagem-planilha.mjs <endereço>.
   Imagem inventada (desenhada aqui). Na v0.6.188 falha. */
import { chromium } from 'playwright';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
const FOTOS = process.env.FOTOS || '';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 220)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

async function rodada(nome, { w, h, cel }) {
  const { ctx, page: p } = await abrirSemeado(nav, BASE, { w, h, toque: cel });
  if (cel) { await ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; }); await p.reload(); await espera(800); }
  await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(700);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 240; c.height = 120; const x = c.getContext('2d'); x.fillStyle = '#1f6f8b'; x.fillRect(0, 0, 240, 120); x.fillStyle = '#f2c94c'; x.beginPath(); x.arc(60, 60, 40, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(130, 30, 90, 60); return c.toDataURL('image/png').split(',')[1]; });
  const arq = join(mkdtempSync(join(tmpdir(), 'efc-img-')), 'logo-inventado.png'); writeFileSync(arq, Buffer.from(png, 'base64'));
  await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill('B3'); await p.locator('.pl-nome').press('Enter'); await espera(300);
  await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await espera(200);
  await p.locator('[data-arq-imagem]').setInputFiles(arq); await p.waitForSelector('[data-obj-tipo=imagem]'); await espera(500);
  const img = p.locator('[data-obj-tipo=imagem]').first();
  const abrirJanela = async () => { await img.dblclick(); await p.waitForSelector('.pl-jimg'); await espera(250); };
  const foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/${nome}-${n}.png` }); };

  await caso(`${nome} · a janela tem Tamanho, Cortar, Girar, Moldura e Texto alternativo, com prévia e a lixeira em cima`, async () => {
    await abrirJanela();
    const cabs = await p.locator('.pl-jimg .rg-cab').allInnerTexts();
    for (const t of ['Cortar', 'Girar', 'Moldura']) certo(cabs.some((x) => x.startsWith(t)), 'falta ' + t + ': ' + cabs.join('|'));
    igual(await p.locator('.pl-jimg [data-im-nome]').count(), 1, 'texto alternativo');
    igual(await p.locator('.pl-jimg [data-im-w]').count(), 1, 'tamanho (largura)');
    if (!cel) igual(await p.evaluate(() => { const c = document.querySelector('.pl-jimg .janela-c'); return c.scrollHeight <= c.clientHeight + 1; }), true, 'cabe sem rolar no PC');
    igual(await p.locator('.pl-jimg [data-im-previa] img').count(), 1, 'prévia');
    igual(await p.locator('.pl-jimg .janela-h [data-im-excluir]').count(), 1, 'lixeira no cabeçalho');
    igual(await p.locator('.pl-jimg .janela-r [data-im-excluir]').count(), 0, 'nada de apagar no rodapé');
    await foto('janela');
  });
  await caso(`${nome} · cortar, girar e moldura mudam a prévia na hora`, async () => {
    const tam0 = await p.locator('.pl-jimg [data-im-previa] small').innerText();
    await p.locator('[data-im-corte=l]').fill('25'); await espera(150);
    const tam1 = await p.locator('.pl-jimg [data-im-previa] small').innerText();
    certo(tam1 !== tam0, `o tamanho muda com o corte (${tam0} / ${tam1})`);
    const left = await p.locator('.pl-jimg [data-im-previa] img').evaluate((e) => parseFloat(e.style.left));
    certo(left < 0, 'a foto anda para a esquerda dentro do quadro');
    await p.locator('[data-im-girar="90"]').click(); await espera(100);
    igual(await p.locator('.pl-jimg [data-im-previa] .pl-img-quadro').evaluate((e) => e.style.transform), 'rotate(90deg)');
    await p.locator('[data-im-espelhar=h]').click(); await espera(100);
    igual(await p.locator('[data-im-espelhar=h]').getAttribute('aria-pressed'), 'true');
    await p.locator('[data-im-moldura="2.25"]').click(); await espera(100);
    await p.locator('[data-im-cor="#c00000"]').click(); await espera(100);
    const bd = await p.locator('.pl-jimg [data-im-previa] .pl-img-moldura').evaluate((e) => getComputedStyle(e).borderTopColor);
    igual(bd, 'rgb(192, 0, 0)', 'moldura vermelha na prévia');
    await foto('janela-mudada');
  });
  await caso(`${nome} · tudo que se toca na janela do tamanho certo (${cel ? '44' : '34'} px) e sem rolar para o lado`, async () => {
    const min = cel ? 44 : 34;
    const peq = await p.evaluate((min) => [...document.querySelectorAll('.pl-jimg button, .pl-jimg input, .pl-jimg select')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).filter((e) => Math.round(e.getBoundingClientRect().height) < min).map((e) => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().height)), min);
    igual(peq.join(' | '), '', 'pequenos');
    igual(await p.evaluate(() => document.querySelector('.pl-jimg').scrollWidth <= document.querySelector('.pl-jimg').clientWidth + 1), true, 'sem rolar para o lado');
    if (cel) igual(await p.evaluate(() => getComputedStyle(document.querySelector('.pl-jimg-corpo')).gridTemplateColumns.split(' ').length), 1, 'uma coluna só no celular');
  });
  await caso(`${nome} · OK: a grade mostra a imagem cortada, girada, espelhada e com a moldura`, async () => {
    await p.locator('[data-im-ok]').click(); await espera(400);
    igual(await p.locator('.pl-jimg').count(), 0);
    const q = img.locator('.pl-img-quadro');
    igual(await q.evaluate((e) => e.style.transform), 'rotate(90deg)');
    certo(await img.locator('img').evaluate((e) => parseFloat(e.style.left) < 0 && /scale\(-1, 1\)/.test(e.style.transform)), 'cortada e espelhada');
    igual(await img.locator('.pl-img-moldura').evaluate((e) => getComputedStyle(e).borderTopColor), 'rgb(192, 0, 0)');
    await foto('grade');
  });
  await caso(`${nome} · reabrir mostra o que foi escolhido; Tirar o corte volta ao tamanho inteiro`, async () => {
    await abrirJanela();
    igual(await p.locator('[data-im-corte=l]').inputValue(), '25');
    igual(await p.locator('[data-im-moldura="2.25"]').getAttribute('aria-pressed'), 'true');
    await p.locator('[data-im-semcorte]').click(); await espera(150);
    igual(await p.locator('[data-im-corte=l]').inputValue(), '0');
    await p.locator('.pl-jimg [aria-label="Fechar"]').click(); await espera(200);
  });
  if (!cel) await caso(`${nome} · Desfazer (Ctrl+Z) tira o corte, o giro e a moldura de uma vez`, async () => {
    await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill('H12'); await p.locator('.pl-nome').press('Enter'); await espera(200);
    await p.keyboard.press('Control+z'); await espera(400);
    igual(await img.locator('.pl-img-quadro').evaluate((e) => e.style.transform || ''), '');
    igual(await img.locator('.pl-img-moldura').count(), 0);
  });
  await ctx.close();
}

await rodada('PC', { w: 1366, h: 800, cel: false });
await rodada('Celular', { w: 390, h: 844, cel: true });
await nav.close();
console.log(`Imagem da Planilha (v0.6.191): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
