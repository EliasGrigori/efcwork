/* Vértice Docs v0.6.302: cada aba do Excel com o zoom, o canto e a célula dela (no arquivo e ao reabrir), a aba aberta, e a altura da linha
   acompanhando o texto. Dados inventados. CEL=1: celular. */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { comecar } from './ferramentas/base.mjs';
import { lerQualquer } from '../src/planilha/xlsx/lerQualquer.js';
const { CEL, p, diz, passo, foto, ir, abrir, comando, fim } = await comecar(), w = (n) => p.waitForTimeout(n), ARQ = `/tmp/vista-altura${CEL ? '-c' : ''}.xlsx`;
execFileSync('python3', ['-I', '-c', `
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
wb=Workbook(); a=wb.active; a.title='Lotes'; a.column_dimensions['B'].width=22
a['A1']='Lote'; a['B1']='Observação'
a['A2']=1; a['B2']='Mel puro inventado, colhido de manhã, sem espuma e com boa cor'; a['B2'].alignment=Alignment(wrap_text=True)
a['A3']='Título grande'; a['A3'].font=Font(size=24)
a['A4']=2; a['B4']='curto'
for i in range(5,200): a.cell(i,1,i)
b=wb.create_sheet('Resumo'); [b.cell(i,1,i*2) for i in range(1,150)]
wb.active=1; wb.save('${ARQ}')`]);
const nomeCel = () => p.locator('input.pl-nome').first().inputValue(), tecla = async (...l) => { for (const t of l) await p.keyboard.press(t); await w(150); };
const baixar = async (cmd) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), comando(cmd)]), f = await d.path(); await w(500); const r = await lerQualquer(new Uint8Array(readFileSync(f)), {}); return r.conteudo; };
const abaDe = (c, n) => Object.values(c.abas).find((a) => a.nome === n), guia = (n) => p.locator('.pl-aba, [role=tab]', { hasText: n }).first().click();
await passo('abrir', async () => {
  await abrir(ARQ, '.pl-cv', 2500); await foto('1-aberta'); const c0 = await baixar('Salvar como Excel'); diz('abre na aba em que o Excel estava', c0.abas[c0.importado.ativa].nome === 'Resumo', c0.importado.ativa);
  await guia('Lotes'); await w(500); await foto('2-lotes'); const c = await baixar('Salvar como Excel'), a = abaDe(c, 'Lotes').alt || {}; diz('a linha com texto quebrado abre alta, sem a altura no arquivo', a[1] >= 60 && a[1] <= 100, JSON.stringify(a)); diz('a letra de 24 abre inteira', a[2] === 42, String(a[2])); diz('a linha comum fica na padrão', a[3] === undefined && a[0] === undefined);
});
await passo('acompanha o texto', async () => {
  await ir('B4'); await p.locator('.pl-cap').focus(); await comando('Quebrar Texto'); await w(300); let a = abaDe(await baixar('Salvar como Excel'), 'Lotes').alt; diz('texto curto com quebra não muda a linha', a[3] === undefined, JSON.stringify(a));
  await ir('B4'); await p.locator('.pl-cap').focus(); await p.keyboard.type('Agora uma observação comprida que não cabe numa linha só'); await tecla('Enter'); await w(400); await foto('3-cresceu'); a = abaDe(await baixar('Salvar como Excel'), 'Lotes').alt; diz('ao digitar, a linha cresce', a[3] >= 40, JSON.stringify(a));
  await tecla('Control+z'); await w(400); a = abaDe(await baixar('Salvar como Excel'), 'Lotes').alt; diz('Desfazer volta a altura junto', a[3] === undefined, JSON.stringify(a));
});
await passo('a vista de cada aba', async () => {
  await ir('C150'); await w(500); await p.locator('.pl-cap').focus(); await tecla('Shift+ArrowDown', 'Shift+ArrowRight'); await ir('C150'); await w(400);
  const c = await baixar('Salvar como Excel'), v = abaDe(c, 'Lotes').vistaXl || {}; diz('a célula escolhida e o canto vão no Excel', v.at === 'C150' && /^[A-Z]+\d{2,3}$/.test(v.tl || ''), JSON.stringify(v)); diz('a aba aberta vai no Excel', c.abas[c.importado.ativa || c.ordem[0]].nome === 'Lotes');
  const o = await baixar('Salvar como .ods'), y = abaDe(o, 'Lotes').vistaXl || {}; diz('e no .ods', y.at === 'C150' && y.tl === v.tl, JSON.stringify(y));
  await guia('Resumo'); await w(400); await ir('A5'); await w(300); await p.reload(); await p.waitForSelector('.pl-cv'); await w(2500); diz('ao reabrir, a aba volta na célula dela', (await nomeCel()) === 'A5', await nomeCel()); await guia('Lotes'); await w(600); await foto('4-reaberta'); diz('e a outra também', (await nomeCel()) === 'C150', await nomeCel());
  const d = abaDe(await baixar('Salvar como Excel'), 'Lotes').vistaXl; diz('no mesmo lugar da tela', d.tl === v.tl, JSON.stringify(d));
});
await fim();
