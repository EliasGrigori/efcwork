/* Vértice Docs v0.6.143 (Correções do Grok): os defeitos que o Grok reproduziu nos roteiros das v0.6.110 a v0.6.141, cada um
   do jeito que ele descreveu. Falha na v0.6.142. Dados inventados.
   Uso: node scripts/testar-grok-doc.mjs <endereço ou pasta do dist> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const pasta = mkdtempSync(join(tmpdir(), 'grok-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const PNG = join(pasta, 'foto-teste.png');
py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(900,1200),'#2e6e3c'); d=ImageDraw.Draw(im); d.ellipse((200,300,700,900),fill='yellow'); im.save(sys.argv[1])`, PNG);
const CADEIA = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
let ok = 0, falhas = 0;
const erros = [];
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };

async function abrirNav(opc = {}) {
  const nav = await chromium.launch({ executablePath: CHROME, ...(opc.env ? { env: opc.env } : {}) });
  const ctx = await nav.newContext({ viewport: { width: opc.w || 1366, height: opc.h || 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); } catch { /* */ } });
  const p = await ctx.newPage(); p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  return { nav, p };
}
let { nav, p } = await abrirNav();
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(800); };
const novo = async () => { await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); };
const escrever = async (n, t = 'Conferir a temperatura da câmara fria no começo e no fim do turno e anotar na planilha.') => { for (let i = 0; i < n; i++) { await p.keyboard.type(`${i + 1}. ${t}`); await p.keyboard.press('Enter'); } };
const fimDe = async (i) => { const r = await p.evaluate((k) => { const d = document.querySelectorAll('.dc-texto > .dc-p')[k]; d.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(d, 4); let t, u = null; while ((t = w.nextNode())) if (t.data.replace(/​/g, '').length) u = t; if (!u) { const q = d.getBoundingClientRect(); return { x: q.left + 4, y: q.top + q.height / 2 }; } const rg = document.createRange(); rg.setStart(u, u.data.length - 1); rg.setEnd(u, u.data.length); const q = [...rg.getClientRects()].pop(); return { x: q.right + 2, y: q.top + q.height / 2 }; }, i); await p.mouse.click(r.x, r.y); await espera(120); await p.keyboard.press('End'); await espera(80); };
const xs = () => p.$$eval('.dc-texto > .dc-p', (l) => [...new Set(l.map((d) => Math.round(d.getBoundingClientRect().left)))]);
const centro = (sel) => p.$eval(sel, (d) => { d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });

await caso('1 (136.6): com o gráfico escolhido, Inserir › Ícones põe o ícone e o gráfico fica', async () => {
  await novo(); await p.keyboard.type('Relatório mensal'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.grafico"]'); await p.waitForSelector('[data-janela-grafico]'); await espera(300); await p.click('[data-janela-ok]'); await espera(1300);
  const c = await centro('.dc-texto .dc-grafico'); await p.mouse.click(c.x, c.y); await espera(400);
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.icone"]'); await p.waitForSelector('[data-janela-icones]');
  await p.click('[data-icone="helmet"]'); await p.click('[data-janela-ok]'); await espera(1300);
  const g = await p.$$eval('.dc-texto .dc-grafico', (l) => l.length), i = await p.$$eval('.dc-texto img.dc-img', (l) => l.length);
  certo(g === 1 && i === 1, JSON.stringify({ graficos: g, icones: i }));
});

await caso('3 (138.2 no site): depois de Selecionar Tudo + Delete, Colunas › Duas aplica', async () => {
  await novo(); await escrever(3);
  await p.keyboard.press('Control+a'); await p.keyboard.press('Delete'); await espera(300);
  await escrever(25);
  await aba('Layout'); await menuItem('colunasDoc', 'pagina.colunas|duas'); await espera(1200);
  const x = await xs();
  certo(x.length === 2, JSON.stringify(x));
});

await caso('a conferir 138.2: Ctrl+Shift+Enter no fim do 1º parágrafo; Backspace tira a quebra e o 2º Backspace o parágrafo vazio, como no Word', async () => {
  await novo(); await escrever(4);
  await aba('Layout'); await menuItem('colunasDoc', 'pagina.colunas|duas'); await espera(900);
  const antes = await p.$$eval('.dc-texto > .dc-p', (l) => l.map((d) => d.textContent.trim()));
  await fimDe(0); await p.keyboard.press('Control+Shift+Enter'); await espera(700);
  await p.keyboard.press('Backspace'); await espera(500); await p.keyboard.press('Backspace'); await espera(700);
  const depois = await p.$$eval('.dc-texto > .dc-p', (l) => l.map((d) => d.textContent.trim()));
  certo(JSON.stringify(antes) === JSON.stringify(depois), JSON.stringify({ antes: antes.length, depois: depois.length, vazios: depois.filter((t) => !t).length }));
});

await caso('4 (135.5): Painel de Seleção: o duplo clique já escolhe o nome; o Espaço não fecha e nada vai para a folha', async () => {
  await novo(); await escrever(3);
  const F = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(600); await p.click('[data-forma-gal="rect"]'); await espera(200);
  await p.mouse.move(F.x + 150, F.y + 250); await p.mouse.down(); await p.mouse.move(F.x + 250, F.y + 320, { steps: 4 }); await p.mouse.up(); await espera(700);
  const texto0 = await p.$eval('.dc-texto', (d) => d.innerText);
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'objetos.painel'); await p.waitForSelector('[data-painel-selecao] li');
  await p.dblclick('[data-painel-selecao] li >> nth=0 >> .dc-ps-nome'); await espera(250);
  const sel = await p.$eval('[data-painel-selecao] input', (i) => [i.selectionStart, i.selectionEnd, i.value.length]);
  await p.keyboard.type('Meu nome novo'); await p.keyboard.press('Enter'); await espera(1300);
  const nomes = await p.$$eval('[data-painel-selecao] li', (l) => l.map((x) => x.getAttribute('data-ps-item')));
  const texto1 = await p.$eval('.dc-texto', (d) => d.innerText);
  await p.click('[data-painel-selecao] header button').catch(() => {}); await espera(200);
  certo(sel[0] === 0 && sel[1] === sel[2] && nomes.includes('Meu nome novo') && texto0 === texto1, JSON.stringify({ sel, nomes, mudouTexto: texto0 !== texto1 }));
});

await caso('6 (137.3): com Selecionar Objetos ligado, o botão Selecionar fica aceso (e apaga com Esc)', async () => {
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'editar.selecionarObjetos'); await espera(300);
  const aceso = await p.$eval('.ribbon [data-menu-faixa="selecionarDoc"]', (b) => b.classList.contains('on'));
  await p.keyboard.press('Escape'); await espera(300);
  const apagou = await p.$eval('.ribbon [data-menu-faixa="selecionarDoc"]', (b) => !b.classList.contains('on'));
  certo(aceso && apagou, JSON.stringify({ aceso, apagou }));
});

await caso('2 (141): digitar com o controle Texto recém-inserido escreve dentro dele (não troca o controle pelo texto)', async () => {
  await novo(); await p.keyboard.type('Lote: ');
  await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.texto"]'); await espera(700);
  await p.keyboard.type('L-001'); await espera(700);
  const c = await p.$$eval('.dc-texto .dc-cc[data-tipo="texto"]', (l) => l.map((e) => [e.textContent, e.classList.contains('dc-cc-plc')]));
  certo(c.length === 1 && c[0][0] === 'L-001' && !c[0][1], JSON.stringify(c));
});

await caso('12 (140.4): a foto do controle de Imagem cabe no quadro do controle (até 3,8 cm), não ocupa a folha', async () => {
  await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Foto: ');
  await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.imagem"]'); await espera(600);
  const e = await p.$('.dc-texto .dc-cc[data-tipo="imagem"]'); await e.scrollIntoViewIfNeeded(); await e.click(); await espera(500);
  await p.setInputFiles('[data-painel-controle] [data-campo="imagem"]', PNG); await espera(1300);
  const t = await p.$eval('.dc-texto img.dc-img', (i) => { const k = document.querySelector('.dc-folha').getBoundingClientRect().width / 595.3; const r = i.getBoundingClientRect(); return [Math.round(r.width / k), Math.round(r.height / k)]; });
  certo(t[0] <= 109 && t[1] <= 109 && t[1] > 100, JSON.stringify({ pt: t }));
});

await caso('a conferir 140.5: "+ Item" da Seção Repetida repete o último item, como no Word', async () => {
  await p.keyboard.press('Escape').catch(() => {});
  const r = await p.evaluate(() => { const l = document.querySelectorAll('.dc-texto > .dc-p'); const d = l[l.length - 1]; d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return [q.right - 4, q.top + q.height / 2]; });
  await p.mouse.click(...r); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Participante: Ana');
  await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.repetida"]'); await espera(700);
  const b = await p.$('.dc-texto .dc-cc-bloco[data-tipo="repetida"]'); await b.scrollIntoViewIfNeeded(); await b.click(); await espera(500);
  await p.click('[data-mais-item]'); await espera(200);
  const v = await p.inputValue('[data-painel-controle] [data-campo="item1"]');
  await p.click('[data-painel-controle] [data-janela-ok]'); await espera(700);
  const t = await p.$eval('.dc-texto .dc-cc-bloco[data-tipo="repetida"]', (e) => e.innerText);
  certo(v === 'Participante: Ana' && (t.match(/Participante: Ana/g) || []).length === 2, JSON.stringify({ v, t }));
});

await caso('8 (112.4): Lista de Vários Níveis: nível 2 em letra fica "a)" (sem os números de cima)', async () => {
  await novo(); await escrever(3);
  await p.keyboard.press('Control+a');
  await aba('Página Inicial'); await menuItem('niveisDoc', 'formatar.novaListaNiveis'); await p.waitForSelector('[data-janela-lista="niveis"]');
  await p.click('[data-nivel="2"]'); await p.selectOption('[data-campo="fmt"]', 'lowerLetter'); await p.fill('[data-campo="depois"]', ')'); await espera(200);
  const marcado = await p.isChecked('[data-campo="incluir"]');
  const previa = (await p.$$eval('[data-previa] [data-rotulo]', (l) => l.map((x) => x.textContent))).slice(0, 2);
  await p.click('[data-janela-ok]'); await espera(300);
  certo(!marcado && previa[1] === 'a)', JSON.stringify({ marcado, previa }));
});

await caso('17 (110.3): Ctrl+Z logo depois de salvar as Propriedades desfaz o Título (como o botão)', async () => {
  await novo(); await p.keyboard.type('Laudo de teste');
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  await p.fill('[data-campo=titulo]', 'Laudo X'); await p.click('[data-janela-ok]'); await espera(500);
  await p.click('.dc-texto'); await espera(150); await p.keyboard.press('Control+z'); await espera(500);
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  const t = await p.inputValue('[data-campo=titulo]'); await p.keyboard.press('Escape'); await espera(150);
  const texto = await p.$eval('.dc-texto', (d) => d.innerText.trim());
  certo(t === '' && texto === 'Laudo de teste', JSON.stringify({ t, texto }));
});

await caso('15 (134.4): a Caixa de Texto pronta não cai por cima de uma forma que já está na folha', async () => {
  await novo(); await escrever(6);
  await fimDe(1);
  const r0 = await p.$eval('.dc-texto > .dc-p:nth-child(2)', (d) => { const q = d.getBoundingClientRect(); return { x: q.left, y: q.top }; });
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(600); await p.click('[data-forma-gal="rect"]'); await espera(200);
  await p.mouse.move(r0.x + 10, r0.y - 4); await p.mouse.down(); await p.mouse.move(r0.x + 380, r0.y + 90, { steps: 4 }); await p.mouse.up(); await espera(700);
  await fimDe(1);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="caixaTextoDoc"]'); await espera(400); await p.click('[data-caixa-modelo="atencao"]'); await espera(900);
  const rs = await p.$$eval('.dc-texto .dc-flut', (l) => l.map((d) => { const q = d.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; }));
  const cruza = rs.length === 2 && rs[0].l < rs[1].r && rs[1].l < rs[0].r && rs[0].t < rs[1].b && rs[1].t < rs[0].b;
  certo(rs.length === 2 && !cruza, JSON.stringify({ n: rs.length, rs: rs.map((x) => [Math.round(x.t), Math.round(x.b)]) }));
});

await caso('16 (119.7) e 18 (123.6): na faixa apertada (1366 e 1600 px), todo botão de menu da Layout da Tabela mostra que abre menu; os da caneta têm nome', async () => {
  await novo();
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await espera(300); await p.click('[data-q="2x2"]'); await espera(500);
  const ver = async (w) => {
    await p.setViewportSize({ width: w, height: 900 }); await espera(500);
    await aba('Layout da Tabela'); await espera(400);
    const ap = await p.$eval('.ribbon', (r) => r.getAttribute('data-aperto') || '0');
    const l = await p.$$eval('.ribbon .rbs.rb-abre', (bs) => bs.map((b) => { const s = b.querySelector('.rb-seta'), r = b.querySelector('.rot'); const comNome = !!r && r.getBoundingClientRect().width > 2; const seta = (!!s && getComputedStyle(s).display !== 'none') || getComputedStyle(b, '::after').content !== 'none'; return [b.getAttribute('data-menu-faixa'), comNome, seta]; }));
    return { w, ap, l };
  };
  const a = await ver(1366), b = await ver(1600);
  await p.setViewportSize({ width: 1366, height: 900 }); await espera(400);
  await aba('Design da Tabela'); await espera(300);
  const nomes = await p.$$eval('.ribbon [data-menu-faixa="estiloCanetaDoc"], .ribbon [data-menu-faixa="espessuraDoc"], .ribbon [data-menu-faixa="corCanetaDoc"]', (l) => l.map((x) => x.getAttribute('aria-label') || ''));
  const sem = [...a.l, ...b.l].filter((x) => !x[2]);
  const comNome1600 = b.l.filter((x) => x[1]).map((x) => x[0]);
  certo(a.l.length >= 3 && b.l.length >= 3 && !sem.length && comNome1600.includes('autoAjusteDoc') && nomes.length === 3 && nomes.every(Boolean), JSON.stringify({ a, b, nomes }));
});

await caso('11 (133.5): Cortar com a imagem flutuante girada 180°: puxar para dentro a alça da direita (na tela) corta o lado direito', async () => {
  await novo(); for (let i = 0; i < 4; i++) { await p.keyboard.type('Foto do lote recebido no galpão, com a etiqueta à vista. '); await p.keyboard.press('Enter'); }
  await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(PNG); await espera(1000);
  const sel = async () => { const c = await centro('.dc-texto img.dc-img'); await p.mouse.click(c.x, c.y); await espera(400); await aba('Formato da Imagem'); };
  await sel(); await menuItem('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  await sel(); await menuItem('girarImgDoc', 'imagemDoc.girar|direita'); await sel(); await menuItem('girarImgDoc', 'imagemDoc.girar|direita');
  await sel();
  const r0 = await p.$eval('.dc-texto .dc-flut img.dc-img', (i) => { const r = i.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; });
  await p.click('.ribbon [data-cmd="imagemDoc.cortar"]'); await espera(500);
  const h = await p.$$eval('.dc-corte-alca', (l) => { const xs = l.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, c: e.getAttribute('data-corte') }; }); const mx = Math.max(...xs.map((q) => q.x)); const yc = xs.reduce((s, q) => s + q.y, 0) / xs.length; return xs.filter((q) => Math.abs(q.x - mx) < 2).sort((a, b) => Math.abs(a.y - yc) - Math.abs(b.y - yc))[0]; });
  await p.mouse.move(h.x, h.y); await p.mouse.down(); await p.mouse.move(h.x - 60, h.y, { steps: 5 }); await p.mouse.up(); await espera(200);
  await p.keyboard.press('Enter'); await espera(900);
  const r1 = await p.$eval('.dc-texto .dc-flut img.dc-img', (i) => { const r = i.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width }; });
  certo(r1.w < r0.w - 40 && Math.abs(r1.l - r0.l) < 3, JSON.stringify({ alca: h.c, antes: [Math.round(r0.l), Math.round(r0.r)], depois: [Math.round(r1.l), Math.round(r1.r)] }));
});
await nav.close();

await caso('7 (120.8 e 122.1): sem Arial nem Liberation no aparelho, a ficha da Cadeia abre em 1 folha (letras de mesmas medidas)', async () => {
  const fc = join(pasta, 'fonts.conf');
  writeFileSync(fc, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/usr/share/fonts/truetype/dejavu</dir><include ignore_missing="yes">/etc/fonts/conf.d</include><cachedir>${join(pasta, 'fc-cache')}</cachedir></fontconfig>`);
  ({ nav, p } = await abrirNav({ env: { ...process.env, FONTCONFIG_FILE: fc } }));
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', CADEIA); await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(2500);
  const n = await p.$$eval('.dc-folha', (l) => l.length), semArial = await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); c.font = '72px monospace'; const a = c.measureText('mmmwwwliI').width; c.font = '72px Arial, monospace'; return Math.abs(c.measureText('mmmwwwliI').width - a) < 0.5; });
  await nav.close();
  certo(semArial && n === 1, JSON.stringify({ semArial, folhas: n }));
});

const reais = erros.filter((e) => !/favicon|ERR_|net::/.test(e));
await caso('console sem erros', async () => { certo(!reais.length, reais.slice(0, 3).join(' | ')); });
srv.fechar();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
