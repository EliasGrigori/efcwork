/* Vértice Docs v0.6.165 e v0.6.166 (0.8.0a e 0.8.0b): Equação como no Word: Inserir › Equação (Alt+=, as prontas do Word e as de qualidade), a aba Equação
   (abre sozinha e volta para a anterior), escrever com o cursor dentro (setas, Backspace, Ctrl+Z), Símbolos, as 11 estruturas,
   Em Linha e Exibição, Justificação, Comandos de Estrutura, gravar (OMML), abrir de novo, uma equação feita no Word e a impressão.
   v0.6.166: Unicode e LaTeX (o espaço monta), Converter, Texto Normal e Número da Equação. Falha na v0.6.164. Uso: node scripts/testar-equacao-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { window.__fracoesImpressas = document.querySelectorAll('.dc-imprimir mfrac').length; window.__phVisivel = [...document.querySelectorAll('.dc-imprimir .eq-ph')].some((e) => getComputedStyle(e).visibility !== 'hidden'); dispatchEvent(new Event('afterprint')); }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'equacao-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}: ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const abaAtiva = () => p.$eval('.tab.active', (t) => t.textContent.trim());
const menu = async (m, item) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(300); await p.click(item); await espera(350); };
const estrutura = (m, id) => menu(m, `[data-eq-modelo="${id}"]`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
/* as equações do documento (XML) e os parágrafos (tipo e quantos filhos) */
const eqs = () => p.evaluate(() => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node, l = []; d.descendants((n) => { if (n.type.name === 'ilhaInline' && /^<m:oMath/.test(n.attrs.bruto)) l.push(n.attrs.bruto); return true; }); return l; });
const ultima = async () => { const l = await eqs(); return l[l.length - 1] || ''; };
/* a equação escolhida (a que está aberta); sem escolha, a última */
const escolhidaEq = () => p.evaluate(() => { const raiz = document.querySelector('.dc-area .dc-texto'), sel = raiz.querySelector('.dc-eq-vista.dc-eq-sel'); const d = raiz.pmViewDesc.node, l = []; d.descendants((n) => { if (n.type.name === 'ilhaInline' && /^<m:oMath/.test(n.attrs.bruto)) l.push(n.attrs.bruto); return true; }); if (!sel) return l[l.length - 1] || ''; const todas = [...raiz.querySelectorAll('.dc-eq-vista')]; return l[todas.indexOf(sel)] || ''; });
const paragrafos = () => p.evaluate(() => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node, l = []; d.forEach((n) => l.push(n.textContent + (n.content.size && n.firstChild && n.firstChild.type.name === 'ilhaInline' ? '[eq]' : '') + '#' + n.childCount)); return l; });
const fimDoTexto = async () => { const r = await p.evaluate(() => { const l = document.querySelectorAll('.dc-area .dc-texto > .dc-p'); const e = l[l.length - 1]; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.right - 3, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await p.keyboard.press('Control+End'); await espera(200); };
const pressionado = (cmd) => p.$eval(`.ribbon [data-cmd="${cmd}"]`, (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on'));
const menuEq = async (m, item) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${item}"]`); await espera(450); };
const sessao = () => p.evaluate(() => !!document.querySelector('.dc-eq-vista .dc-eq-cursor'));
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `e${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrirWord(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1800); await p.waitForSelector('.dc-texto');
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await espera(300);

await caso('Inserir › Símbolos tem Equação (com seta) antes de Símbolo; a seta mostra as prontas do Word e as de qualidade', async () => {
  await aba('Inserir');
  const g = await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.map((x) => x.getAttribute('data-menu-faixa')));
  await p.click('.ribbon [data-menu-faixa="equacaoDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="equacaoDoc"]'));
  await p.waitForSelector('[data-galeria-eq="prontas"] [data-eq-pronta]');
  const pr = await p.$$eval('[data-eq-pronta]', (l) => l.map((x) => x.getAttribute('data-eq-pronta')));
  const desenhos = await p.$$eval('[data-eq-pronta] math', (l) => l.length);
  const nova = await p.$$eval('.rb-lista [data-cmd="equacao.nova"]', (l) => l.length);
  await p.keyboard.press('Escape'); await espera(200);
  certo(g.indexOf('equacaoDoc') >= 0 && g.indexOf('equacaoDoc') + 1 === g.indexOf('simboloDoc') && pr.includes('quadratica') && pr.includes('desvio') && pr.includes('cv') && pr.includes('erro') && pr.includes('media') && pr.length === 13 && desenhos === 13 && nova === 1, JSON.stringify({ g, pr, desenhos, nova }));
  return pr.length + ' prontas';
});

await caso('Alt+= no parágrafo vazio põe equação em exibição com "Digite a equação aqui." e a aba Equação abre sozinha', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Alt+Equal'); await espera(700);
  const b = await ultima(), at = await abaAtiva();
  const dica = await p.$$eval('.dc-eq-vista .eq-dica', (l) => l.map((x) => x.textContent).join(''));
  const grupos = await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.map((x) => x.getAttribute('data-menu-faixa')));
  certo(/^<m:oMathPara xmlns:m=/.test(b) && at === 'Equação' && dica === 'Digite a equação aqui.' && ['simbolosEq', 'fracaoEq', 'indiceEq', 'radicalEq', 'integralEq', 'operadorGrandeEq', 'colcheteEq', 'funcaoEq', 'acentoEq', 'limiteEq', 'operadorEq', 'matrizEq'].every((x) => grupos.includes(x)) && await sessao(), JSON.stringify({ b, at, dica, grupos }));
});

await caso('escrever x=, a Fração Empilhada, a, seta para baixo, b-1: fica x = a/(b−1) com o hífen virando sinal de menos', async () => {
  await p.keyboard.type('x='); await estrutura('fracaoEq', 'fr.bar');
  await p.keyboard.type('a'); await p.keyboard.press('ArrowDown'); await p.keyboard.type('b-1'); await espera(300);
  const b = await ultima();
  const mml = await p.$eval('.dc-eq-vista math', (m) => [m.querySelectorAll('mfrac').length, m.textContent]);
  certo(/<m:t>x=<\/m:t>/.test(b) && /<m:f><m:num>.*<m:t>a<\/m:t>.*<\/m:num><m:den>.*<m:t>b−1<\/m:t>.*<\/m:den><\/m:f>/.test(b) && mml[0] === 1, JSON.stringify({ b, mml }));
});

await caso('setas: para cima volta ao numerador; Backspace apaga a letra; o 1.º Backspace depois da fração a escolhe e o 2.º apaga; Ctrl+Z traz de volta', async () => {
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('End'); await p.keyboard.type('c'); await espera(200);
  const b1 = await ultima();
  await p.keyboard.press('Backspace'); await espera(150);
  for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); /* num → den (1), b−1 (3), sai da fração (1) */
  await espera(150);
  const dentro = await sessao();
  await p.keyboard.press('Backspace'); await espera(200);
  const escolhida = await p.$$eval('.dc-eq-real', (l) => l.length), b2 = await ultima();
  await p.keyboard.press('Backspace'); await espera(250);
  const b3 = await ultima();
  await p.keyboard.press('Control+z'); await espera(400);
  const b4 = await ultima();
  certo(/<m:t>ac<\/m:t>/.test(b1) && dentro && escolhida === 1 && /<m:f>/.test(b2) && !/<m:f>/.test(b3) && /<m:f>/.test(b4), JSON.stringify({ b1, dentro, escolhida, b3, b4 }));
});

await caso('clicar fora: a aba Equação some e volta a Inserir (a anterior); clicar na equação abre de novo com o cursor onde clicou', async () => {
  await p.keyboard.press('Escape'); await espera(200);
  await p.keyboard.press('Enter'); await p.keyboard.type('Texto depois.'); await espera(400);
  const at1 = await abaAtiva(), temAba = await p.$$eval('.tab', (l) => l.some((t) => t.textContent.trim() === 'Equação'));
  const r = await p.$eval('.dc-eq-vista mi', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + 1, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await espera(700);
  const at2 = await abaAtiva(), ss = await sessao();
  await p.keyboard.type('y'); await espera(200);
  const b = await ultima();
  certo(at1 === 'Inserir' && !temAba && at2 === 'Equação' && ss && /<m:t>yx=<\/m:t>/.test(b), JSON.stringify({ at1, temAba, at2, ss, b }));
  await p.keyboard.press('Backspace'); await espera(150);
});

await caso('Símbolos: Matemática Básica e Letras Gregas; π entra no cursor', async () => {
  await p.keyboard.press('End');
  await p.click('.ribbon [data-menu-faixa="simbolosEq"]'); await p.waitForSelector('[data-galeria-eq="simbolos"] [data-eq-simbolo]');
  const n1 = await p.$$eval('[data-eq-simbolo]', (l) => l.length);
  await p.selectOption('[data-galeria-eq="simbolos"] select', 'gregas'); await espera(150);
  const n2 = await p.$$eval('[data-eq-simbolo]', (l) => l.length), temOmega = await p.$$eval('[data-eq-simbolo="Ω"]', (l) => l.length);
  const grupos = await p.$$eval('[data-galeria-eq="simbolos"] option', (l) => l.map((o) => o.textContent));
  await p.click('[data-eq-simbolo="π"]'); await espera(300);
  const b = await ultima();
  certo(n1 > 60 && n2 === 54 && temOmega && grupos.length === 8 && /π/.test(b), JSON.stringify({ n1, n2, grupos, b: b.slice(-200) }));
});

await caso('as 11 listas de estruturas abrem desenhadas (MathML) e sem erro', async () => {
  const r = {};
  for (const m of ['fracaoEq', 'indiceEq', 'radicalEq', 'integralEq', 'operadorGrandeEq', 'colcheteEq', 'funcaoEq', 'acentoEq', 'limiteEq', 'operadorEq', 'matrizEq']) {
    await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForSelector('[data-galeria-eq] [data-eq-modelo]');
    r[m] = await p.$$eval('[data-galeria-eq] [data-eq-modelo]', (l) => [l.length, l.filter((b) => b.querySelector('math')).length]);
    await p.keyboard.press('Escape'); await espera(150);
  }
  const ruins = Object.entries(r).filter(([, [a, b]]) => !a || a !== b);
  certo(!ruins.length && r.integralEq[0] >= 21 && r.matrizEq[0] >= 19, JSON.stringify(r));
  return Object.values(r).reduce((s, [a]) => s + a, 0) + ' modelos';
});

await caso('escolher "a+b" e pôr Raiz Quadrada: o escolhido vai para dentro do radical, como no Word', async () => {
  await p.keyboard.press('End'); await p.keyboard.type('+a+b'); await espera(150);
  for (let i = 0; i < 3; i++) await p.keyboard.press('Shift+ArrowLeft');
  await estrutura('radicalEq', 'rd.q'); await espera(200);
  const b = await ultima();
  certo(/<m:rad><m:radPr><m:degHide m:val="1"\/><\/m:radPr><m:deg><\/m:deg><m:e><m:r>.*<m:t>a\+b<\/m:t><\/m:r><\/m:e><\/m:rad>/.test(b), b.slice(-500));
});

await caso('Comandos de Estrutura (botão direito dentro da fração): Alterar para Fração Linear grava m:type lin', async () => {
  const r = await p.$eval('.dc-eq-vista mfrac mi', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + 1, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await espera(200);
  await p.mouse.click(r.x, r.y, { button: 'right' }); await p.waitForSelector('[data-menu-eq]');
  const itens = await p.$$eval('[data-menu-eq] button', (l) => l.map((b) => b.textContent));
  await p.click('[data-menu-eq] [data-cmd="equacao.acao|fr:lin"]'); await espera(400);
  const b = await ultima();
  certo(itens.includes('Alterar para Em Linha') && itens.includes('Centralizado como Grupo') && itens.includes('Alterar para Fração Linear') && itens.includes('Remover Fração') && /<m:fPr><m:type m:val="lin"\/><\/m:fPr>/.test(b) && await sessao(), JSON.stringify({ itens, b: b.slice(0, 300) }));
});

await caso('Justificação › Esquerda (aba Equação) grava m:jc left e a equação vai para a esquerda', async () => {
  await p.click('.ribbon [data-menu-faixa="justificarEq"]'); await espera(250);
  await p.click('.rb-lista [data-cmd="equacao.justificar|left"]'); await espera(400);
  const b = await ultima(), al = await p.$eval('.dc-eq-vista .dc-eq-linha', (e) => e.style.textAlign);
  certo(/<m:oMathParaPr><m:jc m:val="left"\/><\/m:oMathParaPr>/.test(b) && al === 'left', JSON.stringify({ b: b.slice(0, 200), al }));
});

await caso('no meio do texto, Alt+= põe equação em linha; com Índice › Sobrescrito fica A = πr² na mesma linha do texto', async () => {
  await p.keyboard.press('Escape'); await fimDoTexto(); await p.keyboard.type(' A área é '); await p.keyboard.press('Alt+Equal'); await espera(600);
  await p.keyboard.type('A='); await p.click('.ribbon [data-menu-faixa="simbolosEq"]'); await p.waitForSelector('[data-eq-simbolo="π"]'); await p.click('[data-eq-simbolo="π"]'); await espera(250);
  await estrutura('indiceEq', 'ix.sup'); await p.keyboard.type('r'); await p.keyboard.press('ArrowRight'); await p.keyboard.type('2'); await espera(250);
  const b = await ultima(), ps = await paragrafos();
  certo(/^<m:oMath xmlns:m=/.test(b) && /<m:sSup><m:e><m:r>.*<m:t>r<\/m:t>.*<\/m:e><m:sup><m:r>.*<m:t>2<\/m:t>/.test(b) && ps.some((x) => x.startsWith('Texto depois. A área é') && x.endsWith('#2')), JSON.stringify({ b, ps }));
});

await caso('Opções › Exibição: com texto em volta, a equação vai para um parágrafo só dela (o texto fica antes)', async () => {
  const n0 = (await paragrafos()).length;
  await p.click('.ribbon [data-cmd="equacao.exibicao"]'); await espera(500);
  const ps = await paragrafos(), b = await ultima(), pres = await p.$eval('.ribbon [data-cmd="equacao.exibicao"]', (x) => x.getAttribute('aria-pressed') === 'true' || x.classList.contains('on'));
  await p.click('.ribbon [data-cmd="equacao.exibicao"]'); await espera(400);
  const b2 = await ultima();
  certo(ps.length === n0 + 1 && /^<m:oMathPara xmlns:m=/.test(b) && pres && /^<m:oMath xmlns:m=/.test(b2), JSON.stringify({ n0, ps, b: b.slice(0, 80), pres, b2: b2.slice(0, 80) }));
});

await caso('Matriz 2×2 e Inserir Coluna Depois: 3 colunas (m:count 3) e 6 lugares; seta para baixo desce uma linha', async () => {
  await p.keyboard.press('End'); await p.keyboard.type('+'); await estrutura('matrizEq', 'mat.2x2'); await p.keyboard.type('1');
  await p.click('.dc-eq-vista .dc-eq-menu'); await p.waitForSelector('[data-menu-eq]'); /* o botão da caixa da equação (Comandos de Estrutura, como no Word) */
  await p.click('[data-menu-eq] [data-cmd="equacao.acao|colDepois"]'); await espera(400);
  await p.keyboard.press('ArrowDown'); await p.keyboard.type('4'); await espera(250);
  const b = await ultima(), m = /<m:m>[\s\S]*<\/m:m>/.exec(b)[0];
  certo(/<m:count m:val="3"\/>/.test(m) && (m.match(/<m:e>/g) || []).length === 6 && (m.match(/<m:mr>/g) || []).length === 2 && /<m:mr><m:e><m:r>.*<m:t>4<\/m:t>/.test(m.split('</m:mr>')[1] + '</m:mr>'), m);
});

await caso('Fórmula pronta Desvio Padrão num parágrafo vazio: exibição com m:rad, m:nary (∑) e a barra do x', async () => {
  await p.keyboard.press('Escape'); await fimDoTexto(); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="equacaoDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="equacaoDoc"]'));
  await p.click('[data-eq-pronta="desvio"]'); await espera(600);
  const b = await ultima();
  certo(/^<m:oMathPara/.test(b) && /<m:rad>/.test(b) && /<m:chr m:val="∑"\/>/.test(b) && /<m:chr m:val="̅"\/>/.test(b), b.slice(0, 400));
});

let ARQ = '';
await caso('Salvar como Word: o document.xml tem as equações (m:oMathPara e m:oMath com xmlns:m) e é XML válido; o LibreOffice abre', async () => {
  await p.keyboard.press('Escape'); await espera(200);
  ARQ = await salvarWord();
  const x = xmlDe(ARQ, 'word/document.xml');
  const valido = py(`import sys,zipfile,xml.dom.minidom
z=zipfile.ZipFile(sys.argv[1]); xml.dom.minidom.parseString(z.read('word/document.xml')); print('ok')`, ARQ);
  let lo = 'sem LibreOffice';
  const soffice = ['/home/claude/libreoffice/soffice', '/usr/bin/soffice'].find((f) => existsSync(f));
  if (soffice) { execFileSync(soffice, ['--headless', '--convert-to', 'pdf', '--outdir', pasta, ARQ], { timeout: 120000, stdio: 'ignore' }); const pdf = ARQ.replace(/\.docx$/, '.pdf'); lo = existsSync(pdf) ? py(`import sys,subprocess; print(subprocess.run(['pdftotext',sys.argv[1],'-'],capture_output=True,text=True).stdout.replace('\\n',' ')[:300])`, pdf) : 'sem pdf'; }
  certo((x.match(/<m:oMathPara/g) || []).length >= 2 && /<m:oMath xmlns:m="http:\/\/schemas.openxmlformats.org\/officeDocument\/2006\/math">/.test(x) && valido === 'ok' && (lo === 'sem LibreOffice' || /x/.test(lo)), JSON.stringify({ n: (x.match(/<m:oMath/g) || []).length, valido, lo }));
  return lo.slice(0, 60);
});

await caso('abrir o .docx salvo: as equações voltam desenhadas, iguais', async () => {
  const antes = await eqs();
  await abrirWord(ARQ); await espera(600);
  const depois = await eqs(), mathml = await p.$$eval('.dc-area .dc-texto math', (l) => l.length);
  certo(depois.length === antes.length && depois.every((b, i) => b === antes[i]) && mathml >= antes.length, JSON.stringify({ a: antes.length, d: depois.length, mathml }));
});

await caso('equação feita no Word (somatório, colchetes que crescem, acento, matriz, função) aparece certa', async () => {
  const arq = join(pasta, 'word.docx');
  py(`import sys, zipfile
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'; M='http://schemas.openxmlformats.org/officeDocument/2006/math'
r=lambda t: '<m:r><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t>'+t+'</m:t></m:r>'
eq='<m:oMathPara><m:oMath>'+r('S=')+'<m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/><m:ctrlPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/><w:i/></w:rPr></m:ctrlPr></m:naryPr><m:sub>'+r('i=1')+'</m:sub><m:sup>'+r('n')+'</m:sup><m:e><m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr><m:e><m:acc><m:accPr><m:chr m:val="̂"/></m:accPr><m:e>'+r('y')+'</m:e></m:acc></m:e></m:d></m:e></m:nary>'+r('+')+'<m:func><m:funcPr/><m:fName><m:r><m:rPr><m:sty m:val="p"/></m:rPr>'+'<m:t>sin</m:t></m:r></m:fName><m:e>'+r('θ')+'</m:e></m:func><m:m><m:mr><m:e>'+r('1')+'</m:e><m:e>'+r('0')+'</m:e></m:mr><m:mr><m:e>'+r('0')+'</m:e><m:e>'+r('1')+'</m:e></m:mr></m:m></m:oMath></m:oMathPara>'
doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+W+'" xmlns:m="'+M+'"><w:body><w:p><w:r><w:t>Do Word:</w:t></w:r></w:p><w:p>'+eq+'</w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
ct='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
rels='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
z=zipfile.ZipFile(sys.argv[1],'w'); z.writestr('[Content_Types].xml',ct); z.writestr('_rels/.rels',rels); z.writestr('word/document.xml',doc); z.close()`, arq);
  await abrirWord(arq); await espera(800);
  const r = await p.$eval('.dc-area .dc-texto .dc-eq math', (m) => ({ op: !!m.querySelector('munderover mo[largeop]'), cresce: [...m.querySelectorAll('mo[fence]')].map((x) => x.textContent + x.getAttribute('stretchy')).join(''), acento: !!m.querySelector('mover[accent]'), tab: m.querySelectorAll('mtable mtd').length, sin: (m.querySelector('mrow[data-r$=".0"] mi') || {}).getAttribute ? m.querySelector('mi[mathvariant="normal"]') && m.querySelector('mi[mathvariant="normal"]').textContent : '' }));
  certo(r.op && r.cresce === '[true]true' && r.acento && r.tab === 4 && r.sin === 's', JSON.stringify(r));
});

await caso('Imprimir: as frações saem na folha e os quadradinhos vazios não aparecem', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.press('Alt+Equal'); await espera(500);
  await estrutura('fracaoEq', 'fr.bar'); await p.keyboard.press('Escape'); await espera(300);
  await p.keyboard.press('Control+p'); await espera(1500);
  const r = await p.evaluate(() => [window.__fracoesImpressas, window.__phVisivel]);
  if (await p.$('.rg-jan [data-janela-ok], [data-imprimir-ok]')) { await p.click('[data-imprimir-ok], .rg-jan [data-janela-ok]').catch(() => {}); await espera(1500); }
  const r2 = await p.evaluate(() => [window.__fracoesImpressas, window.__phVisivel]);
  const v = r2[0] != null ? r2 : r;
  certo(v[0] >= 1 && v[1] === false, JSON.stringify({ r, r2 }));
});

await caso('a faixa da Equação cabe em 1366 px sem rolagem lateral', async () => {
  const r = await p.$eval('.dc-eq-vista mi, .dc-eq-vista .eq-ph', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + 1, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await espera(600);
  const at = await abaAtiva();
  const w = await p.$eval('.ribbon', (e) => [e.scrollWidth, e.clientWidth]);
  certo(at === 'Equação' && w[0] <= w[1] + 1, JSON.stringify({ at, w }));
});

/* ---------- v0.6.166 (0.8.0b): Conversões e número ---------- */
const novaEq = async () => { await p.keyboard.press('Escape'); await espera(150); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.press('Alt+Equal'); await espera(500); };
const atual = () => p.evaluate(() => { const v = document.querySelector('.dc-area .dc-texto').pmViewDesc, s = v.node && document.querySelector('.dc-area .dc-texto'); const ed = s.pmViewDesc; return ''; });
await caso('v0.6.166: Conversões na aba Equação: Unicode ligado (padrão), LaTeX, Converter e Texto Normal; Número da Equação em Opções', async () => {
  await novaEq();
  const u = await pressionado('equacao.unicode'), l = await pressionado('equacao.latex');
  const tem = await p.$$eval('.ribbon [data-cmd="equacao.textoNormal"], .ribbon [data-menu-faixa="converterEq"], .ribbon [data-cmd="equacao.numero"]', (x) => x.length);
  certo(u && !l && tem === 3, JSON.stringify({ u, l, tem }));
});
await caso('v0.6.166: Unicode: "x^2 " vira x², "+a/b " vira fração e "\\alpha " vira α, como no Word', async () => {
  await p.keyboard.type('x^2 '); await espera(150); await p.keyboard.type('+a/b '); await espera(150); await p.keyboard.type('+\\alpha '); await espera(300);
  const b = await escolhidaEq();
  certo(/<m:sSup><m:e>.*<m:t>x<\/m:t>.*<m:sup>.*<m:t>2<\/m:t>/.test(b) && /<m:f><m:num>.*<m:t>a<\/m:t>.*<m:den>.*<m:t>b<\/m:t>/.test(b) && /<m:t>\+α<\/m:t>/.test(b) && !/\^|\\/.test(b), b);
});
await caso('v0.6.166: Converter › Atual – Linear mostra o texto (x^2+a/b+α) e Atual – Profissional monta de novo', async () => {
  await menuEq('converterEq', 'equacao.converter|atualLin');
  const lin = await escolhidaEq();
  await menuEq('converterEq', 'equacao.converter|atualProf');
  const pro = await escolhidaEq();
  certo(/<m:t>x\^2\+a\/b\+α<\/m:t>/.test(lin) && !/<m:f>/.test(lin) && /<m:f>/.test(pro) && /<m:sSup>/.test(pro), JSON.stringify({ lin: lin.slice(-160), pro: pro.slice(-200) }));
});
await caso('v0.6.166: LaTeX: "\\frac{1}{2} " vira fração e "\\sqrt[3]{x} " raiz cúbica; a escolha fica guardada', async () => {
  await p.click('.ribbon [data-cmd="equacao.latex"]'); await espera(300);
  await novaEq(); await p.keyboard.type('y=\\frac{1}{2} '); await espera(200); await p.keyboard.type('+\\sqrt[3]{x} '); await espera(300);
  const b = await escolhidaEq(), l = await pressionado('equacao.latex'), guardado = await p.evaluate(() => localStorage.getItem('efcdocs-eq-formato'));
  await p.click('.ribbon [data-cmd="equacao.unicode"]'); await espera(200);
  certo(/<m:f><m:num>.*<m:t>1<\/m:t>.*<m:den>.*<m:t>2<\/m:t>/.test(b) && /<m:rad><m:deg>.*<m:t>3<\/m:t>.*<\/m:deg><m:e>.*<m:t>x<\/m:t>/.test(b) && l && guardado === 'latex', JSON.stringify({ b, l, guardado }));
});
await caso('v0.6.166: Texto Normal: "para todo " entra como texto comum (m:nor, com o espaço) e desliga', async () => {
  await p.keyboard.press('End'); await p.click('.ribbon [data-cmd="equacao.textoNormal"]'); await espera(200);
  const lig = await pressionado('equacao.textoNormal');
  await p.keyboard.type(' para todo'); await p.click('.ribbon [data-cmd="equacao.textoNormal"]'); await espera(200); await p.keyboard.type('x'); await espera(200);
  const b = await escolhidaEq();
  certo(lig && /<m:r><m:rPr><m:nor\/><\/m:rPr><w:rPr>.*?<\/w:rPr><m:t xml:space="preserve"> para todo<\/m:t><\/m:r>/.test(b) && /<m:t>x<\/m:t><\/m:r><\/m:oMath>/.test(b), b.slice(-400));
});
await caso('v0.6.166: Número da Equação: (1) na margem direita; a próxima ganha (2); de novo tira', async () => {
  await p.click('.ribbon [data-cmd="equacao.numero"]'); await espera(400);
  const b1 = await escolhidaEq();
  const pos = await p.$eval('.dc-eq-sel .dc-eq-numerada', (e) => { const m = e.querySelectorAll('math'); const q = e.getBoundingClientRect(), a = m[0].getBoundingClientRect(), n = m[1].getBoundingClientRect(); return { centro: Math.round((a.left + a.right) / 2 - (q.left + q.right) / 2), dir: Math.round(q.right - n.right), num: m[1].textContent }; });
  await novaEq(); await p.keyboard.type('z=1'); await p.click('.ribbon [data-cmd="equacao.numero"]'); await espera(400);
  const b2 = await escolhidaEq();
  await p.click('.ribbon [data-cmd="equacao.numero"]'); await espera(400);
  const b3 = await escolhidaEq();
  certo(/<m:eqArr><m:e>.*#<\/m:t><\/m:r><m:d><m:e>.*<m:t>1<\/m:t>/.test(b1) && Math.abs(pos.centro) < 40 && pos.dir < 4 && pos.num === '(1)' && /<m:t>2<\/m:t><\/m:r><\/m:e><\/m:d>/.test(b2) && !/eqArr/.test(b3), JSON.stringify({ pos, b2: b2.slice(-200), b3: b3.slice(-100) }));
});
await caso('v0.6.166: escrito à mão "E=mc^2#(5)" e Enter numera, como no Word', async () => {
  await novaEq(); await p.keyboard.type('E=mc^2 #(5)'); await p.keyboard.press('Enter'); await espera(400);
  const b = (await eqs()).find((x) => x.includes('<m:t>E=m'));
  certo(b && /<m:eqArr><m:e>/.test(b) && /#\(5\)<\/m:t>/.test(b) && /<m:sSup><m:e><m:r>.*?<m:t>c<\/m:t>/.test(b), b);
});
await caso('v0.6.166: Converter › Tudo – Linear e Tudo – Profissional passam por todas as equações', async () => {
  const r = await p.$eval('.dc-eq-vista mi', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + 1, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await espera(500);
  const antes = (await eqs()).filter((b) => /<m:f>/.test(b)).length;
  await menuEq('converterEq', 'equacao.converter|tudoLin');
  const lin = (await eqs()).filter((b) => /<m:f>/.test(b)).length;
  await menuEq('converterEq', 'equacao.converter|tudoProf');
  const pro = (await eqs()).filter((b) => /<m:f>/.test(b)).length;
  certo(antes >= 2 && lin === 0 && pro >= antes - 1, JSON.stringify({ antes, lin, pro }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });

console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
