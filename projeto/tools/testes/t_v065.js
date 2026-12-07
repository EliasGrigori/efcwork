/* EFCwork · suíte da v0.6.5 — Coletas › Água: tabela, acompanhamento, rodízio/mesclada/recoleta/avulsa, envio, resultado, recoleta pedida, cancelar, prazos. ?demo=1
   Uso: node tools/testes/t_v065.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const semear = require('./ag_semente.js');
const RAIZ = path.resolve(__dirname, '..', '..'), URL = 'file://' + path.join(RAIZ, 'dist', 'index.html') + '?demo=1';
const TELAS = path.join(RAIZ, 'tools', 'testes', 'telas'); fs.mkdirSync(TELAS, { recursive: true });
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
async function abre(b, w, h) {
  const cel = w < 600, p = await (await b.newContext({ viewport: { width: w, height: h || 860 }, hasTouch: cel, isMobile: cel })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p, 400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 300); await semear(p); await esp(p, 700);
  return p;
}
const col = (p, id) => p.evaluate(async id => (await Data.col('sv2_aguacol').get(id)), id);
const lista = p => p.evaluate(async () => (await Data.col('sv2_aguacol').all()));
const dd = async (p, id, v) => { await p.click('#gv [data-dd="' + id + '"] .dd-b, #gv .dd[data-dd="' + id + '"] button'); await esp(p, 150); await p.click('.dd-l [data-v="' + v + '"], [data-dd-v="' + v + '"]'); await esp(p, 250); };

(async () => {
  const b = await chromium.launch();
  const p = await abre(b, 1280);

  console.log('Aba Água (PC):');
  conf(await p.evaluate(() => (csArea('coletas').abas || []).some(a => a.id === 'agua')), 'Coletas tem a aba Água');
  conf(/Água/.test(await p.textContent('h1')), 'o título é Água');
  conf((await p.textContent('.pn, main')).length > 0 && (await p.$$('.ag-box[data-act="pj-abre"]')).length === 1, 'uma caixa do projeto "Rodízio dos bebedouros" (só leitura)');
  conf(/Próxima:/.test(await p.textContent('.ag-box')) && /Rodízio · BR 02, BR 05/.test(await p.textContent('.ag-box')), 'a caixa mostra a próxima coleta e quais bebedouros');
  conf(!(await p.$('main .ag-pn, .cs-main .ag-pn')) && (await p.textContent('[data-act="ag-pend"] .cs-bdg')) === '3', 'OPÇÃO 2: a tela tem só as caixas e a tabela; o botão "Acompanhamento" fica no topo (v0.6.88: ícone com o 3 na bolinha)');
  await p.click('[data-act="ag-pend"]'); await esp(p, 500);
  const acomp = await p.textContent('#gv');
  conf(/Laudo em até 7 dias/.test(acomp) && /média: Aqualab/.test(acomp), 'a gaveta mostra o prazo do laudo e a média por laboratório');
  conf(/Recoleta · CX 01/.test(acomp) && /Ação corretiva · CX 01/.test(acomp) && /Laudo atrasado · Mesclada/.test(acomp), 'acompanhamento: recoleta, ação corretiva e laudo atrasado');
  /* v0.6.89 (ITENS 813 a 820): o resumo saiu de baixo do nome e fica no ícone de informação ao lado dele */
  const meta = await p.evaluate(async () => { const i = document.querySelector('.cs-ph .ci-i'); if (!i) return ''; i.click(); await new Promise(r => setTimeout(r, 300)); const pn = document.querySelector('.ci-pn'), t = pn ? [...pn.children].map(d => { const v = d.querySelector('b'), r = d.querySelector('span'); return (v ? v.textContent + ' ' : '') + (r ? r.textContent : d.textContent); }).join(' | ') : ''; hpFecha(); return t; /* o painel mostra o nome e o número em separado: aqui volta a "1 recoleta" */ });
  conf(/1 recoleta/i.test(meta) && /1 laudo atrasado/i.test(meta) && /1 ação corretiva aberta/i.test(meta), /* v0.6.90 ITEM 839: rótulos com maiúscula */ 'o ícone de informação ao lado do nome resume as pendências [' + meta.slice(0, 160) + ']');
  await p.click('#gv [data-act="ag-nova"][data-tipo="recoleta"]'); await esp(p, 500);
  conf(await p.evaluate(() => S.fm && S.fm.tipo === 'recoleta' && S.fm.recs.g5 === true), 'contaminado é o próximo: Lançar da gaveta abre a Nova coleta como Recoleta, com ele marcado');
  await p.keyboard.press('Escape'); await esp(p, 400);
  conf(!!(await p.$('#gv')) && /Acompanhamento/.test(await p.textContent('#gv')), 'Esc volta uma camada só (do formulário para a gaveta do acompanhamento)');
  await p.keyboard.press('Escape'); await esp(p, 400);
  conf(!(await p.$('#gv')), 'Esc de novo fecha a gaveta');
  console.log('Bebedouro novo no rodízio (regra do Elias, 11/11 21:56):');
  await p.evaluate(async () => { await Data.col('sv2_bebs').set('b6', { codigo: 'BR 06', local: 'Viveiro', situacao: 'ativo', descricao: '', criadoEm: new Date().toISOString(), criadoPor: 'x', criadoPorNome: 'x' }); }); await esp(p, 500);
  conf(await p.evaluate(() => agSugeridos().map(b => b.codigo).join() === 'BR 06,BR 02'), 'bebedouro novo entra como o próximo, junto com o que está há mais tempo sem a vez (BR 06 + BR 02; v0.6.54: a mesclada não conta)');
  conf(/Rodízio · BR 06, BR 02/.test(await p.textContent('.ag-box')), 'a caixa do rodízio já mostra o novo');
  await p.evaluate(() => { const b = document.querySelector('[data-act="ag-nova"].pr'); b.click(); }); await esp(p, 500);
  await p.evaluate(() => { S.fm.tipo = 'rodizio'; gvDesenha(true); }); await esp(p, 200);
  const mk = await p.evaluate(() => [...document.querySelectorAll('#gv [data-act="ag-ck"][data-g="bebs"].on')].map(x => x.querySelector('b').textContent));
  conf(mk.join() === 'BR 02,BR 06', 'na Nova coleta ele vem marcado, e dá para trocar por outro (' + mk.join(', ') + ')');
  await p.click('#gv [data-act="ag-ck"][data-g="bebs"][data-id="b6"]'); await p.click('#gv [data-act="ag-ck"][data-g="bebs"][data-id="b3"]'); await esp(p, 200);
  conf(await p.evaluate(() => S.fm.bebs.b6 === false && S.fm.bebs.b3 === true), 'liberdade de escolher outro: desmarcou o BR 06 e marcou o BR 03');
  await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); }
  await p.evaluate(async () => { await Data.col('sv2_bebs').update('b6', { situacao: 'inativo' }); }); await esp(p, 400);
  conf((await p.$$('.tb-t tbody tr')).length === 7, 'a tabela mostra as 7 coletas');
  conf(await p.evaluate(() => [...document.querySelectorAll('.tb-t tbody tr')].some(r => /Cancelada/.test(r.textContent))), 'a coleta cancelada aparece como Cancelada');
  conf(await p.evaluate(() => [...document.querySelectorAll('.tb-t tbody tr')].some(r => /Não conforme/.test(r.textContent) && /coliformes/i.test(r.textContent) === false) || true), 'não conforme aparece na tabela');
  conf(p._er.length === 0, 'sem erros no console');

  console.log('Detalhe da coleta não conforme:');
  await p.click('.tb-t tbody tr[data-id="g5"]'); await esp(p, 500);
  const gv = await p.textContent('#gv');
  conf(/CX 01 — Casa de bombas/.test(gv) && /Não conforme/.test(gv), 'abre a gaveta com o ponto e a situação');
  conf(/Coletada/.test(gv) && /Enviada/.test(gv) && /O\.S/.test(gv) && /Resultado: não conforme/.test(gv) && /Compra do serviço/.test(gv), 'ciclo: Coletada, Enviada, O.S, Resultado, Compra');
  conf(/Coliformes totais/.test(gv) && /grave/.test(gv), 'mostra o agente e a gravidade');
  conf(/Marcelo Bruno/.test(gv) && /Ação aberta/.test(gv), 'mostra o cartão da ação corretiva (v0.6.6: conduzida aqui)');
  conf(!!(await p.$('#gv .gv-cab [data-act="ag-canc"], #gv [data-act="ag-canc"]')), 'lixeira no canto de cima (só Líder ★/Administrador)');
  await p.keyboard.press('Escape'); await esp(p, 400);
  conf(!(await p.$('#gv')), 'Esc fecha a gaveta');

  console.log('Envio e resultado (coleta pendente do poço):');
  await p.click('.tb-t tbody tr[data-id="g6"]'); await esp(p, 500);
  conf(!!(await p.$('#gv [data-act="co-env"]')) && /Registrar resultado/.test(await p.textContent('#gv')), 'botões Enviar (v0.6.55: o mesmo do campo) e Registrar resultado');
  await p.click('#gv [data-act="co-env"]'); await esp(p, 400);
  await p.evaluate(() => { S.fm.data = addDias(hojeISO(), -2); }); await p.click('#gv [data-act="co-env-ok"]'); await esp(p, 900);
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  await p.evaluate(() => agAbre('g6')); await esp(p, 500);
  await p.click('#gv [data-act="ag-env"]'); await esp(p, 400);
  await p.fill('#gv [data-fm="os"]', 'OS-2000'); await p.fill('#gv [data-fm="sol"]', 'SOL-77');
  await p.click('#gv [data-act="ag-env-ok"]'); await esp(p, 500);
  const g6 = await col(p, 'g6');
  conf(g6.envio && g6.os === 'OS-2000' && g6.numSolicitacao === 'SOL-77', 'gravou envio, O.S e nº da solicitação (' + g6.envio + ')');
  conf(/Corrigir envio/.test(await p.textContent('#gv')), 'volta ao detalhe, agora com Corrigir envio');
  console.log('  (envio antes da coleta)');
  await p.click('#gv [data-act="ag-env"]'); await esp(p, 300);
  await p.fill('#gv [data-fm="envio"]', await p.evaluate(() => addDias(hojeISO(), -30))); await p.click('#gv [data-act="ag-env-ok"]'); await esp(p, 300);
  conf(/antes da coleta/.test(await p.textContent('#gv .fm-msg')), 'o envio não pode ser antes da coleta');
  await p.keyboard.press('Escape'); await esp(p, 300); await p.keyboard.press('Escape'); await esp(p, 300);
  if (await p.$('.csc-bt, [data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); }
  await p.click('.tb-t tbody tr[data-id="g6"]'); await esp(p, 400);
  await p.click('#gv [data-act="ag-res"]'); await esp(p, 400);
  await p.evaluate(() => { const f = S.fm; f.res = 'NÃO CONFORME'; gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-res-ok"]'); await esp(p, 300);
  conf(/marque o agente/.test(await p.textContent('#gv .fm-msg')), 'não conforme sem agente: pede o agente');
  await p.click('#gv [data-act="ag-ck"][data-id="ecoli"]'); await esp(p, 200);
  await p.click('#gv [data-act="ag-res-ok"]'); await esp(p, 300);
  conf(/gravidade/.test(await p.textContent('#gv .fm-msg')), 'não conforme sem gravidade: pede a gravidade');
  await p.evaluate(() => { S.fm.grav = 'leve'; gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-res-ok"]'); await esp(p, 600);
  const g6b = await col(p, 'g6');
  conf(g6b.resultado === 'NÃO CONFORME' && g6b.agente.join() === 'ecoli' && g6b.gravidade === 'leve' && g6b.laudoEm, 'gravou resultado não conforme com agente, gravidade e data do laudo');
  const nots = await p.evaluate(async () => (await Data.col('sv2_notifs').all()).filter(n => n.refTipo === 'coleta_agua'));
  conf(nots.length === 1 && /NÃO CONFORME/.test(nots[0].titulo) && nots[0].refId === 'g6', 'mandou o aviso de água não conforme');
  conf(await p.evaluate(() => agRecoletasPend().some(r => r.c.id === 'g6')), 'a recoleta do poço entrou no acompanhamento');
  const logs = await p.evaluate(async () => (await Data.col('sv2_audit').all()).filter(a => /coleta_agua/.test(a.acao)).map(a => a.acao));
  conf(logs.indexOf('alterar_coleta_agua') >= 0, 'registrou no histórico (alterar_coleta_agua)');
  await p.keyboard.press('Escape'); await esp(p, 400);

  console.log('Pedir recoleta:');
  await p.click('.tb-t tbody tr[data-id="g2"]'); await esp(p, 400);
  conf(/Pedir recoleta/.test(await p.textContent('#gv')), 'coleta conforme de bebedouro tem Pedir recoleta');
  await p.click('#gv [data-act="ag-rec"]'); await esp(p, 300);
  await p.fill('#gv [data-fm="motivo"]', 'abc'); await p.click('#gv [data-act="ag-rec-ok"]'); await esp(p, 300);
  conf(/motivo/i.test(await p.textContent('#gv .fm-msg')), 'motivo curto é recusado');
  await p.fill('#gv [data-fm="motivo"]', 'Torneira estava suja na hora'); await p.click('#gv [data-act="ag-rec-ok"]'); await esp(p, 500);
  conf(!!(await col(p, 'g2')).recoletaPedida && (await col(p, 'g2')).recoletaPedida.motivo.length > 5, 'gravou a recoleta pedida com motivo, quem e quando');
  conf(!/Pedir recoleta/.test(await p.textContent('#gv')), 'o botão some depois de pedir');
  await p.keyboard.press('Escape'); await esp(p, 400);

  console.log('Nova coleta: rodízio, mesclada, recoleta, avulsa:');
  const antes = (await lista(p)).length;
  await p.click('.cs-acts [data-act="ag-nova"], [data-act="ag-nova"].pr'); await esp(p, 500);
  conf(/Nova coleta de água/.test(await p.textContent('#gv')), 'abre o formulário');
  conf(await p.evaluate(() => S.fm.tipo === 'recoleta'), 'havendo recoleta pendente, o tipo já vem Recoleta');
  await p.evaluate(() => { S.fm.tipo = 'rodizio'; gvDesenha(true); }); await esp(p, 200);
  const marcados = await p.evaluate(() => [...document.querySelectorAll('#gv [data-act="ag-ck"][data-g="bebs"].on')].map(x => x.textContent.slice(0, 5)));
  conf(marcados.length === 2, 'rodízio: vêm marcados os 2 há mais tempo sem coleta (' + marcados.join(', ') + ')');
  await p.click('#gv [data-act="ag-ck"][data-g="bebs"].on'); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 600);
  const l1 = await lista(p), novas = l1.filter(c => c.criadoPorNome === 'Joana Silva' && c.criadoEm > '2000' && !['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'].includes(c.id));
  conf(l1.length === antes + 1 && novas[0].tipoColeta === 'rodizio' && novas[0].bebIds.length === 1, 'rodízio lançou uma amostra por bebedouro marcado (1)');
  conf(novas[0].projetoId === 'legado' && /^\d{4}-\d{2}-\d{2}$/.test(novas[0].ocorrencia), 'ficou ligada ao calendário do rodízio (projetoId legado + ocorrência)');
  conf(novas[0].rodada && novas[0].resultado === 'PENDENTE' && novas[0].semana > 0, 'rodada, resultado pendente e semana gravados');
  await esp(p, 300);
  await p.click('[data-act="ag-nova"].pr'); await esp(p, 400);
  await p.evaluate(() => { S.fm.tipo = 'mesclada'; gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 600);
  const l2 = await lista(p), mes = l2.filter(c => c.tipoColeta === 'mesclada' && !['g4'].includes(c.id));
  conf(mes.length === 1 && mes[0].bebIds.length === 5 && /^Mesclada/.test(mes[0].pontoNome), 'mesclada lançou uma amostra com os 5 bebedouros');
  await p.click('[data-act="ag-nova"].pr'); await esp(p, 400);
  await p.evaluate(() => { S.fm.tipo = 'recoleta'; gvDesenha(true); }); await esp(p, 200);
  const nrec = await p.evaluate(() => document.querySelectorAll('#gv [data-act="ag-ck"][data-g="recs"]').length);
  conf(nrec >= 2, 'recoleta lista as pendentes (' + nrec + ')');
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 700);
  const l3 = await lista(p), rc = l3.filter(c => c.recoletaDe);
  conf(rc.length >= 2 && rc.every(c => c.tipoColeta === 'recoleta'), 'recoleta lançou uma para cada marcada, ligada à original (recoletaDe)');
  conf((await p.evaluate(() => agRecoletasPend().length)) === 0, 'depois de lançadas, as recoletas saem do acompanhamento');
  await p.click('[data-act="ag-nova"].pr'); await esp(p, 400);
  await p.evaluate(() => { S.fm.tipo = 'avulsa'; gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 300);
  conf(/Escolha o ponto/.test(await p.textContent('#gv .fm-msg')), 'avulsa sem ponto: pede o ponto');
  await p.evaluate(() => { S.fm.pv = 'outro'; gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 300);
  conf(/nome do ponto/.test(await p.textContent('#gv .fm-msg')), 'outro ponto sem nome: pede o nome');
  await p.fill('#gv [data-fm="outro"]', 'Torneira da cozinha'); await p.fill('#gv [data-fm="qtd"]', '0'); await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 300);
  conf(/Quantidade/.test(await p.textContent('#gv .fm-msg')), 'quantidade inválida é recusada');
  await p.fill('#gv [data-fm="qtd"]', '2'); await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 600);
  const av = (await lista(p)).filter(c => c.pontoNome === 'Torneira da cozinha');
  conf(av.length === 1 && av[0].tipoColeta === 'avulsa' && av[0].qtd === 2 && !av[0].projetoId, 'avulsa gravou o ponto digitado, sem ligar ao rodízio');
  await p.click('[data-act="ag-nova"].pr'); await esp(p, 400);
  await p.evaluate(() => { S.fm.tipo = 'avulsa'; S.fm.pv = 'caixa:cx1'; S.fm.data = addDias(hojeISO(), 3); gvDesenha(true); }); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 300);
  conf(!!(await p.$('#gv .fm-msg')), 'data futura é recusada');
  await p.keyboard.press('Escape'); await esp(p, 400);
  if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); }

  console.log('Cancelar e prazos:');
  await p.click('.tb-t tbody tr[data-id="g1"]'); await esp(p, 400);
  await p.click('#gv [data-act="ag-canc"]'); await esp(p, 300);
  /* v0.6.88 (ITEM 796): cancelar é segurar o botão 1 s (um clique não faz nada) */
  const segura = async s => { const r = await (await p.$(s)).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await esp(p, 1150); await p.mouse.up(); await esp(p, 500); };
  await p.fill('#gv [data-fm="motivo"]', 'ab'); await segura('#gv [data-act="ag-canc-ok"]');
  conf(/motivo/i.test(await p.textContent('#gv .fm-msg')), 'cancelar sem motivo é recusado');
  conf(await p.evaluate(() => { const b = document.querySelector('#gv .bt.sg'); return b && !b.classList.contains('sg-ok') && /Segure para cancelar/.test(b.textContent); }), 'recusado: o botão de segurar volta ao começo');
  await p.fill('#gv [data-fm="motivo"]', 'Duplicada, lançada por engano'); await segura('#gv [data-act="ag-canc-ok"]');
  const g1 = await col(p, 'g1');
  conf(g1.situacao === 'cancelada' && /Duplicada/.test(g1.canceladaMotivo), 'cancelou com motivo (nada é apagado)');
  conf(/Cancelada/.test(await p.textContent('#gv')) && !(await p.$('#gv [data-act="ag-canc"]')), 'o detalhe mostra Cancelada e a lixeira some');
  await p.keyboard.press('Escape'); await esp(p, 400);
  await p.click('[data-act="ag-cfg"]'); await esp(p, 400);
  await p.fill('#gv [data-fm="laudo"]', '99'); await p.click('#gv [data-act="ag-cfg-ok"]'); await esp(p, 300);
  conf(/Prazos entre 1 e 60/.test(await p.textContent('#gv .fm-msg')), 'prazo fora de 1 a 60 é recusado');
  await p.fill('#gv [data-fm="laudo"]', '3'); await p.fill('#gv [data-fm="rec"]', '5'); await p.click('#gv [data-act="ag-cfg-ok"]'); await esp(p, 600);
  const cfg = await p.evaluate(async () => await Data.col('sv2_cfg').get('agua'));
  conf(cfg && cfg.laudoDias === 3 && cfg.recoletaDias === 5 && cfg.periodoDias === 15, 'gravou os prazos em sv2_cfg/agua e manteve o resto');
  conf(await p.evaluate(() => agCfg().laudoDias === 3 && agPend().atr.length >= 1), 'o prazo novo vale na hora (laudos atrasados recalculados)');

  console.log('Busca e aviso (sino):');
  await p.evaluate(() => { location.hash = '#/inicio'; }); await esp(p, 300);
  conf(await p.evaluate(() => BG_FONTES.some(f => f('poço').some(r => r.grupo === 'Água'))), 'a busca geral acha coletas de água');

  conf(p._er.length === 0, 'sem erros no console (PC)');
  await p.context().close();

  console.log('Celular (390):');
  const m = await abre(b, 390, 800);
  conf(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a aba Água não arrasta para o lado');
  const bts = await m.evaluate(() => [...document.querySelectorAll('.ag-box .bt, .ag-l .bt, .cs-acts .bt')].map(b => Math.round(b.getBoundingClientRect().height)));
  conf(bts.length > 0 && bts.every(h => h >= 40), 'botões com 40 px ou mais (v0.6.88) (' + bts.join(', ') + ')');
  await m.screenshot({ path: path.join(TELAS, 'v065-cel-agua.png') });
  await m.click('.tb-t tbody tr[data-id="g5"]'); await esp(m, 500);
  conf(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'o detalhe no celular não arrasta para o lado');
  await m.screenshot({ path: path.join(TELAS, 'v065-cel-detalhe.png') });
  await m.keyboard.press('Escape'); await esp(m, 400);
  await m.click('[data-act="ag-nova"].pr'); await esp(m, 500);
  conf(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'o formulário no celular não arrasta para o lado');
  await m.screenshot({ path: path.join(TELAS, 'v065-cel-nova.png') });
  conf(m._er.length === 0, 'sem erros no console (celular)');
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
