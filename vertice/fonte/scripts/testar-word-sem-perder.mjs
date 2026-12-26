/* v0.6.263: Word sem perder nada: Word da internet, tabela dentro de controle, número de página no controle, caixas e fotos em VML,
   foto com legenda na mesma caixa. Confere na tela e no .docx salvo. Dados inventados. CEL=1: celular.
   Uso: node scripts/_rodar.mjs testar-word-sem-perder */
import { readFileSync } from 'node:fs';
import { comecar } from './ferramentas/base.mjs';
import { lerZip } from '../src/planilha/xlsx/zip.js';
const { CEL, p, diz, passo, foto, abrir, fim } = await comecar({ h: 900 });
const A = (n) => new URL('../testes/amostras/' + n, import.meta.url).pathname;
const salvar = async () => { await p.waitForTimeout(900); await p.click('.tab:has-text("Arquivo")'); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.ribbon [data-cmd="arquivo.exportarWord"]').first().click()]); return lerZip(new Uint8Array(readFileSync(await d.path()))); };
await passo('Word da internet', async () => {
  await abrir(A('outros/amostra-word-internet.docx'), '.dc-texto .dc-p', 1500);
  const r = await p.evaluate(() => { const t = document.querySelector('.dc-texto'); return { tx: t.textContent, tabs: t.querySelectorAll('table').length, cels: [...t.querySelectorAll('table')].map((x) => x.querySelectorAll('td').length), verde: [...t.querySelectorAll('*')].some((e) => e.textContent === 'Resumo da conferência' && getComputedStyle(e).color === 'rgb(31, 111, 67)'), papel: document.querySelector('.dc-area').textContent }; });
  diz('abre e mostra o texto', /Formulário de conferência/.test(r.tx)); diz('as células dentro de controle aparecem', /Mamão formosa/.test(r.tx) && /L-2207/.test(r.tx) && /128/.test(r.tx) && r.cels[0] === 9, JSON.stringify(r.cels)); diz('a linha dentro de controle aparece', /Acerola/.test(r.tx)); diz('o controle de bloco sai com a cor e a tabela dele', r.verde && r.cels[1] === 3); diz('o número da página do controle aparece no rodapé', /página 1/.test(r.papel)); await foto('internet');
});
await passo('escrever na célula do controle', async () => {
  const c = p.locator('.dc-texto td', { hasText: 'Mamão formosa' }).first(); if (CEL) await c.tap(); else await c.click(); await p.keyboard.press('End'); await p.keyboard.type(' orgânico'); await p.waitForTimeout(500);
  diz('escreveu na célula', /Mamão formosa orgânico/.test(await p.locator('.dc-texto').innerText()));
  if (CEL) return; const z = await salvar(), x = await z.texto('word/document.xml'); diz('o Word salvo tem o texto novo dentro do mesmo controle', /<w:alias w:val="Produto"\/>[\s\S]{0,200}<w:tc>[\s\S]{0,300}orgânico/.test(x)); diz('os cinco controles continuam', (x.match(/<w:sdt>/g) || []).length === 5, (x.match(/<w:sdt>/g) || []).length);
});
await passo('Word antigo em VML', async () => {
  await abrir(A('amostra-word-vml.docx'), '.dc-texto .dc-p', 2000);
  const r = await p.evaluate(() => { const t = document.querySelector('.dc-texto'), im = [...t.querySelectorAll('img')].filter((i) => i.naturalWidth), cx = [...t.querySelectorAll('.dc-forma')].find((e) => /Aviso da colheita/.test(e.textContent)); return { tx: t.textContent, fotos: im.length, cx: cx && [getComputedStyle(cx).backgroundColor, Math.round(cx.offsetWidth)], grupo: t.querySelectorAll('.dc-grupo svg').length }; });
  diz('a caixa de texto aparece com a cor e o tamanho', r.cx && r.cx[0] === 'rgb(255, 244, 214)' && Math.abs(r.cx[1] - 240) < 3, JSON.stringify(r.cx)); diz('a foto em VML e a da caixa aparecem', r.fotos === 2, r.fotos); diz('o esquema em grupo aparece', r.grupo >= 3 && /Campo/.test(r.tx) && /Packing/.test(r.tx), r.grupo); diz('a legenda dentro da caixa da foto aparece', /Figura 1: fruta no ponto de colheita/.test(r.tx)); await foto('vml');
  if (CEL) return; await p.locator('.dc-texto .dc-p', { hasText: 'Convite da equipe' }).first().click(); await p.keyboard.press('Control+End'); await p.keyboard.type(' Até lá.'); const z = await salvar(), x = await z.texto('word/document.xml'), a = await lerZip(new Uint8Array(readFileSync(A('amostra-word-vml.docx')))).texto('word/document.xml');
  const vml = (s) => (s.match(/<w:pict>[\s\S]*?<\/w:pict>/g) || []).join(''); diz('o VML sai do jeito que veio', vml(x) === vml(a) && vml(x).length > 500); diz('só o parágrafo escrito mudou', x.replace('Fim do convite. Até lá.', 'Fim do convite.') === a, x.length - a.length);
});
await fim();
