/* v0.6.273: editar o desenho antigo do Word (VML): cor, texto, lugar, tamanho, desagrupar, excluir, desfazer; o que não foi mexido volta letra por letra.
   Dados inventados. CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-desenho-antigo */
import { readFileSync } from 'node:fs';
import { comecar } from './ferramentas/base.mjs';
import { lerZip } from '../src/planilha/xlsx/zip.js';
const { CEL, p, diz, passo, foto, abrir, fim } = await comecar({ h: 900 });
const ARQ = new URL('../testes/amostras/amostra-desenho-antigo.docx', import.meta.url).pathname, original = await lerZip(new Uint8Array(readFileSync(ARQ))).texto('word/document.xml');
const espera = (ms) => p.waitForTimeout(ms), aba = (n) => p.locator(`.tabs .tab:has-text("${n}")`).first().click();
const salvar = async () => { await espera(900); await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.ribbon [data-cmd="arquivo.exportarWord"]').first().click()]); return lerZip(new Uint8Array(readFileSync(await d.path()))).texto('word/document.xml'); };
const picts = (x) => (x.match(/<w:pict>[\s\S]*?<\/w:pict>/g) || []), forma = (t) => p.locator('.dc-texto .dc-img-sel', { hasText: t }).first(), menu = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(300); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(600); };
const bruto = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => c.closest('[data-bruto]').getAttribute('data-bruto')).catch(() => '');
const escolher = async (l, y = 0.5) => { await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); if (CEL) await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height * y); else await p.mouse.click(r.x + r.width / 2, r.y + r.height * y); await espera(500); return l.boundingBox(); };
await passo('abrir', async () => {
  await abrir(ARQ, '.dc-texto .dc-p', 2500); await foto('aberto');
  const r = await p.evaluate(() => { const t = document.querySelector('.dc-texto'); return { ed: t.querySelectorAll('.dc-img-sel').length, formas: [...t.querySelectorAll('.dc-forma')].map((e) => e.dataset.forma), so: [...t.querySelectorAll('.dc-forma')].filter((e) => /só para ver/.test(e.textContent) && !e.closest('.dc-img-sel')).length, arte: [...t.querySelectorAll('.dc-wa-warp')].map((e) => e.getAttribute('aria-label')).join() }; });
  diz('os seis desenhos antigos se escolhem e mudam', r.ed === 6, JSON.stringify(r)); diz('o que tem tamanho em porcentagem continua aparecendo, só para ver', r.so === 1, r.so); diz('o WordArt aparece em arco', r.arte === 'Safra nova', r.arte);
});
await passo('escolher e pintar', async () => {
  await escolher(forma('Conferir a carga'), 0.8); const b = await bruto(); diz('um clique escolhe a caixa antiga', /<wps:wsp>/.test(b) && /antigo/.test(b), b.slice(0, 120)); diz('abre a aba Formato da Forma', await p.locator('.tab', { hasText: 'Forma' }).count() > 0); await foto('escolhida');
  if (CEL) return; await aba('Formato da Forma'); await espera(300); await p.click('.ribbon [data-menu-faixa="estilosFormaDoc"]'); await espera(400); await p.click('[data-estilo-forma="accent6:cheio"]'); await espera(700); diz('a cor nova aparece', await forma('Conferir a carga').locator('.dc-forma').evaluate((e) => /112, 173, 71|70AD47/i.test(e.outerHTML)).catch(() => false) || /70AD47/.test(await bruto()));
});
if (!CEL) await passo('mover e aumentar', async () => {
  const a = await escolher(forma('Conferir a carga'), 0.85); await p.mouse.move(a.x + a.width / 2, a.y + a.height * 0.85); await p.mouse.down(); await p.mouse.move(a.x + a.width / 2 - 30, a.y + a.height * 0.85 + 60, { steps: 4 }); await p.mouse.up(); await espera(700); const d = await forma('Conferir a carga').boundingBox(); diz('a caixa anda com o arraste', Math.abs(d.x - a.x + 30) < 4 && Math.abs(d.y - a.y - 60) < 20, `${d.x - a.x} ${d.y - a.y}`);
  const al = await p.locator('.dc-texto .dc-img-sel.sel [data-alca="se"]').boundingBox(); await p.mouse.move(al.x + 4, al.y + 4); await p.mouse.down(); await p.mouse.move(al.x + 24, al.y + 34, { steps: 4 }); await p.mouse.up(); await espera(700); const e = await forma('Conferir a carga').boundingBox(); diz('a alça do canto muda o tamanho', e.width - d.width > 12 && e.height - d.height > 20, `${e.width - d.width} ${e.height - d.height}`);
});
await passo('escrever dentro', async () => {
  const l = forma('Conferir a carga'); await l.scrollIntoViewIfNeeded(); const r = await l.boundingBox(); await p.mouse.dblclick(r.x + r.width / 2, r.y + 14); await p.waitForSelector('.dc-forma-edicao .dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type(' às 9h'); await espera(300);
  await p.locator('.dc-texto .dc-p', { hasText: 'Mapa da recepção' }).first().click(); await espera(900); diz('o texto novo fica na caixa', await forma('Conferir a carga às 9h').count() === 1); await foto('mudada');
});
if (!CEL) {
  await passo('salvar', async () => {
    const x = await salvar(), a = picts(original), b = picts(x); diz('só a caixa mudada saiu no formato de hoje', b.length === a.length - 1 && b.every((v) => a.includes(v)), `${a.length} ${b.length}`); diz('a caixa no arquivo tem a cor, o texto e a quebra', /<mc:Choice[^>]*Requires="wps">[\s\S]*70AD47[\s\S]*às 9h/.test(x) && /<wp:wrapSquare/.test(x));
  });
  await passo('desagrupar, apagar e desfazer', async () => {
    const g = p.locator('.dc-texto .dc-img-sel', { hasText: 'Doca' }).first(); await escolher(g, 0.15); await aba('Formato da Forma'); await espera(300); const antes = await p.locator('.dc-texto .dc-img-sel').count(); await menu('agruparObjDoc', 'objetos.agrupar|desagrupar'); diz('o esquema antigo se desagrupa', await p.locator('.dc-texto .dc-img-sel').count() > antes + 1, `${antes} ${await p.locator('.dc-texto .dc-img-sel').count()}`); await foto('desagrupado');
    await p.keyboard.press('Control+z'); await espera(600); diz('desfazer junta de novo', await p.locator('.dc-texto .dc-img-sel').count() === antes);
    const f = p.locator('.dc-texto .dc-img-sel img').first(); await escolher(f); await p.keyboard.press('Delete'); await espera(600); diz('a foto antiga se apaga', await p.locator('.dc-texto .dc-img-sel').count() === antes - 1); await p.keyboard.press('Control+z'); await espera(600);
    for (let i = 0; i < 12 && await forma('às 9h').count(); i++) { await p.keyboard.press('Control+z'); await espera(250); } for (let i = 0; i < 6; i++) { await p.keyboard.press('Control+z'); await espera(200); }
    const x = await salvar(); diz('desfazendo tudo, o arquivo volta letra por letra', x === original, `${x.length} ${original.length}`);
  });
}
await fim();
