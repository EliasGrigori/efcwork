/* Vértice Docs v0.6.170 (0.8.1b): janelas e leitura como no Word. Nova Janela (o mesmo documento em outra janela, ":2"),
   Alternar Janelas, Organizar Tudo, Leitura Avançada (largura, cor, foco de linha, espaçamento, sílabas, ler em voz alta,
   só para ler) e Recuperar Documentos Não Salvos (como estava ao abrir, 4 dias no aparelho). Falha na v0.6.169.
   Uso: node scripts/testar-janelas-leitura-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'janelas-leitura-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const cabe = () => p.$eval('.ribbon', (r) => [r.scrollWidth + (document.querySelector('.rb-mais-area') ? 9999 : 0), r.clientWidth]) /* nada escondido em Mais */;
const menu = async (chave) => { await p.click(`.ribbon [data-menu-faixa="${chave}"]`); await espera(250); };
const fecharMenu = async () => { await p.keyboard.press('Escape'); await espera(150); };

await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto');
await p.keyboard.type('Primeira versão do relatório de inspeção do packing house.'); await p.keyboard.press('Enter');
for (let i = 1; i <= 14; i++) { await p.keyboard.type(`Linha ${i}: a equipe conferiu a calibração dos equipamentos e anotou tudo.`); await p.keyboard.press('Enter'); }
await espera(1500);
const ID = await p.evaluate(() => location.hash.replace('#/arq/', ''));

await caso('Exibir › Janela tem Nova Janela, Organizar Tudo e Alternar Janelas; Imersivo tem Leitura Avançada; a aba cabe em 1366 px', async () => {
  await aba('Exibir'); await espera(300);
  const tem = await p.evaluate(() => ['exibir.novaJanela', 'exibir.organizarTudo', 'exibir.leituraAvancada', 'exibir.dividir', 'exibir.redefinirPosicao'].filter((c) => document.querySelector(`.ribbon [data-cmd="${c}"]`)));
  const alt = !!(await p.$('.ribbon [data-menu-faixa="alternarJanelasDoc"]'));
  const [sw, cw] = await cabe();
  certo(tem.length === 5 && alt && sw <= cw + 1, JSON.stringify({ tem, alt, sw, cw }));
  return `largura ${sw} de ${cw}`;
});

let p2 = null;
await caso('Nova Janela abre o mesmo documento em outra janela: "Nome:2" nela, "Nome:1" nesta; a outra fica só para ver e acompanha o que esta grava', async () => {
  const [nova] = await Promise.all([ctx.waitForEvent('page'), p.click('.ribbon [data-cmd="exibir.novaJanela"]')]);
  p2 = nova; ouvir(p2); await p2.waitForSelector('.dc-texto'); await p2.waitForTimeout(1500);
  const url = p2.url(), t2 = await p2.title(), t1 = await p.title();
  const so = await p2.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Editar aqui'));
  const texto = await p2.$eval('.dc-texto', (e) => e.textContent);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('Frase nova escrita na primeira janela.'); await espera(2500);
  let segue = false;
  for (let i = 0; i < 12 && !segue; i++) { segue = await p2.$eval('.dc-texto', (e) => e.textContent.includes('Frase nova escrita')); if (!segue) await p2.waitForTimeout(500); }
  certo(/[?&]janela=2/.test(url) && url.includes('#/arq/' + ID) && /:2 · Vértice Docs$/.test(t2) && /:1 · Vértice Docs$/.test(t1) && so && texto.includes('Primeira versão') && segue, JSON.stringify({ url, t1, t2, so, segue }));
  return `${t1} | ${t2}`;
});

await caso('Alternar Janelas lista as duas janelas numeradas, com esta marcada; escolher a outra não dá erro', async () => {
  await aba('Exibir'); await menu('alternarJanelasDoc');
  const itens = await p.$$eval('.rb-lista [data-cmd^="exibir.alternarJanelas|"]', (l) => l.map((b) => [b.textContent.trim(), b.getAttribute('aria-checked')]));
  const outra = await p.$$eval('.rb-lista [data-cmd^="exibir.alternarJanelas|"]', (l) => (l.find((b) => b.getAttribute('aria-checked') !== 'true') || {}).getAttribute && l.find((b) => b.getAttribute('aria-checked') !== 'true').getAttribute('data-cmd'));
  if (outra) await p.click(`.rb-lista [data-cmd="${outra}"]`); else await fecharMenu();
  await espera(300);
  certo(itens.length === 2 && itens.some(([t, m]) => /^1 .*:1$/.test(t) && m === 'true') && itens.some(([t]) => /^2 .*:2$/.test(t)) && !!outra, JSON.stringify(itens));
  return itens.map(([t]) => t).join(' / ');
});

await caso('Organizar Tudo põe as janelas uma embaixo da outra (avisa quantas o navegador deixou mudar)', async () => {
  await p.bringToFront(); await aba('Exibir');
  await p.click('.ribbon [data-cmd="exibir.organizarTudo"]');
  await p.waitForFunction(() => /janelas/.test(document.body.innerText) && /(uma embaixo da outra|Organizei \d de \d)/.test(document.body.innerText), null, { timeout: 5000 });
  const msg = await p.evaluate(() => (/(As \d janelas ficaram uma embaixo da outra\.|Organizei \d de \d janelas\.[^\n]*)/.exec(document.body.innerText) || [''])[0]);
  const alt2 = await p2.evaluate(() => [outerHeight, screen.availHeight]);
  certo(msg, 'sem aviso');
  return `${msg} (a janela nova ficou com ${alt2[0]} de ${alt2[1]} de altura)`;
});

await caso('fechada a janela nova, o Alternar Janelas volta a ter uma só e o título perde o ":1"', async () => {
  await p2.close({ runBeforeUnload: true }); await espera(800);
  await aba('Exibir'); await menu('alternarJanelasDoc');
  const n = await p.$$eval('.rb-lista [data-cmd^="exibir.alternarJanelas|"]', (l) => l.length); await fecharMenu();
  const t = await p.title();
  certo(n === 1 && !/:1 · /.test(t), JSON.stringify({ n, t }));
});

await caso('Leitura Avançada: abre a aba própria primeiro, sem as folhas, coluna Moderada e o texto só para ler', async () => {
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(500);
  const r = await p.evaluate(() => ({
    abas: [...document.querySelectorAll('.tab')].map((t) => t.textContent.trim()).slice(0, 3), ativa: (document.querySelector('.tab.active') || {}).textContent,
    ia: document.querySelector('.dc-area').dataset.ia, edita: document.querySelector('.dc-texto').getAttribute('contenteditable'),
    larg: Math.round(document.querySelector('[data-dc-editor]').getBoundingClientRect().width), folha: !!(document.querySelector('.dc-folha') && getComputedStyle(document.querySelector('.dc-folha')).boxShadow !== 'none'),
    grupos: [...document.querySelectorAll('.ribbon .rb-grupo-nome, .ribbon .grupo-nome, .ribbon [data-grupo]')].map((g) => g.textContent.trim()).filter(Boolean),
  }));
  const temBotoes = await p.evaluate(() => ['larguraColunaIA', 'corPaginaIA', 'focoLinhaIA'].every((m) => document.querySelector(`.ribbon [data-menu-faixa="${m}"]`)) && ['leitura.espaco', 'leitura.silabas', 'revisao.lerVoz', 'leitura.fechar'].every((c) => document.querySelector(`.ribbon [data-cmd="${c}"]`)));
  const [sw, cw] = await cabe();
  certo(/Leitura Avançada/.test(r.abas.join('|')) && /Leitura Avançada/.test(r.ativa || '') && r.ia === '1' && r.edita === 'false' && Math.abs(r.larg - 600) < 30 && !r.folha && temBotoes && sw <= cw + 1, JSON.stringify({ ...r, temBotoes, sw, cw }));
  return `coluna ${r.larg} px`;
});

await caso('Largura da Coluna Muito Estreita e Larga; Cor da Página Sépia e Inverter (muda a letra também)', async () => {
  await menu('larguraColunaIA'); await p.click('.rb-lista [data-cmd="leitura.largura|muitoEstreita"]'); await espera(300);
  const estreita = await p.$eval('[data-dc-editor]', (e) => Math.round(e.getBoundingClientRect().width));
  await menu('larguraColunaIA'); const marcado = await p.$eval('.rb-lista [aria-checked="true"]', (b) => b.textContent.trim()); await p.click('.rb-lista [data-cmd="leitura.largura|larga"]'); await espera(300);
  const larga = await p.$eval('[data-dc-editor]', (e) => Math.round(e.getBoundingClientRect().width));
  await menu('corPaginaIA'); await p.click('.rb-lista [data-cmd="leitura.cor|sepia"]'); await espera(300);
  const sepia = await p.evaluate(() => [getComputedStyle(document.querySelector('.dc-area')).backgroundColor, getComputedStyle(document.querySelector('.dc-texto .dc-p')).color]);
  await menu('corPaginaIA'); await p.click('.rb-lista [data-cmd="leitura.cor|inverter"]'); await espera(300);
  const inv = await p.evaluate(() => [getComputedStyle(document.querySelector('.dc-area')).backgroundColor, getComputedStyle(document.querySelector('.dc-texto .dc-p')).color]);
  await menu('corPaginaIA'); await p.click('.rb-lista [data-cmd="leitura.cor|"]'); await espera(200);
  certo(Math.abs(estreita - 340) < 20 && marcado === 'Muito Estreita' && Math.abs(larga - 760) < 30 && sepia[0] === 'rgb(244, 236, 216)' && sepia[1] === 'rgb(59, 47, 32)' && inv[0] === 'rgb(31, 31, 31)' && inv[1] === 'rgb(242, 242, 242)', JSON.stringify({ estreita, marcado, larga, sepia, inv }));
  return `${estreita} px e ${larga} px`;
});

await caso('Foco de Linha (Três Linhas): escurece o resto; a seta para baixo desce uma linha; Nenhum tira', async () => {
  await menu('larguraColunaIA'); await p.click('.rb-lista [data-cmd="leitura.largura|moderada"]'); await espera(200);
  await menu('focoLinhaIA'); await p.click('.rb-lista [data-cmd="leitura.foco|3"]'); await espera(400);
  const a = await p.$eval('.dc-ia-foco', (f) => ({ top: parseFloat(f.style.top), h: parseFloat(f.style.height), sombra: getComputedStyle(f).boxShadow }));
  await p.mouse.move(683, 120); await p.keyboard.press('ArrowDown'); await espera(300); await p.keyboard.press('ArrowDown'); await espera(300);
  const b = await p.$eval('.dc-ia-foco', (f) => parseFloat(f.style.top));
  const linha = await p.$eval('.dc-texto .dc-p', (e) => parseFloat(getComputedStyle(e).lineHeight) || e.getBoundingClientRect().height);
  await menu('focoLinhaIA'); await p.click('.rb-lista [data-cmd="leitura.foco|0"]'); await espera(300);
  const some = !(await p.$('.dc-ia-foco'));
  certo(a.h > 30 && a.h < 120 && /rgba/.test(a.sombra) && b > a.top + 10 && some, JSON.stringify({ a, b, linha, some }));
  return `faixa de ${Math.round(a.h)} px, desceu ${Math.round(b - a.top)} px`;
});

await caso('Espaçamento de Texto e Sílabas: letras mais espaçadas e pontinhos entre as sílabas, só na tela (o .docx não leva)', async () => {
  await p.click('.ribbon [data-cmd="leitura.espaco"]'); await espera(300);
  const esp = await p.$eval('.dc-texto', (e) => getComputedStyle(e).letterSpacing);
  await p.click('.ribbon [data-cmd="leitura.silabas"]'); await espera(500);
  const pontos = await p.$$eval('.dc-texto .dc-silaba', (l) => l.length);
  const amostra = await p.$eval('.dc-texto .dc-p', (e) => e.textContent.slice(0, 40));
  const pressionado = await p.$eval('.ribbon [data-cmd="leitura.silabas"]', (b) => b.getAttribute('aria-pressed') || b.className);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'leitura.docx'); await d.saveAs(arq);
  const xml = xmlDe(arq, 'word/document.xml');
  await aba('Leitura Avançada');
  certo(esp !== 'normal' && parseFloat(esp) > 0 && pontos > 50 && amostra.includes('·') && !xml.includes('·') && xml.includes('Primeira versão do relatório'), JSON.stringify({ esp, pontos, amostra, pressionado }));
  return `${pontos} pontinhos: "${amostra}"`;
});

await caso('Ler em Voz Alta abre a barra de leitura; Fechar Leitura Avançada volta ao Exibir, com as folhas, sem pontinhos e editável', async () => {
  await p.click('.ribbon [data-cmd="revisao.lerVoz"]'); await espera(400);
  const barra = await p.evaluate(() => !!document.querySelector('.dc-voz, [data-barra-voz], .dc-barra-voz'));
  await p.click('.ribbon [data-cmd="revisao.lerVoz"]'); await espera(200);
  await p.click('.ribbon [data-cmd="leitura.fechar"]'); await espera(500);
  const r = await p.evaluate(() => ({ ativa: (document.querySelector('.tab.active') || {}).textContent, tem: [...document.querySelectorAll('.tab')].some((t) => /Leitura Avançada/.test(t.textContent)), ia: document.querySelector('.dc-area').dataset.ia, edita: document.querySelector('.dc-texto').getAttribute('contenteditable'), pontos: document.querySelectorAll('.dc-silaba').length, larg: Math.round(document.querySelector('[data-dc-editor]').getBoundingClientRect().width) }));
  certo(barra && /Exibir/.test(r.ativa || '') && !r.tem && !r.ia && r.edita === 'true' && !r.pontos && Math.abs(r.larg - 567) < 30, JSON.stringify({ barra, ...r }));
});

await caso('Recuperar Documentos Não Salvos: ao mexer de novo no documento, fica a cópia de como ele estava ao abrir; Abrir cria um documento novo com ela', async () => {
  await p.evaluate(() => { location.hash = '#/docx'; }); await espera(800);
  await p.evaluate((id) => { location.hash = '#/arq/' + id; }, ID); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(800);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('Mudança depois de reabrir.'); await espera(1500);
  await aba('Arquivo');
  const [sw, cw] = await cabe();
  await menu('gerenciarDoc'); await p.click('.rb-lista [data-cmd="arquivo.recuperarNaoSalvos"]');
  await p.waitForSelector('[data-janela-recuperar] [data-copia]');
  const info = await p.$eval('[data-janela-recuperar] [data-copia]', (e) => e.textContent);
  const quantas = await p.$$eval('[data-janela-recuperar] [data-copia]', (l) => l.length); /* a janela só para ver (a da Nova Janela) não guarda cópia */
  const visual = await p.evaluate(() => { const j = document.querySelector('[data-janela-recuperar]').closest('[role=dialog]'); const l = document.querySelector('[data-copia-apagar]').getBoundingClientRect(), c = document.querySelector('[data-copia]').getBoundingClientRect(); return { canto: getComputedStyle(j).borderTopLeftRadius, token: getComputedStyle(document.documentElement).getPropertyValue('--r-jan').trim(), lixoNoCanto: l.right > c.right - 40 && l.top < c.top + 20 }; });
  await p.click('[data-copia-abrir]'); await p.waitForFunction(() => /\(recuperado /.test(document.body.innerText), null, { timeout: 8000 }); await espera(1500);
  const novo = await p.evaluate(() => ({ hash: location.hash, texto: (document.querySelector('.dc-texto') || {}).textContent || '' }));
  certo(quantas === 1 && info.includes('Como estava ao abrir') && /sai em 4 dias/.test(info) && sw <= cw + 1 && visual.canto === visual.token && visual.lixoNoCanto && novo.hash !== '#/arq/' + ID && novo.texto.includes('Frase nova escrita') && !novo.texto.includes('Mudança depois de reabrir'), JSON.stringify({ quantas, info, sw, cw, visual, novo: { ...novo, texto: novo.texto.slice(-80) } }));
  return info.replace(/\s+/g, ' ').slice(0, 110);
});

await caso('a lixeira no canto apaga a cópia; sem cópias, a janela diz que não há nenhuma', async () => {
  await aba('Arquivo'); await menu('gerenciarDoc'); await p.click('.rb-lista [data-cmd="arquivo.recuperarNaoSalvos"]');
  await p.waitForSelector('[data-janela-recuperar]'); await espera(400);
  for (let i = 0; i < 5 && await p.$('[data-copia-apagar]'); i++) { await p.click('[data-copia-apagar]'); await espera(250); }
  const vazio = !!(await p.$('[data-recuperar-vazio]'));
  await p.keyboard.press('Escape'); await espera(200);
  const fechou = !(await p.$('[data-janela-recuperar]'));
  certo(vazio && fechou, JSON.stringify({ vazio, fechou }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
