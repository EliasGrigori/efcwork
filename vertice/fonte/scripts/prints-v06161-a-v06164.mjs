/* Vértice Docs: as fotos das páginas de aprovação das v0.6.161 a v0.6.164 (antes = a publicada v0.6.160; depois = o dist).
   Uso: node scripts/prints-v06161-a-v06164.mjs <pasta publicada> <dist> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const [ANTES, DEPOIS, SAIDA] = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = (v) => { const d = join(SAIDA, v, 'fotos'); mkdirSync(d, { recursive: true }); return d; };
const tmp = mkdtempSync(join(tmpdir(), 'fotos-'));
const IMG = join(tmp, 'pomar.png');
execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(420,260),'#87b5e0'); d=ImageDraw.Draw(im); d.rectangle((0,170,420,260),fill='#4a8c2a'); d.ellipse((320,24,384,88),fill='#ffd54a'); im.save(sys.argv[1])`, IMG]);
const CSV = join(tmp, 'produtores.csv'); writeFileSync(CSV, 'Tratamento;Nome;Sobrenome;Endereço 1;Cidade;Estado;CEP\r\nSra.;Ana;Lima;Rua A, 10;Russas;CE;62900-000\r\nSr.;Bruno;Souza;Rua B, 2;Jaguaruana;CE;62823-000\r\nSra.;Carla;Melo;Rua C, 3;Russas;CE;62900-111\r\n');
async function abrir(dir, w = 1366, h = 860) {
  const srv = await servir(dir);
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => {
    globalThis.EFC_MENU_FIXO = true; try { localStorage.removeItem('vertice-exibir-doc'); } catch { /* */ }
    const s = { getVoices: () => [{ name: 'Voz do navegador (português)', lang: 'pt-BR', voiceURI: 'v' }], addEventListener() {}, removeEventListener() {}, speak(u) { setTimeout(() => u.onboundary && u.onboundary({ name: 'word', charIndex: 12 }), 60); }, cancel() {}, pause() {}, resume() {} };
    Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    window.print = () => {};
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  return { p, fim: async () => { await ctx.close(); srv.fechar(); } };
}
const espera = (p, ms) => p.waitForTimeout(ms);
const aba = (p, n) => p.click(`.tab:has-text("${n}")`);
const menu = async (p, m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(p, 350); if (cmd) { await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(p, 700); } };
const foto = (p, v, nome) => p.screenshot({ path: join(pasta(v), nome + '.png') });
const ok = async (p) => { await p.click('.rg-jan [data-janela-ok]'); await espera(p, 700); };
const T = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga para a câmara fria. ';
async function texto(p, n = 8) { await p.click('.dc-texto'); await p.keyboard.type('Recebimento de frutas'); await p.keyboard.press('Control+Alt+1'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); for (let i = 0; i < n; i++) { await p.keyboard.type(`Item ${i + 1}. ` + T.repeat(2)); await p.keyboard.press('Enter'); } await p.keyboard.press('Control+Home'); await espera(p, 400); }
async function forma(p) {
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(p, 400); await p.click('[data-forma-gal="rect"]'); await espera(p, 400);
  const F = await p.evaluate(() => { const a = document.querySelector('.dc-area').getBoundingClientRect(), f = document.querySelector('.dc-texto').getBoundingClientRect(); return { x: f.left + 260, y: a.top + 260 }; });
  await p.mouse.move(F.x, F.y); await p.mouse.down(); await p.mouse.move(F.x + 160, F.y + 90, { steps: 4 }); await p.mouse.up(); await espera(p, 900);
  const r = await p.$eval('.dc-texto .dc-forma', (f) => { const q = f.getBoundingClientRect(); return { x: q.left + 6, y: q.top + 6 }; }); await p.mouse.click(r.x, r.y); await espera(p, 400); await aba(p, 'Formato da Forma');
}

/* ---------- antes (v0.6.160) ---------- */
{ const { p, fim } = await abrir(ANTES); await texto(p, 3);
  await aba(p, 'Exibir'); await foto(p, 'v0.6.161', 'antes-exibir');
  await aba(p, 'Revisão'); await foto(p, 'v0.6.161', 'antes-revisao');
  await aba(p, 'Arquivo'); await foto(p, 'v0.6.161', 'antes-arquivo');
  await aba(p, 'Referências'); await foto(p, 'v0.6.162', 'antes-abas');
  await forma(p); await foto(p, 'v0.6.161', 'antes-formato-forma'); await fim(); }

/* ---------- v0.6.161 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await texto(p, 10);
  await p.click('.dc-texto'); await p.keyboard.press('Control+Home'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Este parágrafo veio depois do Enter no fim do Título: já é Normal.'); await espera(p, 400); await foto(p, 'v0.6.161', 'enter-titulo');
  await aba(p, 'Exibir'); await foto(p, 'v0.6.161', 'depois-exibir');
  await p.click('.ribbon [data-cmd="exibir.dividir"]'); await espera(p, 900); await foto(p, 'v0.6.161', 'dividir'); await p.click('.ribbon [data-cmd="exibir.dividir"]'); await espera(p, 300);
  await aba(p, 'Arquivo'); await p.click('.ribbon [data-cmd="arquivo.historicoVersoes"]'); await p.waitForSelector('[data-painel-versoes]'); await p.fill('[data-ver-motivo]', 'Antes da revisão'); await p.click('[data-ver-salvar]'); await espera(p, 400); await p.click('[data-painel-versoes] [aria-label="Fechar o painel"]'); await espera(p, 300);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('Texto novo depois da versão.'); await espera(p, 600);
  await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.verLadoALado"]'); await p.waitForSelector('.dc-jan-lado'); await espera(p, 300); await foto(p, 'v0.6.161', 'janela-lado');
  await p.click('[data-lado-item^="v:"]'); await p.click('.dc-jan-lado [data-janela-ok]'); await p.waitForSelector('[data-lado-a-lado] .dc-vp-folha', { timeout: 20000 }); await espera(p, 800); await foto(p, 'v0.6.161', 'lado-a-lado');
  await p.click('[data-lado-fechar]'); await espera(p, 300);
  await p.click('.dc-texto'); await p.keyboard.press('Control+Home'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Home');
  await aba(p, 'Revisão'); await foto(p, 'v0.6.161', 'depois-revisao');
  await p.click('.ribbon [data-cmd="revisao.lerVoz"]'); await espera(p, 600); await foto(p, 'v0.6.161', 'ler-voz'); await p.click('[data-voz-config]'); await espera(p, 300); await foto(p, 'v0.6.161', 'ler-voz-config'); await p.click('[data-voz-fechar]'); await espera(p, 300);
  /* acessibilidade: imagem sem descrição, tabela sem cabeçalho e texto claro */
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(p, 1200);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(p, 600);
  await aba(p, 'Revisão'); await p.click('.ribbon [data-cmd="revisao.acessibilidade"]'); await p.waitForSelector('[data-painel-acessibilidade]'); await p.click('[data-acess-item="alt"] .dc-acess-ir'); await espera(p, 600); await foto(p, 'v0.6.161', 'acessibilidade');
  await p.click('[data-painel-acessibilidade] header button'); await espera(p, 300);
  await aba(p, 'Arquivo'); await foto(p, 'v0.6.161', 'depois-arquivo'); await menu(p, 'problemasDoc'); await foto(p, 'v0.6.161', 'menu-problemas');
  await p.click('.rb-lista [data-cmd="arquivo.inspecionar"]'); await p.waitForSelector('[data-janela-inspecionar]'); await foto(p, 'v0.6.161', 'inspecionar-1'); await p.click('[data-insp-ok]'); await espera(p, 400); await foto(p, 'v0.6.161', 'inspecionar-2'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Arquivo'); await menu(p, 'problemasDoc', 'arquivo.compatibilidade'); await p.waitForSelector('[data-janela-compat]'); await foto(p, 'v0.6.161', 'compatibilidade'); await p.keyboard.press('Escape'); await espera(p, 300);
  /* Alt + arrastar */
  const c = await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((e) => e.textContent.startsWith('Item 3.')); el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left, y: q.top, h: q.height }; });
  await p.keyboard.down('Alt'); await p.mouse.move(c.x + 120, c.y + 5); await p.mouse.down(); await p.mouse.move(c.x + 330, c.y + c.h - 5, { steps: 6 }); await p.mouse.up(); await p.keyboard.up('Alt'); await espera(p, 500); await foto(p, 'v0.6.161', 'bloco');
  await p.click('.dc-texto'); await forma(p); await foto(p, 'v0.6.161', 'depois-formato-forma'); await menu(p, 'efeitosFormaDoc'); await foto(p, 'v0.6.161', 'efeitos-forma'); await p.keyboard.press('Escape');
  await fim(); }

/* ---------- v0.6.162 e v0.6.163 (Mala Direta) ---------- */
{ const { p, fim } = await abrir(DEPOIS);
  await p.click('.dc-texto'); await p.keyboard.type('Russas, 8 de dezembro de 2026.'); await p.keyboard.press('Enter'); await espera(p, 300);
  await aba(p, 'Correspondências'); await foto(p, 'v0.6.162', 'depois-aba');
  await menu(p, 'iniciarMalaDoc'); await foto(p, 'v0.6.162', 'menu-iniciar'); await p.click('.rb-lista [data-cmd="mala.tipo|cartas"]'); await espera(p, 400);
  await menu(p, 'destinatariosMalaDoc', 'mala.novaLista'); await p.waitForSelector('[data-janela-nova-lista]');
  for (const [i, l] of [['Sra.', 'Ana', 'Lima', 'Fazenda Sol', 'Rua A, 10', '', 'Russas', 'CE', '62900-000'], ['Sr.', 'Bruno', 'Souza', '', 'Rua B, 2', 'Centro', 'Jaguaruana', 'CE', '62823-000']].entries()) { if (i) await p.click('[data-mm-nova-entrada]'); for (const [k, v] of l.entries()) if (v) await p.fill(`[data-mm-cel="${i}-${k}"]`, v); }
  await foto(p, 'v0.6.162', 'nova-lista'); await p.keyboard.press('Escape'); await espera(p, 300);
  await menu(p, 'destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]'); await p.setInputFiles('[data-mm-input]', CSV); await p.waitForSelector('[data-mm-resumo]'); await espera(p, 300); await foto(p, 'v0.6.162', 'usar-lista'); await ok(p);
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]'); await p.click('[data-mm-mais-filtro]'); await p.selectOption('[data-mm-filtro-campo]', 'Cidade'); await p.fill('[data-mm-filtro-valor]', 'Russas'); await espera(p, 300); await foto(p, 'v0.6.162', 'editar-lista'); await p.keyboard.press('Escape'); await espera(p, 300);
  await p.click('.ribbon [data-cmd="mala.saudacao"]'); await p.waitForSelector('[data-janela-saudacao]'); await p.selectOption('[data-campo="formatoNome"]', { label: 'Sr. Silva' }); await foto(p, 'v0.6.162', 'saudacao'); await ok(p); await p.keyboard.press('Enter');
  await p.click('.ribbon [data-cmd="mala.blocoEndereco"]'); await p.waitForSelector('[data-janela-bloco]'); await foto(p, 'v0.6.162', 'bloco-endereco'); await ok(p); await p.keyboard.press('Enter');
  await p.keyboard.type('Informamos que o lote de '); await menu(p, 'campoMalaDoc'); await foto(p, 'v0.6.162', 'menu-campos'); await p.click('.rb-lista [data-cmd="mala.campo|Nome"]'); await espera(p, 300);
  await p.keyboard.type(' foi aprovado. Entrega: '); await menu(p, 'regrasMalaDoc'); await foto(p, 'v0.6.163', 'menu-regras'); await p.click('.rb-lista [data-cmd="mala.regra|se"]'); await p.waitForSelector('[data-janela-regra="se"]');
  await p.selectOption('[data-janela-regra] [data-campo="campo"]', 'Cidade'); await p.fill('[data-campo="valor"]', 'Russas'); await p.fill('[data-campo="entao"]', 'na matriz'); await p.fill('[data-campo="senao"]', 'na filial'); await foto(p, 'v0.6.163', 'regra-se'); await ok(p);
  await p.keyboard.type('.'); await p.click('.ribbon [data-cmd="mala.coincidir"]'); await p.waitForSelector('[data-janela-coincidir]'); await foto(p, 'v0.6.162', 'coincidir'); await p.keyboard.press('Escape'); await espera(p, 300);
  await p.click('.ribbon [data-cmd="mala.realcar"]'); await espera(p, 400); await foto(p, 'v0.6.162', 'campos-realcados'); await p.click('.ribbon [data-cmd="mala.realcar"]'); await espera(p, 300);
  await p.click('.ribbon [data-cmd="mala.visualizar"]'); await espera(p, 600); await foto(p, 'v0.6.163', 'visualizar-1'); await p.click('.ribbon [data-cmd="mala.proximo"]'); await espera(p, 600); await foto(p, 'v0.6.163', 'visualizar-2');
  await p.click('.ribbon [data-cmd="mala.verificar"]'); await p.waitForSelector('[data-janela-verificar-mala]'); await foto(p, 'v0.6.163', 'verificar'); await ok(p);
  await menu(p, 'concluirMalaDoc'); await foto(p, 'v0.6.163', 'menu-concluir'); await p.click('.rb-lista [data-cmd="mala.concluir|documento"]'); await p.waitForSelector('[data-janela-concluir]'); await foto(p, 'v0.6.163', 'concluir'); await ok(p); await espera(p, 2200);
  await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.variasPaginas"]').catch(() => {}); await espera(p, 900); await foto(p, 'v0.6.163', 'cartas');
  await fim(); }

/* ---------- v0.6.164 (Envelopes e Etiquetas) ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto'); await p.keyboard.type('Carta de exemplo.'); await espera(p, 300);
  await aba(p, 'Correspondências'); await foto(p, 'v0.6.164', 'depois-aba');
  await p.click('.ribbon [data-cmd="mala.etiquetas"]'); await p.waitForSelector('[data-janela-etiquetas]'); await p.fill('[data-campo="enderecoEtiqueta"]', 'Laboratório da Qualidade\nFazenda Matriz\nRussas - CE'); await espera(p, 200); await foto(p, 'v0.6.164', 'janela-etiquetas');
  await p.selectOption('[data-campo="etiqueta"]', 'pers'); await espera(p, 300); await foto(p, 'v0.6.164', 'etiqueta-personalizada'); await p.selectOption('[data-campo="etiqueta"]', '6180'); await ok(p); await espera(p, 1800);
  await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.umaPagina"]').catch(() => {}); await espera(p, 800); await foto(p, 'v0.6.164', 'folha-etiquetas'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto'); await p.keyboard.type('Carta de exemplo.'); await espera(p, 300);
  await aba(p, 'Correspondências'); await p.click('.ribbon [data-cmd="mala.envelopes"]'); await p.waitForSelector('[data-janela-envelopes]');
  await p.fill('[data-campo="destinatario"]', 'Sra. Ana Lima\nRua A, 10\nRussas - CE  62900-000'); await p.fill('[data-campo="remetente"]', 'Fazenda Matriz\nRussas - CE'); await espera(p, 200); await foto(p, 'v0.6.164', 'janela-envelopes'); await ok(p); await espera(p, 1500);
  await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await espera(p, 300); await foto(p, 'v0.6.164', 'envelope-no-documento');
  await p.keyboard.press('Control+z'); await espera(p, 800);
  await menu(p, 'destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]'); await p.setInputFiles('[data-mm-input]', CSV); await p.waitForSelector('[data-mm-resumo]'); await ok(p);
  await menu(p, 'iniciarMalaDoc', 'mala.tipo|etiquetas'); await p.waitForSelector('[data-janela-opcoes-etiqueta]'); await p.selectOption('[data-campo="etiqueta"]', '6181'); await foto(p, 'v0.6.164', 'opcoes-etiqueta'); await ok(p); await espera(p, 1200);
  const td = await p.$('.dc-area .dc-texto td'); const q = await td.boundingBox(); await p.mouse.click(q.x + 10, q.y + 8); await espera(p, 200);
  await p.click('.ribbon [data-cmd="mala.blocoEndereco"]'); await p.waitForSelector('[data-janela-bloco]'); await p.click('[data-mm-empresa]'); await ok(p);
  await p.click('.ribbon [data-cmd="mala.atualizarEtiquetas"]'); await espera(p, 1200); await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.164', 'etiquetas-atualizadas');
  await p.click('.ribbon [data-cmd="mala.visualizar"]'); await espera(p, 800); await foto(p, 'v0.6.164', 'etiquetas-visualizar');
  await menu(p, 'concluirMalaDoc', 'mala.concluir|documento'); await p.waitForSelector('[data-janela-concluir]'); await ok(p); await espera(p, 2000); await foto(p, 'v0.6.164', 'etiquetas-mescladas');
  await fim(); }
await nav.close();
console.log('fotos em', SAIDA);
