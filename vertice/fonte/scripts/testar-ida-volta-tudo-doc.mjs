/* Vértice Docs v0.6.173 (0.8.2b): ida e volta com o Word de tudo junto (gerar-doc-tudo.py, dados inventados).
   O "Página X de Y" do Word (campo composto) mostra o número de cada folha; mexendo em 14 peças (título, letras, listas, tabela com
   células juntas, figura flutuante, equação, comentário, alteração controlada, link, paisagem, duas colunas), o Word salvo tem as
   mesmas 30 peças do original, os 14 "[ok]", abre igual no LibreOffice e de novo no Vértice. Falha na v0.6.172.
   Uso: node scripts/testar-ida-volta-tudo-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'ida-volta-tudo-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const ARQ = join(pasta, 'tudo.docx');
execFileSync('python3', [join(AQUI, 'gerar-doc-tudo.py'), ARQ], { stdio: 'ignore' });

/* 1) o rodapé com "Página X de Y" do Word */
{
  const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000);
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.tab:has-text("Arquivo")');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(ARQ); await p.waitForTimeout(3500);
  await caso('o "Página X de Y" do Word (campo composto) mostra o número de cada folha e o total', async () => {
    const rod = await p.$$eval('.dc-rod', (l) => l.map((r) => r.textContent.trim()).filter(Boolean));
    certo(rod.includes('Página 2 de 4'), JSON.stringify(rod));
    return rod.join(' | ');
  });
  await nav.close();
}

/* 2) a ida e volta com 14 peças mexidas */
/* em outro processo, sem travar este (o servidor do teste roda aqui) */
const { stdout: tIv } = await promisify(execFile)('node', [join(AQUI, 'ida-volta-tudo.mjs'), srv.url, ARQ, join(pasta, 'iv')], { encoding: 'utf8', maxBuffer: 1 << 26 });
const r = JSON.parse(tIv.slice(tIv.indexOf('{'), tIv.lastIndexOf('}') + 1));
await caso('mexendo em 14 peças, cada uma recebe o " [ok]" e o Word salvo tem os 14', async () => {
  certo(r.okNoArquivo[0] === 14 && r.okNoArquivo[1] === 14, JSON.stringify({ ok: r.okNoArquivo, faltou: r.editados }));
});
await caso('o Word salvo tem as mesmas peças do original (tabelas, figuras, equação, comentário, alterações, seções, campos, listas...)', async () => {
  certo(!r.diferencasNaIda.length && !r.diferencasNaSegundaVolta.length, JSON.stringify({ ida: r.diferencasNaIda, volta: r.diferencasNaSegundaVolta }));
});
await caso('no LibreOffice o salvo abre com as mesmas páginas e sem perder palavra', async () => {
  const lo = r.libreoffice;
  certo(lo.paginas[0] > 0 && lo.paginas[0] === lo.paginas[1] && !lo.palavrasQueSumiram.length && lo.parecido > 0.95, JSON.stringify(lo));
  return `${lo.paginas[1]} páginas, ${lo.palavras[0]} e ${lo.palavras[1]} palavras`;
});
await caso('o salvo abre de novo no Vértice com as mesmas folhas e sem erro', async () => {
  certo(r.folhasVertice[0] === r.folhasVertice[1] && r.folhasVertice[0] === 4 && !r.erros.length, JSON.stringify({ folhas: r.folhasVertice, erros: r.erros }));
});
console.log(`\n${ok} ok, ${falhas} falhas  (pasta ${pasta})`);
srv.fechar();
process.exit(falhas ? 1 : 0);
