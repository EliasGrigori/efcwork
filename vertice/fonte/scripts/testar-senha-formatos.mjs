/* v0.6.252: abrir com senha .xls, .ods (AES, Blowfish e o do LibreOffice novo) e .doc; o Word antigo (.doc) sem senha; e a senha no Comparar,
   Ver Lado a Lado, Texto de Arquivo e Mala Direta. Amostras em testes/amostras/senha (dados inventados, senha "teste"). CEL=1 no celular.
   Uso: node scripts/_rodar.mjs testar-senha-formatos */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, AM = new URL('../testes/amostras/senha/', import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), 'sf-'));
execFileSync('python3', ['-c', `import docx,openpyxl,msoffcrypto,sys
T=sys.argv[1]
for n,t in [('A','Texto do original.'),('B','Texto do revisado agora.')]:
  d=docx.Document(); d.add_paragraph(t); d.save(T+'/'+n+'.docx')
w=openpyxl.Workbook(); s=w.active; s.append(['Nome','Cidade']); s.append(['Pessoa Um','Cidade A']); s.append(['Pessoa Dois','Cidade B']); w.save(T+'/L.xlsx')
for n in ['A.docx','B.docx','L.xlsx']:
  o=msoffcrypto.OfficeFile(open(T+'/'+n,'rb')); o.encrypt('teste',open(T+'/F'+n,'wb'))`, tmp]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : { w: 1366, h: 820 }) }); p.setDefaultTimeout(12000);
await ctx.addInitScript((c) => { if (c) globalThis.EFC_CEL_ABAS = true; }, CEL); await p.goto(BASE + '#/inicio'); await p.reload(); await p.waitForTimeout(800);
const espera = (n) => p.waitForTimeout(n), foto = async (n) => { if (FOTOS) { await espera(350); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } }, passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, 2).join(' ')); await foto('falha'); await p.keyboard.press('Escape').catch(() => {}); } };
const soltar = (arq, nome) => p.evaluate(([b2, n2]) => { const s = atob(b2), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n2)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]);
const inicio = async () => { await p.goto(BASE + '#/inicio'); await espera(500); }, senha = async (s) => { await p.waitForSelector('[data-arq-senha]'); await p.fill('[data-arq-senha]', s); await p.keyboard.press('Enter'); };
const abaF = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(250); }, mostra = async (sel) => { const l = p.locator(sel).first(); if (!(await l.isVisible().catch(() => false))) { const m = p.locator('.ribbon [data-mais], .ribbon .rb-mais').first(); if (await m.isVisible().catch(() => false)) { await m.click(); await espera(250); } } await l.scrollIntoViewIfNeeded().catch(() => {}); return l; };
const cmd = async (a, id) => { await abaF(a); await (await mostra(`[data-cmd="${id}"]`)).click(); await espera(300); }, menu = async (a, m, id) => { await abaF(a); await (await mostra(`[data-menu-faixa="${m}"]`)).click(); await espera(250); await p.locator(`.rb-lista [data-cmd="${id}"], .rb-lista-it[data-cmd="${id}"]`).last().click(); await espera(300); };
const barra = async (e) => { const cx = p.locator('.pl-nome'); await cx.fill(e); await cx.press('Enter'); await espera(250); return (await p.evaluate(() => (document.querySelector('.pl-fx-campo') || {}).innerText || (document.querySelector('.pl-fx input:not(.pl-nome)') || {}).value || '')).replace(/‹[^›]*›/g, '').trim(); };

for (const [arq, nome, oque] of [['planilha-rc4.xls', 'Colheita antiga.xls', 'Excel antigo (.xls)'], ['planilha-aes.ods', 'Colheita.ods', 'LibreOffice (.ods)'], ['planilha-blowfish.ods', 'Colheita OpenOffice.ods', 'OpenOffice (.ods)'], ['planilha-argon2.ods', 'Colheita nova.ods', 'LibreOffice novo (.ods)']]) await passo(oque, async () => {
  await inicio(); await soltar(AM + arq, nome); await senha('errada'); await p.waitForSelector('[data-senha-arquivo] .rg-erro'); const er = await p.locator('[data-senha-arquivo] .rg-erro').textContent(); if (arq === 'planilha-rc4.xls') await foto('senha-xls'); await senha('teste'); await p.locator('[data-excel-abrir]').click({ timeout: 30000 }); await p.waitForSelector('.pl-cv'); await espera(500);
  diz(`${oque}: a errada avisa e a certa abre com as contas`, /Senha errada/.test(er) && /SOMA\(B2:B4\)/.test(await barra('B5')), er); if (arq === 'planilha-rc4.xls') await foto('xls-aberto');
});
await passo('Word antigo', async () => {
  await inicio(); await soltar(AM + 'documento-antigo.doc', 'Relatório antigo.doc'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(700); const h = await p.locator('.dc-texto').first().innerHTML(); diz('Word antigo (.doc) abre com título, lista, tabela e foto', /Relatório de inspeção do pomar/.test(h) && /<table/.test(h) && /<img|<svg|<image/.test(h) && /Amostra de solo/.test(h)); await foto('doc-aberto');
  await inicio(); await soltar(AM + 'documento-rc4.doc', 'Relatório fechado.doc'); await senha('nada'); await p.waitForSelector('[data-senha-arquivo] .rg-erro'); await foto('senha-doc'); await senha('teste'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600); diz('Word antigo com senha abre com a certa', /Relatório de inspeção do pomar/.test(await p.locator('.dc-texto').first().textContent()));
});
await passo('Comparar', async () => {
  await menu('Revisão', 'compararDoc', 'revisao.comparar'); await p.waitForSelector('[data-janela-comparar]'); for (const [q, f] of [['original', 'FA.docx'], ['revisado', 'FB.docx']]) { await p.selectOption(`[data-campo="${q}-tipo"]`, 'arquivo'); await p.setInputFiles(`[data-campo="${q}-arquivo"]`, join(tmp, f)); } await p.locator('[data-comparar-ok], [data-janela-comparar] ~ * .btn.primary, .janela .btn.primary').last().click();
  await p.waitForSelector('[data-arq-senha]'); const n1 = await p.locator('[data-senha-arquivo]').textContent(); await foto('comparar-senha'); await senha('teste'); await p.waitForFunction(() => /FB\.docx/.test((document.querySelector('[data-senha-arquivo]') || {}).textContent || '')); await senha('teste'); await p.waitForFunction(() => /revisado agora/.test((document.querySelector('.dc-texto') || {}).textContent || '')); diz('Comparar pergunta a senha de cada arquivo e mostra as diferenças', /FA\.docx/.test(n1) && /original/.test(await p.locator('.dc-texto').first().textContent())); await foto('comparado');
});
await passo('Texto de Arquivo', async () => {
  await abaF('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), (async () => { const b = p.locator('[data-cmd="inserir.textoArquivo"]').first(); if (await b.count() && await b.isVisible()) await b.click(); else { for (const m of await p.locator('.ribbon [data-menu-faixa]').all()) { await m.click().catch(() => {}); await espera(150); const q = p.locator('.rb-lista [data-cmd="inserir.textoArquivo"]'); if (await q.count()) { await q.last().click(); return; } await p.keyboard.press('Escape'); } } })()]);
  await fc.setFiles(join(tmp, 'FA.docx')); await senha('teste'); await espera(700); diz('Texto de Arquivo com senha entra no documento', /Texto do original\./.test(await p.locator('.dc-texto').first().textContent()));
});
await passo('Mala Direta', async () => {
  await menu('Correspondências', 'destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-mm-arquivo]'); await p.setInputFiles('[data-mm-input]', join(tmp, 'FL.xlsx')); await foto('mala-senha'); await senha('teste'); await p.waitForFunction(() => /Pessoa Um/.test(document.body.innerText)); await foto('mala-lista'); diz('Mala Direta pergunta a senha e lê a lista', true); await p.keyboard.press('Escape'); await espera(300);
  await menu('Correspondências', 'destinatariosMalaDoc', 'mala.usarLista'); await p.setInputFiles('[data-mm-input]', AM + 'planilha-rc4.xls'); await senha('teste'); await p.waitForFunction(() => /T-01/.test(document.body.innerText)); diz('e aceita o .xls com senha', true); await p.keyboard.press('Escape');
});
diz('nenhum erro na tela', !erros.length, erros.join(' | ')); console.log(`testar-senha-formatos${CEL ? ' (celular)' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
