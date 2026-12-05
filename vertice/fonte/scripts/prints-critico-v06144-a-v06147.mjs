/* v0.6.144 a v0.6.147 (aba Revisão): prints de antes e depois de cada versão, para o crítico e as páginas de aprovação.
   Uso: node scripts/prints-critico-v06144-a-v06147.mjs <dist 143> <dist 144> <dist 145> <dist 146> <dist 147> <pasta dos prints>
   Cada versão sai em <pasta>/v06144 ... v06147, com antes-*.png (a versão anterior) e depois-*.png. */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const args = process.argv.slice(2);
const PASTA = args.pop();
const srvs = [];
for (const d of args) srvs.push(await servir(d));
let ultimo = null; /* a página da tentativa: se a versão de antes não tem o botão, o print mostra como ela estava */
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });

async function pagina(srv, { w = 1366, h = 860, tema = 'claro', cel = false } = {}) {
  const c = await nav.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: w, height: h }, reducedMotion: 'reduce', ...(cel ? { isMobile: true, hasTouch: true } : {}) });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; try { localStorage.setItem('efcdocs.autor', 'Carla Dias'); } catch { /* */ } });
  const p = await c.newPage(); p.setDefaultTimeout(9000);
  await p.goto(srv.url + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  const t = { p, c, cel, espera: (ms) => p.waitForTimeout(ms) };
  t.aba = async (n) => { if (cel && !(await p.$('.tab'))) await p.click('button:has-text("Abas")'); await p.click(`.tab:has-text("${n}")`); await t.espera(200); };
  t.novo = async () => { await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); };
  t.escrever = async (linhas) => { for (const l of linhas) { await p.keyboard.type(l); await p.keyboard.press('Enter'); } };
  t.palavra = async (w, duplo = true) => { const r = await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const q = g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, x2: q.right }; } } return null; }, w); if (duplo === 'so') return r; if (duplo) await p.mouse.dblclick(r.x, r.y); else await p.mouse.click(r.x, r.y); await t.espera(200); return r; };
  t.comentar = async (w, txt) => { await t.palavra(w); await t.aba('Revisão'); await p.click('.ribbon [data-cmd="editar.comentar"]'); await p.fill('[data-com-balao] [data-com-texto], [data-painel-comentarios] [data-com-texto]', txt); await p.click('[data-com-publicar]'); await t.espera(500); };
  t.foto = (nome) => p.screenshot({ path: nome });
  ultimo = t;
  return t;
}
const TEXTO = ['Procedimento de coleta de água tratada', 'A coleta é feita na saída da ETA, às 8h, pela equipe do laboratório.', 'Cloro residual medido de 1,2 mg/L, dentro do limite da portaria.', 'O responsável confere o registro e assina no fim do turno.'];
const SO = String(process.env.VERSOES || '').split(',').filter(Boolean).map(Number); /* VERSOES=144,145 tira só essas */
async function tirar(v, nome, f) {
  if (SO.length && !SO.includes(v)) return;
  const i = v - 144, pasta = join(PASTA, 'v0' + String(6000 + v).slice(1).replace(/^/, '6'));
  mkdirSync(pasta, { recursive: true });
  for (const [rot, srv] of [['antes', srvs[i]], ['depois', srvs[i + 1]]]) {
    let t; ultimo = null;
    try { t = await f(srv, rot); await t.foto(join(pasta, `${rot}-${nome}.png`)); } catch (e) { console.log('sem print', v, rot, nome, String(e.message).split('\n')[0].slice(0, 110)); t = t || ultimo; if (t) await t.foto(join(pasta, `${rot}-${nome}.png`)).catch(() => null); }
    if (t) await t.c.close();
  }
}

/* ---------- v0.6.144 Comentários ---------- */
await tirar(144, 'pc-claro-faixa-revisao', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await t.aba('Revisão'); return t; });
await tirar(144, 'pc-claro-baloes', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await t.comentar('ETA', 'Confirmar se é a saída da ETA 2.'); await t.comentar('1,2', 'Anexar o laudo do cloro.'); await t.p.click('[data-com-balao] .dc-bal-txt'); await t.espera(300); await t.p.fill('[data-com-balao].on [data-com-texto]', 'Laudo anexado na pasta.').catch(() => null); await t.p.click('[data-com-balao].on [data-com-publicar]').catch(() => null); await t.espera(500); return t; });
await tirar(144, 'pc-claro-escrevendo', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await t.palavra('responsável'); await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="editar.comentar"]'); await t.espera(400); await t.p.keyboard.type('Escrever o nome de quem confere'); return t; });
await tirar(144, 'pc-escuro-baloes', async (srv) => { const t = await pagina(srv, { tema: 'escuro' }); await t.novo(); await t.escrever(TEXTO); await t.comentar('ETA', 'Confirmar se é a saída da ETA 2.'); await t.comentar('responsável', 'Quem é o responsável?'); await t.p.click('[data-com-balao] [data-com-resolver]').catch(() => null); await t.espera(300); return t; });
await tirar(144, 'cel-claro-painel', async (srv) => { const t = await pagina(srv, { cel: true }); await t.novo(); await t.escrever(TEXTO); await t.comentar('ETA', 'Confirmar se é a saída da ETA 2.'); await t.comentar('1,2', 'Anexar o laudo do cloro.'); return t; });

/* ---------- v0.6.145 Controlar Alterações ---------- */
const alterar = async (t) => { await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="revisao.controlar"]'); await t.espera(300); const r = await t.palavra('1,2', 'so'); await t.p.mouse.click(r.x2, r.y); for (let i = 0; i < 3; i++) await t.p.keyboard.press('Backspace'); await t.p.keyboard.type('0,8'); await t.espera(700); const r2 = await t.palavra('8h', 'so'); await t.p.mouse.click(r2.x2, r2.y); await t.p.keyboard.type(' (horário de Brasília)'); await t.espera(500); };
const modo = async (t, m) => { await t.p.click('.ribbon [data-cx="exibirRevDoc"]'); await t.p.click(`[data-valor="revisao.exibir|${m}"]`); await t.espera(500); };
await tirar(145, 'pc-claro-faixa-revisao', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await t.aba('Revisão'); return t; });
await tirar(145, 'pc-claro-todas-marcacoes', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await alterar(t); await modo(t, 'todas'); return t; });
await tirar(145, 'pc-claro-marcacao-simples', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await alterar(t); await modo(t, 'simples'); return t; });
await tirar(145, 'pc-claro-painel-revisao', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await alterar(t); await modo(t, 'todas'); await t.p.click('.ribbon [data-cmd="revisao.painel"]'); await t.espera(500); return t; });
await tirar(145, 'pc-escuro-opcoes', async (srv) => { const t = await pagina(srv, { tema: 'escuro' }); await t.novo(); await t.escrever(TEXTO); await alterar(t); await t.p.click('.ribbon [aria-label="Controle: mais opções"]'); await t.espera(500); return t; });
await tirar(145, 'pc-claro-menu-aceitar', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await alterar(t); await modo(t, 'todas'); await t.p.click('.ribbon [data-menu-faixa="aceitarDoc"]'); await t.espera(300); return t; });
await tirar(145, 'cel-claro-todas', async (srv) => { const t = await pagina(srv, { cel: true }); await t.novo(); await t.escrever(TEXTO); await alterar(t); await modo(t, 'todas'); await t.p.click('.ribbon [data-cmd="revisao.painel"]'); await t.espera(500); return t; });

/* ---------- v0.6.146 Ortografia, Sinônimos, Idioma e AutoCorreção ---------- */
const TXT_ERROS = ['O laudo foi  feito feito pela equipe .depois foi conferido', 'Resultado rápido da amostra de água tratada.'];
await tirar(146, 'pc-claro-faixa-revisao', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TXT_ERROS); await t.aba('Revisão'); return t; });
await tirar(146, 'pc-claro-editor', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TXT_ERROS); await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="revisao.ortografia"]'); await t.espera(600); return t; });
await tirar(146, 'pc-claro-sinonimos', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TXT_ERROS); await t.palavra('rápido', false); await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="revisao.sinonimos"]'); await t.p.waitForSelector('[data-sin-lista]', { timeout: 15000 }); await t.espera(300); return t; });
await tirar(146, 'pc-claro-contar', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TXT_ERROS); await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="revisao.contarPalavras"]'); await t.espera(500); return t; });
await tirar(146, 'pc-escuro-autocorrecao', async (srv) => { const t = await pagina(srv, { tema: 'escuro' }); await t.novo(); await t.escrever(TXT_ERROS); await t.aba('Revisão'); await t.p.click('.ribbon [data-menu-faixa="idiomaDoc"]'); await t.p.click('.rb-lista-it[data-cmd="revisao.autocorrecao"]'); await t.espera(500); return t; });
await tirar(146, 'pc-claro-idioma', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TXT_ERROS); await t.palavra('equipe'); await t.aba('Revisão'); await t.p.click('.ribbon [data-menu-faixa="idiomaDoc"]'); await t.p.click('.rb-lista-it[data-cmd="revisao.idioma"]'); await t.espera(500); return t; });
await tirar(146, 'cel-claro-sinonimos', async (srv) => { const t = await pagina(srv, { cel: true }); await t.novo(); await t.escrever(TXT_ERROS); await t.palavra('rápido', false); await t.aba('Revisão'); await t.p.click('.ribbon [data-cmd="revisao.sinonimos"]'); await t.p.waitForSelector('[data-sin-lista]', { timeout: 15000 }); await t.espera(300); return t; });

/* ---------- v0.6.147 Comparar, Combinar, Imprimir Marcações e Histórico de Versões ---------- */
const versoes = async (t) => { await t.novo(); await t.escrever(TEXTO); await t.espera(900); await t.aba('Arquivo'); await t.p.click('.ribbon [data-cmd="arquivo.historicoVersoes"]'); await t.espera(400); await t.p.fill('[data-ver-motivo]', 'Antes da auditoria'); await t.p.click('[data-ver-salvar]'); await t.espera(400); };
await tirar(147, 'pc-claro-faixa-arquivo', async (srv) => { const t = await pagina(srv); await t.novo(); await t.escrever(TEXTO); await t.aba('Arquivo'); return t; });
await tirar(147, 'pc-claro-historico', async (srv) => { const t = await pagina(srv); await versoes(t); return t; });
await tirar(147, 'pc-claro-janela-comparar', async (srv) => { const t = await pagina(srv); await versoes(t); await t.aba('Revisão'); await t.p.click('.ribbon [data-menu-faixa="compararDoc"]'); await t.p.click('.rb-lista-it[data-cmd="revisao.comparar"]'); await t.espera(500); return t; });
await tirar(147, 'pc-claro-resultado-comparar', async (srv) => { const t = await pagina(srv); await versoes(t); const r = await t.palavra('1,2', 'so'); await t.p.mouse.click(r.x2, r.y); for (let i = 0; i < 3; i++) await t.p.keyboard.press('Backspace'); await t.p.keyboard.type('0,8'); await t.espera(900); await t.p.click('[data-ver-item]:has-text("Antes da auditoria") [data-ver-comparar]'); await t.p.waitForSelector('.dc-texto .dc-rev', { timeout: 9000 }); await t.espera(600); return t; });
await tirar(147, 'pc-escuro-historico', async (srv) => { const t = await pagina(srv, { tema: 'escuro' }); await versoes(t); return t; });
await tirar(147, 'cel-claro-historico', async (srv) => { const t = await pagina(srv, { cel: true }); await versoes(t); return t; });

for (const s of srvs) s.fechar();
await nav.close();
console.log('prints em', PASTA);
