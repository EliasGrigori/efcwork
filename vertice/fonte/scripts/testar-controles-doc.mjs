/* Vértice Docs v0.6.140 (0.7.4a): a aba Desenvolvedor e os Controles de Conteúdo, como no Word (W346 a W356): ligar a aba em Exibir
   (fica ligada ao recarregar), os 9 controles, preencher no clique (texto, caixa, lista, combinação, data, imagem, seção repetida,
   galeria), Modo de Design e Propriedades (título, itens, bloqueio), o Word salvo (w:sdt, python-docx, LibreOffice) e abrir de novo.
   Falha na v0.6.139 (não havia). Uso: node scripts/testar-controles-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'controles-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `c${Date.now()}.docx`); await d.saveAs(arq); await aba('Desenvolvedor'); return arq;
}
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const fimDoTexto = async () => { const r = await p.evaluate(() => { const l = document.querySelectorAll('.dc-texto > .dc-p'); const d = l[l.length - 1]; d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return [q.right - 4, q.top + q.height / 2]; }); await p.mouse.click(...r); await p.keyboard.press('End'); };
const cc = (tipo, i = 0) => p.$$(`.dc-texto .dc-cc[data-tipo="${tipo}"], .dc-texto .dc-cc-bloco[data-tipo="${tipo}"]`).then((l) => l[i]);
const clicar = async (tipo, i = 0) => { const e = await cc(tipo, i); await e.scrollIntoViewIfNeeded(); await e.click(); await espera(500); };
const novaLinha = async (rotulo) => { await fimDoTexto(); await p.keyboard.press('Enter'); await p.keyboard.type(rotulo + ' '); };
const inserir = async (id) => { await aba('Desenvolvedor'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(600); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('FICHA DE RECEBIMENTO (modelo inventado)');

await caso('Exibir › Desenvolvedor liga a aba (com os 9 controles, Modo de Design e Propriedades) e ela fica ligada ao recarregar', async () => {
  const antes = !!(await p.$('.tab:has-text("Desenvolvedor")'));
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.desenvolvedor"]'); await espera(500);
  await aba('Desenvolvedor');
  const ids = await p.$$eval('.ribbon [data-cmd^="dev."]:not([data-cmd="dev.restringir"])', (l) => l.map((b) => b.getAttribute('data-cmd'))); /* v0.6.141: Restringir Edição fica no grupo Proteger */
  await p.reload(); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(800);
  const depois = !!(await p.$('.tab:has-text("Desenvolvedor")'));
  certo(!antes && ids.length === 11 && depois, JSON.stringify({ antes, n: ids.length, depois }));
});

await caso('Texto Simples: entra com o "Clique ou toque aqui" cinza; o clique abre o painel e o texto escrito fica no controle', async () => {
  await novaLinha('Lote:'); await inserir('dev.texto');
  const plc = await p.$eval('.dc-texto .dc-cc[data-tipo="texto"]', (e) => [e.classList.contains('dc-cc-plc'), e.textContent]);
  await clicar('texto'); await p.waitForSelector('[data-painel-controle]'); await p.fill('[data-painel-controle] [data-campo="texto"]', 'L-2026-118'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(500);
  const t = await p.$eval('.dc-texto .dc-cc[data-tipo="texto"]', (e) => [e.classList.contains('dc-cc-plc'), e.textContent]);
  certo(plc[0] && /Clique ou toque aqui/.test(plc[1]) && !t[0] && t[1] === 'L-2026-118', JSON.stringify({ plc, t }));
});

await caso('Texto Formatado: aceita várias linhas', async () => {
  await novaLinha('Observação:'); await inserir('dev.formatado');
  await clicar('formatado'); await p.fill('[data-painel-controle] [data-campo="texto"]', 'Caixa 3 amassada\nSem perda'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(500);
  const t = await (await cc('formatado')).textContent();
  certo(/amassada\nSem perda/.test(t), JSON.stringify(t));
});

await caso('Caixa de Seleção: o clique marca e desmarca (☐ e ☒)', async () => {
  await novaLinha('Amostra coletada:'); await inserir('dev.caixa');
  await clicar('caixa'); const a = await (await cc('caixa')).textContent();
  await clicar('caixa'); const b = await (await cc('caixa')).textContent();
  await clicar('caixa'); const c = await (await cc('caixa')).textContent();
  certo(a === '☒' && b === '☐' && c === '☒', JSON.stringify({ a, b, c }));
});

await caso('Lista Suspensa: no Modo de Design, Propriedades põe título e itens; fora dele, o clique escolhe "Conforme"', async () => {
  await novaLinha('Situação:'); await inserir('dev.lista');
  await p.click('.ribbon [data-cmd="dev.design"]'); await espera(300);
  await clicar('lista'); await p.click('.ribbon [data-cmd="dev.propriedades"]'); await p.waitForSelector('[data-janela-props-controle]');
  await p.fill('[data-campo="titulo"]', 'Situação do lote');
  for (const t of ['Conforme', 'Não conforme', 'Em análise']) { await p.fill('[data-campo="novoItem"]', t); await p.click('[data-adicionar]'); }
  await p.click('[data-janela-ok]'); await espera(500);
  const tag = await p.$eval('.dc-texto .dc-cc[data-tipo="lista"]', (e) => getComputedStyle(e, '::before').content);
  await p.click('.ribbon [data-cmd="dev.design"]'); await espera(300);
  await clicar('lista'); await p.waitForSelector('[data-painel-controle]');
  const n = await p.$$eval('[data-painel-controle] [data-item]', (l) => l.map((b) => b.textContent));
  await p.click('[data-painel-controle] [data-item="1"]'); await espera(500);
  const t = await (await cc('lista')).textContent();
  certo(/Situação do lote/.test(tag) && n.length === 4 && t === 'Conforme', JSON.stringify({ tag, n, t }));
});

await caso('Seletor de Data: escolhe a data no calendário e mostra 05/12/2026', async () => {
  await novaLinha('Data:'); await inserir('dev.data');
  await clicar('data'); await p.waitForSelector('[data-painel-controle] [data-campo="data"]');
  await p.fill('[data-painel-controle] [data-campo="data"]', '2026-12-05'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(500);
  const t = await (await cc('data')).textContent();
  certo(t === '05/12/2026', t);
});

await caso('Caixa de Combinação: aceita escrever outro valor', async () => {
  await novaLinha('Transportadora:'); await inserir('dev.combinacao');
  await clicar('combinacao'); await p.fill('[data-painel-controle] [data-campo="texto"]', 'Frota própria'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(500);
  certo(await (await cc('combinacao')).textContent() === 'Frota própria');
});

await caso('Imagem: escolher a foto põe a imagem dentro do controle', async () => {
  const png = join(pasta, 'foto.png');
  py(`import sys,zlib,struct
w,h=40,30
raw=b''.join(b'\\x00'+bytes([200,120,40])*w for _ in range(h))
def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
open(sys.argv[1],'wb').write(b'\\x89PNG\\r\\n\\x1a\\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw))+ch(b'IEND',b''))`, png);
  await novaLinha('Foto:'); await inserir('dev.imagem');
  await clicar('imagem'); await p.setInputFiles('[data-painel-controle] [data-campo="imagem"]', png); await espera(1200);
  const img = await p.$$eval('.dc-texto img', (l) => l.length);
  certo(img >= 1, String(img));
});

await caso('Seção Repetida: o parágrafo vira item; "+ Item" no painel acrescenta outro', async () => {
  await fimDoTexto(); await p.keyboard.press('Enter'); await p.keyboard.type('Participante: Ana Souza'); await inserir('dev.repetida');
  await clicar('repetida'); await p.waitForSelector('[data-painel-controle] [data-mais-item]');
  await p.click('[data-mais-item]'); await p.fill('[data-painel-controle] [data-campo="item1"]', 'Participante: Bruno Lima'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(600);
  const t = await p.$eval('.dc-texto .dc-cc-bloco[data-tipo="repetida"]', (e) => e.innerText);
  certo(/Ana Souza/.test(t) && /Bruno Lima/.test(t), t);
});

await caso('Galeria de Blocos: o clique troca o bloco pronto (Elaborado, revisado e aprovado)', async () => {
  await fimDoTexto(); await inserir('dev.galeria');
  await clicar('galeria'); await p.click('[data-painel-controle] [data-item="aprovacao"]'); await espera(600);
  const t = await p.$eval('.dc-texto .dc-cc-bloco[data-tipo="galeria"]', (e) => e.innerText);
  certo(/Aprovado por/.test(t), t);
});

await caso('Propriedades › "O controle não pode ser excluído": Delete e Backspace não apagam o controle', async () => {
  await p.click('.ribbon [data-cmd="dev.design"]'); await espera(300);
  await clicar('texto'); await p.click('.ribbon [data-cmd="dev.propriedades"]'); await p.waitForSelector('[data-janela-props-controle]');
  await p.check('[data-campo="naoApaga"]'); await p.click('[data-janela-ok]'); await espera(400);
  await clicar('texto'); await p.keyboard.press('Delete'); await espera(300); await p.keyboard.press('Backspace'); await espera(300);
  const n = await p.$$eval('.dc-texto .dc-cc[data-tipo="texto"]', (l) => l.length);
  await p.click('.ribbon [data-cmd="dev.design"]'); await espera(300);
  certo(n === 1, String(n));
});

let arq;
await caso('o Word salvo: cada controle no XML do Word (w:text, w14:checkbox, w:dropDownList, w:date, w:comboBox, w:picture, w15:repeatingSection, w:docPartList), python-docx abre', async () => {
  arq = await salvarWord(); const d = xmlDe(arq, 'word/document.xml');
  const r = py(`import sys,docx
print(len(docx.Document(sys.argv[1]).paragraphs))`, arq);
  const tem = ['<w:text/>', '<w14:checked w14:val="1"/>', '<w:listItem w:displayText="Conforme" w:value="Conforme"/>', 'w:fullDate="2026-12-05T00:00:00Z"', '<w:comboBox>', '<w:picture/>', '<w15:repeatingSectionItem', '<w:docPartList>', '<w:alias w:val="Situação do lote"/>', '<w:lock w:val="sdtLocked"/>'].filter((x) => !d.includes(x));
  const itens = (d.match(/<w15:repeatingSectionItem/g) || []).length;
  certo(!tem.length && itens === 2 && Number(r) > 5, JSON.stringify({ falta: tem, itens, r }));
});

await caso('o LibreOffice lê os valores escritos (PDF com L-2026-118, Conforme, 05/12/2026 e Bruno Lima)', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-'], { encoding: 'utf8' });
  certo(['L-2026-118', 'Conforme', '05/12/2026', 'Bruno Lima', 'Aprovado por'].every((x) => t.includes(x)), t.slice(0, 300));
});

await caso('abrir o Word salvo de novo: os controles voltam e continuam preenchíveis', async () => {
  const p2 = await ctx.newPage(); await p2.goto(BASE + '#/docx'); await p2.waitForSelector('[data-abrir-word]');
  await p2.setInputFiles('[data-word-arquivo]', arq); await p2.waitForSelector('.dc-texto .dc-p'); await p2.waitForTimeout(1500);
  const tipos = await p2.$$eval('.dc-texto .dc-cc, .dc-texto .dc-cc-bloco', (l) => l.map((e) => e.getAttribute('data-tipo')).sort());
  const img = await p2.$$eval('.dc-texto img', (l) => l.length); /* o controle de imagem preenchido aparece como a imagem */
  const c = await p2.$('.dc-texto .dc-cc[data-tipo="caixa"]'); await c.click(); await p2.waitForTimeout(400);
  const t = await (await p2.$('.dc-texto .dc-cc[data-tipo="caixa"]')).textContent();
  await p2.close();
  certo(tipos.length === 8 && img >= 1 && t === '☐', JSON.stringify({ tipos, img, t }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falha(s)`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
