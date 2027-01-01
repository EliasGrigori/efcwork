/* v0.6.318: o SmartArt do Excel aparece na planilha, muda de lugar e volta no arquivo. CEL=1 no celular. */
import { readFileSync } from 'node:fs'; import { comecar } from './ferramentas/base.mjs'; import { lerZip } from '../src/planilha/xlsx/zip.js';
const { CEL, p, diz, passo, abrir, comando, foto, fim, erros } = await comecar(), w = (n) => p.waitForTimeout(n); await abrir('testes/amostras/amostra-smartart.xlsx', '.pl-cv', 1800);
await passo('aparece', async () => { const t = await p.evaluate(() => [...document.querySelectorAll('.pl-obj svg, .pl-forma svg, [data-obj] svg')].map((s) => s.textContent).join('|')); diz('os textos do SmartArt estão na tela', /Colher/.test(t) && (CEL || /Gerente/.test(t)), t.slice(0, 200)); diz('não diz mais que o SmartArt não aparece', !/SmartArt/.test((await p.locator('.toast').allInnerTexts()).join(' '))); await w(300); await foto('smartart'); });
if (!CEL) await passo('mover e salvar', async () => {
  const b = await p.locator('.pl-cv').boundingBox(); await p.mouse.move(b.x + 220, b.y + 120); await p.mouse.down(); await p.mouse.move(b.x + 260, b.y + 160, { steps: 6 }); await p.mouse.up(); await w(500); await foto('smartart-movido');
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), comando('Baixar como Excel')]); const z = lerZip(new Uint8Array(readFileSync(await d.path()))), x = await z.texto('xl/drawings/drawing1.xml'); diz('voltam os quatro SmartArts', (x.match(/<dgm:relIds\b/g) || []).length === 4, String((x.match(/<dgm:relIds\b/g) || []).length)); diz('sem marca no arquivo', !/efcsa/.test(x));
});
diz('sem erro na página', !erros.length, erros.join(' | ').slice(0, 300)); await fim();
