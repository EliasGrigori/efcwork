/* ===== telas4.js ===== */
/* Monitoramento · telas4.js — cópia de segurança (fazer, enviar, abrir) e a regra da bateria (v0.6.4, 23/11/2026).
   A cópia junta o que ainda não foi para a nuvem (Copia.montar) e vai para a pasta Downloads; depois dá para mandar ao
   Drive, WhatsApp ou e-mail pelo compartilhar do Android. "Abrir uma cópia" devolve ao app sem duplicar.
   A regra da bateria (Bat.decidir) só vale no celular, quando o navegador informa a bateria (Chrome do Android). */
const BATV = { api: false, nivel: null, carregando: false, tela: null, faixa: null, arquivo: null, nomeArq: '', guardou: null, fazendo: false };
const BAT_CHAVE = 'monitoramento-bateria';
const batFeita = () => { try { const o = JSON.parse(localStorage.getItem(BAT_CHAVE) || 'null'); return o && (o.feita === 15 || o.feita === 10) ? o.feita : null; } catch (e) { return null; } };
const batMarca = f => { try { if (f == null) localStorage.removeItem(BAT_CHAVE); else localStorage.setItem(BAT_CHAVE, JSON.stringify({ feita: f, em: Date.now() })); } catch (e) {} };
const modoCopia = () => (Mon.ponte ? 'cwork' : Mon.modoLocal ? 'demonstracao' : 'nuvem') /* v0.7.0 */, bancoCopia = () => (Mon.modoLocal || Mon.ponte ? ((Mon.op && Mon.op.banco) || Dados.BANCO_LOCAL) : 'nuvem' + projetoNuvem());
/* revisor K: no modo nuvem, a cópia leva o projeto do Firebase (cópia de outra fazenda não entra) */
const projetoNuvem = () => { try { const f = Mon.op && Mon.op.fdb, o = f && f.app && f.app.options; return o && o.projectId ? ':' + o.projectId : ''; } catch (e) { return ''; } };

/* o rascunho da visita em aberto como está no aparelho (sem os filtros de guardada(): uma visita velha também entra) */
const rascunhoCru = () => { try { const o = JSON.parse(localStorage.getItem(GUARDA) || 'null'); return o && o.v === 1 && o.areaId ? o : null; } catch (e) { return null; } };
async function abertaParaCopia() {
  /* visita acontecendo agora: grava o rascunho e as fotos antes de ler, para a cópia sair com o último ponto */
  if (M.mo && !M.salvo && M.ativa) { try { if (M.fotosProntas) await M.fotosProntas; await Promise.all(M.pontos.map(guardaFotos)); guardaMon(true); } catch (e) {} }
  const r = rascunhoCru(); if (!r) return null; const fotos = {}; let faltam = 0;
  await Promise.all((r.pontos || []).filter(p => p.nf).map(p => fotosGuardadas(p, r.vid).then(f => { if (f && f.length) fotos[p.i] = f; else faltam++; }, () => { faltam++; })));
  return { rascunho: r, fotos: fotos, faltam: faltam };
}
/* revisor C: se a caixa de saída não puder ser lida, a cópia NÃO sai (sairia sem as visitas e diria "Cópia feita");
   fotos que não puderam ser lidas são contadas e aparecem no aviso */
async function montaCopia() {
  let vis = []; if (SAIDA) { try { vis = await SAIDA.lista(); } catch (e) { throw new Error('não deu para ler as visitas guardadas no celular. Tente de novo'); } }
  const ab = await abertaParaCopia(), td = await tudoParaCopia(), c = Copia.montar({ versao: VERSAO, modo: modoCopia(), banco: bancoCopia(), visitas: vis, aberta: ab, fila: DB.fila.lista(), tudo: td });
  c.faltamFotos = ab ? ab.faltam : 0; return c;
}
/* v0.6.24 · ITEM 452: sem login nada vai para a nuvem; a cópia leva tudo o que está no celular (todas as coleções) */
async function tudoParaCopia() {
  if (Mon.nuvem) { try { return { talhoes: await DB.col('talhoes').all() }; } catch (e) { throw new Error('não deu para ler o desenho dos talhões. Tente de novo'); } } /* v0.7.2: na nuvem, só o desenho ainda mora no celular */
  if (!Mon.modoLocal) return null; const td = {};
  for (const n of Dados.COLECOES) { try { td[n] = await DB.col(n).all(); } catch (e) { throw new Error('não deu para ler o que está guardado no celular. Tente de novo'); } }
  return td;
}
/* v0.7.12: desenho de talhão esperando subir não entra na cópia; antes o app dizia que tudo já tinha ido para a nuvem */
const desEsperando = () => desLista().filter(d => d.sobe).length;
const desForaTxt = n => (n === 1 ? '1 desenho de talhão espera para subir e não entra na cópia' : n + ' desenhos de talhão esperam para subir e não entram na cópia') + ': ligue a internet antes de limpar o navegador.';
const nadaTxt = () => (Mon.modoLocal ? 'Não há nada guardado neste celular.' : 'Tudo já foi para a nuvem.');
/* quanto há para guardar agora (a regra da bateria só obriga se houver alguma coisa) */
async function pendente() { const r = await contaPendente(); return r.visitas + (r.fotos || 0) + (r.aberta ? 1 : 0) + r.fila + (r.tudo || 0); }
/* o que há para guardar, sem contar duas vezes a visita que está na caixa e também na fila */
async function contaPendente() { const vis = SAIDA ? await SAIDA.lista().catch(() => []) : [], ab = rascunhoCru(); const c = Copia.montar({ visitas: vis, fila: DB.fila.lista() }), td = await contaTudo(vis); const fts = c.visitas.filter(x => x.col === 'fotos').length; /* v0.7.5 */ return { visitas: c.visitas.length - fts, fotos: fts, aberta: !!ab, abertaArea: ab && ab.areaId, fila: c.fila.length, tudo: td ? td.n : null, tudoCols: td ? td.cols : {} }; }
/* revisor A4: só conta (sem copiar os documentos), a cada mudança da bateria; se não der para ler, conta 1 (melhor pedir a cópia do que dizer que não há nada) */
async function contaTudo(vis) {
  if (!Mon.modoLocal) return null; const cols = {}; let n = 0, caixa = (vis || []).filter(x => x.col === 'visitas').length;
  for (const k of Dados.COLECOES) { let q = 1; try { q = await DB.col(k).quantos(); } catch (e) {} if (k === 'visitas') q = Math.max(0, q - caixa); cols[k] = q; n += q; }
  return { n: n, cols: cols };
}

/* baixa o arquivo; devolve { nome, r } ou lança erro */
async function fazerCopia() {
  const c = await montaCopia(), r = Copia.resumo(c), nome = Copia.nome(Date.now()), falta = c.faltamFotos || 0; delete c.faltamFotos; const txt = Copia.texto(c); r.faltamFotos = falta;
  const blob = new Blob([txt], { type: 'application/json' }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 4000);
  try { BATV.arquivo = typeof File === 'function' ? new File([txt], nome, { type: 'application/json' }) : null; } catch (e) { BATV.arquivo = null; }
  BATV.nomeArq = nome; return { nome, r };
}
const avisoFalta = r => (r.faltamFotos ? ' Atenção: ' + (r.faltamFotos === 1 ? 'a foto de 1 ponto não pôde ser lida e não está na cópia.' : 'as fotos de ' + r.faltamFotos + ' pontos não puderam ser lidas e não estão na cópia.') : '');
const podeEnviar = () => { try { return !!(BATV.arquivo && navigator.canShare && navigator.canShare({ files: [BATV.arquivo] })); } catch (e) { return false; } };
async function enviarCopia() {
  if (!podeEnviar()) { toast('Este navegador não envia arquivos. A cópia está na pasta Downloads'); return; }
  try { await navigator.share({ files: [BATV.arquivo], title: BATV.nomeArq }); } catch (e) { if (e && e.name !== 'AbortError') toast('Não deu para enviar. A cópia está na pasta Downloads'); }
}

/* ---- Sincronização · Cópia de segurança ---- */
const copiaSecao = () => '<div id="cps" style="border:1px solid var(--abd);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;gap:10px"><div><b>Cópia de segurança</b><small id="cps-t" style="display:block;color:var(--atx3);font-size:12.5px">' + (Mon.modoLocal ? 'Guarda num arquivo tudo o que está só neste celular (cadastros, visitas e anotações).' : 'Guarda num arquivo o que ainda não foi para a nuvem.') + ' Serve se o navegador for limpo ou o celular for trocado.</small></div>' +
  '<div class="lin"><button class="btn" data-act="copiaFaz">' + ico('baixar') + 'Fazer a cópia</button><button class="btn" data-act="copiaAbre">' + ico('abrir') + 'Abrir uma cópia</button></div><small id="cps-p" style="color:var(--awa);font-size:12.5px" hidden></small><small id="cps-b" style="color:var(--atx3);font-size:12.5px">' + batLinha() + '</small></div>';
/* v0.6.24 · ITEM 452: quando o navegador não garante guardar de vez, a seção avisa (a cópia é o que protege) */
const persistido = () => { try { const st = navigator.storage; return st && st.persisted ? st.persisted().catch(() => null) : Promise.resolve(null); } catch (e) { return Promise.resolve(null); } };
function refPersiste() { persistido().then(j => { const e = $('#cps-p'); if (!e) return; e.hidden = j !== false; e.textContent = j === false ? 'O navegador não garantiu guardar de vez: se o celular encher, ele pode apagar os dados. Faça a cópia de vez em quando.' : ''; }); }
/* pede de novo no toque (alguns navegadores só atendem quando a pessoa toca em algo) */
const pedePersistir = () => persistido().then(j => { if (j === false && navigator.storage.persist) return navigator.storage.persist().catch(() => false); }).then(refPersiste, refPersiste);
function batLinha() {
  if (SO_PC()) return 'A regra da bateria vale só no celular.';
  if (!BATV.api) return 'Este navegador não informa a bateria (o iPhone não informa): faça a cópia por aqui antes de a bateria acabar.';
  return 'Bateria em ' + BATV.nivel + '%' + (BATV.carregando ? ', carregando' : '') + '. Com 15% e com 10% o app pede a cópia; com 5% ele fica parado até ir para o carregador.';
}
const refCopiaSecao = () => { const b = $('#cps-b'); if (b) b.textContent = batLinha(); };
async function copiaPelaSync() {
  if (BATV.fazendo) return; BATV.fazendo = true; const bt = $('[data-act=copiaFaz]'); if (bt) bt.classList.add('des'); pedePersistir();
  try { const n = await pendente(), de = desEsperando(); if (!n) { toast(de ? desForaTxt(de) : 'Nada para copiar: ' + nadaTxt().replace(/^./, x => x.toLowerCase()).replace(/\.$/, '')); return; }
    shCopiaFeita(await fazerCopia());
  } catch (e) { toast('Não deu para fazer a cópia: ' + ((e && e.message) || e)); }
  finally { BATV.fazendo = false; const b2 = $('[data-act=copiaFaz]'); if (b2) b2.classList.remove('des'); }
}
function shCopiaFeita(f) { sheet('gsh2', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Cópia feita<small>' + esc(f.nome) + '</small></h1></div><div class="form"><p style="margin:0">' + esc(Copia.frase(f.r, nomeAberta(f.r))) + '. O arquivo está na pasta Downloads do celular.' + esc(avisoFalta(f.r) + (desEsperando() ? ' Atenção: ' + desForaTxt(desEsperando()) : '')) + '</p>' + (podeEnviar() ? '<div class="lin"><button class="btn" data-act="copiaEnvia">' + ico('enviar') + 'Enviar para o Drive ou WhatsApp</button></div>' : '') + '</div>'); }
const nomeAberta = r => { if (!r.aberta) return ''; const a = area(r.abertaArea); return a ? a.nome : ''; };

/* ---- Abrir uma cópia: mostra o que tem e devolve ao app ---- */
let COPIA_LIDA = null;
function abrirCopia() { const i = $('#copin'); if (!i) return; i.value = ''; i.click(); }
async function copiaEscolhida(arq) {
  if (!arq) return; let t; try { t = await arq.text(); } catch (e) { toast('Não deu para ler o arquivo'); return; }
  const r = Copia.ler(t); if (!r.ok) { toast(r.erro); return; }
  /* v0.6.24 · ITEM 453: modo diferente e banco diferente têm mensagens próprias (antes, outro banco culpava a demonstração) */
  if (r.c.modo !== modoCopia()) { toast(r.c.modo === 'cwork' ? 'Esta cópia é do Monitoramento dentro do Cwork e só entra lá' : r.c.modo === 'demonstracao' ? 'Esta cópia é da demonstração e não entra ' + (Mon.ponte ? 'no Monitoramento do Cwork' : 'no app da fazenda') : 'Esta cópia é do app da fazenda e não entra ' + (Mon.ponte ? 'no Monitoramento do Cwork' : 'na demonstração')); return; }
  if (r.c.banco !== bancoCopia()) { toast(Mon.ponte ? 'Esta cópia é de outra pessoa do Cwork e não entra aqui' : Mon.modoLocal ? 'Esta cópia foi feita com outro banco do aparelho (' + (r.c.banco || 'sem nome') + '), de outra versão do app, e não entra aqui' : 'Esta cópia é de outro projeto da nuvem (outra fazenda) e não entra aqui'); return; }
  if (r.c.tudo) Object.keys(r.c.tudo).forEach(k => { if (Dados.COLECOES.indexOf(k) < 0) delete r.c.tudo[k]; }); /* revisor A7: coleção que este app não conhece não entra nas contas */
  const cmp = await comparaTudo(r.c.tudo); COPIA_LIDA = r.c; COPIA_TROCA = !!(cmp && cmp.dif && celNovo()); const s = Copia.resumo(r.c), em = new Date(r.c.em), dia = fmtD(new Date(em - em.getTimezoneOffset() * 60000).toISOString().slice(0, 10)) + ' às ' + em.toTimeString().slice(0, 5), a = s.aberta ? area(s.abertaArea) : null; /* revisor J: o dia também no horário local */
  sheet('gsh2', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Abrir a cópia<small>Feita em ' + esc(dia) + '</small></h1></div><div class="form">' +
    (s.total ? (cmp ? '<div class="kv"><span>Tudo o que estava no celular</span><b>' + cmp.total + '</b><span>Faltam neste app</span><b>' + cmp.faltam + '</b><span>Diferentes do app</span><b>' + cmp.dif + '</b></div>' +
      (cmp.dif ? '<div class="cp-tr"><span><b>' + (cmp.dif === 1 ? 'Trocar o diferente pelo da cópia' : 'Trocar os ' + cmp.dif + ' diferentes pelos da cópia') + '</b><small>' + (COPIA_TROCA ? 'Este celular ainda não tinha nada seu, por isso já vem ligado: volta como estava na cópia' : 'Desligado, o que já está no app fica como está. Celular limpo ou trocado: ligue') + '</small></span><button class="sw2' + (COPIA_TROCA ? ' on' : '') + '" id="cp-troca" data-act="cpTroca" aria-label="Trocar os diferentes pelos da cópia" aria-pressed="' + COPIA_TROCA + '"></button></div>' : '') +
        (s.visitas || s.aberta ? '<div class="kv"><span>Visitas guardadas sem sinal</span><b>' + s.visitas + '</b><span>Visita em aberto</span><b>' + (s.aberta ? esc(a ? a.nome : 'área que não existe mais') + ' · ' + s.abertaPontos + (s.abertaPontos === 1 ? ' ponto' : ' pontos') : 'nenhuma') + '</b></div>' : '') +
        '<p style="margin:0;color:var(--atx3);font-size:13px">Nada fica repetido: cada coisa tem o seu número. O que foi apagado depois da cópia volta ao app. Uma visita que já foi salva não volta a ficar aberta.</p>'
      : '<div class="kv"><span>Visitas esperando a nuvem</span><b>' + s.visitas + '</b><span>Visita em aberto</span><b>' + (s.aberta ? esc(a ? a.nome : 'área que não existe mais') + ' · ' + s.abertaPontos + (s.abertaPontos === 1 ? ' ponto' : ' pontos') : 'nenhuma') + '</b><span>Anotações e cadastros</span><b>' + s.fila + '</b></div>' +
      '<p style="margin:0;color:var(--atx3);font-size:13px">Nada fica repetido: volta só o que não está no app (cada coisa tem o seu número). Uma visita que já foi salva não volta a ficar aberta.' + (r.c.fila.some(x => x.op === 'update') ? ' As alterações de cadastro que estavam esperando a nuvem voltam por cima.' : '') + '</p>') + '<div class="lin"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="copiaDevolve">Devolver ao app</button></div>'
      : '<p style="margin:0">Esta cópia está vazia: quando ela foi feita, tudo já tinha ido para a nuvem.</p><div class="lin"><button class="btn" data-act="fecha">Fechar</button></div>') + '</div>');
}
/* v0.6.24 · ITEM 452: o que da cópia falta no app e o que está diferente (a ordem dos campos não conta) */
let COPIA_TROCA = false; const CEL_NOVO = 'monitoramento-como-novo' + SUF_LOCAL;
const celNovo = () => { try { return localStorage.getItem(CEL_NOVO) === '1'; } catch (e) { return false; } };
const ordena = v => (Array.isArray(v) ? v.map(ordena) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((a, x) => { a[x] = ordena(v[x]); return a; }, {}) : v);
const estavel = o => { const c = Object.assign({}, o); delete c.id; return JSON.stringify(ordena(c)); }; /* revisor A9: só o id do documento fica de fora */
async function comparaTudo(td) {
  if (!td) return null; const r = { total: 0, faltam: 0, dif: 0 };
  for (const col of Object.keys(td)) { if (Dados.COLECOES.indexOf(col) < 0) continue;
    for (const x of td[col]) { r.total++; let y = null; try { y = await DB.col(col).get(x.id); } catch (e) {} if (!y) r.faltam++; else if (estavel(y) !== estavel(x)) r.dif++; } }
  return r;
}
function trocaCopia() { COPIA_TROCA = !COPIA_TROCA; const b = $('#cp-troca'); if (b) { b.classList.toggle('on', COPIA_TROCA); b.setAttribute('aria-pressed', String(COPIA_TROCA)); } }
async function devolverCopia() {
  const c = COPIA_LIDA, troca = COPIA_TROCA; if (!c) return; COPIA_LIDA = null; COPIA_TROCA = false; const bt = $('[data-act=copiaDevolve]'); if (bt) bt.classList.add('des');
  let vis = 0, ab = '', fl = 0, falhou = 0, td = 0, tr = 0; const ja = (col, id) => DB.col(col).get(id).then(x => !!x, () => false);
  /* 0. tudo o que estava no celular (formato 2, sem login): volta o que falta; o diferente só se a pessoa ligou "Trocar";
     revisor A11: uma gravação por coleção (DB.col().lote); revisor A3: espera só a gravação no aparelho (.gravado), não o "sem sinal" simulado */
  /* v0.7.2 · revisor 6: na nuvem, a cópia não escreve por cima do que é da fazenda toda (pragas, configuração, pivôs, estruturas):
     volta o desenho dos talhões e, pela caixa, as visitas, anotações e pontos fixos que a nuvem não tem */
  if (c.tudo && Mon.nuvem) for (const col of NV_CAIXA) { const naCx = {}; try { (await SAIDA.lista()).forEach(x => { naCx[x.col + '/' + x.id] = 1; }); } catch (e) {}
    for (const x of (c.tudo[col] || [])) { if (!x || !x.id || naCx[col + '/' + x.id] || await ja(col, x.id)) continue; const d = Object.assign({}, x); delete d.id; try { await Fv.guardar(x.id, col, d, 'Cópia'); td++; } catch (e) { falhou++; } } }
  if (c.tudo) for (const col of Object.keys(c.tudo)) { if (Dados.COLECOES.indexOf(col) < 0 || (Mon.nuvem && col !== 'talhoes')) continue; const vai = []; let nf = 0, nt = 0;
    for (const x of c.tudo[col]) { let y = null; try { y = await DB.col(col).get(x.id); } catch (e) {} if (!y) { if (Mon.ponte && col === 'talhoes') continue; /* v0.7.0 · revisor 5: talhão que não existe no Cwork não volta (nem conta) */ vai.push(x); nf++; } else if (troca && estavel(y) !== estavel(x)) { vai.push(x); nt++; } }
    if (!vai.length) continue; try { const q = DB.col(col).lote(vai, 'Cópia'); await (q.gravado || q); td += nf; tr += nt; } catch (e) { falhou += vai.length; } }
  const naCaixa = {}; try { (await SAIDA.lista()).forEach(x => { naCaixa[x.id] = 1; }); } catch (e) {}
  /* 1. visitas: só as que não estão no app nem na caixa; voltam para a caixa com o mesmo número (revisor A: uma cópia velha não regrava o que já está salvo) */
  for (const x of c.visitas) { try { if (x.col === Fv.COL && !Mon.nuvem) continue; /* cópia do Cwork aberta fora dele: as fotos soltas não têm onde ficar */ if (naCaixa[x.id] || await ja(x.col, x.id)) continue; await Fv.guardar(x.id, x.col, x.doc, x.rot); if (x.col !== Fv.COL) vis++; } catch (e) { falhou++; } } /* v0.7.5: as fotos da caixa voltam com ela, sem contar como visitas */
  /* 2. visita em aberto: não volta se já foi salva (está no app ou na caixa), se a área não existe neste app ou se há outra aberta */
  if (c.aberta && c.aberta.rascunho) {
    const r = c.aberta.rascunho, agora = rascunhoCru(), a = area(r.areaId);
    if (naCaixa[r.vid] || await ja('visitas', r.vid)) ab = 'salva';
    else if (!a) ab = 'semarea';
    else if (agora && agora.vid !== r.vid) ab = 'outra';
    else if (agora && (agora.em || 0) >= (r.em || 0)) ab = 'igual';
    else {
      let ok = true; for (const k of Object.keys(c.aberta.fotos || {})) { const f = c.aberta.fotos[k]; const g = FOTOS_IDB ? await FOTOS_IDB.gravar(chaveFotoIDB(r.vid, +k), f) : null; if (g == null && !guardaLS(chaveFoto(+k), f)) ok = false; }
      /* volta como "guardada para continuar depois" (fica no mapa com Continuar e não vence em 24 h); o motor para onde a cópia parou */
      const rr = Object.assign({}, r, { deixada: true });
      if (!r.deixada) { try { const mo = Motor.criar({ poly: a.poly, aneis: a.aneis, de: r.motor }); mo.deixar(r.em || Date.now()); rr.motor = mo.exportar(); rr.run = false; } catch (e) {} }
      try { localStorage.setItem(GUARDA, JSON.stringify(rr)); ab = ok ? 'voltou' : 'semfotos'; } catch (e) { ab = 'cheia'; }
    }
  }
  /* 3. anotações e cadastros: o que não está no app volta inteiro; alteração de cadastro (update) volta por cima, se o cadastro existe */
  /* revisor A2: com `tudo`, a fila não volta (o `tudo` já tem o valor final; um update velho passaria por cima do que está no app) */
  const g = q => q.gravado || q;
  if (!c.tudo) for (const x of c.fila) { try { const tem = await ja(x.col, x.id); if (x.op === 'update') { if (tem) { await g(DB.col(x.col).update(x.id, x.doc, x.t)); fl++; } continue; } if (tem) continue; await g(DB.col(x.col).set(x.id, x.doc, x.t)); fl++; } catch (e) { falhou++; } }
  const p = []; if (td) p.push(td + (td === 1 ? ' cadastro ou registro' : ' cadastros e registros')); if (tr) p.push(tr + (tr === 1 ? ' trocado pelo da cópia' : ' trocados pelos da cópia')); if (vis) p.push(vis + (vis === 1 ? ' visita' : ' visitas')); if (ab === 'voltou' || ab === 'semfotos') p.push('a visita em aberto'); if (fl) p.push(fl + (fl === 1 ? ' anotação ou cadastro' : ' anotações ou cadastros'));
  const extra = (ab === 'outra' ? '. A visita em aberto da cópia não voltou: já há outra aberta. Salve ou descarte a atual e abra a cópia de novo' : ab === 'semarea' ? '. A visita em aberto da cópia não voltou: a área dela não existe neste app' : ab === 'semfotos' ? '. Algumas fotos não couberam' : ab === 'cheia' ? '. A visita em aberto não coube na memória' : '') + (falhou ? '. ' + falhou + (falhou === 1 ? ' item não voltou (tente abrir a cópia de novo)' : ' itens não voltaram (tente abrir a cópia de novo)') : '');
  layers.length = 0; $('#gsh2').classList.remove('open'); setTimeout(syncHist, 0);
  toast((p.length ? 'Voltaram ao app: ' + Copia.junta(p) : 'Nada mudou: o app já tinha tudo o que estava na cópia') + extra);
  refCaixa(); avisoAberta(); if (SAIDA) SAIDA.reenviar().then(refCaixa);
}

/* ---- regra da bateria ---- */
function batMudou(e) {
  BATV.nivel = e.nivel; BATV.carregando = e.carregando; refCopiaSecao();
  if (Bat.novoCiclo(e.nivel) && batFeita() != null) batMarca(null);
  batAvalia();
}
let BAT_AV = 0;
async function batAvalia() {
  if (!BATV.api || SO_PC()) return; const eu = ++BAT_AV;
  /* revisor I: parado em 5%, só volta com o carregador (ou acima de 15%, sinal de que carregou); 5% e 6% oscilando não liberam e travam de novo */
  if (BATV.tela === 'bloqueia') { if (BATV.carregando || Bat.novoCiclo(BATV.nivel)) batFecha(); else refBatNivel(); return; }
  const n = await pendente(); if (eu !== BAT_AV) return;
  const d = Bat.decidir({ nivel: BATV.nivel, carregando: BATV.carregando, feita: batFeita(), pendente: n > 0 });
  if (d.acao === 'nada') { if (BATV.tela === 'obriga' && BATV.carregando) batFecha(); return; }
  if (d.acao === 'bloqueia') { batBloqueia(); return; }
  if (BATV.tela !== 'obriga' || BATV.faixa !== d.faixa) batObriga(d.faixa, n);
}
const BAT_FORA = () => [$('#app'), $('#gsh'), $('#gsh2')].filter(Boolean);
function batMostra(html) {
  const el = $('#bat'); el.innerHTML = '<div class="mon-bat-c">' + html + '</div>'; el.classList.remove('fecha'); el.hidden = false;
  BAT_FORA().forEach(x => { x.inert = true; }); setTimeout(() => { const b = el.querySelector('.btn'); if (b) b.focus(); }, 0);
}
function batFecha() {
  const el = $('#bat'); BATV.tela = null; BATV.faixa = null; BAT_FORA().forEach(x => { x.inert = false; });
  if (el.hidden) return; el.classList.add('fecha'); setTimeout(() => { if (!BATV.tela) { el.hidden = true; el.classList.remove('fecha'); el.innerHTML = ''; } }, 150);
}
const batTopo = (n, cls) => '<div class="mon-bat-n ' + cls + '">' + ico('bateria') + '<b id="bat-t">Bateria em ' + n + '%</b></div>';
const refBatNivel = () => { const t = $('#bat-t'); if (t && BATV.nivel != null) t.textContent = 'Bateria em ' + BATV.nivel + '%'; };
async function batObriga(faixa) {
  BATV.tela = 'obriga'; BATV.faixa = faixa; const r = await contaPendente();
  if (BATV.tela !== 'obriga') return;
  batMostra(batTopo(BATV.nivel, 'C') + '<p>Faça a cópia ' + (Mon.modoLocal ? 'de' : 'do que ainda não foi para a nuvem:') + ' ' + esc(Copia.frase(r, nomeAberta(r))) + '. Ela vai para a pasta Downloads do celular.</p>' +
    '<div class="lin" id="bat-b"><button class="btn pr" data-act="batCopia">' + ico('baixar') + 'Fazer a cópia</button></div>');
}
async function batBloqueia() {
  BATV.tela = 'bloqueia'; BATV.faixa = Bat.BLOQUEIO; BATV.guardou = null;
  /* revisor F: a tela aparece na hora (o app atrás para de aceitar toque) e só depois a visita é guardada */
  batMostra(batTopo(BATV.nivel, 'D') + '<p>Para não arriscar os dados, o app fica parado até o celular ir para o carregador.</p><p id="bat-g" style="color:var(--atx3)">' + (M.mo && !M.salvo && M.ativa && !M.deixada ? 'Guardando a visita' : '') + '</p>');
  /* a visita em andamento é guardada para continuar depois (o tempo parado vira pausa);
     revisor B: um ponto aberto é salvo como está (com o que já foi contado e as fotos) antes, para não ficar só na memória */
  if (M.mo && !M.salvo && !M.salvando && M.ativa && !M.deixada) {
    const a = M.a, tinhaPonto = !!M.cur; if (M.cur) salvarPonto(true);
    BATV.guardou = (await deixarMon(true)) ? { nome: a.nome, ponto: tinhaPonto } : 'falhou';
  }
  if (BATV.tela !== 'bloqueia') return; const n = await pendente(); if (BATV.tela !== 'bloqueia') return;
  const g = BATV.guardou, txt = g === 'falhou' ? 'Não deu para guardar a visita em aberto: a memória do celular está cheia. Faça a cópia.' : g ? (g.ponto ? 'O ponto que estava aberto foi salvo como estava e a' : 'A') + ' visita do ' + esc(g.nome) + ' foi guardada para continuar depois.' : '';
  batMostra(batTopo(BATV.nivel, 'D') + '<p>Para não arriscar os dados, o app fica parado até o celular ir para o carregador.' + (txt ? ' ' + txt : '') + '</p>' +
    (n ? '<div class="lin" id="bat-b"><button class="btn pr" data-act="batCopia">' + ico('baixar') + 'Fazer a cópia</button></div>' : '<p style="color:var(--atx3);font-size:13px">' + nadaTxt() + '</p>'));
}
let BAT_FAZ = false; /* revisor L: separado do "Fazer a cópia" da Sincronização */
async function batCopia() {
  if (BAT_FAZ) return; BAT_FAZ = true; const bt = $('#bat [data-act=batCopia]'); if (bt) { bt.classList.add('des'); bt.lastChild.textContent = 'Fazendo a cópia'; }
  try {
    const n = await pendente(); const tela = BATV.tela;
    if (!n) { if (tela === 'obriga') { batMarca(BATV.faixa); batPronta(nadaTxt().replace(/\.$/, '') + ': não há nada para copiar.'); } else { const b = $('#bat-b'); if (b) b.outerHTML = '<p style="color:var(--atx3);font-size:13px">' + nadaTxt() + '</p>'; } return; }
    const f = await fazerCopia(); if (tela === 'obriga') batMarca(BATV.faixa); else if (batFeita() == null || batFeita() > 10) batMarca(10);
    batPronta('Cópia feita: ' + esc(f.nome) + ', na pasta Downloads.' + esc(avisoFalta(f.r)), tela === 'bloqueia');
  } catch (e) {
    /* revisor L: se a cópia não sair, a tela não prende: em 15% e 10% aparece "Continuar sem a cópia" */
    toast('Não deu para fazer a cópia: ' + ((e && e.message) || e)); if (bt) { bt.classList.remove('des'); bt.lastChild.textContent = 'Tentar de novo'; }
    if (BATV.tela === 'obriga' && !$('#bat [data-act=batOk]')) { const b = $('#bat-b'); if (b) b.insertAdjacentHTML('afterbegin', '<button class="btn" data-act="batOk">Continuar sem a cópia</button>'); }
  } finally { BAT_FAZ = false; }
}
function batPronta(msg, parado) {
  const b = $('#bat-b'); if (!b) return; const env = podeEnviar() ? '<button class="btn" data-act="copiaEnvia">' + ico('enviar') + 'Enviar</button>' : '';
  b.outerHTML = '<p class="mon-bat-ok">' + ico('check') + '<span>' + msg + '</span></p>' + (env || !parado ? '<div class="lin" id="bat-b">' + env + (parado ? '' : '<button class="btn pr" data-act="batOk">Continuar</button>') + '</div>' : '');
}
async function batLigar() { BATV.api = await Bat.ligar(batMudou); refCopiaSecao(); }

