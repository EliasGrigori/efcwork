/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.5 (v0.6.182 a v0.6.184). Dados inventados (semente).
   Uso: node scripts/prints-aprovacao-v06182-a-v06184.mjs <endereço depois> <endereço antes (v0.6.181)> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const daqui = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
let feitas = 0;
const foto = async (p, nome) => { await espera(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}.png` }); feitas++; console.log('ok: ' + nome); };
const irEm = (p) => async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(700); };
const abaArquivo = async (p) => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await espera(300); };

/* ---------- antes (v0.6.181) ---------- */
{
  const { ctx, page: p } = await abrirSemeado(nav, ANTES, { w: 1366, h: 800 });
  const ir = irEm(p);
  await ir('pastas'); await foto(p, 'pastas-antes');
  await ir('arq/dsem0008'); await p.waitForSelector('.wk-main'); await espera(900); await abaArquivo(p); await foto(p, 'lancar-antes');
  await ir('externos'); await p.click('[data-ext-sub="Formulários"]').catch(() => {}); await foto(p, 'externos-antes');
  await ir(''); await foto(p, 'inicio-antes');
  await ctx.close();
}

/* ---------- depois ---------- */
async function lancar(p, ir, id, pasta) {
  await ir('arq/' + id); await p.waitForSelector('.wk-main'); await espera(900); await abaArquivo(p);
  await p.click('[data-cmd="arquivo.lancar"]'); await p.waitForSelector('[data-lc-pasta]'); await p.selectOption('[data-lc-pasta]', pasta); await espera(200);
}
async function importar(p, ir, nome, ate) {
  await ir('externos'); await p.click('[data-ext-importar]'); await p.waitForSelector('[data-ext-arq]');
  await p.setInputFiles('[data-ext-arq]', { name: 'a.pdf', mimeType: 'application/pdf', buffer: PDF });
  await p.fill('[data-ext-nome]', nome); await p.selectOption('[data-ext-pasta]', 'Formulários');
  if (ate === 'nao') await p.check('[data-ext-nao-vence]'); else await p.fill('[data-ext-ate]', ate);
}
{
  const { ctx, page: p } = await abrirSemeado(nav, DEPOIS, { w: 1366, h: 800 });
  const ir = irEm(p);
  /* v0.6.182 */
  await ir('pastas'); await p.waitForSelector('[data-pst]'); await foto(p, 'pastas-depois');
  await p.click('[data-pst-nova]'); await p.fill('[data-pst-nome]', 'Calibração'); await foto(p, 'pastas-nova');
  await p.click('[data-pst-salvar]'); await espera(400);
  await p.locator('tr.pst-linha:has-text("Calibração") [data-detalhes]').click(); await espera(500); await foto(p, 'pastas-gaveta'); await p.keyboard.press('Escape');
  await p.locator('tr.pst-linha:has-text("Calibração") [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]'); await foto(p, 'pastas-vazia');
  await p.click('[data-pst-excluir]'); await p.fill('[data-pst-motivo]', 'Criada só para mostrar'); await foto(p, 'pastas-excluir');
  await p.click('[data-pst-confirmar-excluir]'); await espera(400); await ir('pastas'); await p.click('[data-pst-aba="exc"]'); await espera(300); await foto(p, 'pastas-excluidas');
  await p.click('[data-pst-aba="uso"]');
  /* v0.6.183 */
  await lancar(p, ir, 'dsem0008', 'p-tre'); await foto(p, 'lancar-janela');
  await p.click('[data-lc-confirmar]'); await espera(1000); await foto(p, 'registro-planilha');
  await abaArquivo(p); await foto(p, 'lancar-faixa-depois');
  await lancar(p, ir, 'dsem0009', 'p-tre'); await p.click('[data-lc-confirmar]'); await espera(900);
  await lancar(p, ir, 'dsem0017', 'p-ave'); await p.click('[data-lc-confirmar]'); await espera(900); await foto(p, 'registro-documento');
  await lancar(p, ir, 'dsem0024', 'p-flu'); await p.click('[data-lc-confirmar]'); await espera(900); await foto(p, 'registro-quadro');
  await lancar(p, ir, 'dsem0028', 'p-for'); await foto(p, 'lancar-modelo'); await p.click('[data-lc-confirmar]'); await espera(900);
  await ir('arq/dsem0008'); await p.waitForSelector('[data-lc-revisao]'); await p.click('[data-lc-revisao]'); await espera(1200);
  await abaArquivo(p); await p.click('[data-cmd="arquivo.lancar"]'); await p.waitForSelector('[data-lc-pasta]'); await espera(200); await foto(p, 'revisao-janela');
  await p.click('[data-lc-confirmar]'); await espera(1000);
  await ir('pastas/p-tre'); await p.waitForSelector('[data-pst-aberta]'); await espera(300);
  await p.locator('tr.lc-linha:has-text("Calibração") .abre, tr.lc-linha .abre').last().click(); await espera(1000);
  await p.click('[data-lc-cancelar]'); await p.fill('[data-lc-motivo]', 'Lista lançada antes de todos assinarem'); await foto(p, 'cancelar-janela');
  await p.click('[data-lc-confirmar-cancelar]'); await espera(900);
  await ir('pastas/p-tre'); await p.waitForSelector('[data-pst-aberta]'); await foto(p, 'pasta-lancamentos');
  await p.click('[data-pst-sub="arq"]'); await espera(300); await foto(p, 'pasta-arquivados');
  await p.locator('tr.lc-linha.lc-obsoleto [data-detalhes]').first().click(); await espera(500); await foto(p, 'registro-gaveta'); await p.keyboard.press('Escape');
  await ir('pastas'); await foto(p, 'pastas-com-lancamentos');
  /* v0.6.184 */
  await importar(p, ir, 'Certificado da balança 01', daqui(20)); await p.fill('[data-ext-emissor]', 'Laboratório inventado'); await p.fill('[data-ext-numero]', 'CERT-0001'); await foto(p, 'externos-importar');
  await p.click('[data-ext-ok]'); await espera(700);
  await importar(p, ir, 'Alvará de funcionamento', daqui(-3)); await p.click('[data-ext-ok]'); await espera(700);
  await importar(p, ir, 'Licença ambiental', daqui(200)); await p.click('[data-ext-ok]'); await espera(700);
  await importar(p, ir, 'Laudo de potabilidade', daqui(45)); await p.click('[data-ext-ok]'); await espera(700);
  await importar(p, ir, 'Contrato de manutenção', 'nao'); await p.click('[data-ext-ok]'); await espera(700);
  await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(300); await foto(p, 'externos-depois');
  await ir(''); await p.waitForSelector('[data-ext-avisos]'); await foto(p, 'inicio-aviso');
  await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(300);
  await p.locator('.externos tr.arq:has-text("Alvará") [data-detalhes]').click(); await espera(400);
  await p.locator('button:has-text("Renovar")').last().click(); await p.waitForSelector('[data-ext-arq]');
  await p.setInputFiles('[data-ext-arq]', { name: 'b.pdf', mimeType: 'application/pdf', buffer: PDF }); await p.fill('[data-ext-ate]', daqui(365)); await foto(p, 'renovar-janela');
  await p.click('[data-ext-ok]'); await espera(900);
  await p.locator('.externos tr.arq:has-text("Alvará") [data-detalhes]').click(); await espera(500); await foto(p, 'externos-gaveta'); await p.keyboard.press('Escape');
  /* larguras e temas */
  for (const [w, h, nome] of [[1920, 1080, '1920'], [390, 844, 'cel']]) {
    await p.setViewportSize({ width: w, height: h }); await p.reload(); await espera(700);
    await ir('pastas'); await foto(p, 'pastas-' + nome);
    await ir('pastas/p-tre'); await foto(p, 'pasta-' + nome);
    await ir('externos'); await p.click('[data-ext-sub="Formulários"]').catch(() => {}); await espera(300); await foto(p, 'externos-' + nome);
    await ir(''); await foto(p, 'inicio-' + nome);
  }
  await p.setViewportSize({ width: 1366, height: 800 });
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('efcdocs:prefs') || '{}'); x.tema = 'dark'; localStorage.setItem('efcdocs:prefs', JSON.stringify(x)); });
  await p.reload(); await espera(700);
  await ir('pastas'); await foto(p, 'pastas-escuro');
  await ir('pastas/p-tre'); await p.click('[data-pst-sub="arq"]'); await espera(300); await foto(p, 'pasta-escuro');
  await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(300); await foto(p, 'externos-escuro');
  await ir(''); await foto(p, 'inicio-escuro');
  await ir('arq/dsem0017'); await p.waitForSelector('.wk-main'); await espera(900); await foto(p, 'registro-escuro');
  await ctx.close();
}

/* ---------- dentro do Cwork (moldura de teste com a porta pastas()) ---------- */
{
  const { ctx, page } = await abrirSemeado(nav, DEPOIS, { w: 1366, h: 800 });
  const MOLDURA = DEPOIS + 'moldura-de-teste.html';
  await ctx.route(MOLDURA, (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><body style="margin:0">
<script>window.PASTAS = [{ nome: 'Etiquetas', ler: true, editar: true, salvar: true }, { nome: 'Fichas e custódias', ler: false }, { nome: 'Formulários', ler: true, editar: true, salvar: false }, { nome: 'Fluxogramas', ler: true, salvar: true }, { nome: 'POPs e procedimentos', ler: true, salvar: true }];
Object.defineProperty(window, 'CworkPonteVertice', { value: { versao: 1, recursos: ['usuario', 'evento', 'acesso', 'pastas'], usuario: () => ({ uid: 'teste-1', nome: 'Pessoa de teste', perfil: 'principal', acesso: 'completo', salvar: true }), pastas: () => window.PASTAS } });</script>
<iframe id="vt" src="${DEPOIS}?em=cwork#/pastas" style="width:1366px;height:800px;border:0"></iframe></body>` }));
  await page.goto(MOLDURA); const f = await (await page.waitForSelector('#vt')).contentFrame(); await f.waitForSelector('[data-pst]', { timeout: 15000 });
  await foto(page, 'pastas-cwork');
  await ctx.close();
}
await nav.close();
console.log(`\n${feitas} fotos: ok, 0 falha(s)`);
