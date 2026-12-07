/* EFCwork · v0.6.52 · @nome nas Conversas (resposta do Elias 28/11 15:3x: "Sim, chama e avisa") + a conversa na Tarefa e na
   Análise de problema (ITENS para ele decidir). Modo demonstração, dados fictícios ("(exemplo)").
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0652.js
   TELAS=<pasta> tira as fotos; CEL=1 no celular (390 px); ESCURO=1 tema escuro; EFC_DIST=<pasta> HOJE=1 só fotos do app publicado. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', TELAS = process.env.TELAS || '', HOJE = !!process.env.HOJE, CEL = !!process.env.CEL, PF = CEL ? 'cel-' : 'pc-';
if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
let ok = 0, falhas = 0;
const conf = (c, m) => { if (HOJE) return; if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = ms => new Promise(r => setTimeout(r, ms));
const foto = async (p, n) => { if (!TELAS) return; await esp(300); await p.screenshot({ path: path.join(TELAS, PF + n + '.png') }); };
const vai = async (p, h, ms) => { await p.evaluate(x => { location.hash = x; }, h); await esp(ms || 700); };
const tem = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const txt = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
const notifs = p => p.evaluate(() => JSON.parse(localStorage.getItem('sv2demo_sv2_notifs') || '[]').filter(n => n.refTipo === 'chat'));
const lista = p => p.evaluate(() => [...document.querySelectorAll('#cv-mn li')].map(li => li.querySelector('b').textContent));
async function abre(b) {
  const w = CEL ? 390 : 1280, h = CEL ? 844 : 860, ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: CEL, hasTouch: CEL, timezoneId: 'America/Fortaleza' }); await ctx.route(/^https:/, r => r.abort());
  const p = await ctx.newPage(), er = []; p._er = er; p.on('pageerror', e => er.push(String(e)));
  await p.addInitScript(() => { for (const id of ['dc-docs', 'dc-cx', 'ip-docs', 'tr-lista', 'nq-lista', 'pes-lista', 'cv-lista']) localStorage.setItem('cw-tbparte-' + id, '"*"'); }); /* v0.6.92: este teste é de antes das partes; as tabelas abrem em "Todos" (como eram) */
  await p.goto(URL); await esp(500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(800);
  if (process.env.ESCURO) await p.evaluate(() => csTrocaTema('escuro'));
  await p.evaluate(async () => { const C = Data.col.bind(Data), h = hojeISO(), eu = S.user.id;
    await C('sv2_cfg').set('empresa', { nome: 'Empresa Teste', unidades: [] });
    await C('sv2_users').set('u_lider', { nome: 'Carlos Lima', login: 'carlos.lima', perfil: 'secundario', estrela: true, status: 'ativo', atrib: { apont: true, coletas: true, docs: true, qualidade: true } });
    await C('sv2_users').set('u_col', { nome: 'Rita Alves', login: 'rita.alves', perfil: 'secundario', status: 'ativo', atrib: { apont: true } });
    await C('sv2_users').set('u_ri2', { nome: 'Ricardo Souza', login: 'ricardo.souza', perfil: 'secundario', status: 'ativo', atrib: { apont: true } });
    await C('sv2_users').set('u_blq', { nome: 'Rita Bloqueada', login: 'rita.b', perfil: 'secundario', status: 'ativo', bloqueado: true, atrib: { apont: true } });
    { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#6f8f7a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#dfe9e2'; g.fillRect(20, 14, 24, 24); g.fillRect(12, 42, 40, 22);
      await C('sv2_avatar').set('u_col', { img: c.toDataURL('image/jpeg', 0.8) }); } /* "foto" de teste: um desenho liso, não é foto de ninguém */
    await C('sv2_docs').set('d1', { codigo: 'FOR-01', titulo: 'Controle de limpeza (exemplo)', tipo: 'FORMULARIO', setor: 'Packing', responsavel: 'Carlos Lima', periodo: 'mensal' });
    await C('sv2_docs').set('d2', { codigo: 'FOR-02', titulo: 'Outro formulário (exemplo)', tipo: 'FORMULARIO', setor: 'Packing', responsavel: 'Carlos Lima', periodo: 'mensal' });
    await C('sv2_tarefas').set('t1', { titulo: 'Conferir o termômetro do packing (exemplo)', descricao: '', respId: 'u_lider', respNome: 'Carlos Lima', prazo: h, hora: '', status: 'todo', criadoPor: eu, criadoPorNome: 'Joana Silva', porId: eu, criadoEm: nowISO(), hist: [] });
    await C('sv2_analise').set('a1', { numero: 'ANP-2026-01', titulo: 'Reclamação de cliente (exemplo)', origem: 'recl', origemTxt: '', respId: 'u_lider', respNome: 'Carlos Lima', abertoPorId: eu, abertoPorNome: 'Joana Silva', prazo: h, situacao: 'aberta', criadoEm: nowISO() });
  });
  await esp(500); return p;
}
const escreve = async (p, t) => { await p.click('#cv-tx'); await p.keyboard.type(t, { delay: 15 }); await esp(250); };

(async () => { const b = await chromium.launch();
  const p = await abre(b);

  console.log('— Escrever @ abre a lista de pessoas');
  await vai(p, '#/documentos/documentos'); await p.evaluate(() => dcAbreDoc('d1')); await esp(600);
  conf(await tem(p, '#gv .cv'), 'o documento tem a Conversa no fim do detalhe');
  conf(/@ chama alguém/.test(await p.evaluate(() => (document.getElementById('cv-tx') || {}).placeholder || '')), 'o campo diz que @ chama alguém');
  await escreve(p, 'Pode conferir, @ri');
  let l = await lista(p);
  conf(JSON.stringify(l) === '["Ricardo Souza","Rita Alves"]', 'a lista mostra quem começa com "ri", sem a conta bloqueada e sem você: ' + JSON.stringify(l));
  conf(await p.evaluate(() => { const t = document.getElementById('cv-tx'); return t.getAttribute('aria-expanded') === 'true' && t.getAttribute('aria-activedescendant') === 'cv-mn-0'; }), 'o campo anuncia a lista aberta (leitor de tela)');
  await esp(300);
  const fotos = await p.evaluate(() => [...document.querySelectorAll('#cv-mn li')].map(li => { const a = li.querySelector('.cv-mn-av'); return a ? (a.querySelector('img') ? 'foto' : a.textContent) : 'nada'; }));
  conf(JSON.stringify(fotos) === '["RS","foto"]', 'cada pessoa com o ícone da foto: Rita com a foto dela, Ricardo (sem foto) com as iniciais: ' + JSON.stringify(fotos));
  await foto(p, '1-lista');
  if (!HOJE) {
  await p.keyboard.press('ArrowDown'); await esp(120);
  conf(await p.evaluate(() => document.querySelector('#cv-mn li.on b').textContent) === 'Rita Alves', 'a seta para baixo passa para Rita Alves');
  await p.keyboard.press('Enter'); await esp(250);
  conf(await p.evaluate(() => document.getElementById('cv-tx').value) === 'Pode conferir, @rita.alves ', 'Enter escolhe e escreve @rita.alves (sem pular linha)');
  conf(!(await tem(p, '#cv-mn')), 'a lista fecha depois de escolher');
  const av = await txt(p, '#gv .cv-av');
  conf(av === 'Avisa no sino: Carlos Lima, Rita Alves (chamado)', 'a linha de baixo já mostra quem será chamado: "' + av + '"');
  await foto(p, '2-escolhido');

  console.log('— Esc fecha só a lista; o voltar do celular também');
  await p.keyboard.type('e @car'); await esp(250);
  conf(JSON.stringify(await lista(p)) === '["Carlos Lima"]', 'outra @ no mesmo texto abre a lista de novo');
  await p.keyboard.press('Escape'); await esp(450);
  conf(!(await tem(p, '#cv-mn')) && await tem(p, '#gv .cv'), 'Esc fecha só a lista (o detalhe continua aberto)');
  await p.keyboard.type('l'); await esp(250);
  conf(await tem(p, '#cv-mn'), 'continuar escrevendo abre a lista de novo');
  await p.goBack(); await esp(500);
  conf(!(await tem(p, '#cv-mn')) && await tem(p, '#gv .cv'), 'voltar (botão do celular) fecha só a lista');
  /* tocar na pessoa: o campo não perde o foco */
  await p.keyboard.type('o'); await esp(250);
  await p.click('#cv-mn li[data-id="u_lider"]'); await esp(250);
  const v1 = await p.evaluate(() => [document.getElementById('cv-tx').value, document.activeElement && document.activeElement.id]);
  conf(v1[0] === 'Pode conferir, @rita.alves e @carlos.lima ' && v1[1] === 'cv-tx', 'tocar no nome escolhe e o cursor fica no campo: "' + v1[0] + '"');
  await p.keyboard.type('obrigada. Meu e-mail é joana@empresa.com'); await esp(200);
  conf(!(await tem(p, '#cv-mn')), 'e-mail (joana@empresa.com) não abre a lista');

  console.log('— Enviar: quem foi chamado recebe "Chamaram você"');
  await p.click('[data-act="cv-env"]'); await esp(800);
  const m = await p.evaluate(() => S.chat.filter(x => x.chave === 'doc:d1').slice(-1)[0]);
  conf(m && JSON.stringify(m.mencoes) === '["u_col","u_lider"]' && /@rita\.alves/.test(m.texto), 'grava o texto com @login e os ids em mencoes: ' + JSON.stringify(m && m.mencoes));
  conf(/@Rita Alves e @Carlos Lima/.test(await txt(p, '#gv .cv-l')) && await p.evaluate(() => document.querySelectorAll('#gv .cv-l b.cv-at').length === 2), 'na conversa aparece @Rita Alves e @Carlos Lima, em negrito');
  conf(await p.evaluate(() => { const h = document.querySelector('#gv .cv-l').innerHTML; return /joana@empresa\.com/.test(h) && !/<b[^>]*>@empresa/.test(h); }), 'o e-mail fica como texto, sem negrito');
  let ns = await notifs(p);
  const ch = ns.filter(n => /Chamaram você · Documento/.test(n.titulo)), nv = ns.filter(n => /Mensagem nova/.test(n.titulo));
  conf(ch.length === 1 && JSON.stringify(ch[0].para) === '["u_col","u_lider"]' && /Joana Silva: "Pode conferir, @Rita Alves e @Carlos Lima/.test(ch[0].texto), 'um aviso "Chamaram você" para as duas pessoas, com os nomes no texto: ' + JSON.stringify(ch.map(n => n.para)));
  conf(nv.length === 0, 'sem aviso repetido de "Mensagem nova" para quem já foi chamado');
  await foto(p, '3-enviada');

  console.log('— Quem foi chamado fica na conversa');
  conf(await p.evaluate(() => cvParticipantes('doc:d1').indexOf('u_col') >= 0), 'Rita Alves passa a participar');
  await p.fill('#cv-tx', 'Mais uma coisa.'); await p.click('[data-act="cv-env"]'); await esp(700);
  ns = await notifs(p); const ult = ns[ns.length - 1];
  conf(/Mensagem nova/.test(ult.titulo) && JSON.stringify([...ult.para].sort()) === '["u_col","u_lider"]', 'a próxima mensagem avisa Rita e Carlos ("Mensagem nova"): ' + JSON.stringify(ult.para));
  /* Rita não vê a área de Documentos, mas foi chamada: vê esta conversa (e não a do outro documento) */
  const ve = await p.evaluate(async () => { await Data.col('sv2_chat').add({ chave: 'doc:d2', refTipo: 'doc', refId: 'd2', refTitulo: 'FOR-02', texto: 'Outra conversa.', porId: 'u_lider', porNome: 'Carlos Lima', ts: nowISO(), mencoes: [] });
    await new Promise(r => setTimeout(r, 300)); const eu = S.user; S.user = S.users.find(u => u.id === 'u_col'); const r = [cvVe('doc:d1'), cvVe('doc:d2'), temAtrib(S.user, 'docs')]; S.user = eu; return r; });
  conf(ve[0] === true && ve[1] === false && ve[2] === false, 'Rita (sem a área Documentos) vê a conversa em que foi chamada, e não as outras: ' + JSON.stringify(ve));
  const sem = await p.evaluate(() => cvMencoes('@rita.b @ninguem @joana.silva oi'));
  conf(JSON.stringify(sem) === '[]', 'conta bloqueada, nome que não existe e você mesma não contam como chamada');

  console.log('— Casos do revisor');
  await p.fill('#cv-tx', 'avise rita amanhã'); await p.evaluate(() => { const t = document.getElementById('cv-tx'); t.focus(); t.setSelectionRange(6, 6); }); await p.keyboard.type('@'); await esp(250);
  conf(JSON.stringify(await lista(p)) === '["Rita Alves"]', '@ antes de uma palavra já escrita busca a palavra inteira ("rita")');
  await p.keyboard.press('Enter'); await esp(200);
  conf(await p.evaluate(() => document.getElementById('cv-tx').value) === 'avise @rita.alves amanhã', 'escolher troca só a palavra: "' + await p.evaluate(() => document.getElementById('cv-tx').value) + '"');
  await p.fill('#cv-tx', ''); await p.keyboard.type('oi @ri'); await esp(250); await p.keyboard.press('Shift+Tab'); await esp(200);
  conf(await p.evaluate(() => document.getElementById('cv-tx').value) === 'oi @ri', 'Shift+Tab não escolhe ninguém');
  await p.evaluate(() => { const t = document.getElementById('cv-tx'); if (t) { t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); } cvMnFecha(); }); await esp(200);
  conf(await p.evaluate(() => { const eu = S.user; S.user = S.users.find(u => u.id === 'u_col'); const x = cvConversas().find(c => c.id === 'doc:d1'); S.user = eu; return !!x && x.eu; }), 'na aba Conversas, "Com você" conta quem foi chamado');
  if (CEL) { await p.evaluate(() => gvFechar()); await esp(400); }
  else { await p.keyboard.press('Escape'); await esp(450); conf(!(await tem(p, '#gv')), 'sem a lista, Esc fecha o detalhe (uma camada por vez)'); }

  } else { await p.evaluate(() => gvFechar()); await esp(400); }

  console.log('— A conversa na Tarefa e na Análise de problema (ITENS para o Elias decidir)');
  await vai(p, '#/inicio'); await p.evaluate(() => tfAbre('t1')); await esp(600);
  conf(await tem(p, '#gv .cv'), 'a tarefa tem a Conversa no fim do detalhe');
  conf(/Avisa no sino: Carlos Lima/.test(await txt(p, '#gv .cv-av')), 'avisa o responsável da tarefa: "' + await txt(p, '#gv .cv-av') + '"');
  await foto(p, '4-tarefa');
  conf(await p.evaluate(() => { const eu = S.user; S.user = S.users.find(u => u.id === 'u_ri2'); const r = cvVe('tarefa:t1'); S.user = eu; return r; }) === false, 'quem não tem nada com a tarefa não vê a conversa dela');
  await p.evaluate(() => gvFechar()); await esp(400);
  await vai(p, '#/qualidade/analise'); await p.evaluate(() => anVer({ t: 'anp', id: 'a1' })); await esp(700);
  conf(await tem(p, '#gv .cv'), 'a análise de problema (aberta para ver) tem a Conversa no fim');
  await p.evaluate(() => { if (typeof cvRolaAte === 'function') cvRolaAte(); }); await esp(400);
  await foto(p, '5-analise');
  await p.evaluate(() => gvFechar()); await esp(400);

  console.log('— Qualidade › Conversas');
  await vai(p, '#/qualidade/conversas', 900);
  conf(/Controle de limpeza/.test(await txt(p, '#cv-lista, main')), 'a conversa do documento aparece na aba Conversas');
  conf(!p._er.length, 'sem erro de JavaScript' + (p._er.length ? ': ' + p._er.slice(0, 3).join(' / ') : ''));
  await b.close();
  console.log(ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
