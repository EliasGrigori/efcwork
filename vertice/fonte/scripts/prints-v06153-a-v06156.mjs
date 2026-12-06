/* Vértice Docs: as fotos das páginas de aprovação das v0.6.153 a v0.6.156 (antes = a publicada v0.6.152; depois = o dist).
   Uso: node scripts/prints-v06153-a-v06156.mjs <pasta publicada> <dist> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const [ANTES, DEPOIS, SAIDA] = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = (v) => { const d = join(SAIDA, v, 'fotos'); mkdirSync(d, { recursive: true }); return d; };
async function abrir(dir, w = 1366, h = 860, tema = '') {
  const srv = await servir(dir);
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: w < 500, isMobile: w < 500 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(srv.url).origin });
  await ctx.addInitScript((t) => { globalThis.EFC_MENU_FIXO = true; if (t) try { localStorage.setItem('efcdocs-tema', t); } catch { /* */ } }, tema);
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  return { p, fim: async () => { await ctx.close(); srv.fechar(); } };
}
const espera = (p, ms) => p.waitForTimeout(ms);
const aba = (p, n) => p.click(`.tab:has-text("${n}")`);
const menu = async (p, m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta, .ribbon [data-menu-faixa="${m}"]`); if (cmd) { await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(p, 600); } };
async function escolher(p, w) { await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, 4); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.focus(); return; } } }, w); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); }
async function noPar(p, t) { const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); const b = el.getBoundingClientRect(); return { x: b.left + 20, y: b.top + 6 }; }, t); await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); }
const foto = (p, v, nome) => p.screenshot({ path: join(pasta(v), nome + '.png') });
const campo = async (p, cod) => { await aba(p, 'Inserir'); await menu(p, 'partesRapidasDoc', 'inserir.campoWord'); await p.waitForSelector('[data-janela-campo]'); if (cod) await p.selectOption('[data-campo="codigo"]', cod); await p.click('[data-janela-ok]'); await espera(p, 500); };

/* ---------- antes (v0.6.152) ---------- */
{ const { p, fim } = await abrir(ANTES); await p.click('.dc-texto'); await p.keyboard.type('Texto de exemplo.');
  await aba(p, 'Referências'); await foto(p, 'v0.6.153', 'antes-referencias');
  await aba(p, 'Página Inicial'); await foto(p, 'v0.6.154', 'antes-inicio'); await foto(p, 'v0.6.155', 'antes-inicio');
  await aba(p, 'Design'); await foto(p, 'v0.6.156', 'antes-design'); await fim(); }

/* ---------- v0.6.153 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto');
  await p.keyboard.type('Conforme a Lei 8.078/90, o prazo é de 30 dias.'); await p.keyboard.press('Enter');
  await p.keyboard.type('Emitido em: '); await campo(p); await p.keyboard.type(', página '); await campo(p, 'PAGE');
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.type('A Súmula 297 do STJ se aplica aos bancos.'); await p.keyboard.press('Enter');
  await aba(p, 'Referências'); await foto(p, 'v0.6.153', 'depois-referencias');
  await p.click('.dc-texto'); await p.keyboard.press('Alt+F9'); await espera(p, 400); await foto(p, 'v0.6.153', 'codigos-alt-f9'); await p.keyboard.press('Alt+F9');
  await escolher(p, 'Lei 8.078/90'); await p.click('.ribbon [data-cmd="referencias.marcarCitacao"]'); await p.waitForSelector('[data-janela-marcar-citacao]');
  await p.fill('[data-campo="longa"]', 'Lei n. 8.078, de 11 de setembro de 1990 (Código de Defesa do Consumidor)'); await p.selectOption('[data-campo="categoria"]', '2'); await foto(p, 'v0.6.153', 'janela-marcar-citacao'); await p.click('[data-janela-ok]'); await espera(p, 400);
  await escolher(p, 'Súmula 297 do STJ'); await p.click('.ribbon [data-cmd="referencias.marcarCitacao"]'); await p.waitForSelector('[data-janela-marcar-citacao]'); await p.click('[data-janela-ok]'); await espera(p, 400);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.click('.ribbon [data-cmd="referencias.indiceAutoridades"]'); await p.waitForSelector('[data-janela-indice-autoridades]'); await foto(p, 'v0.6.153', 'janela-indice-autoridades'); await p.click('[data-janela-ok]'); await espera(p, 900);
  await p.click('.ribbon [data-cmd="exibir.marcas"]').catch(() => null); await aba(p, 'Página Inicial'); await p.click('.ribbon [data-cmd="exibir.marcas"]'); await espera(p, 400); await foto(p, 'v0.6.153', 'depois-indice-marcas'); await fim(); }

/* ---------- v0.6.154 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto');
  await p.keyboard.type('Laudo de pH do talhão sete com versalete e sublinhado duplo.'); await p.keyboard.press('Enter'); await p.keyboard.type('Pintar esta palavra e aquela outra.');
  await aba(p, 'Página Inicial'); await foto(p, 'v0.6.154', 'depois-inicio');
  await escolher(p, 'versalete'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]'); await p.check('[data-campo="versalete"]'); await p.selectOption('[data-campo="uEstilo"]', 'double'); await p.fill('[data-campo="uCor"]', '#c00000'); await foto(p, 'v0.6.154', 'janela-fonte'); await p.click('[data-aba-fonte="avancado"]'); await foto(p, 'v0.6.154', 'janela-fonte-avancado'); await p.click('[data-janela-ok]'); await espera(p, 400);
  await menu(p, 'efeitosTextoDoc'); await foto(p, 'v0.6.154', 'menu-efeitos'); await p.keyboard.press('Escape');
  await escolher(p, 'Laudo'); await p.keyboard.press('Control+c'); await escolher(p, 'talhão'); await p.keyboard.press('Control+c'); await escolher(p, 'Pintar'); await p.keyboard.press('Control+c');
  await p.click('.ribbon [data-cmd="editar.painelTransferencia"]'); await p.waitForSelector('[data-painel-transferencia]'); await espera(p, 300); await foto(p, 'v0.6.154', 'painel-transferencia'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS, 390, 844); await p.click('.dc-texto'); await p.keyboard.type('Texto no celular.'); await escolher(p, 'celular'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]'); await foto(p, 'v0.6.154', 'celular-janela-fonte'); await fim(); }

/* ---------- v0.6.155 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto');
  await p.keyboard.type('Nome do coletor\tData'); await p.keyboard.press('Enter');
  await p.keyboard.type('Era uma vez um talhão de acerola orgânica que precisava de análise de solo, folha e água todo mês, com coleta registrada e cadeia de custódia preenchida para o laboratório, sem faltar nenhum dado.'); await p.keyboard.press('Enter');
  await p.keyboard.type('Caixa um da amostra.'); await p.keyboard.press('Enter'); await p.keyboard.type('Caixa dois da amostra.'); await p.keyboard.press('Enter'); await p.keyboard.type('Fim.');
  await aba(p, 'Página Inicial'); await foto(p, 'v0.6.155', 'depois-inicio');
  await noPar(p, 'Nome do coletor'); await p.click('.ribbon .rb-lanca[data-cmd="formatar.paragrafo"]'); await p.waitForSelector('[data-janela-paragrafo]'); await foto(p, 'v0.6.155', 'janela-paragrafo'); await p.click('[data-aba-paragrafo="quebras"]'); await foto(p, 'v0.6.155', 'janela-paragrafo-quebras');
  await p.click('[data-paragrafo-tabs]'); await p.waitForSelector('[data-janela-tabs]'); await p.fill('[data-campo="pos"]', '12'); await p.click('[data-campo="tipo"][data-valor="right"]'); await p.click('[data-campo="lider"][data-valor="dot"]'); await p.click('[data-tab="definir"]'); await foto(p, 'v0.6.155', 'janela-tabulacao'); await p.click('[data-janela-ok]'); await espera(p, 900);
  await p.evaluate(() => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const a = ps.find((e) => e.textContent.includes('Caixa um')), b = ps.find((e) => e.textContent.includes('Caixa dois')); const g = document.createRange(); g.setStart(a.firstChild, 0); g.setEnd(b.lastChild, b.lastChild.length || 0); const s = getSelection(); s.removeAllRanges(); s.addRange(g); document.querySelector('.dc-texto').focus(); });
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await menu(p, 'bordasParDoc', 'paragrafo.borda|externas');
  await menu(p, 'bordasParDoc'); await foto(p, 'v0.6.155', 'menu-bordas'); await p.keyboard.press('Escape');
  await noPar(p, 'Era uma vez'); await aba(p, 'Inserir'); await menu(p, 'capitularDoc', 'inserir.capitular|drop'); await espera(p, 900); await foto(p, 'v0.6.155', 'depois-folha'); await fim(); }

/* ---------- v0.6.156 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto');
  await p.keyboard.type('Resultados da coleta'); await p.keyboard.press('Enter'); await p.keyboard.type('A análise foliar é obrigatória todo mês.'); await p.keyboard.press('Enter'); await p.keyboard.type('Objetivo do procedimento'); await p.keyboard.press('Enter'); await p.keyboard.type('Texto comum no fim.');
  await aba(p, 'Página Inicial'); await noPar(p, 'Resultados'); await menu(p, 'estilosDoc', 'formatar.estilo|t1'); await noPar(p, 'Objetivo'); await menu(p, 'estilosDoc', 'formatar.estilo|t2'); await noPar(p, 'análise foliar'); await menu(p, 'estilosDoc', 'estilos.rapido|Quote');
  await menu(p, 'estilosDoc'); await foto(p, 'v0.6.156', 'galeria-estilos'); await p.keyboard.press('Escape');
  await p.click('.ribbon .rb-lanca[data-cmd="estilos.painel"]'); await p.waitForSelector('[data-painel-estilos]'); await espera(p, 700); await p.click('[data-estilo-inspetor]'); await espera(p, 700); await foto(p, 'v0.6.156', 'painel-estilos');
  await p.click('[data-estilo-novo]'); await p.waitForSelector('[data-janela-estilo]'); await p.fill('[data-campo="nome"]', 'Destaque POP'); await foto(p, 'v0.6.156', 'janela-estilo'); await p.keyboard.press('Escape'); await p.click('[data-painel-estilos] [aria-label="Fechar o painel"]');
  await aba(p, 'Design'); await foto(p, 'v0.6.156', 'depois-design');
  await menu(p, 'temasDoc', 'design.tema|Faceta'); await menu(p, 'conjuntoEstilosDoc', 'design.conjunto|Linhas (Simples)'); await menu(p, 'corPaginaDoc', 'design.corPagina|FFF2CC');
  await p.click('.ribbon [data-cmd="design.bordasPagina"]'); await p.waitForSelector('[data-janela-bordas]'); await p.click('[data-campo="config"][data-valor="caixa"]'); await foto(p, 'v0.6.156', 'janela-borda-pagina'); await p.click('[data-janela-ok]'); await espera(p, 900);
  await foto(p, 'v0.6.156', 'depois-folha'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS, 390, 844); await p.click('.dc-texto'); await p.keyboard.type('Texto no celular.'); await p.keyboard.press('Control+Alt+Shift+s'); await espera(p, 900); await foto(p, 'v0.6.156', 'celular-painel-estilos'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS, 1366, 860, 'escuro'); await p.click('.dc-texto'); await p.keyboard.type('Tema escuro.'); await p.keyboard.press('Control+Alt+Shift+s'); await espera(p, 900); await foto(p, 'v0.6.156', 'escuro-painel-estilos'); await fim(); }
await nav.close();
console.log('fotos em', SAIDA);
