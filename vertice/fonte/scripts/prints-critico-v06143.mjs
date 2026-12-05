/* v0.6.143 (Correções do Grok): prints de antes e depois para o crítico e a página de aprovação.
   Uso: node scripts/prints-critico-v06143.mjs <pasta antes> <pasta depois> <pasta dos prints> */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const [PA, PD, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const SA = await servir(PA), SD = await servir(PD);
const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const CADEIA = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
const PNG = join(PASTA, '_foto.png');
execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(900,1200),'#2e6e3c'); d=ImageDraw.Draw(im); d.ellipse((200,300,700,900),fill='yellow'); im.save(sys.argv[1])`, PNG]);
const FC = join(PASTA, '_fonts.conf');
writeFileSync(FC, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>/usr/share/fonts/truetype/dejavu</dir><include ignore_missing="yes">/etc/fonts/conf.d</include><cachedir>${join(PASTA, '_fc')}</cachedir></fontconfig>`);
const navs = { normal: await chromium.launch({ executablePath: CHROME }), semArial: await chromium.launch({ executablePath: CHROME, env: { ...process.env, FONTCONFIG_FILE: FC } }) };

async function pagina(srv, { w = 1366, h = 860, tema = 'claro', nav = 'normal' } = {}) {
  const c = await navs[nav].newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); } catch { /* */ } });
  const p = await c.newPage(); p.setDefaultTimeout(12000);
  await p.goto(srv.url + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  const t = { p, c, espera: (ms) => p.waitForTimeout(ms), aba: (n) => p.click(`.tab:has-text("${n}")`) };
  t.menu = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await t.espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await t.espera(800); };
  t.novo = async () => { await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); };
  t.escrever = async (n, txt = 'Conferir a temperatura da câmara fria no começo e no fim do turno.') => { for (let i = 0; i < n; i++) { await p.keyboard.type(`${i + 1}. ${txt}`); await p.keyboard.press('Enter'); } };
  t.centro = (sel) => p.$eval(sel, (d) => { d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  return t;
}
const tirar = async (nome, f) => { for (const [rot, srv] of [['antes', SA], ['depois', SD]]) { try { await f(rot, srv); } catch (e) { console.log('sem print', rot, nome, String(e.message).split('\n')[0].slice(0, 120)); } } };

/* 1: ícone com o gráfico escolhido */
await tirar('icone', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); await t.p.keyboard.type('Relatório mensal da recepção'); await t.p.keyboard.press('Enter');
  await t.aba('Inserir'); await t.p.click('.ribbon [data-cmd="inserir.grafico"]'); await t.p.waitForSelector('[data-janela-grafico]'); await t.espera(300); await t.p.click('[data-janela-ok]'); await t.espera(1300);
  const c = await t.centro('.dc-texto .dc-grafico'); await t.p.mouse.click(c.x, c.y); await t.espera(400);
  await t.aba('Inserir'); await t.p.click('.ribbon [data-cmd="inserir.icone"]'); await t.p.waitForSelector('[data-janela-icones]'); await t.p.click('[data-icone="helmet"]'); await t.p.click('[data-janela-ok]'); await t.espera(1300);
  await t.p.click('.dc-texto .dc-p >> nth=0'); await t.espera(300);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-icone-grafico.png` }); await t.c.close();
});
/* 3: Colunas depois de Selecionar Tudo + Delete */
await tirar('colunas', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); await t.escrever(2); await t.p.keyboard.press('Control+a'); await t.p.keyboard.press('Delete');
  await t.escrever(22); await t.aba('Layout'); await t.menu('colunasDoc', 'pagina.colunas|duas'); await t.espera(1200);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-colunas-depois-de-apagar.png` }); await t.c.close();
});
/* 6: Selecionar aceso com o laço; 4: renomear no Painel */
await tirar('selecionar', async (rot, srv) => {
  for (const tema of ['claro', 'escuro']) {
    const t = await pagina(srv, { tema }); await t.novo(); await t.escrever(3);
    const F = await t.p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
    await t.aba('Inserir'); await t.p.click('.ribbon [data-menu-faixa="formasDoc"]'); await t.espera(600); await t.p.click('[data-forma-gal="rect"]'); await t.espera(200);
    await t.p.mouse.move(F.x + 150, F.y + 230); await t.p.mouse.down(); await t.p.mouse.move(F.x + 260, F.y + 300, { steps: 4 }); await t.p.mouse.up(); await t.espera(700);
    await t.aba('Página Inicial'); await t.menu('selecionarDoc', 'editar.selecionarObjetos'); await t.espera(400);
    await t.p.screenshot({ path: `${PASTA}/${rot}-pc-${tema}-selecionar-aceso.png`, clip: { x: 0, y: 0, width: 1366, height: 200 } });
    await t.p.keyboard.press('Escape'); await t.espera(300);
    await t.menu('selecionarDoc', 'objetos.painel'); await t.p.waitForSelector('[data-painel-selecao] li');
    await t.p.dblclick('[data-painel-selecao] li >> nth=0 >> .dc-ps-nome'); await t.espera(300);
    await t.p.keyboard.type('Meu nome'); await t.espera(300);
    await t.p.screenshot({ path: `${PASTA}/${rot}-pc-${tema}-painel-renomear.png` }); await t.c.close();
  }
});
/* 7: a Cadeia sem Arial no aparelho */
await tirar('cadeia', async (rot, srv) => {
  const t = await pagina(srv, { nav: 'semArial', h: 900 });
  await t.p.waitForSelector('[data-abrir-word]'); await t.p.setInputFiles('[data-word-arquivo]', CADEIA); await t.p.waitForSelector('.dc-texto .dc-p'); await t.espera(2500);
  await t.p.evaluate(() => { const f = [...document.querySelectorAll('.dc-folha')].pop(); f.scrollIntoView({ block: 'end' }); }); await t.espera(400);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-cadeia-sem-arial.png` }); await t.c.close();
});
/* 16: setinhas na faixa apertada (1600 px), claro e escuro */
await tirar('setinhas', async (rot, srv) => {
  for (const tema of ['claro', 'escuro']) {
    const t = await pagina(srv, { w: 1600, tema }); await t.novo();
    await t.aba('Inserir'); await t.p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await t.espera(300); await t.p.click('[data-q="2x2"]'); await t.espera(500);
    await t.aba('Layout da Tabela'); await t.espera(400);
    await t.p.screenshot({ path: `${PASTA}/${rot}-pc1600-${tema}-faixa-layout-tabela.png`, clip: { x: 0, y: 0, width: 1600, height: 170 } }); await t.c.close();
  }
});
/* 15: caixa pronta e a forma */
await tirar('caixa', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); await t.escrever(6);
  const r0 = await t.p.$eval('.dc-texto > .dc-p:nth-child(2)', (d) => { const q = d.getBoundingClientRect(); return { x: q.left, y: q.top }; });
  await t.aba('Inserir'); await t.p.click('.ribbon [data-menu-faixa="formasDoc"]'); await t.espera(600); await t.p.click('[data-forma-gal="rect"]'); await t.espera(200);
  await t.p.mouse.move(r0.x + 10, r0.y - 4); await t.p.mouse.down(); await t.p.mouse.move(r0.x + 380, r0.y + 90, { steps: 4 }); await t.p.mouse.up(); await t.espera(700);
  await t.p.mouse.click(r0.x + 500, r0.y + 6); await t.p.keyboard.press('End');
  await t.aba('Inserir'); await t.p.click('.ribbon [data-menu-faixa="caixaTextoDoc"]'); await t.espera(400); await t.p.click('[data-caixa-modelo="atencao"]'); await t.espera(900);
  await t.p.click('.dc-texto .dc-p >> nth=5'); await t.espera(300);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-caixa-pronta.png` }); await t.c.close();
});
/* 10: borda vermelha com Tons de Cinza; 12: a foto do controle */
await tirar('borda', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); for (let i = 0; i < 4; i++) { await t.p.keyboard.type('Foto do lote recebido no galpão, com a etiqueta à vista. '); await t.p.keyboard.press('Enter'); }
  await t.aba('Inserir'); const [fc] = await Promise.all([t.p.waitForEvent('filechooser'), t.p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(PNG); await t.espera(1000);
  const sel = async () => { const c = await t.centro('.dc-texto img.dc-img'); await t.p.mouse.click(c.x, c.y); await t.espera(400); await t.aba('Formato da Imagem'); };
  await sel(); await t.menu('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  await sel(); await t.p.click('.ribbon [data-menu-faixa="bordaImgDoc"]'); await t.espera(300); await t.p.click('[data-paleta-sombra] [data-cor-sombra="FF0000"]'); await t.espera(600);
  await sel(); await t.menu('espessuraImgDoc', 'imagemDoc.borda|peso:6');
  await sel(); await t.p.click('.ribbon [data-menu-faixa="corImgDoc"]'); await t.espera(300); await t.p.click('[data-galeria-img="cor"] [data-cor-img="cinza"]'); await t.espera(800);
  await t.p.click('.dc-texto .dc-p >> nth=3'); await t.espera(300);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-borda-tons-de-cinza.png` }); await t.c.close();
});
await tirar('controle', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); await t.p.keyboard.type('Foto do lote: ');
  await t.aba('Desenvolvedor'); await t.p.click('.ribbon [data-cmd="dev.imagem"]'); await t.espera(600);
  const e = await t.p.$('.dc-texto .dc-cc[data-tipo="imagem"]'); await e.click(); await t.espera(500);
  await t.p.setInputFiles('[data-painel-controle] [data-campo="imagem"]', PNG); await t.espera(1300);
  await t.p.keyboard.press('Escape').catch(() => {}); await t.espera(200);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-foto-do-controle.png` }); await t.c.close();
});
/* 8: Lista de Vários Níveis, nível 2 em letra; 2: digitar no controle */
await tirar('niveis', async (rot, srv) => {
  for (const tema of ['claro', 'escuro']) {
    const t = await pagina(srv, { tema }); await t.novo(); await t.escrever(3); await t.p.keyboard.press('Control+a');
    await t.aba('Página Inicial'); await t.menu('niveisDoc', 'formatar.novaListaNiveis'); await t.p.waitForSelector('[data-janela-lista="niveis"]');
    await t.p.click('[data-nivel="2"]'); await t.p.selectOption('[data-campo="fmt"]', 'lowerLetter'); await t.p.fill('[data-campo="depois"]', ')'); await t.espera(300);
    await t.p.screenshot({ path: `${PASTA}/${rot}-pc-${tema}-lista-niveis.png` }); await t.c.close();
  }
});
await tirar('digitar', async (rot, srv) => {
  const t = await pagina(srv); await t.novo(); await t.p.keyboard.type('Lote: ');
  await t.aba('Desenvolvedor'); await t.p.click('.ribbon [data-cmd="dev.texto"]'); await t.espera(700); await t.p.keyboard.type('L-001'); await t.espera(700);
  await t.p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await t.espera(300);
  await t.p.screenshot({ path: `${PASTA}/${rot}-pc-claro-digitar-no-controle.png`, clip: { x: 0, y: 0, width: 1366, height: 420 } }); await t.c.close();
});
/* celular: faixa da Design da Tabela (a caneta) e o Painel de Seleção */
await tirar('celular', async (rot, srv) => {
  for (const tema of ['claro', 'escuro']) {
    const c = await navs.normal.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await c.newPage(); await p.goto(srv.url + '#/docx');
    if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
    await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
    if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")');
    await p.click('.tab:has-text("Inserir")'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForTimeout(300); await p.click('[data-q="2x2"]'); await p.waitForTimeout(500);
    if (!(await p.$('.tab:has-text("Design da Tabela")'))) await p.click('button:has-text("Abas")');
    await p.click('.tab:has-text("Design da Tabela")'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${PASTA}/${rot}-celular-${tema}-design-tabela.png` }); await c.close();
  }
});
for (const n of Object.values(navs)) await n.close();
SA.fechar(); SD.fechar(); console.log('ok');
