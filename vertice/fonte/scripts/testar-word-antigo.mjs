/* v0.6.256: abrir o Word antigo completo (.doc): notas, comentário, caixas de texto, desenhos, WordArt, tabela dentro de tabela e formulário aparecem
   na folha, funcionam e voltam no .docx. Dados inventados. CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-word-antigo */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'dant-')), nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : { w: 1366, h: 900 }) }); p.setDefaultTimeout(9000); await p.goto(BASE + '#/inicio'); await p.reload(); await p.waitForTimeout(800);
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0]); } }, foto = async (n) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const soltar = (b, n) => p.evaluate(([b2, n2]) => { const s = atob(b2), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n2)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [b.toString('base64'), n]);
await passo('abrir', async () => {
  await soltar(readFileSync(new URL('../testes/amostras/word-antigo-completo.doc', import.meta.url)), 'Procedimento de colheita.doc'); await p.waitForSelector('.dc-texto'); await p.waitForTimeout(2000); await foto('folha'); const f = p.locator('.dc-texto').first(), corpo = await p.locator('body').innerText();
  diz('o aviso não diz que faltou alguma coisa', /aberto do Word/.test(corpo) && !/Não veio/.test(corpo)); diz('a caixa de texto, as formas, o grupo e o WordArt estão na folha', await f.locator('[data-forma]').count() >= 6 && /Atenção: usar luvas/.test(await f.innerText()) && /SAFRA NOVA/.test(await f.textContent()), String(await f.locator('[data-forma]').count()));
  diz('a elipse é redonda e o retângulo girado está girado', await f.evaluate((e) => [...e.querySelectorAll('[data-forma=ellipse] svg path')].some((x) => /A/.test(x.getAttribute('d'))) && [...e.querySelectorAll('.dc-flut')].some((x) => /rotate\(30deg\)/.test(x.style.transform))));
  diz('a tabela de dentro está na célula da de fora', await f.locator('table table').count() === 1 && /Luva\s*30/.test(await f.locator('table table').first().innerText())); diz('as notas de rodapé e de fim aparecem', /Caixas de até vinte quilos/.test(corpo) && /Conforme o plano da safra/.test(corpo));
  if (!CEL) diz('o comentário aparece com o nome e a hora de quem escreveu', /Ana Teste/.test(corpo) && /20\/12\/2026 09:30/.test(corpo) && /Conferir a data/.test(corpo));
  const cx = f.locator('text=☒').first(); diz('a caixinha do formulário vem marcada, e a lista com a escolha', await cx.count() === 1 && await f.locator('text=☐').count() === 1 && /Turno: Tarde/.test((await f.innerText()).replace(/\s+/g, ' ')));
});
if (!CEL) await passo('salvar', async () => {
  await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.waitForTimeout(250); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarWord"]').first().click()]), a = join(tmp, 'saida.docx'); await d.saveAs(a);
  const r = execFileSync('python3', ['-c', `import sys,zipfile,docx
from lxml import etree
docx.Document(sys.argv[1]); z=zipfile.ZipFile(sys.argv[1])
for n in z.namelist():
  if n.endswith('.xml') or n.endswith('.rels'): etree.fromstring(z.read(n))
x=z.read('word/document.xml').decode(); print(x.count('<wps:wsp>'), 'wpg:wgp' in x, 'vinte quilos' in z.read('word/footnotes.xml').decode(), 'Conferir' in z.read('word/comments.xml').decode())`, a], { encoding: 'utf8' }).trim(); diz('o .docx salvo abre por fora com os desenhos, as notas e o comentário', /^[6-9] True True True$/.test(r), r);
});
diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | ')); console.log(`testar-word-antigo${CEL ? ' (celular)' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
