/* EFCwork · v0.6.53 · sobras dos revisores (escolhidas pelo Elias em 28/11 16:5x: todas as 12) + Vértice v0.6.87.
   Modo demonstração, dados fictícios ("(exemplo)"). Nada de documento inventado: os papéis aqui são só nomes de teste.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0653.js
   TELAS=<pasta> tira as fotos; CEL=1 no celular (390 px); ESCURO=1 tema escuro; EFC_DIST=<pasta> HOJE=1 só fotos do app publicado. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', TELAS = process.env.TELAS || '', HOJE = !!process.env.HOJE, CEL = !!process.env.CEL, PF = (CEL ? 'cel-' : 'pc-') + (process.env.ESCURO ? 'escuro-' : '');
if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
let ok = 0, falhas = 0;
const conf = (c, m) => { if (HOJE) return; if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = ms => new Promise(r => setTimeout(r, ms));
const foto = async (p, n, sel) => { if (!TELAS) return; await esp(300); if (sel) { const e = await p.$(sel); if (e) { await e.screenshot({ path: path.join(TELAS, PF + n + '.png') }); return; } } await p.screenshot({ path: path.join(TELAS, PF + n + '.png') }); };
const vai = async (p, h, ms) => { await p.evaluate(x => { location.hash = x; }, h); await esp(ms || 700); };
const tem = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const avisos = p => p.evaluate(() => [...document.querySelectorAll('#avisos .av')].map(a => a.textContent.replace(/\s+/g, ' ').trim()));
const K = '2026-11-28|LAB TESTE';
async function abre(b) {
  const w = CEL ? 390 : 1280, h = CEL ? 844 : 860, ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: CEL, hasTouch: CEL, timezoneId: 'America/Fortaleza' }); await ctx.route(/^https:/, r => r.abort());
  const p = await ctx.newPage(), er = []; p._er = er; p.on('pageerror', e => er.push(String(e)));
  await p.goto(URL); await esp(500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(800);
  if (process.env.ESCURO) await p.evaluate(() => csTrocaTema('escuro'));
  await p.evaluate(async () => { const C = Data.col.bind(Data), h = hojeISO(), eu = S.user.id;
    await C('sv2_cfg').set('empresa', { nome: 'Empresa Teste', unidades: [] });
    await C('sv2_users').set('u_lider', { nome: 'Carlos Lima', login: 'carlos.lima', perfil: 'secundario', estrela: true, status: 'ativo', atrib: { apont: true, coletas: true, docs: true, qualidade: true } });
    /* logins antigos com e sem acento (contas de antes do login sem acento): duas pessoas diferentes */
    await C('sv2_users').set('u_joao1', { nome: 'João Pereira (exemplo)', login: 'joão', perfil: 'secundario', status: 'ativo', atrib: { docs: true, qualidade: true } });
    await C('sv2_users').set('u_joao2', { nome: 'Joao Batista (exemplo)', login: 'joao', perfil: 'secundario', status: 'ativo', atrib: { docs: true, qualidade: true } });
    await C('sv2_docs').set('d1', { codigo: 'FOR-01', titulo: 'Controle de limpeza (exemplo)', tipo: 'FORMULARIO', setor: 'Packing', responsavel: 'Carlos Lima', periodo: 'mensal' });
    await C('sv2_analise').set('a2', { numero: 'ANP-2026-02', titulo: 'Reclamação de cliente (exemplo)', origem: 'recl', origemTxt: '', respId: eu, respNome: 'Joana Silva', abertoPorId: 'u_lider', abertoPorNome: 'Carlos Lima', prazo: h, situacao: 'aberta', criadoEm: nowISO() });
    /* um Excel antigo dos Impressos que foi "levado" e ainda não chegou à nuvem do Vértice */
    await C('efd_docs').set('ipx1', { v: 1, nome: 'Planilha antiga (exemplo)', codigo: 'TST-01', tipo: 'planilha', status: 'vigente', rev: 2, pastaNome: 'Formulários', orig: { formato: 'xlsx', bytes: 12000, nomeArquivo: 'antiga.xlsx' }, alteradoEm: nowISO(), alteradoPor: 'Joana Silva', levando: nowISO(), levandoPasta: 'Formulários' });
  });
  await esp(600); return p;
}

(async () => { const b = await chromium.launch();
  const p = await abre(b);

  console.log('— v0.6.52 · @ com logins iguais sem acento ("joão" e "joao")');
  await vai(p, '#/documentos/documentos'); await p.evaluate(() => dcAbreDoc('d1')); await esp(600);
  await p.click('#cv-tx'); await p.keyboard.type('Confere, @jo', { delay: 15 }); await esp(300);
  const lj = await p.evaluate(() => [...document.querySelectorAll('#cv-mn li')].map(li => li.querySelector('b').textContent + ' ' + li.querySelector('small').textContent));
  conf(JSON.stringify(lj) === JSON.stringify(['Joao Batista (exemplo) @joao', 'João Pereira (exemplo) @joão']), 'a lista mostra as duas pessoas, cada uma com o próprio @: ' + JSON.stringify(lj));
  await foto(p, '1-joao', '#gv .cv');
  if (!HOJE) {
  await p.click('#cv-mn li[data-id="u_joao1"]'); await esp(250);
  conf(await p.evaluate(() => document.getElementById('cv-tx').value) === 'Confere, @joão ', 'escolher João Pereira escreve @joão');
  conf(JSON.stringify(await p.evaluate(() => cvMencoes('Confere, @joão e @joao'))) === '["u_joao1","u_joao2"]', '@joão chama o João Pereira e @joao chama o Joao Batista (antes, os dois chamavam o mesmo)');
  conf(await p.evaluate(() => cvTextoHTML('@joão').indexOf('João Pereira') >= 0 && cvTextoHTML('@joao').indexOf('Joao Batista') >= 0), 'cada @ aparece com o nome da pessoa certa');
  conf(await p.evaluate(() => (cvPorLogin('carlos.lima') || {}).id) === 'u_lider', 'login comum continua achando a pessoa');

  console.log('— v0.6.52 · escolher um nome não passa das 1000 letras');
  await p.evaluate(() => { const t = document.getElementById('cv-tx'); t.value = 'x'.repeat(990) + ' @car'; t.focus(); t.setSelectionRange(t.value.length, t.value.length); t.dispatchEvent(new Event('input', { bubbles: true })); }); await esp(300);
  conf(await tem(p, '#cv-mn'), 'a lista abre perto do fim do limite');
  await p.keyboard.press('Enter'); await esp(300);
  const v = await p.evaluate(() => document.getElementById('cv-tx').value);
  conf(v.length === 995 && v.endsWith('@car'), 'o texto não muda (com @carlos.lima passaria de 1000): ' + v.length + ' letras');
  conf((await avisos(p)).some(a => /Não cabe: com o nome, a mensagem passaria de 1000 letras/.test(a)), 'aparece o aviso "Não cabe"');
  await p.evaluate(() => { const t = document.getElementById('cv-tx'); t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.keyboard.press('Escape'); await esp(500);
  }

  console.log('— v0.6.52 (ITEM 344) · o responsável vê a conversa no formulário da análise');
  await vai(p, '#/qualidade/analise'); await p.evaluate(() => anAbrir({ t: 'anp', id: 'a2' })); await esp(700);
  conf(await p.evaluate(() => !!S.gvForm && S.fm && S.fm.k === 'anPl'), 'abre o formulário (quem escreve a análise)');
  conf(await tem(p, '#gv .cv #cv-tx'), 'o formulário tem a Conversa no fim, com o campo de escrever');
  if (!HOJE) {
  await p.fill('#gv [data-fm="pq.0"]', 'Faltou conferir a etiqueta (exemplo)'); await esp(150);
  await p.click('#cv-tx'); await p.keyboard.type('Carlos, @carlos', { delay: 10 }); await esp(250); await p.keyboard.press('Enter'); await esp(150);
  await p.click('#gv [data-act="cv-env"]'); await esp(700);
  conf(await p.evaluate(() => [...document.querySelectorAll('#gv .cv-m p')].some(x => /Carlos, @Carlos Lima/.test(x.textContent))), 'a mensagem enviada aparece na conversa do formulário');
  conf(await p.evaluate(() => (document.querySelector('#gv [data-fm="pq.0"]') || {}).value) === 'Faltou conferir a etiqueta (exemplo)', 'o "por quê" que estava escrito continua no formulário');
  conf(await p.evaluate(() => S.fm && S.fm.k === 'anPl'), 'continua no formulário');
  const nt = await p.evaluate(() => JSON.parse(localStorage.getItem('sv2demo_sv2_notifs') || '[]').filter(n => n.refTipo === 'chat' && n.refId === 'anp:a2'));
  conf(nt.some(n => /Chamaram você/.test(n.titulo) && (n.para || []).indexOf('u_lider') >= 0), 'Carlos recebe "Chamaram você" no sino');
  }
  await foto(p, '2-analise-form', '#gv');
  await p.evaluate(() => { S.fm.sujo = false; }); await p.keyboard.press('Escape'); await esp(500);

  console.log('— v0.6.48 · Excel "levando" para o Vértice');
  await vai(p, '#/documentos/impressos', 900);
  const onde = await p.evaluate(() => { const tr = [...document.querySelectorAll('#ip-docs tr, [data-tb="ip-docs"] tr, .tb tr')].find(r => /Planilha antiga/.test(r.textContent)); return tr ? tr.textContent : ''; });
  conf(/Levando/.test(onde), 'na tabela, a coluna Guardado diz "Levando" (antes: "Cwork")');
  await foto(p, '3-impressos-levando');
  await p.evaluate(() => ipAbre('ipx1')); await esp(600);
  const gv = await p.evaluate(() => (document.querySelector('#gv') || {}).textContent || '');
  conf(/Levando para o Vértice/.test(gv) && /Formulários/.test(gv), 'a gaveta avisa que está levando, com a pasta');
  conf(await p.evaluate(() => { const b = document.querySelector('#gv [data-act="iv-levar"]'); return !b || /Abrir de novo no Vértice/.test(b.textContent); }), 'o botão (quando aparece) diz "Abrir de novo no Vértice", não "Levar"');
  await foto(p, '4-impressos-gaveta', '#gv');
  await p.keyboard.press('Escape'); await esp(400);

  if (!HOJE) {
  console.log('— v0.6.48 · Reserva: dois PDFs com o mesmo caminho no ZIP');
  const nomes = await p.evaluate(async () => {
    S.ivDocs = [{ id: 'v1', tipo: 'pdf', pasta: 'Formulários', codigo: 'TST', nome: 'Mesmo nome (exemplo)', versao: 1, em: nowISO() }, { id: 'v2', tipo: 'pdf', pasta: 'Formulários', codigo: 'TST', nome: 'Mesmo nome (exemplo)', versao: 1, em: nowISO() }];
    let pegou = null; const z = ipZip, s = ipSalvar, pdf = ivPdf;
    window.ipZip = a => { pegou = a.map(x => x.nome); return new Blob(['x']); }; window.ipSalvar = () => {}; window.ivPdf = async () => new TextEncoder().encode('%PDF-1.4 teste').buffer;
    ipReserva(); await new Promise(r => setTimeout(r, 300));
    const bt = [...document.querySelectorAll('button')].find(x => /Baixar a reserva/.test(x.textContent)); if (bt) bt.click();
    for (let i = 0; i < 30 && !pegou; i++) await new Promise(r => setTimeout(r, 100));
    window.ipZip = z; window.ipSalvar = s; window.ivPdf = pdf; S.ivDocs = []; return pegou || [];
  });
  const vt = nomes.filter(n => /^Vértice\//.test(n));
  conf(vt.length === 2 && new Set(vt).size === 2 && vt.some(n => / \(2\)\.pdf$/.test(n)), 'os dois entram no ZIP, o segundo com " (2)": ' + JSON.stringify(vt));

  console.log('— v0.6.48 · papel do Vértice que foi para a lixeira sai do kit');
  const st = await p.evaluate(() => { const vu = vtUsuario; window.vtUsuario = () => ({ salvar: true }); S.ktKit = [{ id: 'kk9', docId: 'vx9', fonte: 'vertice', nome: 'Papel do Vértice (exemplo)', tipoVt: 'pdf', ativo: true, ponto: 'coletas.envio', lab: 'LAB TESTE' }]; S.ktVt = []; S.ivDocs = [];
    const r = [], iv0 = S._ivLido; S._ivLido = 0; S._ktVtOk = Date.now(); r.push(ktVtDoc('vx9').status); S._ktVtOk = Date.now() - 180000; r.push(ktVtDoc('vx9').status); S._ktVtOk = 0; S._ivErro = 'sem internet'; r.push(ktVtDoc('vx9').status); window.vtUsuario = () => ({ salvar: false }); S._ktVtOk = Date.now(); r.push(ktVtDoc('vx9').status);
    window.vtUsuario = vu; S._ivLido = iv0; S._ivErro = ''; S._ktVtOk = false; S.ktKit = []; return r; });
  conf(st[0] === 'lixeira', 'com a lista do Vértice inteira e o papel fora dela: o kit trata como lixeira (não imprime)');
  conf(st[1] === 'vigente', 'lista lida há mais de 2 minutos: não tira o papel (um papel novo de outra pessoa não some; revisor)');
  conf(st[2] === 'vigente', 'sem a lista (sem internet): continua imprimindo do aparelho (e o kit avisa para conferir)');
  conf(st[3] === 'vigente', 'quem não lê todas as pastas não perde o papel');

  console.log('— v0.6.49 · um PDF por folha impressa (resposta do Elias)');
  const pdfB = () => 0;
  const r49 = await p.evaluate(async (K) => {
    localStorage.setItem('efcwork-dr-pedidos', JSON.stringify({ P1: { k: K, item: 'kk1', nome: 'Ficha (exemplo)', docId: 'vt1', rev: 1, copias: 1, dd: {}, dados: {}, tent: 0, vt: 1, em: nowISO() } }));
    const fila = [], pdf = () => new TextEncoder().encode('%PDF-1.4 folha ' + Math.random()).buffer, E = EFDPonte, esp0 = E.esperando, ap0 = E.apagar;
    E.esperando = async () => fila.splice(0); E.apagar = async () => {};
    const resp = async (pid, folha) => { fila.push({ pid, tipo: 'resposta', de: 'docs', pedido: 'P1', ok: true, paginas: 1, como: 'pdf', pdf: pdf(), folha }); await drRespostas(); await new Promise(r => setTimeout(r, 400)); };
    await resp('R1', { id: 'aba1', nome: 'Ficha' }); await resp('R2', { id: 'aba2', nome: 'Cadeia' });
    const s1 = drSit(K, { id: 'kk1' }), pend1 = !!JSON.parse(localStorage.getItem('efcwork-dr-pedidos'))['P1'];
    await resp('R3', { id: 'aba1', nome: 'Ficha' });
    const s2 = drSit(K, { id: 'kk1' }), vivos = S.drDocs.filter(x => x.k === K && x.tipo === 'preenchido' && !x.removido).length;
    for (const [i, f] of [['R4', 'aba3'], ['R5', 'aba4'], ['R6', 'aba5']]) await resp(i, { id: f, nome: f });
    const s3 = drSit(K, { id: 'kk1' }), semPdf = S.drDocs.find(x => /__aba5$/.test(x.id));
    /* revisor: a mesma resposta chegando de novo (não saiu da caixa) não tira o próprio PDF */
    const avAntes = [...document.querySelectorAll('#avisos .av')].map(a => a.textContent).join(' | ');
    await resp('R3', { id: 'aba1', nome: 'Ficha' }); const repetida = !!S.drDocs.find(x => x.id === 'pre_R3__aba1' && !x.removido);
    E.esperando = esp0; E.apagar = ap0;
    return { n1: s1.pfs.length, nomes1: s1.pfs.map(x => x.nome), pend1, n2: s2.pfs.length, troca: s2.pfs.find(x => /__aba1$/.test(x.id)).id, vivos, n3: s3.pfs.length, aba5: semPdf ? !!semPdf.arqId : null, repetida, av: avAntes };
  }, K);
  conf(r49.n1 === 2 && r49.nomes1.join(',').indexOf('Ficha (exemplo) · Cadeia') >= 0, 'duas folhas impressas: dois PDFs na remessa, com o nome da folha: ' + JSON.stringify(r49.nomes1));
  conf(r49.pend1, 'o pedido continua esperando as outras folhas');
  conf(r49.n2 === 2 && /^pre_R3__aba1$/.test(r49.troca), 'imprimir a mesma folha de novo troca o PDF dela (continua 2)');
  conf(r49.vivos === 2, 'o PDF antigo da folha fica marcado como tirado (nada se apaga)');
  conf(r49.n3 === 4 && r49.aba5 === false, 'no máximo 4 PDFs por papel: a 5ª folha fica registrada sem o PDF');
  conf(r49.repetida, 'a mesma resposta chegando de novo não tira o PDF da própria folha (revisor)');
  conf(/já guarda 4 PDFs/.test(r49.av), 'e o aviso explica que esse PDF ficou só no Vértice: ' + r49.av);

  console.log('— v0.6.49 · recusa da nuvem depois dos 5 s avisa');
  const tard = await p.evaluate(async () => { const t0 = Date.now(); const r = await drEspera(new Promise((ok, no) => setTimeout(() => no(Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' })), 5400)), 'o registro de Ficha (exemplo)'); const dt = Date.now() - t0; await new Promise(x => setTimeout(x, 700)); return { r, dt, av: [...document.querySelectorAll('#avisos .av')].map(a => a.textContent).join(' | ') }; });
  conf(tard.r === true && tard.dt < 5300, 'a tela não fica presa: segue depois de 5 s');
  conf(/A nuvem recusou o registro de Ficha \(exemplo\)/.test(tard.av), 'quando a recusa chega depois, aparece o aviso para fazer de novo');
  const cedo = await p.evaluate(async () => { try { await drEspera(Promise.reject(new Error('negado')), 'x'); return 'passou'; } catch (e) { return 'erro'; } });
  conf(cedo === 'erro', 'recusa rápida continua indo para o erro de sempre (sem aviso em dobro)');

  console.log('— v0.6.49 · quem não lança não vê os botões dos anexos');
  const vis = await p.evaluate((K) => { const ip0 = S.ipDocs.slice(); S.ipDocs.push({ id: 'i1', nome: 'Ficha (exemplo)', status: 'vigente', tipo: 'pdf', rev: 1, pub: { paginas: 1, bytes: 1000, sha256: 'x' } });
    S.ktKit = [{ id: 'kk1', docId: 'i1', nome: 'Ficha (exemplo)', ativo: true, ponto: 'coletas.envio', lab: 'LAB TESTE', papel: 'doc' }];
    const com = drSecao(K), eu = S.user; S.user = Object.assign({}, eu, { perfil: 'visitante' }); const sem = drSecao(K); S.user = eu; S.ipDocs = ip0; S.ktKit = [];
    return { com: (com.match(/dr-axb/g) || []).length, sem: (sem.match(/dr-axb/g) || []).length, semPode: !/data-act="dr-imp"/.test(sem) }; }, K);
  conf(vis.com >= 1, 'quem lança vê os PDFs guardados (' + vis.com + ')');
  conf(vis.sem === 0 && vis.semPode, 'o visitante não vê os botões dos anexos (a regra não deixa ele abrir)');
  }

  conf(!p._er.length, 'nenhum erro na página' + (p._er.length ? ': ' + p._er.join(' | ') : ''));
  await b.close();
  if (!HOJE) { console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0); }
})().catch(e => { console.error(e); process.exit(1); });
