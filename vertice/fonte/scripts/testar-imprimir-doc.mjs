/* Vértice Docs v0.6.106 (3ª parte da v0.7.0): imprimir e PDF do Documento com as mesmas folhas da tela.
   Falha na v0.6.105 (Imprimir e Exportar PDF do Documento diziam "chega na v0.7.0"). A janela de imprimir é trocada por um contador
   (no teste não há impressora); o PDF é o que o Chrome gera com o CSS de impressão (o mesmo do "Salvar como PDF").
   Arquivos de teste com dados inventados (MODELO NÃO OFICIAL · SÓ PARA TESTE). Uso: node scripts/testar-imprimir-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const AMOSTRAS = new URL('../testes/amostras/', import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(20000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const dir = mkdtempSync(join(tmpdir(), 'vt-imp-'));
const normal = (t) => t.replace(/\s+/g, ' ').trim();
const junto = (t) => t.replace(/\s+/g, '');

/* a 1ª linha do corpo de cada folha, como está na tela */
const primeirasDaTela = () => p.evaluate(() => {
  const folhas = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect());
  const corpoTopo = document.querySelector('[data-dc-editor]').getBoundingClientRect().top - folhas[0].top;
  const out = folhas.map(() => null), r = document.createRange();
  const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4);
  let n;
  while ((n = w.nextNode())) {
    for (let i = 0; i < n.data.length; i++) {
      r.setStart(n, i); r.setEnd(n, i + 1);
      const q = r.getClientRects()[0];
      if (!q) continue;
      const k = folhas.findIndex((f) => q.top >= f.top + corpoTopo - 4 && q.bottom <= f.bottom);
      if (k < 0) continue;
      if (!out[k]) { if (!n.data[i].trim()) continue; out[k] = { top: q.top, t: '' }; }
      if (Math.abs(q.top - out[k].top) < 3) out[k].t += n.data[i];
    }
  }
  return out.map((x) => (x ? x.t : ''));
});

async function abrirWord(arq) {
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', AMOSTRAS + arq);
  await p.waitForSelector('.dc-texto .dc-p'); await espera(1500);
}
async function pdfDaImpressao(nome) {
  const arq = join(dir, nome + '.pdf');
  writeFileSync(arq, await p.pdf({ preferCSSPageSize: true, printBackground: true }));
  const info = execFileSync('pdfinfo', [arq]).toString();
  const n = Number(/Pages:\s+(\d+)/.exec(info)[1]);
  const [w, h] = /Page size:\s+([\d.]+) x ([\d.]+)/.exec(info).slice(1).map(Number);
  const paginas = Array.from({ length: n }, (_, k) => normal(execFileSync('pdftotext', ['-f', String(k + 1), '-l', String(k + 1), arq, '-']).toString()));
  return { arq, n, w, h, paginas };
}

/* o POP de teste tem número da página no rodapé; o POP longo só tem a marca de teste */
for (const [arq, nome, temNumero] of [['pop-teste-documento.docx', 'POP de teste', true], ['pop-teste-longo.docx', 'POP longo', false]]) {
  await abrirWord(arq);
  const tela = await p.$$eval('.dc-folha', (f) => f.length);
  const primeiras = await primeirasDaTela();
  await caso(`${nome}: Arquivo › Imprimir chama a janela com uma página por folha da tela (${tela})`, async () => {
    await p.click('.tab:has-text("Arquivo")');
    await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(400);
    certo(await p.evaluate(() => globalThis.__imprimiu) >= 1, 'a janela de imprimir não foi chamada');
    /* v0.6.147 (V147-09, opção A): com Imprimir Marcações ligado e comentário no documento, sai a folha "Comentários" além das folhas da tela */
    const pgs = await p.$$eval('.dc-imprimir .dc-pg:not(.dc-pg-coms)', (x) => x.length);
    certo(pgs === tela, `folhas para imprimir ${pgs}, na tela ${tela}`);
  });
  let pdf = null;
  const extras = await p.evaluate(() => document.querySelectorAll('.dc-imprimir .dc-pg-coms').length);
  await caso(`${nome}: o PDF da impressão tem as mesmas páginas, tamanho A4 e a 1ª linha de cada folha no mesmo lugar`, async () => {
    pdf = await pdfDaImpressao(arq.replace('.docx', ''));
    certo(pdf.n === tela + extras, `PDF ${pdf.n} páginas, tela ${tela}${extras ? ' + ' + extras + ' de comentários' : ''}`);
    certo(Math.abs(pdf.w - 595.3) < 2 && Math.abs(pdf.h - 841.9) < 2, `tamanho ${pdf.w} x ${pdf.h}`);
    const erradas = primeiras.map((t, k) => [k + 1, junto(t).slice(0, 24)]).filter(([k, t]) => t && !junto(pdf.paginas[k - 1]).includes(t));
    certo(!erradas.length, 'linha de cima diferente: ' + JSON.stringify(erradas));
    return `${pdf.n} páginas`;
  });
  await caso(`${nome}: cabeçalho e rodapé${temNumero ? ' com o número da página' : ''} em cada página do PDF`, async () => {
    /* como no PDF do LibreOffice: "Página k" no rodapé e o código do POP no cabeçalho de cada página */
    const semNumero = temNumero ? pdf.paginas.slice(0, tela).map((t, k) => [k + 1, t]).filter(([k, t]) => !new RegExp(`Página ${k}(?!\\d)`).test(t) || !/POP-TESTE-02/.test(t)) : [];
    certo(!semNumero.length, 'página sem o número: ' + semNumero.map((x) => x[0]).join(', '));
    certo(pdf.paginas.slice(0, tela).every((t) => /MODELO NÃO OFICIAL/i.test(t) || /teste/i.test(t)), 'cabeçalho do modelo de teste não apareceu');
  });
  await caso(`${nome}: fechar a janela de imprimir tira as folhas escondidas e volta o título`, async () => {
    await p.evaluate(() => dispatchEvent(new Event('afterprint')));
    certo(!(await p.$('.dc-imprimir')) && !(await p.$('style[data-dc-imprimir]')), 'ficou sobra da impressão');
  });
}

await caso('Exportar PDF avisa "Salvar como PDF" e abre a mesma janela', async () => {
  const antes = await p.evaluate(() => globalThis.__imprimiu);
  await p.click('.tab:has-text("Arquivo")');
  await p.click('.ribbon [data-cmd="arquivo.exportarPDF"]'); await espera(400);
  certo(await p.evaluate(() => globalThis.__imprimiu) === antes + 1, 'a janela não foi chamada');
  const aviso = await p.textContent('body');
  certo(/Salvar como PDF/.test(aviso), 'sem o aviso');
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
});
await caso('Ctrl+P no texto imprime o Documento', async () => {
  const antes = await p.evaluate(() => globalThis.__imprimiu);
  await p.locator('.dc-texto .dc-p').first().click();
  await p.keyboard.press('Control+p'); await espera(400);
  certo(await p.evaluate(() => globalThis.__imprimiu) === antes + 1, 'Ctrl+P não chamou');
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
});
await caso('documento em paisagem e Carta: o PDF sai no papel do documento', async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Folha deitada de teste'); await p.keyboard.press('Control+Enter'); await p.keyboard.type('Segunda folha');
  await p.click('.tab:has-text("Layout")');
  await p.click('.ribbon [data-menu-faixa="papelDoc"]'); await p.click('.rb-lista [data-cmd="pagina.tamanho|carta"]');
  await p.click('.ribbon [data-menu-faixa="orientacaoDoc"]'); await p.click('.rb-lista [data-cmd="pagina.orientacao|paisagem"]'); await espera(300);
  await p.click('.tab:has-text("Arquivo")'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(300);
  const pdf = await pdfDaImpressao('paisagem');
  certo(pdf.n === 2 && Math.abs(pdf.w - 792) < 2 && Math.abs(pdf.h - 612) < 2, `${pdf.n} páginas, ${pdf.w} x ${pdf.h}`);
  certo(pdf.paginas[0].includes('Folha deitada') && pdf.paginas[1].includes('Segunda folha'), JSON.stringify(pdf.paginas));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
});
await caso('nenhum erro no console', async () => certo(!erros.length, erros.slice(0, 3).join(' | ')));

console.log(`\nimprimir e PDF do Documento: ${ok} ok, ${falhas} falhas`);
await nav.close();
process.exit(falhas ? 1 : 0);
