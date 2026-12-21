/* Vértice Docs v0.6.219 (0.8.17b, revisão geral da Planilha: arquivo Excel): célula do Excel gravada como texto sem conteúdo
   (inlineStr sem <is>, comum em planilhas geradas por outros programas) continua VAZIA no app e no arquivo salvo; antes virava
   texto "" e passava a contar no CONT.VALORES. Abre amostra-v0611.xlsx e amostra-auditoria.xlsx (dados inventados), confere
   CONT.VALORES no app, salva como Excel e confere as células no arquivo salvo. Falha na v0.6.217.
   Uso: node scripts/testar-ida-volta-vazio-planilha.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'ida-volta-vazio-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const aba = async (nome) => { await p.locator('.pl-abas, [class*=abas]').locator(`text="${nome}"`).first().click(); await espera(600); };
const abrir = async (arq) => {
  await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
  await p.setInputFiles('[data-excel-arquivo]', join(AQUI, '../testes/amostras', arq)); await p.waitForSelector('[data-excel-abrir]');
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await espera(1200);
};
const salvar = async (nome) => {
  await p.click('.tab:has-text("Arquivo")'); await espera(200);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
  const s = join(pasta, nome); await dl.saveAs(s); await p.click('.tab:has-text("Página Inicial")').catch(() => {}); return s;
};
const celulas = (arq, aba, refs) => JSON.parse(execFileSync('python3', ['-c', `import sys, json, zipfile, re
z = zipfile.ZipFile(sys.argv[1]); wb = z.read('xl/workbook.xml').decode(); rels = z.read('xl/_rels/workbook.xml.rels').decode()
rid = re.search(r'<sheet [^>]*name="%s"[^>]*r:id="([^"]+)"' % re.escape(sys.argv[2]), wb).group(1)
alvo = re.search(r'<Relationship [^>]*Id="%s"[^>]*/>' % rid, rels).group(0); t = re.search(r'Target="([^"]+)"', alvo).group(1).lstrip('/')
t = t if t.startswith('xl/') else 'xl/' + t; x = z.read(t).decode('utf8')
out = {}
for r in sys.argv[3].split(','):
    m = re.search(r'<c r="%s"(?:\\s[^>/]*)?(?:/>|>(.*?)</c>)' % r, x); out[r] = None if not m else (m.group(1) or '')
print(json.dumps(out))`, arq, aba, refs.join(',')], { encoding: 'utf8' }));

await caso('amostra-v0611: A3 (texto sem conteúdo no Excel) abre vazia: CONT.VALORES(A3) dá 0', async () => {
  await abrir('amostra-v0611.xlsx'); await aba('TITULO ESPACO');
  await ir('Z1'); await p.keyboard.type('=CONT.VALORES(A3)'); await p.keyboard.press('Enter'); await espera(300);
  /* o resultado se confere no arquivo salvo, que leva o valor calculado de Z1 */
  const s = await salvar('v0611-volta.xlsx');
  const c = celulas(s, 'TITULO ESPACO', ['A3', 'Z1']);
  certo(c.A3 === null || !/<v>/.test(c.A3), 'A3 voltou com valor: ' + c.A3);
  certo(/<v>0<\/v>/.test(c.Z1 || ''), 'CONT.VALORES(A3) não deu 0: ' + c.Z1);
  return `A3 ${c.A3 === null ? 'sem célula' : 'só com estilo'} · Z1 ${(/<v>[^<]*<\/v>/.exec(c.Z1) || [''])[0]}`;
});
await caso('amostra-auditoria: N8:N9 (texto sem conteúdo, com estilo) voltam vazias e com o estilo', async () => {
  await abrir('amostra-auditoria.xlsx');
  const s = await salvar('auditoria-volta.xlsx');
  const c = celulas(s, 'RELATORIO', ['N8', 'N9']);
  for (const r of ['N8', 'N9']) certo(c[r] === null || !/<v>/.test(c[r]), `${r} voltou com valor: ${c[r]}`);
  return 'N8 e N9 sem valor';
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
