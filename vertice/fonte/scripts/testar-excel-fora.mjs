/* Vértice Docs v0.6.292: o que ainda ficava de fora do Excel. Filtro de datas por ano e mês, duas condições, cor; cabeçalho com logotipo,
   letra e primeira página diferente; área de impressão com partes; plano de fundo; nome que só vale numa aba. Dados inventados. */
import { writeFileSync, readFileSync } from 'node:fs';
import { comecar } from './ferramentas/base.mjs';
import { gravarXlsx } from '../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../src/planilha/xlsx/ler.js';
import { planilhaVazia } from '../src/planilha/modelo.js';
import { Motor } from '../src/planilha/motor.js';
const { CEL, p, diz, passo, foto, abrir, comando, fim } = await comecar();
const c = planilhaVazia(), id = c.ordem[0], a = c.abas[id], D = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5);
a.nome = 'Coletas'; c.estilos = [{}, { nf: 'dd/mm/yyyy' }, { fundo: '#ffeb9c' }, { b: true, fundo: '#dbe9ee' }];
a.cel = { A1: { v: 'Data', s: 3 }, B1: { v: 'Cloro', s: 3 }, C1: { v: 'Ponto', s: 3 } }; let l = 2; for (const [y, m] of [[2025, 11], [2025, 12], [2026, 1], [2026, 2], [2026, 3]]) for (const d of [3, 12, 21]) { a.cel['A' + l] = { v: D(y, m, d), s: 1 }; a.cel['B' + l] = { v: l * 0.25, ...(l % 4 === 0 ? { s: 2 } : {}) }; a.cel['C' + l] = { v: l % 2 ? 'Poço' : 'Caixa' }; l++; }
a.cel.E1 = { f: 'Meta*2' }; a.fil = { fx: 'A1:C16', cr: {} }; a.larg = { 0: 110 };
c.abas.b = { id: 'b', nome: 'Outra', cel: { A1: { v: 50 }, E1: { f: 'Meta*2' } } }; c.ordem.push('b'); c.seq = 9; a.cel.G1 = { v: 10 }; c.nomes = { meta: { n: 'Meta', ref: 'Coletas!$G$1' }, 'meta@b': { n: 'Meta', ref: 'Outra!$A$1', loc: 'b' } };
const arq = '/tmp/excel-fora.xlsx'; writeFileSync(arq, (await gravarXlsx(c, new Motor(c))).bytes);
writeFileSync('/tmp/logo.png', Buffer.from(await p.evaluate(() => { const x = document.createElement('canvas'); x.width = 240; x.height = 80; const g = x.getContext('2d'); g.fillStyle = '#0f6e8c'; g.fillRect(0, 0, 240, 80); g.fillStyle = '#fff'; g.font = 'bold 44px sans-serif'; g.fillText('SÍTIO', 40, 55); return x.toDataURL('image/png').split(',')[1]; }), 'base64'));
await abrir(arq, '.pl-cv'); await p.waitForTimeout(700);
const menu = async (cc) => { await p.locator(`[data-seta-filtro="${cc}"]`).dispatchEvent('pointerdown'); await p.waitForSelector('[data-filtro-menu]'); await p.waitForTimeout(150); };
const aviso = async () => ((await p.locator('.toast').allInnerTexts()).join(' | '));
const salvo = async () => { let b; await p.locator('.tab:has-text("Arquivo")').first().click(); await p.waitForTimeout(300); const e = p.waitForEvent('download', { timeout: 20000 }); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); b = await e; const bytes = new Uint8Array(readFileSync(await b.path())); await p.keyboard.press('Escape'); await p.waitForTimeout(200); return lerXlsx(bytes); };
await passo('datas por ano e mês', async () => {
  await menu(0); diz('a lista vem por ano e mês', await p.locator('[data-filtro-data="2026"]').count() === 1 && await p.locator('[data-filtro-data="2026-02"]').count() === 1); await foto('1-datas');
  await p.locator('[data-filtro-tudo]').uncheck(); await p.locator('[data-filtro-data="2026-02"] .pl-fdata-l input').first().check(); diz('marcar o mês marca os dias; o ano fica pela metade', await p.locator('[data-filtro-data="2026-02"] .pl-fdata-d input:checked').count() === 3 && await p.locator('[data-filtro-data="2026"] > .pl-fdata-l input').evaluate((e) => e.indeterminate));
  await p.click('[data-filtro-ok]'); await p.waitForTimeout(500); const t = await aviso(); diz('só o mês aparece', /3 de 15/.test(t), t);
  await menu(0); diz('reaberto, o mês continua marcado', await p.locator('[data-filtro-v]:checked').count() === 3); await p.locator('[data-filtro-limpar]').click(); await p.waitForTimeout(300);
});
await passo('duas condições', async () => {
  await menu(1); await p.click('[data-filtro-condicoes]'); await p.locator('[data-filtro-cond="a"]').fill('1'); await p.click('[data-filtro-duas]'); diz('sem a segunda, não aplica', await p.locator('[data-filtro-cond-ok]').isDisabled());
  await p.locator('[data-filtro-op="2"]').selectOption('<'); await p.locator('[data-filtro-cond="a2"]').fill('2'); await foto('2-duas'); await p.click('[data-filtro-cond-ok]'); await p.waitForTimeout(500); const t = await aviso(); diz('maior que 1 e menor que 2', /3 de 15/.test(t), t);
  await menu(1); diz('a frase mostra as duas', /É maior que 1 e é menor que 2/.test(await p.locator('[data-filtro-atual]').innerText())); await p.click('[data-filtro-eou="Ou"]'); await p.click('[data-filtro-cond-ok]'); await p.waitForTimeout(500); diz('com "ou", todas', /15 de 15/.test(await aviso())); await menu(1); await p.locator('[data-filtro-limpar]').click(); await p.waitForTimeout(300);
  await menu(1); await p.locator('[data-filtro-cor="fundo:#ffeb9c"]').click(); await p.waitForTimeout(500); diz('pela cor', /4 de 15/.test(await aviso()), await aviso());
});
await passo('nome que só vale na aba', async () => {
  const v = await salvo(), n = v.conteudo; diz('o filtro por cor vai no Excel', JSON.stringify(n.abas[n.ordem[0]].fil.cr) === JSON.stringify({ 1: { k: 'cor', fundo: '#ffeb9c' } }), JSON.stringify(n.abas[n.ordem[0]].fil.cr)); diz('cada aba usa a Meta dela', new Motor(n).valor(n.ordem[0], 0, 4) === 20 && new Motor(n).valor(n.ordem[1], 0, 4) === 100); diz('nada de fora', !v.relatorio.fora.length, JSON.stringify(v.relatorio.fora));
  await comando('Gerenciador de Nomes'); await p.waitForSelector('.pl-tab-nomes'); diz('o Gerenciador diz onde o nome vale', /só em Outra/.test(await p.locator('.pl-tab-nomes').innerText())); await foto('3-nomes'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
});
await passo('imprimir', async () => {
  await comando('Imprimir'); await p.waitForSelector('[data-imprimir-janela]'); await p.locator('[data-imp-area]').fill('A1:C10;E1:G2'); await p.waitForTimeout(300); diz('duas partes, duas páginas', /2 páginas/.test(await p.locator('.imp-jan').innerText()));
  await p.locator('[data-imp-cr="cabe"]').fill('Relatório de água'); await p.locator('[data-imp-letra="b"]').click(); await p.locator('select[data-imp-letra="tam"]').selectOption('14'); await p.locator('[data-imp-cr="cabd"]').focus(); await p.setInputFiles('[data-imp-figura-arq]', '/tmp/logo.png'); await p.waitForSelector('[data-imp-figura-tem]');
  diz('o campo mostra a imagem', await p.locator('[data-imp-cr="cabd"]').inputValue() === '&[Imagem]'); await p.locator('[data-imp-sec="cabecalho"]').scrollIntoViewIfNeeded(); await foto('4-cabecalho');
  const folha = () => p.locator('.imp-svg').innerHTML(); let s = await folha(); diz('a prévia tem o logotipo e o negrito', /<image /.test(s) && /font-size="14" font-weight="700"[^>]*>Relatório de água/.test(s), s.slice(0, 200));
  await p.locator('[data-imp-dif="1"]').check(); await p.waitForTimeout(200); s = await folha(); diz('primeira página diferente: capa vazia', !/<image /.test(s)); await p.locator('[data-imp-cr="cabc"]').fill('Capa'); await p.locator('[data-imp-num1]').fill('7'); await p.waitForTimeout(200); diz('o texto da capa', /Capa/.test(await folha())); await foto('5-primeira');
  await p.locator('[data-imp-dif="P"]').check(); await p.locator('[data-imp-quais="P"]').click(); await p.locator('[data-imp-cr="rode"]').fill('par'); await p.waitForTimeout(150); await p.locator('[data-imp-salvar]').click(); await p.waitForTimeout(400);
  const v = await salvo(), m = v.conteudo.abas[v.conteudo.ordem[0]].imp; diz('tudo volta do Excel', m.area === 'A1:C10;E1:G2' && m.cab.e === 'Relatório de água' && /Bold/.test(m.cab.x.e) && m.cab.img.d.w > 10 && m.cab1.c === 'Capa' && m.rodP.e === 'par' && m.num1 === 7, JSON.stringify(m).slice(0, 300));
});
await passo('plano de fundo', async () => {
  const t = p.locator('.pl-aba:has-text("Coletas"), [data-aba]:has-text("Coletas")').first(); if (CEL) { await t.dispatchEvent('contextmenu'); } else await t.click({ button: 'right' }); await p.waitForTimeout(200);
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }), p.locator('.menu :text("Plano de fundo…"), [role="menu"] :text("Plano de fundo…")').first().click()]); await fc.setFiles('/tmp/logo.png'); await p.waitForTimeout(900); await foto('6-fundo');
  const v = await salvo(); diz('o plano de fundo vai e volta', !!v.conteudo.abas[v.conteudo.ordem[0]].fig, Object.keys(v.conteudo.abas[v.conteudo.ordem[0]]).join());
});
await fim();
