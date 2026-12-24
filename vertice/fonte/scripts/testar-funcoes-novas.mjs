/* v0.6.238: as funções do Excel que faltavam, na tela: digitar com ajuda, derramar, LAMBDA como nome da planilha, janela Inserir função, INFODADOSTABELADINÂMICA e
   ida e volta no Excel. Dados inventados (amostra-dinamica.xlsx).   Uso: node scripts/_rodar.mjs testar-funcoes-novas   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'fn-'));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const soltar = async (arq, nome) => { await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]); await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); };
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(120); };
const por = async (e, t) => { await ir(e); await p.keyboard.type(t); await p.keyboard.press('Enter'); await p.waitForTimeout(250); };
const valor = async (e) => { await ir(e); return p.evaluate(() => { const r = document.querySelector('[data-barra-valor]'); return r ? r.innerText : null; }); };
const ver = async (e) => { await ir(e); await p.keyboard.press('Control+c'); await p.waitForTimeout(150); return (await p.evaluate(() => navigator.clipboard.readText().catch(() => null))); }; void valor;
await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
await soltar(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url), 'Colheitas.xlsx');
await p.locator('.pl-aba', { hasText: 'Colheitas' }).first().click();
await passo('digitar', async () => {
  await ir('K1'); await p.keyboard.type('=PGT'); await p.waitForTimeout(250); await foto('ajuda-pgto'); diz('ao digitar =PGT, a ajuda mostra o PGTO', /PGTO/.test(await p.locator('body').innerText()) && /prestação/i.test(await p.locator('body').innerText()));
  diz('a caixa de ajuda cabe na tela perto da borda', await p.evaluate(() => { const r = document.querySelector('.pl-ajuda').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), innerWidth]; }).then((v) => (v[1] <= v[2] && v[0] >= 0 ? true : console.log(v))));
  await p.keyboard.type('O(1%;24;-10000)'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); diz('PGTO(1%;24;-10000) = 470,73', /470,73/.test(await ver('K1')), await ver('K1'));
  await por('K2', '=DIVIDIRTEXTO("TRE-2026-0007";"-")'); diz('DIVIDIRTEXTO derrama em três células', (await ver('K2')).trim() === 'TRE' && (await ver('M2')).trim() === '0007', await ver('K2') + '|' + await ver('M2'));
  await por('K3', '=PREVISÃO.LINEAR(5;{10;20;30;40};{1;2;3;4})'); diz('PREVISÃO.LINEAR = 50', (await ver('K3')).trim() === '50', await ver('K3'));
  await por('K4', '=inclinacao({10;20;30};{1;2;3})'); await ir('K4'); diz('sem acento e minúscula também vale, e a barra mostra INCLINAÇÃO', /INCLINAÇÃO/.test(await p.locator('.pl-fx-campo').innerText()), await p.locator('.pl-fx-campo').innerText());
});
await passo('lambda', async () => {
  await ir('K6'); await p.locator('.tabs .tab:has-text("Fórmulas")').first().click(); await p.locator('.ribbon').getByText('Definir Nome', { exact: false }).first().click(); await p.waitForTimeout(300); if (await p.locator('.pl-menu-l button').count()) await p.locator('.pl-menu-l button').first().click(); await p.waitForTimeout(200);
  const c = p.locator('.janela input').last(); await c.fill('Caixas = LAMBDA(kg;ARREDONDAR.PARA.CIMA(kg/22;0))'); await foto('nome-lambda'); await p.locator('.janela .btn.primary').last().click(); await p.waitForTimeout(300);
  await por('K6', '=Caixas(100)'); diz('LAMBDA com nome vira função da planilha: Caixas(100) = 5', (await ver('K6')).trim() === '5', await ver('K6')); await foto('lambda');
});
await passo('janela', async () => {
  await ir('K8'); await p.locator('.tabs .tab:has-text("Fórmulas")').first().click(); await p.locator('[data-menu="fnMais"], [data-cmd="fnMais"]').first().click().catch(async () => { await p.locator('.ribbon').getByText('Mais Funções').first().click(); }); await p.waitForTimeout(300); await foto('mais-funcoes'); diz('Mais Funções traz Financeira, Engenharia e Banco de dados', await p.evaluate(() => ['Financeira', 'Engenharia', 'Banco de dados'].every((t) => document.body.innerText.toLowerCase().includes(t.toLowerCase()))));
  await p.keyboard.press('Escape'); await p.locator('.ribbon [data-cmd="formula.inserir"], .ribbon [data-cmd="inserir.funcao"]').first().click(); await p.waitForSelector('.pl-jfun'); await p.locator('.pl-jfun .chipb', { hasText: 'Financeira' }).click(); await foto('janela-financeira'); diz('janela Inserir função: a gaveta Financeira tem 55 funções', await p.locator('.pl-jfun-l li button').count() === 55, String(await p.locator('.pl-jfun-l li button').count()));
  await p.locator('.pl-jfun-q').fill('prestação'); diz('procurar por "prestação" acha o PGTO', /PGTO/.test(await p.locator('.pl-jfun-l').innerText())); await p.keyboard.press('Escape');
});
await passo('dinâmica', async () => {
  await p.keyboard.press('Escape'); await ir('C20'); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForSelector('[data-din-painel]'); for (const n of ['Talhão', 'Peso (kg)']) { await p.locator(`[data-din-campo="${n}"]`).click(); await p.waitForTimeout(250); }
  const b2 = (await ver('B2')).trim(); await por('F2', '=INFODADOSTABELADINÂMICA("Peso (kg)";A1;"Talhão";"Talhão 1")'); await por('F3', '=INFODADOSTABELADINÂMICA("Peso (kg)";A1;"Talhão";"Talhão 99")'); const f2 = (await ver('F2')).trim(); diz('INFODADOSTABELADINÂMICA lê o Talhão 1', f2 && f2.replace(/\D/g, '') === b2.replace(/\D/g, ''), f2 + ' x ' + b2); diz('item que não existe dá #REF!', (await ver('F3')).trim() === '#REF!', await ver('F3')); await foto('info-dinamica');
});
await passo('excel', async () => {
  await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.ribbon [data-cmd="arquivo.exportarExcel"]').first().click().then(async () => { await p.waitForTimeout(500); const b = p.locator('.janela .btn.primary'); if (await b.count()) await b.last().click(); })]); const arq = join(tmp, 's.xlsx'); await d.saveAs(arq);
  const r = execFileSync('python3', ['-c', `import openpyxl,sys
w=openpyxl.load_workbook(sys.argv[1]); s=w['Colheitas']; g=lambda c:(getattr(s[c].value,'text',s[c].value))
print(g('K1'),g('K2'),g('K6'),w.defined_names['Caixas'].value,sep='\\n')`, arq]).toString().trim().split('\n');
  diz('no Excel: PMT, _xlfn.TEXTSPLIT, Caixas(100) e o nome com _xlfn.LAMBDA(_xlpm.kg...)', r[0] === '=PMT(1%,24,-10000)' && /_xlfn\.TEXTSPLIT/.test(r[1]) && r[2] === '=Caixas(100)' && r[3] === '_xlfn.LAMBDA(_xlpm.kg,ROUNDUP(_xlpm.kg/22,0))', JSON.stringify(r));
  await p.goto(BASE + '#/'); await p.waitForTimeout(500); await soltar(arq, 'Volta.xlsx'); await p.locator('.pl-aba', { hasText: 'Colheitas' }).first().click(); diz('abrir de novo: Caixas continua calculando', (await ver('K6')).trim() === '5', await ver('K6')); await por('K7', '=Caixas(23)'); diz('e uma nova conta com ela também', (await ver('K7')).trim() === '2', await ver('K7'));
});
diz('console sem erros', !erros.length, erros.slice(0, 2).join(' | '));
await nav.close(); console.log(`testar-funcoes-novas: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
