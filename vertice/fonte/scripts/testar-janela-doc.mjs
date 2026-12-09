/* Vértice Docs v0.6.161 (0.7.8c): Exibir › Janela (Dividir, Exibir Lado a Lado, Rolagem Sincronizada, Redefinir Posição),
   Revisão › Ler em Voz Alta (barra, palavra pintada, pausar, próximo, velocidade, voz; a voz do navegador é trocada por uma
   de teste) e Verificar Acessibilidade, Arquivo › Inspecionar Documento e Verificar Compatibilidade, Alt + arrastar (bloco),
   Efeitos de Forma junto do Contorno e o Enter no fim do Título. Falha na v0.6.160. Dados inventados.
   Uso: node scripts/testar-janela-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE.replace(/\/[^/]*$/, '').replace(/(https?:\/\/[^/]+).*/, '$1') }).catch(() => {});
await ctx.addInitScript(() => {
  globalThis.EFC_MENU_FIXO = true;
  /* a voz de teste: fala uma palavra a cada VOZ_PASSO ms e avisa a palavra como o navegador */
  const vozes = [{ name: 'Voz Teste', lang: 'pt-BR', voiceURI: 'teste', default: true, localService: true }, { name: 'Outra Voz', lang: 'pt-BR', voiceURI: 'outra', default: false, localService: true }];
  const s = { falando: null, pausado: false, faladas: [], getVoices: () => vozes, addEventListener() {}, removeEventListener() {},
    speak(u) {
      s.faladas.push({ texto: u.text, rate: u.rate, voz: u.voice && u.voice.name }); s.falando = u;
      const pal = [...u.text.matchAll(/\S+/g)]; let i = 0;
      const passo = () => { if (s.falando !== u) return; if (s.pausado) { setTimeout(passo, 40); return; } if (i < pal.length) { if (u.onboundary) u.onboundary({ name: 'word', charIndex: pal[i].index }); i++; setTimeout(passo, globalThis.VOZ_PASSO || 150); } else { s.falando = null; if (u.onend) u.onend({}); } };
      setTimeout(passo, 30);
    },
    cancel() { s.falando = null; }, pause() { s.pausado = true; }, resume() { s.pausado = false; } };
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
});
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'janela-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}: ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const IMG = join(pasta, 'foto.png'); py(`import sys
from PIL import Image
Image.new('RGB',(400,240),'#2e6e3c').save(sys.argv[1])`, IMG);
const textos = () => p.$$eval('.dc-area .dc-texto > .dc-p', (l) => l.map((e) => e.textContent));
const pPrDe = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); const v = el && el.pmViewDesc; return v && v.node ? v.node.attrs.pPr || '' : ''; }, t);
/** põe o cursor no começo do parágrafo (pela seleção do navegador, sem depender da linha clicada) */
async function noInicio(t) {
  await noParagrafo(t);
  await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const n = w.nextNode(); const r = document.createRange(); r.setStart(n, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r); }, t);
  await espera(200);
}
async function noParagrafo(t, fim = false) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left + 4, y: q.top + 8 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await espera(150); if (fim) await p.keyboard.press('End'); await espera(100);
}
const itensMenu = async (menu) => { await p.click(`.ribbon [data-menu-faixa="${menu}"]`); await espera(250); const l = await p.$$eval('.rb-lista [data-cmd]', (x) => x.map((y) => y.getAttribute('data-cmd'))); await p.keyboard.press('Escape'); await espera(150); return l; };
const T = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga. ';

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Recebimento'); await p.keyboard.press('Enter');
for (let i = 0; i < 14; i++) { await p.keyboard.type(`Item ${i + 1}. ` + T.repeat(3)); await p.keyboard.press('Enter'); }
await p.keyboard.type('Fim do procedimento.'); await espera(500);

await caso('Enter no fim do Título: o parágrafo novo volta a ser Normal (como no Word); no meio, continua Título', async () => {
  await noParagrafo('Recebimento'); await p.keyboard.press('Control+Alt+1'); await espera(200); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Texto depois do título'); await espera(300);
  const novo = await pPrDe('Texto depois do título'), tit = await pPrDe('Recebimento');
  await noParagrafo('Recebimento'); await p.keyboard.press('End'); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Enter'); await espera(200);
  const meio = await pPrDe('mento');
  await p.keyboard.press('Backspace'); await espera(200);
  certo(/Ttulo1|Heading1|Titulo1/i.test(tit) && !/pStyle/.test(novo) && /pStyle/.test(meio), JSON.stringify({ tit, novo, meio }));
});

await caso('a faixa: Exibir › Janela (Dividir, Exibir Lado a Lado, Rolagem Sincronizada, Redefinir Posição); Revisão › Fala e Acessibilidade; Arquivo › Verificar se Há Problemas', async () => {
  await aba('Exibir'); const jan = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')).filter((c) => /dividir|LadoALado|rolagemSinc|redefinirPos/.test(c)));
  await aba('Revisão'); const voz = !!(await p.$('.ribbon [data-cmd="revisao.lerVoz"]')); const ac = await itensMenu('acessibilidadeDoc');
  await aba('Arquivo'); const pr = await itensMenu('problemasDoc');
  certo(['exibir.dividir', 'exibir.verLadoALado', 'exibir.rolagemSincronizada', 'exibir.redefinirPosicao'].every((x) => jan.includes(x)) && voz && ac.join() === 'revisao.acessibilidade,imagemDoc.textoAlt' && pr.join() === 'arquivo.inspecionar,revisao.acessibilidade,arquivo.compatibilidade', JSON.stringify({ jan, voz, ac, pr }));
});

await caso('Dividir: a parte de baixo mostra o mesmo documento; digitar embaixo aparece em cima, e em cima aparece embaixo', async () => {
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.dividir"]'); await p.waitForSelector('[data-divisao] .dc-texto-div');
  const n = await p.$$eval('[data-divisao] .dc-texto-div > .dc-p', (l) => l.length);
  const r = await p.evaluate(() => { const l = document.querySelectorAll('[data-divisao] .dc-texto-div > .dc-p'), e = l[l.length - 1]; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.right - 2, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await p.keyboard.type(' Escrito embaixo.'); await espera(300);
  const cima = (await textos()).some((t) => t.endsWith('Escrito embaixo.'));
  await noParagrafo('Item 1.'); await p.keyboard.press('Home'); await p.keyboard.type('Novo: '); await espera(300);
  const baixo = await p.$$eval('[data-divisao] .dc-texto-div > .dc-p', (l) => l.some((e) => e.textContent.startsWith('Novo: Item 1.')));
  const ativo = await p.$eval('.ribbon [data-cmd="exibir.dividir"]', (b) => b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true');
  certo(n >= 16 && cima && baixo && ativo, JSON.stringify({ n, cima, baixo, ativo }));
});

await caso('Dividir: Ctrl+Z embaixo desfaz em cima; dois cliques na barra tiram a divisão', async () => {
  const r = await p.evaluate(() => { const l = document.querySelectorAll('[data-divisao] .dc-texto-div > .dc-p'), e = l[l.length - 1]; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.right - 2, y: q.top + q.height / 2 }; });
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await p.keyboard.type('XYZ'); await espera(700); await p.keyboard.press('Control+z'); await espera(300);
  const t = (await textos()).find((x) => x.startsWith('Fim do procedimento')) || '';
  const b = await p.$('[data-div-barra]'); const q = await b.boundingBox(); await p.mouse.dblclick(q.x + q.width / 2, q.y + q.height / 2); await espera(300);
  certo(!t.includes('XYZ') && !(await p.$('[data-divisao]')), JSON.stringify({ t }));
});

let arqDocx = '';
await caso('Exibir Lado a Lado: escolher uma versão deste documento mostra as folhas dela ao lado, só leitura, com Rolagem Sincronizada', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.historicoVersoes"]'); await p.waitForSelector('[data-painel-versoes]');
  await p.fill('[data-ver-motivo]', 'Antes da revisão'); await p.click('[data-ver-salvar]'); await espera(400); await p.click('[data-painel-versoes] [aria-label="Fechar o painel"]'); await espera(300);
  const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.exportarWord"]'); })()]); arqDocx = join(pasta, 'outro.docx'); await d.saveAs(arqDocx);
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.verLadoALado"]'); await p.waitForSelector('.dc-jan-lado');
  const itens = await p.$$eval('[data-lado-item]', (l) => l.map((b) => b.textContent));
  await p.click('[data-lado-item^="v:"]'); await p.click('.dc-jan-lado [data-janela-ok]');
  await p.waitForSelector('[data-lado-a-lado] .dc-vp-folha', { timeout: 20000 });
  const folhas = await p.$$eval('[data-lado-a-lado] .dc-vp-folha', (l) => l.length), sinc = !!(await p.$('[data-lado-sinc]'));
  const larg = await p.evaluate(() => [document.querySelector('.dc-area').getBoundingClientRect().width, document.querySelector('[data-lado-a-lado]').getBoundingClientRect().width].map(Math.round));
  certo(itens.some((t) => /Antes da revisão/.test(t)) && folhas >= 1 && sinc && Math.abs(larg[0] - larg[1]) < 30, JSON.stringify({ itens, folhas, sinc, larg }));
});

await caso('Rolagem Sincronizada: rolar o documento rola o do lado; desligada, não rola; Redefinir Posição volta as metades iguais', async () => {
  const ladoTop = () => p.$eval('[data-lado-rolo]', (e) => Math.round(e.scrollTop));
  await p.$eval('.dc-area', (e) => { e.scrollTop = e.scrollHeight; }); await espera(300); const a1 = await ladoTop();
  await p.$eval('.dc-area', (e) => { e.scrollTop = 0; }); await espera(300); const a0 = await ladoTop();
  await p.click('.ribbon [data-cmd="exibir.rolagemSincronizada"]'); await espera(200);
  await p.$eval('.dc-area', (e) => { e.scrollTop = e.scrollHeight; }); await espera(300); const a2 = await ladoTop();
  const barra = await (await p.$('[data-lado-barra]')).boundingBox(); await p.mouse.move(barra.x + 4, barra.y + 200); await p.mouse.down(); await p.mouse.move(barra.x - 250, barra.y + 200, { steps: 4 }); await p.mouse.up(); await espera(200);
  const arrastado = await p.$eval('[data-lado-a-lado]', (e) => Math.round(e.getBoundingClientRect().width));
  await p.click('.ribbon [data-cmd="exibir.redefinirPosicao"]'); await espera(200);
  const larg = await p.evaluate(() => [document.querySelector('.dc-area').getBoundingClientRect().width, document.querySelector('[data-lado-a-lado]').getBoundingClientRect().width].map(Math.round));
  certo(a1 > 50 && a0 === 0 && a2 === 0 && arrastado > larg[1] + 150 && Math.abs(larg[0] - larg[1]) < 30, JSON.stringify({ a1, a0, a2, arrastado, larg }));
});

await caso('Exibir Lado a Lado com um .docx (Arquivo do Word…): abre ao lado com o nome do arquivo; clicar de novo fecha', async () => {
  await p.click('.ribbon [data-cmd="exibir.verLadoALado"]'); await espera(200); const fechou = !(await p.$('[data-lado-a-lado]'));
  await p.click('.ribbon [data-cmd="exibir.verLadoALado"]'); await p.waitForSelector('.dc-jan-lado');
  await p.setInputFiles('[data-lado-input]', arqDocx); await p.waitForSelector('[data-lado-a-lado] .dc-vp-folha', { timeout: 20000 });
  const nome = await p.textContent('[data-lado-nome]'); const txt = await p.$eval('[data-lado-a-lado]', (e) => e.textContent.includes('Item 3.'));
  await p.click('[data-lado-fechar]'); await espera(200);
  certo(fechou && nome === 'outro' && txt && !(await p.$('[data-lado-a-lado]')), JSON.stringify({ fechou, nome, txt }));
});

await caso('Ler em Voz Alta: a barra abre e lê do cursor; a palavra lida fica pintada e o parágrafo também', async () => {
  await noInicio('Item 2.');
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.lerVoz"]'); await p.waitForSelector('[data-barra-voz]'); await espera(500);
  const pal = await p.$$eval('.dc-area .dc-texto .dc-voz', (l) => l.map((e) => e.textContent).join('|')), par = await p.$$eval('.dc-area .dc-texto .dc-voz-par', (l) => l.map((e) => e.textContent).join('')).catch(() => '');
  const falou = await p.evaluate(() => speechSynthesis.faladas.map((f) => f.texto.slice(0, 12)));
  const estado = await p.getAttribute('[data-barra-voz]', 'data-voz-estado');
  certo(estado === 'lendo' && falou[0] === 'Item 2. A re' && 'Item 2. A recepção confere o lote, a temperatura e o lacre'.split(' ').includes(pal) && par.startsWith('Item 2.'), JSON.stringify({ estado, falou, pal, par: par.slice(0, 30) }));
});

await caso('Ler em Voz Alta: Pausar para e Reproduzir continua; Próximo e Ctrl+seta esquerda trocam o parágrafo', async () => {
  await p.click('[data-voz-play]'); await espera(500); const e1 = await p.getAttribute('[data-barra-voz]', 'data-voz-estado'); const w1 = await p.textContent('.dc-area .dc-texto .dc-voz'); await espera(400); const w2 = await p.textContent('.dc-area .dc-texto .dc-voz');
  await p.click('[data-voz-play]'); await espera(500); const e2 = await p.getAttribute('[data-barra-voz]', 'data-voz-estado');
  await p.click('[data-voz-proximo]'); await espera(400); const prox = await p.evaluate(() => speechSynthesis.faladas.at(-1).texto.slice(0, 8));
  await p.keyboard.press('Control+ArrowLeft'); await espera(400); const ant = await p.evaluate(() => speechSynthesis.faladas.at(-1).texto.slice(0, 8));
  certo(e1 === 'pausado' && w1 === w2 && e2 === 'lendo' && prox === 'Item 3. ' && ant === 'Item 2. ', JSON.stringify({ e1, w1, w2, e2, prox, ant }));
});

await caso('Ler em Voz Alta: Configurações mudam a velocidade (Alt+seta também) e a voz, e ficam guardadas; fechar para e tira a pintura', async () => {
  await p.click('[data-voz-config]'); await p.waitForSelector('[data-voz-painel]');
  await p.$eval('[data-voz-velocidade]', (r) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(r, '4'); r.dispatchEvent(new Event('input', { bubbles: true })); }); await espera(200);
  await p.selectOption('[data-voz-voz]', 'outra'); await espera(300);
  const f = await p.evaluate(() => speechSynthesis.faladas.at(-1)); const v = await p.textContent('[data-voz-veloc]');
  await p.keyboard.press('Escape'); await p.keyboard.press('Alt+ArrowRight'); await espera(300); const f2 = await p.evaluate(() => speechSynthesis.faladas.at(-1).rate);
  const guard = await p.evaluate(() => localStorage.getItem('vertice-voz-doc'));
  await p.click('[data-voz-fechar]'); await espera(300);
  const resto = await p.$$eval('.dc-area .dc-texto .dc-voz, .dc-area .dc-texto .dc-voz-par', (l) => l.length);
  certo(f.rate === 1.5 && f.voz === 'Outra Voz' && v === '1,5x' && f2 === 1.75 && /"veloc":1.75/.test(guard) && /outra/.test(guard) && !(await p.$('[data-barra-voz]')) && resto === 0, JSON.stringify({ f, v, f2, guard, resto }));
});

await caso('Ler em Voz Alta: com texto escolhido lê só ele; Ctrl+Alt+Espaço abre e fecha', async () => {
  await noInicio('Item 5.'); await p.keyboard.press('Control+Shift+ArrowRight'); await p.keyboard.press('Control+Shift+ArrowRight'); await espera(150);
  await p.keyboard.press('Control+Alt+Space'); await p.waitForSelector('[data-barra-voz]'); await espera(400);
  const t = await p.evaluate(() => speechSynthesis.faladas.at(-1).texto);
  await p.keyboard.press('Control+Alt+Space'); await espera(300);
  certo(/^Item 5\.?\s*$/.test(t) && !(await p.$('[data-barra-voz]')), JSON.stringify({ t }));
});

await caso('Verificar Acessibilidade: imagem sem descrição é Erro com as ações; Marcar como decorativa tira o erro; o painel confere de novo', async () => {
  await noParagrafo('Item 6.'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
  await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(1200);
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.acessibilidade"]'); await p.waitForSelector('[data-painel-acessibilidade]');
  const cats = await p.$$eval('[data-acess-cat]', (l) => l.map((e) => e.getAttribute('data-acess-cat')));
  await p.click('[data-acess-item="alt"] .dc-acess-ir'); await espera(300);
  const acoes = await p.$$eval('[data-acess-acao]', (l) => l.map((b) => b.getAttribute('data-acess-acao')));
  await p.click('[data-acess-acao="decorativa"]'); await espera(800);
  const depois = await p.$$eval('[data-acess-cat]', (l) => l.map((e) => e.getAttribute('data-acess-cat')));
  certo(cats.includes('alt') && acoes.join() === 'alt,decorativa' && !depois.includes('alt'), JSON.stringify({ cats, acoes, depois }));
});

await caso('Verificar Acessibilidade: tabela sem cabeçalho é Erro; "Usar a 1ª linha como cabeçalho" corrige; contraste baixo é Aviso', async () => {
  await noParagrafo('Item 8.'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(600);
  await aba('Revisão'); const tab = await p.$$eval('[data-acess-cat]', (l) => l.map((e) => e.getAttribute('data-acess-cat')));
  let corrigiu = 'sem tabela';
  if (tab.includes('cabecalho')) { await p.click('[data-acess-item="cabecalho"] .dc-acess-ir'); await espera(200); await p.click('[data-acess-acao="cabecalho"]'); await espera(600); corrigiu = !(await p.$$eval('[data-acess-cat]', (l) => l.map((e) => e.getAttribute('data-acess-cat')))).includes('cabecalho'); }
  await noParagrafo('Item 9.'); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await espera(150);
  await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]');
  await p.$eval('[data-campo="cor"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#eeeeee'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-janela-fonte] [data-janela-ok], [data-janela-ok]'); await espera(300);
  await espera(800); const c2 = await p.$$eval('[data-acess-cat]', (l) => l.map((e) => e.getAttribute('data-acess-cat')));
  await p.click('[data-painel-acessibilidade] header button'); await espera(200);
  certo(tab.includes('cabecalho') && corrigiu === true && c2.includes('contraste') && !(await p.$('[data-painel-acessibilidade]')), JSON.stringify({ tab, corrigiu, c2 }));
});

await caso('Inspecionar Documento: as categorias do Word; acha as versões e o texto oculto; Remover Tudo tira o texto oculto', async () => {
  await noParagrafo('Item 10.'); await p.keyboard.press('Home'); await p.keyboard.press('Control+Shift+ArrowRight'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]'); await p.check('[data-campo="oculto"]'); await p.click('[data-janela-ok]'); await espera(400);
  await aba('Arquivo'); await p.click('.ribbon [data-menu-faixa="problemasDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="arquivo.inspecionar"]'); await p.waitForSelector('[data-janela-inspecionar]');
  const cats = await p.$$eval('[data-insp]', (l) => l.map((e) => e.getAttribute('data-insp')));
  await p.click('[data-insp-ok]'); await espera(300);
  const achou = await p.$$eval('[data-insp-remover]', (l) => l.map((e) => e.getAttribute('data-insp-remover')));
  const ver = await p.textContent('[data-insp="comentarios"]');
  if (achou.includes('oculto')) { await p.click('[data-insp-remover="oculto"]'); await espera(400); }
  const depois = await p.$$eval('[data-insp-remover]', (l) => l.map((e) => e.getAttribute('data-insp-remover')));
  await p.click('.dc-jan-inspecionar .rodape .btn.primary, .dc-jan-inspecionar footer .btn.primary').catch(() => p.keyboard.press('Escape')); await espera(300);
  const t = (await textos()).find((x) => /^(Item 10\.|10\.)/.test(x.trim())) || (await textos()).find((x) => x.includes('A recepção') && !x.startsWith('Item')) || '';
  certo(cats.join() === 'comentarios,propriedades,xml,cabecalhos,oculto,invisivel' && achou.includes('oculto') && achou.includes('comentarios') && /versão|versões/.test(ver) && !depois.includes('oculto') && !t.startsWith('Item 10.'), JSON.stringify({ cats, achou, ver, depois, t: t.slice(0, 20) }));
});

await caso('Verificar Compatibilidade: mostra o modo do arquivo e o que as versões antigas perdem (a imagem decorativa), com as versões escolhidas', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-menu-faixa="problemasDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="arquivo.compatibilidade"]'); await p.waitForSelector('[data-janela-compat]');
  const sub = await p.textContent('.dc-jan-compat .janela-sub').catch(() => '');
  const l1 = await p.$$eval('[data-compat]', (l) => l.map((e) => e.getAttribute('data-compat')));
  for (const v of ['97', '2007', '2010']) await p.click(`[data-compat-versao="${v}"]`); await espera(200);
  const l0 = await p.$$eval('[data-compat]', (l) => l.map((e) => e.getAttribute('data-compat'))), okv = !!(await p.$('[data-compat-ok]'));
  await p.keyboard.press('Escape'); await espera(200);
  certo(/Word 2013 ou posterior|compatibilidade do Word/.test(sub) && l1.includes('decorativa') && !l0.length && okv, JSON.stringify({ sub: sub.slice(0, 80), l1, l0, okv }));
});

await caso('Alt + arrastar escolhe um bloco em coluna (um trecho por linha); Ctrl+N põe negrito só no bloco; Ctrl+C copia uma linha por trecho; Delete apaga', async () => {
  const caixa = await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith('Item 12.')); el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  await p.keyboard.down('Alt'); await p.mouse.move(caixa.x + 110, caixa.y + 6); await p.mouse.down(); await p.mouse.move(caixa.x + 270, caixa.y + caixa.h - 6, { steps: 6 }); await p.mouse.up(); await p.keyboard.up('Alt'); await espera(300);
  const trechos = await p.$$eval('.dc-area .dc-texto .dc-sel-sem', (l) => l.map((e) => e.textContent));
  await p.keyboard.press('Control+c'); await espera(200); const copia = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  await p.keyboard.press('Control+n'); await espera(300);
  const negritos = await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith('Item 12.')); return [...el.querySelectorAll('[data-rpr*="<w:b/>"]')].map((s) => s.textContent); });
  const tx = await textos(); const antes = (tx.find((t) => t.startsWith('Item 12.')) || '').length; certo(antes, 'sem Item 12: ' + JSON.stringify(tx.map((t) => t.slice(0, 12))));
  await p.keyboard.press('Delete'); await espera(300); const depois = (await textos()).find((t) => t.startsWith('Item 12.')).length;
  const linhas = copia.split('\n');
  certo(trechos.length >= 3 && linhas.length === trechos.length && linhas[0] === trechos[0] && negritos.length >= trechos.length && depois === antes - trechos.join('').length, JSON.stringify({ trechos, copia, negritos: negritos.length, antes, depois }));
});

await caso('Formato da Forma: Efeitos de Forma fica embaixo do Contorno (Preenchimento, Contorno, Efeitos), como no Word; o Formatar Forma abre pelo lançador', async () => {
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(400); await p.click('[data-forma-gal="rect"]'); await espera(400);
  const F = await p.evaluate(() => { const a = document.querySelector('.dc-area').getBoundingClientRect(), f = document.querySelector('.dc-texto').getBoundingClientRect(); return { x: f.left + 200, y: a.top + a.height / 2 - 60 }; });
  await p.mouse.move(F.x, F.y); await p.mouse.down(); await p.mouse.move(F.x + 140, F.y + 80, { steps: 4 }); await p.mouse.up(); await espera(900);
  const r = await p.$eval('.dc-texto .dc-forma', (f) => { const q = f.getBoundingClientRect(); return { x: q.left + 6, y: q.top + 6 }; }); await p.mouse.click(r.x, r.y); await espera(400); await aba('Formato da Forma');
  const pos = await p.evaluate(() => ['preenchimentoFormaDoc', 'contornoFormaDoc', 'efeitosFormaDoc'].map((m) => { const b = document.querySelector(`.ribbon [data-menu-faixa="${m}"]`).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top)]; }));
  await p.click('.ribbon [data-cmd="formaDoc.painel"]'); const jan = !!(await p.waitForSelector('[data-janela-forma]').catch(() => null)); await p.keyboard.press('Escape');
  certo(pos[0][0] === pos[1][0] && pos[1][0] === pos[2][0] && pos[0][1] < pos[1][1] && pos[1][1] < pos[2][1] && jan, JSON.stringify({ pos, jan }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });

console.log(`\n${ok} ok, ${falhas} falha(s)${falhas ? ' (prints em ' + pasta + ')' : ''}`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
