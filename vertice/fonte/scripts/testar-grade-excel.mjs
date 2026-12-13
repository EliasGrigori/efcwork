/* Vértice Docs — v0.6.192 (etapa 0.8.8, R51): grade e seleção como no Excel 365, com a cor do Vértice.
   Confere pelos pontos do desenho da grade: fundo branco no tema claro, cabeçalhos cinza, o cabeçalho da seleção
   com a cor do Vértice e o traço, coluna inteira com o cabeçalho mais forte, a ativa sem moldura fina dentro da
   seleção, a alcinha quadrada com a moldura branca, e no tema escuro a folha branca com a cor do Vértice (não o azul).
   Uso: node scripts/testar-grade-excel.mjs <endereço>. Dados inventados. Na v0.6.191 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 220)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const perto = (a, b, tol = 6) => a.every((x, i) => Math.abs(x - b[i]) <= tol);
const neutro = (a) => Math.max(...a) - Math.min(...a) <= 4;
/* a 100%: cabeçalho das linhas com 30 px, dos títulos com 24 px; coluna 80 px; linha 22 px */
const X = (c) => 30 + 80 * c, Y = (l) => 24 + 22 * l;

async function rodada(tema) {
  const { ctx, page: p } = await abrirSemeado(nav, BASE, { w: 1366, h: 800, tema });
  await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
  const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(350); };
  const px = (x, y) => p.evaluate(([x, y]) => { const cv = document.querySelector('.pl-cv'); const k = cv.width / cv.getBoundingClientRect().width; return [...cv.getContext('2d').getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data].slice(0, 3); }, [x, y]);
  const corSel = async () => { await ir('B2:C4'); return px(X(1) + 40, Y(4) - 1); };
  const n = tema === 'claro' ? 'Tema claro' : 'Tema escuro';

  await caso(`${n} · a folha é branca e o cabeçalho é cinza (sem cor)`, async () => {
    await ir('A1');
    const f = await px(X(4) + 40, Y(6) + 11), cab = await px(X(5) + 10, 6), cabL = await px(6, Y(7) + 4);
    certo(perto(f, [255, 255, 255], 1), 'fundo da célula vazia: ' + f);
    certo(neutro(cab) && cab[0] > 225 && cab[0] < 250, 'cabeçalho das colunas: ' + cab);
    certo(neutro(cabL) && cabL[0] > 225 && cabL[0] < 250, 'cabeçalho das linhas: ' + cabL);
  });
  await caso(`${n} · a seleção usa a cor do Vértice (não o azul do Excel nem o do navegador)`, async () => {
    const s = await corSel();
    certo(!perto(s, [26, 115, 232], 30), 'borda da seleção: ' + s);
    certo(!neutro(s), 'a borda tem cor: ' + s);
  });
  await caso(`${n} · o cabeçalho da seleção fica pintado com o traço da cor da seleção`, async () => {
    await ir('B2:C4');
    const cabB = await px(X(1) + 10, 6), cabE = await px(X(5) + 10, 6), traco = await px(X(1) + 40, 22);
    certo(!perto(cabB, cabE, 3), `B (${cabB}) diferente de F (${cabE})`);
    const s = await px(X(1) + 40, Y(4) - 1);
    certo(perto(traco, s, 20), `traço embaixo de B (${traco}) na cor da seleção (${s})`);
  });
  await caso(`${n} · coluna inteira: o cabeçalho fica mais forte que o de uma parte`, async () => {
    await ir('B2:B4'); const parte = await px(X(1) + 10, 6);
    await ir('B:B'); const inteira = await px(X(1) + 10, 6);
    certo(inteira.reduce((a, b) => a + b) < parte.reduce((a, b) => a + b) - 15, `inteira ${inteira} mais forte que parte ${parte}`);
  });
  await caso(`${n} · a ativa dentro da seleção não tem moldura fina (como no Excel)`, async () => {
    await ir('B2:C4');
    const dentro = await px(X(1) + 3, Y(1) + 11);
    certo(perto(dentro, [255, 255, 255], 2), 'perto da borda de dentro da ativa B2: ' + dentro);
  });
  await caso(`${n} · a alcinha quadrada no canto tem moldura branca`, async () => {
    await ir('B2:C4');
    const s = await px(X(3) - 1, Y(4) - 1), anel = await px(X(3) - 5, Y(4) - 5);
    certo(!neutro(s), 'meio da alcinha na cor da seleção: ' + s);
    certo(perto(anel, [255, 255, 255], 3), 'moldura branca em volta: ' + anel);
  });
  await ctx.close();
}

await rodada('claro');
await rodada('escuro');
await nav.close();
console.log(`Grade como no Excel (v0.6.192): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
