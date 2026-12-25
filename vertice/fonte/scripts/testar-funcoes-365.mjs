/* v0.6.244: AGRUPARPOR, PIVOTAR, REGEX, IMAGEM e o botão Financeira, na tela. PC e, com CEL=1 (testar-funcoes-365-cel), celular. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-funcoes-365   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'f365-'));
const arq0 = join(tmp, 'Colheita.xlsx'); execFileSync('python3', ['-c', `import openpyxl,sys
w=openpyxl.Workbook(); s=w.active; s.title='Colheita'
for r in [['Setor','Fruta','Mês','Caixas','Etiqueta'],['Packing','Mamão','jan',10,'T12-A lote 7'],['Campo','Mamão','jan',5,'T3-B lote 18'],['Packing','Acerola','fev',7,'T4-A lote 9'],['Campo','Acerola','jan',3,'T21-C lote 40'],['Packing','Mamão','fev',4,'T8-A lote 2'],['Campo','Mamão','fev',6,'T5-B lote 11']]: s.append(r)
for c in s[1]: c.font=openpyxl.styles.Font(bold=True)
s.column_dimensions['E'].width=15; w.save(sys.argv[1])`, arq0]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(8000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const soltar = async (arq, nome) => { await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]); await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); };
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); }, barra = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim(); }, digitar = async (e, t) => { await ir(e); await p.locator('.pl-fx-campo').click(); await p.keyboard.press('Control+a'); await p.keyboard.type(t); await p.keyboard.press('Enter'); await p.waitForTimeout(350); };
const conta = async (f, q) => { await ir(f); await p.waitForTimeout(300); return (new RegExp(q + '[:\\s]*([\\d.,]+)').exec(await p.locator('body').innerText()) || [])[1] || ''; }, limpa = (x) => x.replace(/‹[^›]*›/g, '');
await soltar(arq0, 'Colheita.xlsx');
await passo('agrupar', async () => {
  await digitar('G2', '=AGRUPARPOR(A2:A7;D2:D7;SOMA)'); diz('a fórmula fica em português', await barra('G2') === '=AGRUPARPOR(A2:A7;D2:D7;SOMA)', await barra('G2')); { const v = await conta('H2:H4', 'Soma'); diz('o resultado se espalha: 14, 21 e o total 35', v === '70', v); }
  await digitar('K1', '=H4*2'); await digitar('L1', '=K1=70'); await digitar('G7', '=PIVOTAR(A2:A7;C2:C7;D2:D7;SOMA)'); await digitar('G13', '=AGRUPARPOR(B1:B7;D1:D7;EMPILHARH(SOMA;MÉDIA;PORCENTAGEMDE);3)'); await digitar('M1', '=SE(E(K1=70;J10=35);"certo";"ruim")'); await digitar('N1', '=MÍNIMO(K1;70)'); await ir('A1'); await foto('agrupar'); 
  await digitar('G20', '=SE(M1="certo";1;0)'); await digitar('G21', '=TEXTO(H4;"0")&"/"&TEXTO(J10;"0")'); diz('sem aviso de erro', !await p.locator('.pl-erro:visible').count());
});
await passo('regex', async () => { await digitar('F1', 'Lote'); await digitar('F2', '=REGEXEXTRACT(E2:E7;"[0-9]+$")'); await digitar('F9', '=REGEXREPLACE(E2;"^(T[0-9]+)-([A-Z]).*";"$2 do $1")'); await digitar('F10', '=REGEXTEST(E3;"lote 18")'); await digitar('F11', '=IMAGEM("https://exemplo.com.br/logo.png";"Logo da fazenda")'); { const v = await conta('F2:F7', 'Contagem'); diz('REGEX se espalha para baixo: seis lotes', v === '6', v); } await ir('F9'); await foto('regex'); });
await passo('nomes', async () => { await ir('G24'); await p.locator('.pl-fx-campo').click(); await p.keyboard.type('=agrup'); await p.waitForTimeout(400); diz('a lista sugere AGRUPARPOR', /AGRUPARPOR/.test(await p.locator('body').innerText())); await foto('sugere'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await digitar('G24', '=pivotby(A2:A7;C2:C7;D2:D7;sum;;0;;0)'); diz('em inglês e em minúscula também vale', await barra('G24') === '=PIVOTAR(A2:A7;C2:C7;D2:D7;SOMA;;0;;0)', await barra('G24')); await digitar('G30', '=EXTRAIRREGEX(E2;"[A-Z]")'); diz('outro nome também vale', limpa(await barra('G30')) === '=REGEXEXTRACT(E2;"[A-Z]")', await barra('G30')); });
await passo('Financeira', async () => { if (CEL && !await p.locator('.tabs .tab:has-text("Fórmulas")').first().isVisible().catch(() => false)) { await p.locator('button:has-text("Abas")').first().click(); await p.waitForTimeout(250); } await p.locator('.tabs .tab:has-text("Fórmulas")').first().click(); await p.waitForTimeout(250); const b = p.locator('.ribbon [data-menu-faixa=fnFin], .ribbon [data-menu=fnFin]').first(); await b.scrollIntoViewIfNeeded(); await foto('faixa'); await b.click(); await p.waitForTimeout(300); const t = await p.locator('body').innerText(); diz('a lista Financeira abre com PGTO e TIR', /PGTO/.test(t) && /\bTIR\b/.test(t)); await foto('financeira'); await p.keyboard.press('Escape'); });
{ const e2 = erros.filter((e) => !/Failed to load resource/.test(e)); diz('console sem erros', !e2.length, e2.slice(0, 2).join(' | ')); } /* v0.6.246 (V247-T1): a IMAGEM agora busca a foto, e o endereço do teste não existe */
await nav.close(); console.log(`testar-funcoes-365${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
