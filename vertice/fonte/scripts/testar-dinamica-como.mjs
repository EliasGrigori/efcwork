/* Vértice Docs v0.6.303: tabela dinâmica: Mostrar valores como, Mais contas e os valores em Linhas, e o arquivo do Excel. Dados inventados
   (amostra-dinamica.xlsx). CEL=1: celular. */
import { readFileSync } from 'node:fs';
import { comecar } from './ferramentas/base.mjs';
import { lerQualquer } from '../src/planilha/xlsx/lerQualquer.js';
const { CEL, p, diz, passo, foto, ir, valor, abrir, comando, fim } = await comecar(), w = (n) => p.waitForTimeout(n);
const campo = (n) => p.locator(`[data-din-campo="${n}"]`), z = (n) => p.locator(`[data-zona="${n}"]`), menu = async (n) => { await p.locator('.pl-menu-l button', { hasText: n }).last().click(); await w(350); }, abrirPainel = async () => { if (!await p.locator('[data-din-painel]').count()) { await comando('Tabela Dinâmica'); await w(600); } };
const fechar = async () => { if (CEL && await p.locator('[data-din-fechar]').count()) { await p.locator('[data-din-fechar]').click(); await w(300); } }, ler = async (l) => { await fechar(); const o = []; for (const k of l) { const v = await valor(k); o.push(v === 'vazia' ? '' : v); } return o; };
const abrirCampos = async () => { if (!await p.locator('[data-din-painel]').count()) { const b = p.locator('[data-din-abrir]'); if (await b.count()) await b.first().click(); await w(400); } };
const jeito = async (i, p2, cb, it) => { await abrirCampos(); await z('val').locator('.din-chip-n').nth(i).click(); await menu('Mostrar valores como'); await p.locator('[data-din-como]').selectOption(p2); if (cb) await p.locator('[data-din-como-campo]').selectOption({ label: cb }); if (it) await p.locator('[data-din-como-item]').selectOption({ label: it }); await foto('janela-' + p2); await p.locator('[data-din-como-ok]').click(); await w(500); };
await passo('montar', async () => { await abrir('testes/amostras/amostra-dinamica.xlsx', '.pl-cv', 2500); await comando('Tabela Dinâmica'); await p.waitForSelector('[data-din-painel]'); await campo('Produto').click(); await campo('Peso (kg)').click(); await w(400); diz('a tabela nasce', (await ler(['B1']))[0] === 'Soma de Peso (kg)', (await ler(['B1']))[0]); });
const num = (t) => +String(t).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.'); let base;
await passo('jeitos', async () => {
  base = (await ler(['B2', 'B3', 'B4'])).map(num);
  await jeito(0, 'dif', 'Produto', '(anterior)'); let v = await ler(['B1', 'B2', 'B3']); diz('diferença do anterior', /diferença/.test(v[0]) && v[1] === '' && Math.abs(num(v[2]) - (base[1] - base[0])) < 0.01, JSON.stringify([base, v]));
  await jeito(0, 'acum', 'Produto'); v = await ler(['B2', 'B3']); diz('soma acumulada', num(v[0]) === base[0] && Math.abs(num(v[1]) - base[0] - base[1]) < 0.01, JSON.stringify(v)); await foto('acumulado');
  await jeito(0, 'ordd', 'Produto'); v = await ler(['B2', 'B3']); diz('posição do maior para o menor', num(v[0]) >= 1 && num(v[1]) >= 1 && v[0] !== v[1], JSON.stringify(v));
  await jeito(0, ''); diz('volta ao número', num((await ler(['B2']))[0]) === base[0]);
});
await passo('mais contas e valores em Linhas', async () => {
  await abrirCampos(); await z('val').locator('.din-chip-n').first().click(); await menu('Mais contas'); await foto('contas'); await menu('Contar Números'); diz('contar números', /^Contar Números de/.test((await ler(['B1']))[0])); await p.keyboard.press('Control+z'); await w(400);
  await abrirCampos(); await campo('Talhão').click(); await w(400); await abrirCampos(); await z('lin').locator('.din-chip-n').nth(1).click(); await menu('Passar para Valores'); await abrirCampos(); diz('com dois valores aparece "Valores" em Colunas', await p.locator('[data-din-sigma="col"]').count() === 1); await foto('sigma');
  await p.locator('[data-din-sigma] .din-chip-n').click(); await menu('Um embaixo do outro'); await w(300); await foto('em-linhas'); const v = await ler(['A1', 'A2', 'A3', 'A4', 'B3']); diz('os valores ficam um embaixo do outro', /Valores$/.test(v[0]) && v[2] === 'Soma de Peso (kg)' && num(v[4]) === base[0], JSON.stringify(v));
});
await passo('no Excel', async () => {
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), comando('Salvar como Excel')]), r = (await lerQualquer(new Uint8Array(readFileSync(await d.path())), {})).conteudo, q = Object.values(r.abas).find((x) => x.din); diz('o arquivo volta com os valores em Linhas, igual', q && q.din.op.vl === 1 && q.din.xl.igual === 1, JSON.stringify(q && q.din.op));
});
await fim();
