/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.6 (v0.6.186 a v0.6.188, Gráfico no Quadro). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06186-a-v06188.mjs <endereço depois> <endereço antes (v0.6.185)> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const foto = async (p, nome, el = null) => { await espera(400); await (el ? p.locator(el).first() : p).screenshot({ path: `${PASTA}/fotos/${nome}.png` }); feitas++; console.log('ok: ' + nome); };
const irEm = (p) => async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(900); };
const aba = async (p, nome) => { await p.locator(`.tabs .tab:has-text("${nome}")`).first().click(); await espera(300); };
const QUADRO = 'dsem0021';
const digitar = async (p) => { for (const [a, b] of [['Mês', 'Coletas'], ['Jan', '10'], ['Fev', '14'], ['Mar', '9'], ['Abr', '17']]) { await p.keyboard.type(a); await p.keyboard.press('Tab'); await p.keyboard.type(b); await p.keyboard.press('Enter'); await espera(100); } await espera(1500); };

/* ---------- antes (v0.6.185) ---------- */
{
  const { ctx, page: p } = await abrirSemeado(nav, ANTES, { w: 1366, h: 800 });
  const ir = irEm(p);
  await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await aba(p, 'Inserir'); await foto(p, 'inserir-antes');
  await ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600); await aba(p, 'Revisão'); await foto(p, 'revisao-planilha-antes', '.ribbon');
  await ctx.close();
}

/* ---------- depois ---------- */
{
  const { ctx, page: p } = await abrirSemeado(nav, DEPOIS, { w: 1366, h: 800 });
  const ir = irEm(p);
  await ir('arq/dsem0001'); await p.waitForSelector('.wk-main'); await espera(800); await digitar(p);
  await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await espera(500);
  /* post-its no Kanban para o gráfico contado */
  for (let i = 0; i < 5; i++) { await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="inserir.postit"]'); await p.keyboard.type(['Calibrar balança', 'Treinar equipe', 'Trocar etiqueta', 'Revisar POP', 'Coletar amostra'][i]); await p.keyboard.press('Escape'); await espera(200); }
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await espera(300); await foto(p, 'inserir-depois');
  await p.click('[data-cmd="inserir.grafico|pareto"]'); await p.waitForSelector('[data-janela-grafico-q]'); await p.fill('[data-qg-titulo]', 'Causas das não conformidades'); await p.check('[data-qg-rotulos]'); await foto(p, 'janela-pareto');
  await p.click('[data-qg-ok]'); await espera(500);
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await p.click('[data-cmd="inserir.grafico|controle"]'); await p.waitForSelector('[data-janela-grafico-q]'); await p.fill('[data-qg-titulo]', 'Peso da embalagem (kg)'); await p.click('[data-qg-ok]'); await espera(500);
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await p.click('[data-cmd="inserir.grafico|velocimetro"]'); await p.waitForSelector('[data-janela-grafico-q]'); await p.fill('[data-qg-titulo]', 'Eficácia dos treinamentos (%)'); await p.fill('[data-qg-op="meta"]', '80'); await foto(p, 'janela-velocimetro'); await p.click('[data-qg-ok]'); await espera(500);
  /* ligado à planilha */
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await p.click('[data-cmd="inserir.grafico|colunas"]'); await p.waitForSelector('[data-janela-grafico-q]');
  await p.click('[data-qg-origem="planilha"]'); await p.selectOption('[data-qg-planilha]', 'dsem0001'); await espera(800); await p.fill('[data-qg-titulo]', 'Coletas por mês'); await foto(p, 'janela-planilha');
  await p.click('[data-qg-ok]'); await espera(500);
  /* contado dos post-its */
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await p.click('[data-cmd="inserir.grafico|pizza"]'); await p.waitForSelector('[data-janela-grafico-q]');
  await p.click('[data-qg-origem="postits"]'); await p.selectOption('[data-qg-conta]', 'coluna'); await p.fill('[data-qg-titulo]', 'Tarefas por coluna'); await p.check('[data-qg-rotulos]'); await foto(p, 'janela-postits'); await p.click('[data-qg-ok]'); await espera(500);
  /* arrumar e mostrar o quadro inteiro */
  await p.keyboard.press('Escape'); await aba(p, 'Organizar'); await p.click('.ribbon [data-cmd="organizar.grade"]').catch(() => {}); await espera(400);
  await p.keyboard.press('Escape'); await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.ajustar"]'); await espera(600); await foto(p, 'quadro-com-graficos');
  /* aba Design do Gráfico */
  await p.locator('.qd-area .qi-grafico').first().click(); await espera(300); await aba(p, 'Design do Gráfico'); await foto(p, 'design-grafico');
  await p.click('.ribbon [data-menu-faixa="tipoGrafQ"]'); await espera(300); await foto(p, 'design-tipo'); await p.keyboard.press('Escape');
  await p.click('.ribbon [data-menu-faixa="coresGrafQ"]'); await espera(300); await p.click('[data-cmd="grafQ.cores|semaforo"]'); await espera(400); await foto(p, 'design-cores');
  /* a planilha muda em outra janela: o gráfico se atualiza */
  const lig = p.locator('.qd-area .qi-grafico:has([data-graf-lig="ok"])');
  await lig.scrollIntoViewIfNeeded(); await foto(p, 'ligado-antes-da-mudanca', '.qd-area .qi-grafico:has([data-graf-lig="ok"])');
  const p2 = await ctx.newPage(); await p2.goto(DEPOIS + '#/arq/dsem0001'); await p2.waitForSelector('.wk-main'); await espera(1200);
  await p2.keyboard.press('Control+Home'); for (let i = 0; i < 4; i++) await p2.keyboard.press('ArrowDown'); await p2.keyboard.press('ArrowRight'); await p2.keyboard.type('30'); await p2.keyboard.press('Enter'); await espera(2500); await p2.close(); await espera(1500);
  await foto(p, 'ligado-depois-da-mudanca', '.qd-area .qi-grafico:has([data-graf-lig="ok"])');
  /* contado: um post-it vai para Feito no Kanban */
  await aba(p, 'Organizar'); await p.click('.ribbon [data-cmd="organizar.kanban"]'); await espera(700); await foto(p, 'kanban');
  await aba(p, 'Organizar'); await p.click('.ribbon [data-cmd="organizar.quadro"]'); await espera(700);
  /* exportado em PNG: foto do que sai */
  /* planilha que sumiu */
  await p.evaluate(async () => {
    const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); });
    const x = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').get('dsem0001'); r.onsuccess = () => ok(r.result); });
    x.ficha = { ...x.ficha, status: 'lixeira', lixeiraEm: new Date().toISOString() };
    await new Promise((ok) => { const t = db.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(x); t.oncomplete = ok; }); db.close();
  });
  await ir('planilha'); await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area .qi-grafico'); await espera(1200); await foto(p, 'planilha-sumiu');
  /* Revisão da Planilha (defeito: Ortografia) */
  await ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600); await aba(p, 'Revisão'); await foto(p, 'revisao-planilha-depois', '.ribbon');
  /* escuro, 1920 e celular */
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('efcdocs:prefs') || '{}'); x.tema = 'dark'; localStorage.setItem('efcdocs:prefs', JSON.stringify(x)); });
  await p.reload(); await espera(700); await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await espera(600); await foto(p, 'quadro-escuro');
  await p.locator('.qd-area .qi-grafico').first().dblclick(); await p.waitForSelector('[data-janela-grafico-q]'); await foto(p, 'janela-escuro'); await p.keyboard.press('Escape');
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('efcdocs:prefs') || '{}'); x.tema = 'light'; localStorage.setItem('efcdocs:prefs', JSON.stringify(x)); });
  await p.setViewportSize({ width: 1920, height: 1080 }); await p.reload(); await espera(700); await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.ajustar"]'); await espera(600); await foto(p, 'quadro-1920');
  await p.setViewportSize({ width: 390, height: 844 }); await p.reload(); await espera(700); await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await espera(500);
  await p.locator('.qd-area .qi-grafico').first().click(); await espera(400); await foto(p, 'celular-barra');
  await p.locator('.qd-barra button[title^="Editar gráfico"], .qd-cc-editar').first().click(); await p.waitForSelector('[data-janela-grafico-q]'); await espera(300); await foto(p, 'celular-janela');
  await ctx.close();
}
await nav.close();
console.log(`\n${feitas} fotos: ok, 0 falha(s)`);
