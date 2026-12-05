/* EFCwork · talcod.js — v0.6.75 e v0.6.76 · trocar o código de um talhão, trocando em tudo. Prefixo: tc.
   Pedido do Elias (03/12): "mudar o código (nome) do talhão no Cwork, TROCANDO EM TUDO (amostras, planos de coleta, rateio, relatórios e
   o que guardar o código), com o antigo no histórico". Até aqui o código não mudava depois de criado.
   Quem guarda o código: sv2_talhoes.codigo, sv2_coletas.talhao, sv2_prog.talhao e sv2_rodizio (areas, progs[período][código],
   liberadas[período][código], fechados[período].snap[].area e .motivos[código]). Rateio e relatórios são calculados das amostras.
   O Monitoramento usa o número interno do talhão, não o código. O registro de auditoria antigo não se reescreve.
   Decisões (aprovação do Elias pendente):
   - o que já foi para o laboratório (identificação e rastreabilidade da fruta) fica como foi; só o que não saiu é refeito;
   - com pedido de aprovação esperando que cita o código OU uma amostra dele (envio retroativo, correção de O.S), não troca;
   - o que já saiu guarda em talhaoEnviado o código com que saiu: a etiqueta e a ficha da remessa dela são refeitas com ele;
   - plano com anotação nos dois códigos: nada se apaga (a troca para e diz onde; para terminar uma troca, a antiga fica como está);
   - não troca para um código que já é (ou já foi) de outro talhão, nem para um que já tem registros;
   - precisa de internet: as listas são lidas direto da nuvem, não da memória do aparelho (que só guarda as amostras recentes);
   - até 400 registros vão num lote só (ou entram todos, ou nenhum); acima disso vão vários lotes e o talhão guarda trocaPendente
     até o último, para o botão "Terminar a troca" continuar de onde parou;
   - se o banco recusar o lote grande (as regras fazem consultas por gravação e há um limite por lote), vai em lotes de 10, como o
     almoxarifado já faz, também com trocaPendente.
   v0.6.76 (decisão do Elias, 04/12): a troca pergunta SEMPRE o que acontece com o que já foi coletado.
   - "Vai para o código novo" (tudo): como na v0.6.75;
   - "Fica no código antigo" (frente): as amostras já coletadas (com laudo e rateio, que vêm delas) e as programações já coletadas ou
     canceladas ficam no antigo; as programações que faltam e os planos de coleta vão para o novo. O talhão guarda o código antigo com
     fica: true; ele continua sendo do talhão (tcDoCodigo), a ficha conta as amostras dele junto e o aviso de sobra só acusa o que foi
     criado depois da troca (aparelho sem internet). */
const TC_LOTE = 400, TC_LOTE_MIN = 10;
/* v0.6.85 (decisão do Elias, 05/12 09:13 e 09:16, "tudo livre"): o código do talhão é livre (não precisa do prefixo de uma fazenda; espaço,
   ponto, parênteses, barra, | etc.), com uma regra só: não repetir. Guardado como foi escrito, em maiúsculas (como sempre), sem espaço nas pontas
   nem espaço dobrado. O único nome recusado é o que o Firebase não guarda: começar e terminar com dois sublinhados (__X__). */
const tcCod = v => ccTxt(v).toUpperCase();
const tcCodErro = cod => !cod ? 'Escreva o código do talhão.' : /^__.*__$/.test(cod) ? 'O Firebase não guarda um nome que começa e termina com dois sublinhados (__): mude o começo ou o fim.' : '';
const tcAntes = t => (Array.isArray(t && t.codigosAntes) ? t.codigosAntes : []).filter(x => x && x.cod);
const tcTem = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
/* já saiu para o laboratório (ou virou compra): o que está escrito nela não muda mais */
const tcSaiu = c => !!(c.envio || c.enviado || c.os || c.laudo || c.compra === 'solicitado');
/* códigos que foram deste talhão e hoje não são de nenhum: o que ainda aparecer com eles é sobra (aparelho sem internet, EFClaudian) */
/* v0.6.76: códigos que ficaram com o passado; o corte é a hora da troca */
/* revisor 1: vale só a troca mais recente que deixou este código (se ela foi "tudo", não há corte) */
const tcFica = (t, cod) => { const u = tcAntes(t).filter(a => a.cod === cod).sort((a, b) => String(a.ate || '').localeCompare(String(b.ate || ''))).pop(); return u && u.fica ? String(u.ate || '') : ''; };
const tcDepois = (c, corte) => c.criadoEm ? String(c.criadoEm) > corte : String(c.data || '') > rzDia(corte);
const tcProgFeita = (p, cs) => p.situacao === 'cancelada' || !!p.coletadaEm || cs.some(c => c.progId === p.id && c.situacao !== 'cancelada');
/* o código (atual ou antigo) leva ao talhão: um mapa refeito só quando a lista de talhões muda */
const TC_ALI = { l: null, m: null };
function tcDoCodigo(cod) {
  if (!cod) return null; const l = S.talhoes || [];
  if (TC_ALI.l !== l) { const m = new Map(); l.forEach(t => { if (t.codigo) m.set(t.codigo, t); }); l.forEach(t => tcAntes(t).forEach(a => { if (!m.has(a.cod)) m.set(a.cod, t); })); TC_ALI.l = l; TC_ALI.m = m; }
  return TC_ALI.m.get(cod) || null;
}
const tcMesmo = (a, b) => a === b || (!!a && !!b && !!tcDoCodigo(a) && tcDoCodigo(a) === tcDoCodigo(b));
const tcVelhos = t => Array.from(new Set(tcAntes(t).map(x => x.cod))).filter(c => c !== t.codigo && !(S.talhoes || []).some(o => o.codigo === c));

/* o plano de coleta com o código trocado: devolve a gravação (e o que era antes), ou null se o plano não cita o código.
   Plano de composto tem nomes de lote nas áreas, não talhões: não é tocado. */
function tcPlanoOp(r, de, para) {
  if (pgSoComposto(r.tipo)) return null;
  const up = {}, antes = { rid: r.id }, choque = [], dif = (m) => tcTem(m, de) && tcTem(m, para) && JSON.stringify(m[de]) !== JSON.stringify(m[para]);
  const bate = pk => { if (choque.indexOf(pk) < 0) choque.push(pk); };
  if ((r.areas || []).indexOf(de) >= 0) { up.areas = Array.from(new Set(r.areas.map(a => a === de ? para : a))).sort(cmpTxt); antes.area = true; }
  ['progs', 'liberadas'].forEach(k => Object.keys(r[k] || {}).forEach(pk => {
    const m = r[k][pk]; if (!tcTem(m, de)) return;
    if (dif(m)) return bate(pk);
    const n = Object.assign({}, m); if (!tcTem(n, para)) n[para] = n[de]; delete n[de]; up[k + '.' + pk] = n; (antes[k] = antes[k] || {})[pk] = m[de];
  }));
  Object.keys(r.fechados || {}).forEach(pk => {
    const f = r.fechados[pk]; if (!f) return;
    if (((f.snap || []).some(x => x && x.area === de) && (f.snap || []).some(x => x && x.area === para)) || (f.motivos && dif(f.motivos))) return bate(pk);
    const noSnap = (f.snap || []).some(x => x && x.area === de), noMot = tcTem(f.motivos, de); if (!noSnap && !noMot) return;
    const n = Object.assign({}, f);
    if (noSnap) n.snap = f.snap.map(x => x && x.area === de ? Object.assign({}, x, { area: para }) : x);
    if (noMot) { const mm = Object.assign({}, f.motivos); if (!tcTem(mm, para)) mm[para] = mm[de]; delete mm[de]; n.motivos = mm; }
    up['fechados.' + pk] = n; (antes.fechados = antes.fechados || []).push(pk);
  });
  return Object.keys(up).length || choque.length ? { id: r.id, nome: r.nome || r.tipo, up: up, antes: antes, choque: choque } : null;
}
const tcMuda = o => !!o && Object.keys(o.up).length > 0;
/* a amostra com o código novo; a etiqueta da fruta que ainda não saiu é refeita só onde o app a tinha montado com o código antigo */
function tcAmostraOp(c, de, para, motivo) {
  const o = { talhao: para }; if (!c.talhaoAntes) o.talhaoAntes = de;
  if (tcSaiu(c) && !c.talhaoEnviado) o.talhaoEnviado = de;
  if (c.tipo !== 'FRUTA' || tcSaiu(c) || c.situacao === 'cancelada') return o;
  const ca = pgCodCurto(de), cn = pgCodCurto(para), antes = {}, depois = {};
  if (ca !== cn && pgLabModelo(c.lab) === 'completa' && c.identificacao) {
    const pd = ' ' + String(c.identificacao) + ' ', i = pd.indexOf(' ' + ca + ' '); /* v0.6.85: o código pode ter espaço */
    if (i >= 0) { antes.identificacao = c.identificacao; depois.identificacao = o.identificacao = (pd.slice(0, i + 1) + cn + pd.slice(i + 1 + ca.length)).slice(1, -1); }
  }
  const fz = pgFazenda(para), ra = pgRastreio(c.data, de), rn = fz && Number(fz.numero) >= 0 && fz.numero !== '' && fz.numero != null ? pgRastreio(c.data, para) : '';
  if (ra && rn && ra !== rn && c.rastreabilidade === ra) { antes.rastreabilidade = ra; depois.rastreabilidade = o.rastreabilidade = rn; }
  if (Object.keys(depois).length) o.historico = (c.historico || []).concat([{ ts: nowISO(), antes: Object.assign({ talhao: de }, antes), depois: Object.assign({ talhao: para }, depois), motivo: 'Código do talhão trocado: ' + motivo, pedidoPor: S.user.nome, aprovadoPor: S.user.nome }]);
  return o;
}
/* lê da nuvem tudo o que cita o código */
async function tcLeNuvem(de) {
  const [tl, cs, pr, rz, ap] = await Promise.all([Data.col('sv2_talhoes').frescos({}), Data.col('sv2_coletas').frescos({ igual: ['talhao', de] }),
    Data.col('sv2_prog').frescos({ igual: ['talhao', de] }), Data.col('sv2_rodizio').frescos({}), Data.col('sv2_aprov').frescos({ igual: ['status', 'pendente'] })]);
  return { talhoes: tl, coletas: cs, prog: pr.filter(p => !pgSoComposto(p.tipo)), planos: rz, pedidos: ap };
}
/* um pedido toca este talhão se cita o código ou qualquer amostra dele: refId, payload.itens[].id (envio retroativo) ou payload.ids (O.S) */
const tcCita = (a, de, ids) => { const p = a.payload || {}, x = p.antes || {}, y = p.depois || {};
  return p.area === de || x.talhao === de || y.talhao === de || String(a.refId || '').slice(-de.length - 1) === ':' + de ||
    [a.refId].concat(p.ids || [], (p.itens || []).map(i => i && i.id)).some(i => ids.has(i)); };
/* o que vai mudar; com { erro } quando não pode. retoma = terminar uma troca (ou trazer sobras): o código novo já é o do talhão */
async function tcLevanta(id, de, para, motivo, retoma, modo) {
  const d = await tcLeNuvem(de), t = d.talhoes.find(x => x.id === id);
  if (!t) return { erro: 'Talhão não encontrado na nuvem.' };
  if (retoma) {
    if (t.codigo !== para) return { erro: 'O código do talhão mudou em outro aparelho. Feche e abra de novo.' };
    if (d.talhoes.some(x => x.codigo === de)) return { erro: 'Hoje outro talhão usa o código ' + de + ': os registros dele não são movidos.' };
  } else {
    if (t.codigo !== de) return { erro: 'O código do talhão mudou em outro aparelho. Feche e abra de novo.' };
    const outro = d.talhoes.find(x => x.id !== id && x.codigo === de); if (outro) return { erro: 'Há dois talhões com o código ' + de + ': não dá para saber de qual é cada amostra.' };
    const igual = c => tcCod(c) === para; /* v0.6.85: sem ligar para maiúscula ou espaço a mais */
    const dono = d.talhoes.find(x => x.id !== id && (igual(x.codigo) || tcAntes(x).some(a => igual(a.cod))));
    if (dono) return { erro: igual(dono.codigo) ? 'Já existe o talhão ' + dono.codigo + '.' : para + ' já foi o código do talhão ' + dono.codigo + ': use outro.' };
    if (!tcAntes(t).some(a => a.cod === para)) { /* voltar ao próprio código antigo é permitido */
      const [c2, p2] = await Promise.all([Data.col('sv2_coletas').frescos({ igual: ['talhao', para] }), Data.col('sv2_prog').frescos({ igual: ['talhao', para] })]);
      const z = d.planos.filter(r => tcPlanoOp(r, para, de)).length;
      if (c2.length || p2.length || z) return { erro: 'Já há registros com o código ' + para + ' (' + [c2.length ? c2.length + ' amostra(s)' : '', p2.length ? p2.length + ' programação(ões)' : '', z ? z + ' plano(s)' : ''].filter(Boolean).join(', ') + '): juntar dois talhões não se desfaz.' };
    }
  }
  /* v0.6.76: só daqui para frente (ou terminar uma troca dessas): o já coletado fica; terminando, só o que veio depois da troca */
  const meio = !!(retoma && t.trocaPendente && t.trocaPendente.de === de), corte = retoma && !(meio && t.trocaPendente.modo === 'tudo') ? tcFica(t, de) : '', frente = retoma ? !!corte : modo === 'frente';
  const leva = !frente ? d.coletas : corte ? d.coletas.filter(c => tcDepois(c, corte)) : [];
  const amostras = leva.map(c => ({ id: c.id, c: c, up: tcAmostraOp(c, de, para, motivo) }));
  const etq = amostras.filter(a => a.up.identificacao || a.up.rastreabilidade).map(a => a.id);
  const ids = new Set(leva.map(c => c.id));
  const pede = d.pedidos.filter(a => tcCita(a, de, ids));
  if (pede.length) return { erro: 'Decida antes ' + (pede.length === 1 ? 'o pedido que espera' : 'os ' + pede.length + ' pedidos que esperam') + ' aprovação: ' + pede.slice(0, 3).map(a => a.titulo || a.tipo).join('; ') + '.' };
  /* revisor 3: trazendo sobras, só a programação criada depois da troca (igual à ficha); terminando uma troca, toda a que falta */
  const progs = frente ? d.prog.filter(p => !tcProgFeita(p, d.coletas) && (!corte || meio || tcDepois(p, corte))) : d.prog;
  const prog = progs.map(p => ({ id: p.id, up: Object.assign({ talhao: para }, p.talhaoAntes ? {} : { talhaoAntes: de }) }));
  const todos = d.planos.map(r => tcPlanoOp(r, de, para)).filter(Boolean), choques = todos.filter(p => p.choque.length), planos = todos.filter(tcMuda);
  /* começar uma troca com anotação nos dois códigos apagaria uma delas: para aqui. Terminando uma troca, a antiga fica como está. */
  if (!retoma && choques.length) return { erro: 'O plano ' + choques[0].nome + ' (' + choques[0].choque.join(', ') + ') já tem anotação em ' + de + ' e em ' + para + ': juntar apagaria uma delas.' };
  return { id: id, t: t, de: de, para: para, motivo: motivo, retoma: !!retoma, modo: frente ? 'frente' : 'tudo', ficam: frente ? { amostras: d.coletas.length - leva.length, prog: d.prog.length - progs.length } : null, amostras: amostras, prog: prog, planos: planos, etq: etq, enviadas: amostras.filter(a => tcSaiu(a.c)).length,
    soltas: amostras.filter(a => !tcSaiu(a.c) && a.c.situacao !== 'cancelada').length, guardadas: choques.reduce((n, p) => n + p.choque.length, 0) };
}
const tcResumo = x => [x.modo, x.amostras.length, x.prog.length, x.planos.length, x.etq.length, x.soltas, x.guardadas, x.ficam ? x.ficam.amostras + '/' + x.ficam.prog : ''].join('|');
const tcNum = (q, um, varios) => q + ' ' + (q === 1 ? um : varios);
const tcTxtEtiqueta = (soltas, etq) => tcNum(soltas, 'amostra ainda não enviada', 'amostras ainda não enviadas') + ': se a etiqueta já foi impressa, imprima de novo' +
  (etq ? ' (' + tcNum(etq, 'de fruta muda', 'de fruta mudam') + ' de identificação ou rastreabilidade)' : '') + '.';
/* os lotes de uma troca: o talhão primeiro; se não couber num lote só, ele fica marcado (trocaPendente) até o último */
function tcOps(x, tam, agora) {
  const tup = {};
  if (!x.retoma) { tup.codigo = x.para; tup.codigosAntes = tcAntes(x.t).concat([Object.assign({ cod: x.de, ate: agora, por: S.user.nome, motivo: x.motivo }, x.modo === 'frente' ? { fica: true } : {})]); }
  const ops = x.amostras.map(a => ({ col: 'sv2_coletas', tipo: 'update', id: a.id, dados: a.up }))
    .concat(x.prog.map(p => ({ col: 'sv2_prog', tipo: 'update', id: p.id, dados: p.up })))
    .concat(x.planos.map(p => ({ col: 'sv2_rodizio', tipo: 'update', id: p.id, dados: p.up })));
  const umSo = ops.length + 1 <= tam;
  if (umSo) { if (x.t.trocaPendente) tup.trocaPendente = null; } else tup.trocaPendente = { de: x.de, em: agora, modo: x.modo };
  const todas = (Object.keys(tup).length ? [{ col: 'sv2_talhoes', tipo: 'update', id: x.id, dados: tup }] : []).concat(ops);
  if (!umSo) todas.push({ col: 'sv2_talhoes', tipo: 'update', id: x.id, dados: { trocaPendente: null } });
  return todas;
}
/* grava; devolve '' ou o texto do que não deu certo */
async function tcGrava(x) {
  const agora = nowISO();
  for (const tam of [TC_LOTE, TC_LOTE_MIN]) {
    const todas = tcOps(x, tam, agora); let feitas = 0;
    try {
      for (let i = 0; i < todas.length; i += tam) {
        const lote = todas.slice(i, i + tam);
        const r = await Promise.race([Data.lote(lote).then(() => 'ok'), new Promise(ok => setTimeout(() => ok('espera'), 25000))]);
        if (r !== 'ok') return 'A nuvem não confirmou a tempo. Espere a internet voltar e abra o talhão para conferir antes de repetir.';
        feitas += lote.length;
      }
      break;
    } catch (e) {
      if (!feitas && tam > TC_LOTE_MIN && todas.length > TC_LOTE_MIN && e && e.code === 'permission-denied') continue; /* nada entrou: tenta em lotes de 10 */
      return (feitas ? 'A troca parou no meio (abra o talhão e toque em Terminar a troca). ' : 'Nada foi trocado. ') + svErro(e);
    }
  }
  Audit.log({ acao: 'trocar_codigo_talhao', entidade: 'talhao', entidadeId: x.id,
    resumo: (x.retoma ? 'Levou registros que ficaram com o código ' + x.de + ' para ' + x.para : 'Trocou o código do talhão ' + x.de + ' para ' + x.para + ' · ' + x.motivo + (x.modo === 'frente' ? ' · o já coletado ficou no código antigo' : '')) + ' · ' + x.amostras.length + ' amostra(s), ' + x.prog.length + ' programação(ões), ' + x.planos.length + ' plano(s)',
    antes: { codigo: x.de, planos: x.planos.map(p => p.antes), etiquetas: x.amostras.filter(a => x.etq.indexOf(a.id) >= 0).map(a => ({ id: a.id, identificacao: a.c.identificacao || '', rastreabilidade: a.c.rastreabilidade || '' })).slice(0, 200) },
    depois: { codigo: x.para, modo: x.modo, ficaram: x.ficam, amostras: x.amostras.length, programacoes: x.prog.length, planos: x.planos.length } });
  S._pp = null; S._ppEd = null; /* marcações dos planos guardam o código */
  return '';
}

/* ---------- telas ---------- */
const tcSemRede = () => navigator.onLine === false;
function tcAbre() {
  const f = S.fm; if (!f || f.k !== 'ccEd' || f.v !== 'talhoes' || !f.id || !ccPode()) return;
  const id = f.id, vai = () => { const t = ccAchar('talhoes', id); if (!t) return; S.fm = { k: 'tcod', msg: '', sujo: false, volta: () => ccAbre('talhoes', id), id: id, de: t.codigo, novo: '', motivo: '', modo: '', plano: null }; gvDesenha(true); };
  if (f.sujo) csConfirma({ titulo: 'Descartar o que você preencheu?', texto: 'Para trocar o código, o que foi mudado neste formulário é descartado.', sim: 'Descartar', nao: 'Voltar' }, vai); else vai();
}
LC_FORM.tcod = f => {
  const x = f.plano, n = tcNum;
  const fa = x ? (pgFazenda(x.de) || {}).prefixo : '', fn = x ? (pgFazenda(x.para) || {}).prefixo : ''; /* v0.6.85: só quando os dois começam com o prefixo de uma fazenda */
  return { ico: 'frasco', sub: 'Coletas › Cadastros', titulo: 'Trocar o código do ' + f.de,
    corpo: lcMsg() + '<div class="fm-g cl-fm2">' + lcBl('Código atual', '<input class="fm-i" value="' + esc(f.de) + '" disabled>') + lcBl('Código novo', lcIn('novo', f.novo, ' maxlength="20" placeholder="' + esc(f.de) + '" style="text-transform:uppercase"')) + '</div>' +
      '<div class="fm-g cl-fm2">' + lcBl('Motivo', lcIn('motivo', f.motivo, ' maxlength="120" placeholder="ex.: código digitado errado"')) + lcBl('O que já foi coletado', ddHTML('tc:modo', f.modo, TC_MODOS)) + '</div>' +
      (x ? '<div id="tc-res"><p class="gv-h">Vai mudar de ' + esc(x.de) + ' para ' + esc(x.para) + '</p>' + gvCampos([['Amostras', String(x.amostras.length)], ['Programações', String(x.prog.length)], ['Planos de coleta', String(x.planos.length)]]) +
          (x.ficam ? lcAv('Ficam no código antigo: ' + n(x.ficam.amostras, 'amostra', 'amostras') + ' e ' + n(x.ficam.prog, 'programação já coletada', 'programações já coletadas') + '.') : '') +
          (fa && fn && fa !== fn ? lcAv('O código novo é de outra fazenda (' + esc((pgFazenda(x.para) || {}).nome || fn) + '): ' + (x.modo === 'frente' ? 'daqui para frente o talhão conta nela; o já coletado continua na fazenda de antes.' : 'todo o histórico deste talhão passa a contar nela.'), 'wa') : '') +
          (x.soltas ? lcAv(tcTxtEtiqueta(x.soltas, x.etq.length), 'wa') : '') +
          (x.enviadas ? lcAv(n(x.enviadas, 'amostra já enviada passa a aparecer', 'amostras já enviadas passam a aparecer') + ' com o código novo; a etiqueta e a ficha da remessa saem com o código com que foi.') : '') + '</div>'
        : lcAv('Troca nas programações e planos de coleta e, se você escolher, nas amostras já coletadas (rateio e relatórios acompanham). O código antigo fica anotado no talhão. Precisa de internet.')),
    rodape: lcPe(x ? 'tc-ok' : 'tc-ver', x ? 'Trocar o código' : 'Conferir') };
};
const TC_MODOS = [['', 'Escolha'], ['tudo', 'Vai para o código novo'], ['frente', 'Fica no código antigo']];
DD_AO.tc = (k, v) => { const f = S.fm; if (k !== 'modo' || !f || f.k !== 'tcod' || f.indo) return; if (f.modo !== v) { f.modo = v; f.plano = null; f.sujo = true; } f.msg = ''; gvDesenha(true); };
async function tcVer(confirmar) {
  const f = S.fm; if (!f || f.k !== 'tcod' || f.indo || !ccPode()) return;
  const para = tcCod(f.novo), motivo = ccTxt(f.motivo), diz = t => { f.plano = null; return lcErro(t); };
  const ruim = tcCodErro(para); if (ruim) return diz(ruim); /* v0.6.85: código livre; o prefixo da fazenda não é mais exigido */
  if (para === f.de) return diz('Esse já é o código do talhão.');
  { const ja = (S.talhoes || []).find(t => t.id !== f.id && tcCod(t.codigo) === para); if (ja) return diz('Já existe o talhão ' + ja.codigo + '.'); }
  if (motivo.length < 3) return diz('Escreva o motivo.');
  if (f.modo !== 'tudo' && f.modo !== 'frente') return diz('Escolha o que acontece com o que já foi coletado.');
  if (tcSemRede()) return diz('Sem internet: a troca precisa ler tudo direto da nuvem.');
  f.indo = true; f.msg = '';
  try {
    const x = await tcLevanta(f.id, f.de, para, motivo, false, f.modo); if (S.fm !== f) return; /* fechou enquanto lia */
    if (x.erro) return diz(x.erro);
    /* só grava o que a pessoa viu: código, motivo e contagens iguais aos da conferência */
    const viu = f.plano && f.plano.para === para && tcResumo(f.plano) === tcResumo(x);
    if (!confirmar || !viu) { f.plano = x; f.novo = para; gvDesenha(true); const r = $('#tc-res'); if (r && r.scrollIntoView) try { r.scrollIntoView({ block: 'nearest' }); } catch (e) {} return; }
    const erro = await tcGrava(x);
    if (S.fm !== f) { aviso(erro || 'Código trocado para ' + para + '.', erro ? 'erro' : ''); return; }
    if (erro) return diz(erro);
    f.sujo = false; lcFim(); aviso('Código trocado para ' + para + '.');
  } catch (e) { if (S.fm === f) diz('Não deu para ler a nuvem. ' + svErro(e)); }
  finally { f.indo = false; }
}
/* no detalhe do talhão: troca que parou no meio, ou registros que chegaram depois com um código antigo */
/* v0.6.79 (limite anotado na v0.6.75): o aparelho só guarda as amostras mais novas (até 3.000). Ao abrir um talhão com código
   antigo, o app pergunta também à nuvem se há amostra com esse código; a resposta vale 1 minuto e redesenha a gaveta se mudar. */
const TC_NUVEM = {};
function tcSobrasNuvem(t) {
  const velhos = tcVelhos(t); if (!velhos.length || tcSemRede() || !t.id) return [];
  const chave = velhos.join(','), c = TC_NUVEM[t.id], agora = Date.now();
  if (c && c.chave === chave && (c.indo || agora - c.em < 60000)) return c.cods;
  const x = TC_NUVEM[t.id] = { chave, em: agora, cods: c && c.chave === chave ? c.cods : [], indo: true };
  Promise.all(velhos.map(de => Data.col('sv2_coletas').frescos({ igual: ['talhao', de] }).then(l => { const corte = tcFica(t, de); return l.some(y => !corte || tcDepois(y, corte)) ? de : null; }).catch(() => null)))
    .then(r => { if (TC_NUVEM[t.id] !== x) return; const cods = r.filter(Boolean), mudou = cods.join(',') !== x.cods.join(','); x.cods = cods; x.indo = false; x.em = Date.now(); if (mudou && S.gv && !S.fm) gvDesenha(); });
  return x.cods;
}
function tcSobras(t) {
  const nuvem = tcSobrasNuvem(t);
  return tcVelhos(t).filter(de => { const corte = tcFica(t, de); /* v0.6.76: o que ficou de propósito não é sobra */ if (nuvem.indexOf(de) >= 0) return true;
    return (S.coletas || []).some(c => c.talhao === de && (!corte || tcDepois(c, corte))) || (S.prog || []).some(p => p.talhao === de && !pgSoComposto(p.tipo) && (!corte || (pgSit(p) === 'pendente' && tcDepois(p, corte)))) || (S.rodizios || []).some(r => tcMuda(tcPlanoOp(r, de, t.codigo))); });
}
function tcAvisoHTML(t) {
  const meio = t.trocaPendente && t.trocaPendente.de, l = meio ? [meio] : tcSobras(t);
  if (!l.length) return '';
  return lcAv((meio ? 'A troca de código parou no meio: ainda há registros com ' : 'Há registros com o código antigo ') + esc(l.join(', ')) + '.', 'wa') +
    (ccPode() ? '<button type="button" class="bt" data-act="tc-retoma" data-id="' + esc(t.id) + '">' + (meio ? 'Terminar a troca' : 'Levar para o código novo') + '</button>' : '');
}
/* terminar uma troca (ou trazer sobras): primeiro mostra o que vai mudar; só grava depois do "Levar" */
async function tcRetoma(id) {
  const t = ccAchar('talhoes', id); if (!t || !ccPode() || S._tcIndo) return;
  if (tcSemRede()) return aviso('Sem internet: a troca precisa ler tudo direto da nuvem.', 'erro');
  const lista = t.trocaPendente && t.trocaPendente.de ? [t.trocaPendente.de] : tcSobras(t);
  S._tcIndo = true;
  try {
    const vistos = [];
    for (const de of lista) { const x = await tcLevanta(id, de, t.codigo, 'terminar a troca', true); if (x.erro) { aviso(x.erro, 'erro'); return; } vistos.push(x); }
    if (!vistos.length) return;
    const soma = k => vistos.reduce((n, x) => n + (Array.isArray(x[k]) ? x[k].length : x[k]), 0);
    const am = soma('amostras'), pr = soma('prog'), pl = soma('planos'), so = soma('soltas'), g = soma('guardadas');
    csConfirma({ titulo: 'Levar de ' + lista.join(', ') + ' para ' + t.codigo + '?',
      texto: tcNum(am, 'amostra', 'amostras') + ', ' + tcNum(pr, 'programação', 'programações') + ' e ' + tcNum(pl, 'plano', 'planos') + '.' +
        (so ? ' ' + tcTxtEtiqueta(so, soma('etq')) : '') + (g ? ' ' + tcNum(g, 'período de plano já tem', 'períodos de plano já têm') + ' anotação no código novo: a antiga fica guardada como está.' : ''),
      sim: 'Levar', nao: 'Voltar' }, () => tcRetomaGrava(id, vistos));
  } catch (e) { aviso('Não deu para ler a nuvem. ' + svErro(e), 'erro'); }
  finally { S._tcIndo = false; }
}
async function tcRetomaGrava(id, vistos) {
  if (S._tcIndo || !ccPode()) return;
  S._tcIndo = true;
  try {
    for (const v of vistos) {
      const x = await tcLevanta(id, v.de, v.para, 'terminar a troca', true); if (x.erro) { aviso(x.erro, 'erro'); return; }
      if (tcResumo(x) !== tcResumo(v)) { aviso('Os registros mudaram desde a conferência: toque no botão de novo.', 'erro'); return; }
      const erro = await tcGrava(x); if (erro) { aviso(erro, 'erro'); return; }
    }
    if (vistos.length) aviso('Registros no código ' + vistos[0].para + '.'); delete TC_NUVEM[id]; /* v0.6.79: pergunta de novo à nuvem */
    if (S.gv && !S.fm) gvDesenha(); render();
  } catch (e) { aviso('Não deu para ler a nuvem. ' + svErro(e), 'erro'); }
  finally { S._tcIndo = false; }
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act^="tc-"]'); if (!b) return;
  const a = b.getAttribute('data-act');
  if (a === 'tc-abre') tcAbre(); else if (a === 'tc-ver') tcVer(false); else if (a === 'tc-ok') tcVer(true); else if (a === 'tc-retoma') tcRetoma(b.getAttribute('data-id'));
});
