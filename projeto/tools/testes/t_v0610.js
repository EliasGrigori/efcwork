/* EFCwork · suíte da v0.6.10 — Kit do laboratório e papéis do envio (plano de integração v2, ITENS 6 e 7; sugestões 1, 3 e 5).
   ?demo=1, fuso America/Fortaleza, dados inventados. Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0610.js */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..'), URL = 'file://' + path.join(RAIZ, 'dist', 'index.html') + '?demo=1';
const EFD = require(path.join(RAIZ, 'tools', 'contrato', 'efd-v1.js'));
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
async function abre(b, w, h) {
  const cel = w < 600, p = await (await b.newContext({ viewport: { width: w, height: h || 860 }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza' })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p, 400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  await p.evaluate(() => { window._pr = 0; window.print = () => { window._pr++; window._prHTML = (document.querySelector('#au-imp') || {}).innerHTML || ''; }; window._ab = []; window.open = u => { window._ab.push(u); return {}; }; });
  return p;
}
const vai = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, 450); };
const fecha = async p => { for (let i = 0; i < 4 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); } };
const dd = async (p, id, v) => { await p.click('[data-dd="' + id + '"] .dd-b'); await p.click('[data-dd="' + id + '"] [data-v="' + v + '"]'); await esp(p, 250); };
const PDF = t => '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] >>\nendobj\n% ' + t + '\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n';
async function semente(p) {
  await p.evaluate(async () => {
    const C = n => Data.col(n);
    await C('sv2_cfg').set('coletas', { labs: ['Laboratório A', 'Laboratório B'] });
    await C('sv2_cfg').set('empresa', Object.assign({}, S.empresa || {}, { nome: 'Fazenda Norte', razao: 'Fazenda Norte Agrícola Ltda', unid: { matriz: { nome: 'Sede', end: 'Rodovia Exemplo, km 10', bairro: 'Zona Rural', cep: '00000-000', mun: 'Cidade Exemplo', uf: 'UF' } } }));
    const c = (id, o) => C('sv2_coletas').set(id, Object.assign({ data: addDias(hojeISO(), -2), situacao: 'ativa', criadoEm: nowISO() }, o));
    await c('a1', { tipo: 'SOLO', talhao: 'T01A', analiseNome: 'Solo completo', lab: 'Laboratório A' });
    await c('a2', { tipo: 'SOLO', talhao: 'T02A', analiseNome: 'Solo completo', lab: 'Laboratório A' });
    await c('a3', { tipo: 'SOLO', talhao: 'T05A', analiseNome: 'Solo completo', lab: 'Laboratório A' });
    await c('b1', { tipo: 'FOLHA', talhao: 'T09B', analiseNome: 'Foliar', lab: 'Laboratório B' });
  });
  for (const [nome, cod, fmt, pasta] of [['Ficha de cotação · Laboratório A', 'FIC-01', 'pdf', 'Fichas e custódias'], ['Cadeia de custódia · Laboratório A', 'CUS-01', 'xlsx', 'Fichas e custódias'], ['Formulário da coleta foliar', 'FOR-20', 'pdf', 'Formulários'], ['Pedido de cotação extra', 'FOR-21', 'pdf', 'Formulários']]) {
    await p.evaluate(async ([nome, cod, fmt, pasta, txt]) => { const b = new TextEncoder().encode(txt).buffer; const arq = fmt === 'xlsx' ? { buf: new Uint8Array(20000).buffer, nome: 'cus.xlsx', bytes: 20000, fmt: 'xlsx' } : { buf: b, nome: cod + '.pdf', bytes: b.byteLength, fmt: 'pdf', paginas: 1, orient: 'retrato' };
      lcAbrir({ k: 'ipEd', id: '', modo: 'arq', nome: nome, codigo: cod, pasta: pasta, arq: arq, pdf: null, antigo: true }); await ipOk(); /* v0.6.47: impresso antigo (guardado no Cwork) */ }, [nome, cod, fmt, pasta, PDF(cod)]);
    await esp(p, 300);
  }
}
(async () => {
  const b = await chromium.launch();
  const p = await abre(b, 1280);
  await semente(p);
  console.log('Envio › Laboratórios:');
  await vai(p, '#/coletas/envio');
  conf(!!(await p.$('[data-dd="kt:vista"]')) && /Remessas/.test(await p.textContent('[data-dd="kt:vista"] .dd-b')), 'na aba Envio, a lista retrátil Remessas | Laboratórios');
  await dd(p, 'kt:vista', 'lab');
  let t = await p.textContent('.tb');
  conf(/Laboratório A/.test(t) && /Laboratório B/.test(t) && (t.match(/Falta o endereço/g) || []).length === 2, 'vista Laboratórios: os dois, com "Falta o endereço"');
  await p.evaluate(() => ktAbreLab('Laboratório A')); await esp(p, 500);
  conf(/Falta o endereço/.test(await p.textContent('#gv')) && /Rótulo destinatário e remetente/.test(await p.textContent('#gv')), 'gaveta do laboratório: aviso do endereço e o rótulo no kit');
  await p.click('#gv [data-act="kt-end"]'); await esp(p, 300);
  /* v0.6.40: o lápis do Envio abre o cadastro do laboratório (cadcol.js); a razão social é o "nome" do rótulo */
  await p.fill('[data-fm="razao"]', 'Laboratório A Análises Ltda'); await p.fill('[data-fm="end"]', 'Rua das Acácias, 100'); await p.fill('[data-fm="bairro"]', 'Centro'); await p.fill('[data-fm="cidade"]', 'Cidade Exemplo'); await p.fill('[data-fm="uf"]', 'ux'); await p.fill('[data-fm="cep"]', '12345678');
  await p.click('[data-act="cc-ok"]'); await esp(p, 600);
  const info = await p.evaluate(() => Data.col('sv2_cfg').get('coletas').then(c => c.labInfo['Laboratório A']));
  conf(info && info.nome === 'Laboratório A Análises Ltda' && info.uf === 'UX' && info.cep === '12345-678' && info.rotulo === undefined, 'endereço salvo no cadastro (sv2_cfg/coletas.labInfo), UF maiúscula e CEP com traço');
  conf(await p.evaluate(() => Data.col('sv2_cfg').get('coletas').then(c => c.labs.length === 2)), 'a lista de laboratórios do EFClaudian continua igual');
  console.log('Anexar papéis ao kit (v0.6.33: o rótulo do endereço e a custódia OU a ficha):');
  const anexa = async (cod, papel) => {
    await p.click('#gv [data-act="kt-anexar"]'); await esp(p, 300);
    if (papel) await dd(p, 'kt:papel', papel);
    const id = await p.evaluate(c => S.ipDocs.find(d => d.codigo === c).id, cod); await dd(p, 'kt:doc', id);
    await p.click('[data-act="kt-anexar-ok"]'); await esp(p, 600);
  };
  await anexa('CUS-01'); await anexa('FIC-01');
  const kit = await p.evaluate(() => Data.col('sv2_impressos').all());
  conf(kit.length === 2 && kit.every(x => EFD.impresso(x).length === 0), 'os papéis do kit seguem o Contrato EFD (ponto coletas.envio)');
  conf(kit.filter(x => x.ativo).length === 2 && kit.some(x => x.ativo && x.nome === 'Ficha de cotação · Laboratório A'), 'v0.6.44 (decisão de 27/11 15:24): custódia E ficha ficam juntas, até 2 por laboratório');
  t = await p.textContent('#gv');
  conf(/Ficha de cotação/.test(t) && /Cadeia de custódia/.test(t) && /Custódia ou ficha/.test(t) && /Rótulo destinatário e remetente/.test(t), 'a gaveta mostra o rótulo do sistema, a custódia e a ficha');
  conf(/Kit pronto/.test(await p.textContent('#gv .gv-cab')), 'situação: Kit pronto');
  console.log('Enviar amostras abre os Papéis deste envio:');
  await fecha(p); await dd(p, 'kt:vista', 'rem');
  await p.click('[data-act="co-env"]'); await esp(p, 400);
  for (const id of ['a1', 'a2', 'a3']) await p.click('[data-act="co-ck"][data-id="' + id + '"]');
  await p.click('[data-act="co-env-ok"]'); await esp(p, 1200);
  conf(await p.evaluate(() => S.fm && S.fm.k === 'ktPap'), 'depois de enviar, abre "Papéis deste envio" (como a etiqueta no EFClaudian)');
  const sel = await p.evaluate(() => [...document.querySelectorAll('#gv [data-act="kt-ck"]')].map(x => x.querySelector('b').textContent + ':' + x.getAttribute('aria-pressed')).join(' | '));
  conf(/Rótulo destinatário e remetente:true/.test(sel) && /Ficha de cotação · Laboratório A:true/.test(sel) && /Cadeia de custódia · Laboratório A:true/.test(sel), 'o rótulo, a custódia e a ficha vêm marcados (' + sel + ')');
  /* v0.6.87 (ITEM 765): o kit só pede os dados do rótulo (Análise e Pontos saíram com o preenchimento automático) */
  const v = await p.evaluate(() => ['amostras', 'caixas'].map(k => document.querySelector('[data-fm="' + k + '"]').value).concat([!document.querySelector('[data-fm="analise"]')]));
  conf(v[0] === '3' && v[1] === '1' && v[2] === true, 'os dados do rótulo já vêm com 3 amostras e 1 caixa, sem Análise e Pontos (' + v.join(' · ') + ')');
  await p.fill('[data-fm="caixas"]', '2');
  await p.click('[data-act="kt-imprimir"]'); await esp(p, 2500);
  const pr = await p.evaluate(() => ({ n: window._pr, html: window._prHTML, ab: window._ab.length, ifr: !!document.querySelector('#ip-imp') }));
  conf(pr.n >= 1 && (pr.html.match(/kt-pg/g) || []).length === 2 && /Caixa 1 de 2/.test(pr.html) && /Caixa 2 de 2/.test(pr.html), 'o rótulo sai uma folha por caixa (Caixa 1 de 2, Caixa 2 de 2)');
  conf(/REMETENTE/.test(pr.html) && /Fazenda Norte Agrícola Ltda/.test(pr.html) && /Rodovia Exemplo/.test(pr.html) && /DESTINATÁRIO/.test(pr.html) && /Laboratório A Análises Ltda/.test(pr.html) && /Rua das Acácias, 100/.test(pr.html), 'remetente (cadastro da empresa) e destinatário (cadastro do laboratório) no rótulo');
  conf(pr.ab + (pr.ifr ? 1 : 0) >= 1, 'a ficha (PDF) foi para a impressão');
  const reg = await p.evaluate(() => Data.col('sv2_envio_imp').all());
  conf(reg.length === 1 && reg[0].itens.length === 3 && reg[0].dados.caixas === '2' && reg[0].dados.amostras === '3' && reg[0].porNome === 'Joana Silva' && reg[0].itens.find(x => /Ficha/.test(x.nome)).rev === 1, 'fica registrado o que saiu, de que versão, quem e os dados');
  conf(await p.evaluate(() => Data.col('sv2_audit').all().then(l => l.some(x => x.acao === 'imprimir_envio'))), 'e vai para o histórico');
  console.log('Remessa: o que saiu e reimprimir:');
  await fecha(p);
  const k = reg[0].k; await p.evaluate(x => coAbreLote(x), k); await esp(p, 500);
  t = await p.textContent('#gv');
  conf(/Documentos da remessa/.test(t) && /3 de 3 prontos/.test(t) && await p.evaluate(() => [...document.querySelectorAll('#gv .dr-i')].every(x => /^(Impresso|Aberto no Vértice)$/.test(x.dataset.sit))), 'a gaveta da remessa mostra os papéis e em que pé estão (v0.6.33; v0.6.87: a planilha fica "Aberto no Vértice")');
  await p.evaluate(() => { if (typeof jnIr === 'function') jnIr('efcwork'); }); await esp(p, 300); /* v0.6.44: a custódia (planilha) agora fica no kit e abre o Vértice */
  await p.click('#gv [data-act="kt-pap"]'); await esp(p, 500);
  const re = await p.evaluate(() => ({ cx: document.querySelector('[data-fm="caixas"]').value, n: Object.values(S.fm.sel).filter(Boolean).length }));
  conf(re.cx === '2' && re.n === 3, 'Reimprimir traz os mesmos papéis e os dados do último envio (' + JSON.stringify(re) + ')');
  await p.evaluate(() => { S.fm.sujo = false; }); await fecha(p);
  console.log('Laboratório sem endereço e sem papel:');
  await p.$eval('[data-act="co-env"]', e => e.click()); await esp(p, 400); await p.click('[data-act="co-ck"][data-id="b1"]'); await p.click('[data-act="co-env-ok"]'); await esp(p, 1200); /* v0.6.88 (ITEM 779): a gaveta abre por cima no PC; o botão da página é tocado direto */
  const sb = await p.evaluate(() => [...document.querySelectorAll('#gv [data-act="kt-ck"]')].map(x => x.textContent + ':' + x.getAttribute('aria-pressed')).join(' | '));
  conf(/falta o endereço do laboratório:false/.test(sb) && !!(await p.$('#gv [data-act="kt-end-aqui"]')), 'sem endereço: o rótulo vem desmarcado, com "Cadastrar endereço" na linha');
  await p.evaluate(() => { window._pr = 0; }); await p.click('[data-act="kt-imprimir"]'); await esp(p, 400);
  conf(/Marque pelo menos um papel/.test(await p.textContent('#gv .fm-msg')) && await p.evaluate(() => window._pr === 0), 'nada marcado: não imprime e diz o que fazer');
  await p.click('#gv [data-act="kt-ck"]'); await esp(p, 200); await p.click('[data-act="kt-imprimir"]'); await esp(p, 400);
  conf(/Falta o endereço do laboratório/.test(await p.textContent('#gv .fm-msg')) && await p.evaluate(() => window._pr === 0), 'marcando o rótulo sem endereço, não imprime e diz o que fazer');
  await p.evaluate(() => { S.fm.sujo = false; }); await fecha(p);
  console.log('Obsoleto e versão nova (sugestão 1):');
  await p.evaluate(async () => { const a = await Data.auth.createAccount('caio.reis', 'senha1234'); await Data.col('sv2_users').set(a, { nome: 'Caio Reis', login: 'caio.reis', perfil: 'secundario', estrela: true, atrib: { coletas: true } }); const c = await Data.auth.createAccount('ana.lima', 'senha1234'); await Data.col('sv2_users').set(c, { nome: 'Ana Lima', login: 'ana.lima', perfil: 'secundario', superiores: [S.user.id], atrib: { coletas: true } }); });
  await esp(p, 400);
  await p.evaluate(async txt => { const d = S.ipDocs.find(x => x.codigo === 'FIC-01'), b = new TextEncoder().encode(txt).buffer; lcAbrir({ k: 'ipEd', id: d.id, nome: d.nome, codigo: d.codigo, pasta: 'Fichas e custódias', sit: 'vigente', trocar: true, arq: { buf: b, nome: 'v2.pdf', bytes: b.byteLength, fmt: 'pdf', paginas: 1, orient: 'retrato' }, pdf: null }); await ipOk(); }, PDF('FIC-01 v2'));
  await esp(p, 500);
  const nt = await p.evaluate(() => Data.col('sv2_notifs').all().then(l => l.filter(x => /Versão nova/.test(x.titulo))));
  const caio = await p.evaluate(() => S.users.find(u => u.login === 'caio.reis').id);
  conf(nt.length === 1 && (nt[0].para || []).indexOf(caio) >= 0 && /versão 2/.test(nt[0].texto) && /Laboratório A/.test(nt[0].texto), 'versão nova de um papel do kit avisa no sino quem cuida das coletas');
  await p.evaluate(() => { const d = S.ipDocs.find(x => x.codigo === 'FIC-01'); return Data.col('efd_docs').update(d.id, { status: 'obsoleto' }); }); await esp(p, 300);
  await p.evaluate(k => ktPapAbre([k]), k); await esp(p, 500);
  await p.evaluate(() => { const id = S.ktKit.find(x => x.nome === 'Ficha de cotação · Laboratório A' && x.ativo).id; S.fm.sel[id] = true; gvDesenha(true); });
  await p.click('[data-act="kt-imprimir"]'); await esp(p, 400);
  conf(/Obsoleto não sai/.test(await p.textContent('#gv .fm-msg')), 'papel obsoleto no kit não sai');
  await p.evaluate(() => { S.fm.sujo = false; }); await fecha(p);
  conf(p._er.length === 0, 'sem erros no console (PC)' + (p._er.length ? ': ' + p._er.slice(0, 2).join(' | ') : ''));
  console.log('Colaborador:');
  await p.click('[data-act="cs-sair"]'); await esp(p, 300); await p.fill('#en-login', 'ana.lima'); await p.fill('#en-senha', 'senha1234'); await p.click('[data-form="en-entrar"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(() => { S.coEnvVista = 'lab'; }); await vai(p, '#/coletas/envio'); await p.evaluate(() => ktAbreLab('Laboratório A')); await esp(p, 500);
  conf(!(await p.$('#gv [data-act="kt-end"]')) && !(await p.$('#gv [data-act="kt-anexar"]')) && !(await p.$('#gv [data-act="kt-tira"]')) && /Custódia ou ficha/.test(await p.textContent('#gv')), 'Colaborador vê o kit, mas não muda endereço nem papéis');
  await fecha(p); await p.evaluate(k => coAbreLote(k), k); await esp(p, 400);
  conf(!!(await p.$('#gv [data-act="kt-pap"]')), 'Colaborador pode imprimir os papéis de uma remessa');
  await p.context().close();
  console.log('Celular (390):');
  const m = await abre(b, 390, 820);
  await semente(m);
  await m.evaluate(async () => { const info = { 'Laboratório A': { nome: 'Laboratório A Análises Ltda', end: 'Rua das Acácias, 100', cidade: 'Cidade Exemplo', uf: 'UX' } }; await ktCfgGrava(info); const id = S.ipDocs.find(d => d.codigo === 'FIC-01').id; await Data.col('sv2_impressos').add({ v: 1, ponto: 'coletas.envio', nome: 'Ficha', docId: id, lab: 'Laboratório A', copias: 'uma', ordem: 1, ativo: true, quando: 'perguntar', analise: '' }); S.coEnvVista = 'lab'; });
  await vai(m, '#/coletas/envio'); await esp(m, 400);
  const ml = await m.evaluate(() => ({ lado: document.documentElement.scrollWidth > innerWidth, dd: !!document.querySelector('[data-dd="kt:vista"]') }));
  conf(!ml.lado && ml.dd, 'Laboratórios no celular, sem rolagem lateral');
  await m.evaluate(() => ktAbreLab('Laboratório A')); await esp(m, 500);
  const mg = await m.evaluate(() => ({ lado: document.documentElement.scrollWidth > innerWidth, rows: [...document.querySelectorAll('#gv .kt-kit .ag-l')].filter(r => r.querySelector('.bt')).map(r => { const a = r.querySelector('.ag-t').getBoundingClientRect(), d = r.querySelector('.bt').getBoundingClientRect(); return Math.round(Math.abs((a.top + a.height / 2) - (d.top + d.height / 2))) + ':' + Math.round(d.height); }), pe: [...document.querySelectorAll('#gv .gv-pe .bt')].map(e => Math.round(e.getBoundingClientRect().top) + ':' + Math.round(e.getBoundingClientRect().height)) }));
  conf(!mg.lado && mg.rows.length === 1 && mg.rows.every(x => Number(x.split(':')[0]) <= 14 && Number(x.split(':')[1]) >= 40), 'no kit, a lixeira fica na mesma linha do papel (' + mg.rows.join(', ') + ')');
  conf(new Set(mg.pe.map(x => x.split(':')[0])).size === 1 && mg.pe.every(x => Number(x.split(':')[1]) >= 40), 'rodapé numa linha só, 40 px (v0.6.88) (' + mg.pe.join(', ') + ')');
  await fecha(m); await m.evaluate(() => { S.coEnvVista = 'rem'; render(); }); await esp(m, 300);
  await m.$eval('[data-act="co-env"]', e => e.click()); await esp(m, 400); await m.click('[data-act="co-ck"][data-id="a1"]'); await m.click('[data-act="co-env-ok"]'); await esp(m, 1200); /* v0.6.88 (ITEM 779): a gaveta abre por cima no PC; o botão da página é tocado direto */
  const mp = await m.evaluate(() => ({ lado: document.documentElement.scrollWidth > innerWidth, campos: [...document.querySelectorAll('#gv .fm-g')].map(g => [...g.querySelectorAll('input')].map(i => Math.round(i.getBoundingClientRect().top) + ':' + Math.round(i.getBoundingClientRect().height) + ':' + Math.round(i.getBoundingClientRect().width)).join('/')) }));
  conf(!mp.lado && mp.campos.length >= 1 && /* v0.6.87: só a linha Amostras e Caixas */ mp.campos.every(g => new Set(g.split('/').map(x => x.split(':')[0] + ':' + x.split(':')[1])).size === 1 && new Set(g.split('/').map(x => x.split(':')[2])).size === 1), 'Papéis deste envio no celular: campos lado a lado alinhados e do mesmo tamanho');
  conf(m._er.length === 0, 'sem erros no console (celular)' + (m._er.length ? ': ' + m._er.slice(0, 2).join(' | ') : ''));
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
