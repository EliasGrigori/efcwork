/* Vértice Docs v0.6.162 a v0.6.164 (0.7.9): aba Correspondências (Mala Direta) como no Word: destinatários (lista nova, Planilha do
   Vértice, .xlsx e .csv), Editar Lista (marcar, filtrar, classificar), campos, Realçar, Bloco de Endereço, Linha de Saudação, Regras,
   Visualizar Resultados (registro a registro, Localizar), Verificar Erros, Concluir e Mesclar (documento e imprimir/PDF), Envelopes,
   Etiquetas Pimaco e a mala direta de etiquetas (Atualizar Etiquetas). Falha na v0.6.161. Dados inventados.
   Uso: node scripts/testar-mala-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.__impressoes = 0; window.print = () => { window.__impressoes++; window.__folhas = document.querySelectorAll('.dc-imprimir .dc-pg, body > div:not(#raiz) .dc-pg').length; dispatchEvent(new Event('afterprint')); }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'mala-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}: ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const texto = () => p.$eval('.dc-area .dc-texto', (e) => e.textContent);
const aviso = () => p.$$eval('.toast, [role=status]', (l) => l.map((x) => x.textContent).join(' | '));
const menu = async (m, item) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${item}"]`); await espera(300); };
const ok_ = async () => { await p.click('.rg-jan [data-janela-ok]'); await espera(500); };
const fimDoTexto = async () => { const r = await p.evaluate(() => { const l = document.querySelectorAll('.dc-area .dc-texto > .dc-p'); const e = l[l.length - 1]; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.right - 3, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150); };
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const CSV = join(pasta, 'produtores.csv'); writeFileSync(CSV, 'Nome;Cidade;Lote\r\nDaniel;Russas;7\r\n"Elisa; filha";Limoeiro do Norte;9\r\nFábio;Russas;11\r\n');
const XLSX = join(pasta, 'fornecedores.xlsx'); py(`import sys, openpyxl
wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Fornecedores'
for r in [['Empresa','Cidade','Nota'],['Agro Sol','Russas',9.5],['Campo Verde','Jaguaruana',8]]: ws.append(r)
wb.create_sheet('Vazia'); wb.save(sys.argv[1])`, XLSX);

/* uma Planilha do Vértice com dois produtores */
await p.goto(BASE + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await espera(400);
for (const l of [['Nome', 'Cidade'], ['Gilda', 'Russas'], ['Hugo', 'Jaguaruana']]) { await p.keyboard.type(l[0]); await p.keyboard.press('Tab'); await p.keyboard.type(l[1]); await p.keyboard.press('Enter'); }
await espera(1200);
await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Prezado(a) '); await espera(300);
let DOC = ''; await espera(900); DOC = p.url();
const voltar = async () => { await p.goto(DOC); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(900); };
const contar = (t) => p.evaluate((t) => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; let k = 0; d.descendants((n) => { if (n.type.name === 'ilhaInline' && n.attrs.bruto.includes(t)) k++; return true; }); return k; }, t);

await caso('a faixa: Correspondências entre Referências e Revisão, com Criar, Iniciar Mala Direta, Gravar e Inserir Campos, Visualizar Resultados e Concluir', async () => {
  const abas = await p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
  await aba('Correspondências');
  const grupos = await p.$$eval('.ribbon .rb-grupo-nome, .ribbon .grupo-nome, .ribbon [data-grupo] > span:last-child', (l) => l.map((x) => x.textContent.trim()).filter(Boolean));
  await p.click('.ribbon [data-menu-faixa="iniciarMalaDoc"]'); await espera(250); const ini = await p.$$eval('.rb-lista [data-cmd]', (l) => l.map((x) => x.textContent.trim())); await p.keyboard.press('Escape');
  await p.click('.ribbon [data-menu-faixa="regrasMalaDoc"]'); await espera(250); const reg = await p.$$eval('.rb-lista [data-cmd]', (l) => l.length); await p.keyboard.press('Escape');
  const i = abas.indexOf('Correspondências');
  certo(abas[i - 1] === 'Referências' && abas[i + 1] === 'Revisão' && ini.join('|').includes('Cartas|Envelopes…|Etiquetas…|Diretório|Documento Normal do Word') && reg === 9, JSON.stringify({ abas, grupos: grupos.slice(0, 8), ini, reg }));
});

await caso('sem destinatários, Inserir Campo de Mesclagem avisa para escolher primeiro', async () => {
  await p.click('.ribbon [data-cmd="mala.campo"]'); await espera(400);
  const a = await aviso(); certo(/Selecionar Destinatários/.test(a), a);
});

await caso('Digitar uma Nova Lista: três entradas ficam no documento; Editar Lista mostra as três', async () => {
  await menu('iniciarMalaDoc', 'mala.tipo|cartas');
  await menu('destinatariosMalaDoc', 'mala.novaLista'); await p.waitForSelector('[data-janela-nova-lista]');
  const D = [['Sra.', 'Ana', 'Lima', 'Fazenda Sol', 'Rua A, 10', '', 'Russas', 'CE', '62900-000'], ['', 'Bruno', 'Souza', '', 'Rua B, 2', 'Centro', 'Jaguaruana', 'CE', '62823-000'], ['Sra.', 'Carla', 'Melo', '', 'Rua C, 3', '', 'Russas', 'CE', '62900-111']];
  for (const [i, l] of D.entries()) { if (i) await p.click('[data-mm-nova-entrada]'); for (const [k, v] of l.entries()) if (v) await p.fill(`[data-mm-cel="${i}-${k}"]`, v); }
  await ok_();
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]');
  const n = await p.$$eval('[data-mm-marca]', (l) => l.length); await p.keyboard.press('Escape'); await espera(300);
  certo(n === 3, 'linhas ' + n);
});

await caso('Inserir Campo: pela setinha (Nome) e pela janela (Cidade); Realçar Campos pinta os campos de cinza', async () => {
  await fimDoTexto();
  await p.click('.ribbon [data-menu-faixa="campoMalaDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="campoMalaDoc"]')); await espera(250);
  await p.click('.rb-lista [data-cmd="mala.campo|Nome"]'); await espera(300);
  await p.keyboard.type(', de '); await p.click('.ribbon [data-cmd="mala.campo"]'); await p.waitForSelector('[data-mm-campo="Cidade"]'); await p.dblclick('[data-mm-campo="Cidade"]'); await p.keyboard.press('Escape'); await espera(300);
  await fimDoTexto(); await p.keyboard.type('.'); await p.keyboard.press('Enter');
  await p.click('.ribbon [data-cmd="mala.realcar"]'); await espera(400);
  const cinza = await p.$$eval('.dc-area .dc-texto .dc-mm-campo', (l) => l.map((e) => getComputedStyle(e).backgroundColor));
  await p.click('.ribbon [data-cmd="mala.realcar"]'); await espera(200);
  const t = await texto();
  certo(t.includes('Prezado(a) «Nome», de «Cidade».') && cinza.length === 2 && cinza.every((c) => c === 'rgb(217, 217, 217)'), JSON.stringify({ t, cinza }));
});

await caso('Bloco de Endereço (prévia sem linhas vazias) e Linha de Saudação (Prezado(a) Sra. Lima,)', async () => {
  await p.click('.ribbon [data-cmd="mala.saudacao"]'); await p.waitForSelector('[data-janela-saudacao]');
  await p.selectOption('[data-campo="formatoNome"]', { label: 'Sr. Silva' }); const s = await p.textContent('[data-mm-texto]'); await ok_();
  await p.keyboard.press('Enter');
  await p.click('.ribbon [data-cmd="mala.blocoEndereco"]'); await p.waitForSelector('[data-janela-bloco]');
  await p.click('[data-mm-previa] [aria-label="Próximo"]'); const b2 = await p.textContent('[data-mm-texto]'); await ok_();
  const t = await texto();
  certo(s.trim() === 'Prezado(a) Sra. Lima,' && b2 === 'Bruno Souza\nRua B, 2\nCentro\nJaguaruana - CE  62823-000' && t.includes('«LinhaDeSaudação»') && t.includes('«BlocoDeEndereço»'), JSON.stringify({ s, b2, t }));
});

await caso('Visualizar Resultados: o texto mostra o registro 1; Próximo, Último e Primeiro; a caixa diz o número; desligar volta aos «Campos»', async () => {
  await p.click('.ribbon [data-cmd="mala.visualizar"]'); await espera(600); const t1 = await texto();
  await p.click('.ribbon [data-cmd="mala.proximo"]'); await espera(500); const t2 = await texto(); const cx2 = await p.textContent('.ribbon [data-caixa="registroMalaDoc"], .ribbon [data-cx="registroMalaDoc"]').catch(() => '');
  await p.click('.ribbon [data-cmd="mala.ultimo"]'); await espera(500); const t3 = await texto();
  await p.click('.ribbon [data-cmd="mala.primeiro"]'); await espera(500); const t4 = await texto();
  await p.click('.ribbon [data-cmd="mala.visualizar"]'); await espera(500); const t5 = await texto();
  certo(t1.includes('Prezado(a) Ana, de Russas.') && t1.includes('Prezado(a) Sra. Lima,') && t2.includes('Bruno, de Jaguaruana') && t3.includes('Carla') && t4.includes('Ana, de Russas') && t5.includes('«Nome»'), JSON.stringify({ t1: t1.slice(0, 80), t2: t2.slice(0, 60), cx2, t3: t3.slice(0, 40), t5: t5.slice(0, 40) }));
});

await caso('Localizar Destinatário: "Jaguaruana" mostra o registro 2', async () => {
  await p.click('.ribbon [data-cmd="mala.localizar"]'); await p.waitForSelector('[data-janela-localizar-mala]');
  await p.fill('[data-campo="localizarMala"]', 'jaguaruana'); await ok_(); const msg = await p.textContent('[data-mm-msg]'); await p.keyboard.press('Escape'); await espera(400);
  const t = await texto(); certo(/Registro 2 de 3/.test(msg) && t.includes('Bruno, de Jaguaruana'), JSON.stringify({ msg, t: t.slice(0, 60) }));
});

await caso('Editar Lista: desmarcar, filtrar (Cidade = Russas) e classificar (Nome ▼); a Visualização segue a lista nova', async () => {
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]');
  await p.click('[data-mm-mais-filtro]'); await p.selectOption('[data-mm-filtro-campo]', 'Cidade'); await p.fill('[data-mm-filtro-valor]', 'Russas'); await espera(200);
  const vis = await p.$$eval('[data-mm-marca]', (l) => l.length);
  await p.click('[data-mm-ordenar="Nome"]'); await p.click('[data-mm-ordenar="Nome"]'); await espera(150);
  const ordem = await p.$$eval('[data-janela-editar-lista] tbody tr td:nth-child(3)', (l) => l.map((x) => x.textContent));
  await ok_(); await espera(400); const t = await texto();
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]'); await p.click('[data-mm-filtro="0"] [aria-label="Tirar esta condição"]'); await p.click('[data-mm-ordenar="Nome"]'); await ok_();
  certo(vis === 2 && ordem.join() === 'Carla,Ana' && t.includes('Prezado(a) Carla'), JSON.stringify({ vis, ordem, t: t.slice(0, 50) }));
});

await caso('Regras: Se...Então...Senão com o campo Cidade e Mesclar Número do Registro aparecem na Visualização', async () => {
  await fimDoTexto(); await p.keyboard.press('Enter'); await p.keyboard.type('Entrega: ');
  await menu('regrasMalaDoc', 'mala.regra|se'); await p.waitForSelector('[data-janela-regra="se"]');
  await p.selectOption('[data-janela-regra] [data-campo="campo"]', 'Cidade'); await p.fill('[data-campo="valor"]', 'Russas'); await p.fill('[data-campo="entao"]', 'na matriz'); await p.fill('[data-campo="senao"]', 'na filial'); await ok_();
  await p.keyboard.type(' (registro '); await menu('regrasMalaDoc', 'mala.regra|registro'); await p.keyboard.type(')');
  await p.click('.ribbon [data-cmd="mala.primeiro"]'); await espera(500); const t1 = await texto();
  await p.click('.ribbon [data-cmd="mala.proximo"]'); await espera(500); const t2 = await texto();
  certo(t1.includes('Entrega: na matriz (registro 1)') && t2.includes('Entrega: na filial (registro 2)'), JSON.stringify({ t1: t1.slice(-60), t2: t2.slice(-60) }));
});

await caso('Verificar Erros: sem erros, sairão 3 documentos', async () => {
  await p.click('.ribbon [data-cmd="mala.verificar"]'); await p.waitForSelector('[data-janela-verificar-mala]');
  const r = await p.textContent('[data-mm-relatorio]'); await ok_();
  certo(/Nenhum erro encontrado/.test(r) && /Sairão 3 documento/.test(r), r);
});

await caso('Concluir e Mesclar › documento: um documento novo com 3 cartas, cada uma em folha nova, sem os campos', async () => {
  await menu('concluirMalaDoc', 'mala.concluir|documento'); await p.waitForSelector('[data-janela-concluir]'); await ok_();
  await p.waitForFunction(() => /Cartas/.test(document.title + (document.querySelector('header') || {}).textContent), null, { timeout: 15000 }).catch(() => {});
  await espera(1500);
  const t = await texto(), pags = await p.$$eval('.dc-folha', (l) => l.length), campos = await contar('MERGEFIELD');
  const nome = await p.evaluate(() => document.body.textContent.includes('- Cartas'));
  certo(nome && pags === 3 && t.includes('Ana, de Russas') && t.includes('Bruno, de Jaguaruana') && t.includes('Carla, de Russas') && t.includes('na filial (registro 2)') && campos === 0, JSON.stringify({ nome, pags, campos, t: t.slice(0, 120) }));
  await voltar();
});

await caso('Concluir e Mesclar › Imprimir ou PDF: a janela de imprimir recebe as 3 folhas', async () => {
  await aba('Correspondências');
  if (!(await texto()).startsWith('Prezado(a)') || (await texto()).includes('Carla, de Russas.Prezado(a) Sra. Melo,Sra. Carla Melo\nRua C, 3\nRussas - CE  62900-111Entrega: na matriz (registro 3)Prezado')) throw new Error('voltou para outro documento: ' + (await texto()).slice(0, 40));
  await menu('concluirMalaDoc', 'mala.concluir|pdf'); await p.waitForSelector('[data-janela-concluir]'); await ok_();
  await p.waitForFunction(() => window.__impressoes > 0, null, { timeout: 15000 });
  const f = await p.evaluate(() => window.__folhas);
  certo(f === 3, 'folhas ' + f);
});

await caso('Usar uma Lista Existente: um .csv (aspas e ponto e vírgula) troca os destinatários', async () => {
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]');
  await p.setInputFiles('[data-mm-input]', CSV); await p.waitForSelector('[data-mm-resumo]'); const r = await p.textContent('[data-mm-resumo]'); await ok_();
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]');
  const nomes = await p.$$eval('[data-janela-editar-lista] tbody tr td:nth-child(2)', (l) => l.map((x) => x.textContent)); await p.keyboard.press('Escape'); await espera(300);
  certo(/3 registro/.test(r) && nomes.join('|') === 'Daniel|Elisa; filha|Fábio', JSON.stringify({ r, nomes }));
});

await caso('Usar uma Lista Existente: um .xlsx com duas abas (escolher a aba) e a Planilha do Vértice', async () => {
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]');
  await p.setInputFiles('[data-mm-input]', XLSX); await p.waitForSelector('[data-mm-resumo]'); const abas = await p.$$eval('[data-mm-aba]', (l) => l.map((x) => x.textContent));
  const r1 = await p.textContent('[data-mm-resumo]'); await ok_();
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-mm-planilha]'); await p.click('[data-mm-planilha]'); await p.waitForSelector('[data-mm-resumo]');
  const r2 = await p.textContent('[data-mm-resumo]'); const cab = await p.$$eval('[data-janela-usar-lista] thead th', (l) => l.map((x) => x.textContent)); await ok_();
  await p.click('.ribbon [data-cmd="mala.verificar"]'); await p.waitForSelector('[data-janela-verificar-mala]'); const v = await p.textContent('[data-mm-relatorio]'); await ok_();
  certo(abas.join() === 'Fornecedores,Vazia' && /2 registro\(s\), 3 campos/.test(r1) && /2 registro\(s\), 2 campos/.test(r2) && cab.join() === 'Nome,Cidade' && /Sairão 2 documento/.test(v), JSON.stringify({ abas, r1, r2, cab, v: v.slice(0, 160) }));
});

await caso('Verificar Erros acha campo que a lista não tem (Lote não existe na Planilha)', async () => {
  await fimDoTexto(); await p.keyboard.press('Enter');
  await p.evaluate(() => 0);
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]'); await p.setInputFiles('[data-mm-input]', CSV); await p.waitForSelector('[data-mm-resumo]'); await ok_();
  await fimDoTexto(); await p.click('.ribbon [data-menu-faixa="campoMalaDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="campoMalaDoc"]')); await espera(250); await p.click('.rb-lista [data-cmd="mala.campo|Lote"]'); await espera(300);
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-mm-planilha]'); await p.click('[data-mm-planilha]'); await p.waitForSelector('[data-mm-resumo]'); await ok_();
  await p.click('.ribbon [data-cmd="mala.verificar"]'); await p.waitForSelector('[data-janela-verificar-mala]'); const v = await p.textContent('[data-mm-relatorio]'); await ok_();
  certo(/O campo «Lote» não existe/.test(v), v);
});

await caso('Criar › Etiquetas: Pimaco A4256, página inteira: o documento novo tem as 33 etiquetas com o endereço', async () => {
  await p.click('.ribbon [data-cmd="mala.etiquetas"]'); await p.waitForSelector('[data-janela-etiquetas]');
  await p.fill('[data-campo="enderecoEtiqueta"]', 'Laboratório da Qualidade\nFazenda Matriz'); await p.selectOption('[data-campo="etiqueta"]', 'A4256');
  const info = await p.textContent('.dc-et-info dl'); await ok_(); await espera(1800);
  const n = await p.$$eval('.dc-area .dc-texto td', (l) => l.filter((td) => td.textContent.includes('Laboratório da Qualidade')).length), pags = await p.$$eval('.dc-folha', (l) => l.length);
  certo(/33 \(3 × 11\)/.test(info) && n === 33 && pags === 1, JSON.stringify({ info, n, pags }));
  await voltar();
});

await caso('Criar › Envelopes › Adicionar ao Documento: uma folha de envelope DL (deitada) antes do texto', async () => {
  await aba('Correspondências'); await p.click('.ribbon [data-cmd="mala.envelopes"]'); await p.waitForSelector('[data-janela-envelopes]');
  await p.fill('[data-campo="destinatario"]', 'Ana Lima\nRua A, 10'); await p.fill('[data-campo="remetente"]', 'Fazenda Matriz\nRussas - CE'); await ok_(); await espera(1500);
  const f = await p.$$eval('.dc-folha', (l) => l.map((x) => [Math.round(x.getBoundingClientRect().width), Math.round(x.getBoundingClientRect().height)]));
  const t = await texto();
  certo(f.length >= 2 && f[0][0] > f[0][1] && f[1][0] < f[1][1] && t.startsWith('Fazenda MatrizRussas - CEAna LimaRua A, 10'), JSON.stringify({ f, t: t.slice(0, 60) }));
  await p.keyboard.press('Control+z'); await espera(800);
});

await caso('Mala direta de Etiquetas: Opções de Etiqueta, campo na primeira, Atualizar Etiquetas e Concluir (uma folha com os 3 nomes)', async () => {
  await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]'); await p.setInputFiles('[data-mm-input]', CSV); await p.waitForSelector('[data-mm-resumo]'); await ok_();
  await menu('iniciarMalaDoc', 'mala.tipo|etiquetas'); await p.waitForSelector('[data-janela-opcoes-etiqueta]'); await p.selectOption('[data-campo="etiqueta"]', '6181'); await ok_(); await espera(1200);
  const td = await p.$('.dc-area .dc-texto td'); const q = await td.boundingBox(); await p.mouse.click(q.x + 10, q.y + 8); await espera(200);
  await p.click('.ribbon [data-menu-faixa="campoMalaDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="campoMalaDoc"]')); await espera(250); await p.click('.rb-lista [data-cmd="mala.campo|Nome"]'); await espera(300);
  await p.click('.ribbon [data-cmd="mala.atualizarEtiquetas"]'); await espera(1200);
  const prox = await contar(' NEXT '), nomes = await contar('MERGEFIELD Nome');
  await menu('concluirMalaDoc', 'mala.concluir|documento'); await p.waitForSelector('[data-janela-concluir]'); await ok_(); await espera(2000);
  const t = await texto(), pags = await p.$$eval('.dc-folha', (l) => l.length);
  certo(prox === 19 && nomes === 20 && t.includes('Daniel') && t.includes('Elisa; filha') && t.includes('Fábio') && pags === 1, JSON.stringify({ prox, nomes, pags, t: t.slice(0, 80) }));
  await voltar();
});

await caso('Documento Normal do Word: a lista sai e os comandos voltam a pedir os destinatários', async () => {
  await aba('Correspondências'); await menu('iniciarMalaDoc', 'mala.tipo|normal'); await espera(400);
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await espera(400);
  const a = await aviso(); certo(/Selecionar Destinatários/.test(a), a);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });

console.log(`\n${ok} ok, ${falhas} falha(s)${falhas ? ' (prints em ' + pasta + ')' : ''}`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
