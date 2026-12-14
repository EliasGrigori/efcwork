/* ===== telas9.js ===== */
/* Monitoramento · telas9.js — Pragas: lista, nova, editar, foto e o catálogo por cultura (v0.6.13; saiu da telas3.js).
   v0.5.0 · pragas no estilo Cropwise: vários indicadores, cada um com tipo (média por planta, porcentagem ou presença),
   unidade, base (só porcentagem) e os limites de Controle e Dano, que valem para o RESULTADO da visita.
   v0.6.13 · ITEM 372 a 377: catálogo de pragas por cultura (catalogo.js); a praga tem `culturas` (vazia = todas); os limites
   podem ficar em branco (a praga é contada, mas não pinta: C8); editar a praga; foto da praga (a do dono). */
const OUTRA_CULT = '__outra';
const PRG = { cult: 'Todas', busca: '', sit: 'todas' };
const TIPOS_IND = [['media', 'Média por planta'], ['porcentagem', 'Porcentagem'], ['presenca', 'Presença']];
const limTxt = i => { const L = Sev.limitesDe(i, 'padrao'), u = Sev.tipoDe(i) === 'media' ? '' : ' %'; return L ? 'Controle ' + virg(L.c, Number.isInteger(L.c) ? 0 : 2) + u + ' · Dano ' + virg(L.d, Number.isInteger(L.d) ? 0 : 2) + u : i.aPreencher ? 'limites a preencher' : 'sem limite'; };
const descInd = i => { const t = Sev.tipoDe(i); return t === 'porcentagem' ? (Sev.semBase(i) ? 'Porcentagem (falta a base)' : 'Porcentagem (' + Sev.baseDe(i) + ' ' + (i.unidade || 'avaliados') + ' por planta)') : t === 'presenca' ? 'Presença (% das plantas)' : 'Média por planta' + (i.unidade ? ' (' + i.unidade + ')' : ''); };
const num = v => parseFloat(String(v == null ? '' : v).replace(',', '.'));

/* ---- culturas ---- */
/* as culturas para escolher: as do catálogo, as dos talhões e pivôs e as que as pragas já usam (sem repetir; "Acerola" = "ACEROLA") */
function culturasTodas(extra) {
  const m = new Map();
  Catalogo.nomesCulturas().concat(D.areas.map(a => a.cultura), D.talhoes.map(t => capital(t.cultura)), D.pivos.map(p => p.cultura), ...D.pragas.map(p => p.culturas || []), extra || [])
    .forEach(c => { c = String(c || '').trim(); const k = Catalogo.canon(c); if (c && !m.has(k) && !/^pousio$/i.test(c)) m.set(k, c); }); /* v0.6.25: pousio não é cultura */
  return [...m.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
/* lista do campo Cultura (talhão e pivô): a atual sempre aparece; "Outra cultura" abre um campo para escrever */
const culturasItens = atual => culturasTodas(atual ? [atual] : []).map(c => [c, c]).concat([[OUTRA_CULT, 'Outra cultura (escrever)']]);
/* a cultura escrita à mão: "feijão-guandu" vira "Feijão-guandu" */
/* revisor I3 (a): "mamao" escrito à mão vira o "Mamão" que já existe (senão o campo mostraria outra cultura ao voltar) */
const cultEscrita = id => { const t = capital((($('#' + id) || {}).value || '').trim()); return t ? culturasTodas().find(c => Catalogo.canon(c) === Catalogo.canon(t)) || t : ''; };
function cultOutraHTML(id, mostra) { return '<label class="fld cult-o" id="' + id + '-w"' + (mostra ? '' : ' hidden') + '><span>Qual é a outra cultura?</span><input class="inp" id="' + id + '" autocomplete="off" placeholder="Ex.: Pitaya"></label>'; }
/* as pragas que valem para a área (a cultura do talhão); praga sem culturas vale para todas */
const pragasDe = a => D.pragas.filter(p => !a || !a.cultura || Catalogo.daCultura(p, a.cultura));
/* revisor I3 (b): o cadastro tem pragas por cultura, mas nenhuma desta cultura: avisa no Ponto (o nome da cultura pode estar escrito de outro jeito) */
const pontoAvisoCult = a => a && a.cultura && D.pragas.some(p => (p.culturas || []).length) && !D.pragas.some(p => (p.culturas || []).length && Catalogo.daCultura(p, a.cultura))
  ? '<div class="aviso C pt-cult">Nenhuma praga cadastrada para ' + esc(a.cultura) + '. Aparecem só as que valem para todas as culturas. Em Mais › Pragas, use Do catálogo ou marque a cultura na praga.</div>' : '';

/* ---- lista ---- */
const culturasTxt = p => { const l = p.culturas || []; return !l.length ? 'todas as culturas' : l.length <= 2 ? l.join(', ') : l[0] + ' e mais ' + (l.length - 1); };
const semLimite = p => !Sev.naoPinta(p) && (p.indicadores || []).length > 0 && !Sev.contam(p, 'padrao').length;
CAB_INFO.prg = () => [['Pragas', D.pragas.length]]; /* v0.7.25 · ITEM 877 */
T.prg = () => '<div class="tela" data-s="prg">' + topo('Pragas', 'Cadastro e limites') + '<div class="prg-fl" id="pfl">' + prgFiltroHTML() + '</div><div class="lista" id="pl">' + prgLista() + '</div>' +
  (nvPodeFazenda() ? '<div class="rodape r3"><button class="btn" data-act="catAbre">' + ico('livro') + 'Do catálogo</button><button class="btn" data-act="impAbre">' + ico('importar') + 'Importar</button><button class="btn pr" data-act="novaPraga">' + ico('mais') + 'Nova praga</button></div>' : '') /* v0.7.2: o colaborador não vê o que não pode usar */ + '<div class="sheet cheia" id="sh"></div>' +
  '<input type="file" id="prg-ft" accept="image/*" hidden><input type="file" id="imp-arq" accept=".json,application/json" hidden></div>';
function prgFiltroHTML() {
  const cs = culturasTodas().filter(c => D.pragas.some(p => (p.culturas || []).some(x => Catalogo.canon(x) === Catalogo.canon(c))));
  if (PRG.cult !== 'Todas' && !cs.some(c => c === PRG.cult)) PRG.cult = 'Todas';
  /* v0.6.14 · ITEM 385: a Situação aparece quando há praga a conferir ou com campo a preencher */
  const nf = D.pragas.filter(p => prgSit(p).falta).length, nc = D.pragas.filter(p => prgSit(p).conferir).length, sit = nf || nc;
  if (!sit) PRG.sit = 'todas';
  return '<label class="busca">' + ico('lupa') + '<input class="inp" id="prg-b" placeholder="Buscar praga" autocomplete="off" value="' + esc(PRG.busca) + '" aria-label="Buscar praga"></label>' +
    (cs.length ? ddHTML('prgCult', 'Cultura', [['Todas', 'Todas']].concat(cs.map(c => [c, c])), PRG.cult) : '') +
    (sit ? ddHTML('prgSit', 'Situação', [['todas', 'Todas'], ['falta', 'Falta preencher (' + nf + ')'], ['conferir', 'A conferir (' + nc + ')']], PRG.sit) : '');
}
function prgLista() {
  const b = semAcento(PRG.busca.trim());
  /* revisor A4: o filtro mostra o que aparece no Ponto daquela cultura (inclui as que valem para todas) */
  const l = D.pragas.filter(p => (PRG.cult === 'Todas' || Catalogo.daCultura(p, PRG.cult)) && (!b || semAcento(p.nome + ' ' + (p.cientifico || '')).indexOf(b) >= 0) && (PRG.sit === 'todas' || prgSit(p)[PRG.sit]))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  if (!D.pragas.length) return '<div class="vazio-prg">' + (nvPodeFazenda() ? 'Nenhuma praga cadastrada. Use <b>Do catálogo</b> para trazer as pragas de uma cultura.' : 'Nenhuma praga cadastrada. Quem cadastra é o Líder ou o Administrador.') + '</div>';
  if (!l.length) return '<div class="vazio-prg">Nenhuma praga encontrada.</div>';
  return doDiaLinha() + l.map(p => '<button class="row" data-act="prgAb" data-v="' + esc(p.id) + '">' + (p.foto ? '<img class="prg-mi" src="' + esc(p.foto) + '" alt="">' : '') + '<div class="g"><b>' + esc(p.nome) + '</b><small>' + esc((p.categoria || '') + ' · ' + culturasTxt(p)) + '</small></div>' +
    prgSelos(p) + ico('dir', 'sp') + '</button>').join('');
}
function prgRefaz(suave) { const pl = $('#pl'); if (pl) { pl.innerHTML = prgLista(); if (suave) entra(pl); } }

/* ---- nova praga e editar ---- */
const PG = { id: null, cat: 'Inseto', inds: [], culturas: [] };
function indForm(k, x) {
  return '<div class="pg-ind" data-k="' + k + '"><div class="lin" style="align-items:flex-end"><label class="fld" style="flex:1"><span>Indicador ' + (k + 1) + ' · o que se conta</span><input class="inp" data-pg="nome" value="' + esc(x.nome || '') + '" placeholder="Ex.: Folhas atacadas"></label>' + (k ? '<button class="ib" data-act="pgTira" data-v="' + k + '" aria-label="Tirar o indicador ' + (k + 1) + '">' + ico('lixo') + '</button>' : '') + '</div>' +
    ddHTML('pgt' + k, 'Tipo', TIPOS_IND, x.tipo || 'media') +
    '<div class="lin">' + (x.tipo === 'presenca' ? '' : '<label class="fld" style="flex:1"><span>Unidade</span><input class="inp" data-pg="unidade" value="' + esc(x.unidade || '') + '" placeholder="folhas, frutos, ramos"></label>') + (x.tipo === 'porcentagem' ? '<label class="fld" style="flex:1"><span>Avaliados por planta</span><input class="inp" data-pg="base" inputmode="numeric" value="' + esc(x.base || '') + '" placeholder="6"></label>' : '') + '</div>' +
    (Sev.naoPinta({ categoria: PG.cat }) ? '</div>' : '<div class="lin"><label class="fld" style="flex:1"><span>Controle a partir de' + (x.tipo === 'media' || !x.tipo ? '' : ' (%)') + '</span><input class="inp" data-pg="c" inputmode="decimal" value="' + esc(x.c == null ? '' : x.c) + '" placeholder="' + (x.tipo === 'media' || !x.tipo ? '0,5' : '10') + '"></label><label class="fld" style="flex:1"><span>Dano a partir de' + (x.tipo === 'media' || !x.tipo ? '' : ' (%)') + '</span><input class="inp" data-pg="d" inputmode="decimal" value="' + esc(x.d == null ? '' : x.d) + '" placeholder="' + (x.tipo === 'media' || !x.tipo ? '1' : '25') + '"></label></div></div>');
}
function pgLe() { $$('.pg-ind').forEach(el => { const x = PG.inds[+el.dataset.k]; el.querySelectorAll('[data-pg]').forEach(f => { x[f.dataset.pg] = f.value; }); }); }
/* v0.6.13 · ITEM 374: Controle e Dano em branco = sem limite (a praga é contada, mas não pinta). Um preenchido pede o outro. */
const vazio = v => String(v == null ? '' : v).trim() === '';
function pgValida() {
  pgLe(); const v = $('#pg-n').value.trim().toLowerCase(), ex = v && D.pragas.find(p => Catalogo.norm(p.nome) === Catalogo.norm(v) && p.id !== PG.id), av = $('#pg-av'); /* revisor A3: "Acaro-rajado" = "Ácaro-rajado" */
  av.innerHTML = ex ? '<div class="aviso D">Já existe: ' + esc(ex.nome) + ' (<i>' + esc(ex.cientifico || '') + '</i>). <a data-act="prgAb" data-v="' + esc(ex.id) + '">Abrir o cadastro</a></div>' : '';
  /* o motivo de o Salvar estar apagado aparece embaixo (achado 16 do revisor) */
  const nomes = PG.inds.map(x => x.nome.trim().toLowerCase()), falta = [];
  PG.inds.forEach((x, k) => { const q = 'Indicador ' + (k + 1) + ': ', t = x.tipo || 'media', c = num(x.c), d = num(x.d), b = num(x.base);
    if (!x.nome.trim()) falta.push(q + 'falta o nome'); else if (nomes.indexOf(nomes[k]) !== k) falta.push(q + 'nome repetido');
    if (Sev.naoPinta({ categoria: PG.cat }) || (vazio(x.c) && vazio(x.d))) { /* sem limite */ } else if (!(c > 0)) falta.push(q + 'Controle precisa ser maior que 0'); else if (!(d > c)) falta.push(q + 'Dano precisa ser maior que Controle'); else if (t !== 'media' && d > 100) falta.push(q + 'Dano não pode passar de 100 %');
    if (t === 'porcentagem' && !(Number.isInteger(b) && b >= 1) && !(x.ap && vazio(x.base))) falta.push(q + 'avaliados por planta é um número inteiro, como 6'); });
  $('#pg-mot').innerHTML = !ex && !v ? '<div class="aviso C">Falta: o nome da praga</div>' : v && !ex && falta.length ? '<div class="aviso C">' + falta.map(esc).join('<br>') + '</div>' : ''; /* v0.6.31 · ITEM 477: o Salvar apagado diz o que falta, também com o nome em branco */
  $('#pg-sv').classList.toggle('des', !v || !!ex || !PG.inds.length || falta.length > 0);
}
function pgInds() { const lim = $('#pg-lim'), np = Sev.naoPinta({ categoria: PG.cat }), trocou = PG._np != null && PG._np !== np; PG._np = np; if (lim) { if (trocou) escondeSuave(lim, np); else lim.hidden = np; } /* v0.6.5 · M60-07: a troca para Inimigo natural não é seca */ $('#pg-is').innerHTML = (Sev.naoPinta({ categoria: PG.cat }) ? '<div class="aviso">Inimigo natural é contado na visita, mas não pinta o mapa nem entra no nível da área. Por isso não tem Controle nem Dano.</div>' : '') + PG.inds.map((x, k) => indForm(k, x)).join(''); $$('#pg-is input').forEach(f => { f.oninput = pgValida; }); if (trocou) entra($('#pg-is')); pgValida(); }
/* culturas da praga: nenhuma marcada = vale para todas */
function pgCultHTML() {
  /* revisor D10: primeiro as culturas em uso (talhões e pivôs) e as marcadas; "Mais culturas" mostra o catálogo inteiro */
  const uso = culturasTodas().filter(c => D.areas.concat(D.pivos).some(a => Catalogo.canon(a.cultura) === Catalogo.canon(c)) || PG.culturas.some(x => Catalogo.canon(x) === Catalogo.canon(c)));
  const l = PG.todasC || !uso.length ? culturasTodas(PG.culturas) : uso, mais = !PG.todasC && uso.length && l.length < culturasTodas(PG.culturas).length;
  return '<div class="fld"><span>Culturas</span><div class="chips" id="pg-cs">' + l.map(c => { const on = PG.culturas.some(x => Catalogo.canon(x) === Catalogo.canon(c)); return '<button class="chip' + (on ? ' on' : '') + '" data-act="pgCult" data-v="' + esc(c) + '" aria-pressed="' + on + '"><span>' + esc(c) + '</span></button>'; }).join('') + (mais ? '<button class="chip mais" data-act="pgCultMais"><span>Mais culturas</span></button>' : '') +
    '</div><small class="dica" id="pg-cd">' + (PG.culturas.length ? 'Aparece no Ponto só nos talhões dessas culturas.' : 'Nenhuma marcada: aparece no Ponto em todas as culturas.') + '</small></div>';
}
function pgCultTroca(c) {
  const i = PG.culturas.findIndex(x => Catalogo.canon(x) === Catalogo.canon(c)); if (i >= 0) PG.culturas.splice(i, 1); else PG.culturas.push(c);
  const b = $$('#pg-cs .chip').find(x => x.dataset.v === c); if (b) { b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', i < 0); }
  const d = $('#pg-cd'); if (d) { d.textContent = PG.culturas.length ? 'Aparece no Ponto só nos talhões dessas culturas.' : 'Nenhuma marcada: aparece no Ponto em todas as culturas.'; entra(d); }
}
function formPraga(p) {
  const L = i => Sev.limitesDe(i, 'padrao');
  PG.todasC = false; PG.id = p ? p.id : null; PG.cat = p ? p.categoria || 'Inseto' : 'Inseto'; PG._np = null; PG.culturas = p ? (p.culturas || []).slice() : [];
  PG.inds = p ? (p.indicadores || []).map(i => ({ id: i.id, nome: i.nome || '', tipo: Sev.tipoDe(i), unidade: i.unidade || '', base: i.base || '', c: L(i) ? String(L(i).c).replace('.', ',') : '', d: L(i) ? String(L(i).d).replace('.', ',') : '', ap: !!i.aPreencher || Sev.semBase(i), sl: !!i.semLimite, orig: i.orig || '' })) : [{ nome: '', tipo: 'media', unidade: '', base: '', c: '', d: '' }];
  if (!PG.inds.length) PG.inds.push({ nome: '', tipo: 'media', unidade: '', base: '', c: '', d: '' });
  const html = '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>' + (p ? 'Editar praga' : 'Nova praga') + '</h1></div><div class="form larg"><label class="fld"><span>Nome popular</span><input class="inp" id="pg-n" placeholder="Ex.: Nematoide" autocomplete="off" value="' + esc(p ? p.nome : '') + '"></label><div id="pg-av"></div><label class="fld"><span>Nome científico</span><input class="inp" id="pg-s" value="' + esc(p ? p.cientifico || '' : '') + '"></label>' +
    ddHTML('pgc', 'Categoria', [['Inseto', 'Inseto'], ['Ácaro', 'Ácaro'], ['Doença', 'Doença'], ['Nematoide', 'Nematoide'], ['Inimigo natural', 'Inimigo natural']], PG.cat) + pgCultHTML() +
    '<div id="pg-is"></div><div id="pg-mot"></div><button class="btn" data-act="pgMais">' + ico('mais') + 'Adicionar indicador</button>' +
    '<label class="fld"><span>Observação</span><textarea class="inp" id="pg-obs" placeholder="Ex.: conferir a espécie no campo">' + esc(p ? p.obs || '' : '') + '</textarea></label>' + (p ? pgMudancaHTML() : '') + '<div class="aviso C" id="pg-lim">Cada ponto é uma planta. Os limites de Controle e Dano valem para o resultado da visita inteira: a média das plantas, ou a porcentagem. Sem limite, a praga é contada, mas não pinta o mapa.</div></div><div class="rodape"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr des" id="pg-sv" data-act="salvaPraga">Salvar</button></div>';
  if (p) sheetTroca('sh', html); else sheet('sh', html);
  $('#pg-n').oninput = pgValida; pgInds(); pgMudancaLiga();
}
function salvarPraga() {
  pgLe(); const n = $('#pg-n').value.trim(), id = PG.id || DB.novoId(), velho = PG.id ? D.pragas.find(x => x.id === PG.id) : null, np = Sev.naoPinta({ categoria: PG.cat });
  /* o id do indicador não muda ao editar: as visitas guardam os números por esse id */
  /* revisor B1: indicador novo nunca reaproveita o id de um que foi tirado (as visitas antigas guardam números por esse id) */
  const novoInd = () => id + '_' + DB.novoId();
  const inds = PG.inds.map(x => { const ant = velho && (velho.indicadores || []).find(i => i.id === x.id), lim = Object.assign({}, (ant && ant.limites) || {}); delete lim.padrao;
    const temLim = !np && !(vazio(x.c) && vazio(x.d)); if (temLim) lim.padrao = { c: num(x.c), d: num(x.d) };
    return Object.assign({ id: x.id || novoInd(), nome: x.nome.trim(), tipo: x.tipo || 'media' }, np ? { mapa: false } : Object.assign({ mapa: true }, Object.keys(lim).length ? { limites: lim } : {}), x.tipo !== 'presenca' && x.unidade.trim() ? { unidade: x.unidade.trim().toLowerCase() } : {}, x.tipo === 'porcentagem' && num(x.base) >= 1 ? { base: Math.round(num(x.base)) } : {}, x.ap && ((!temLim && !np) || (x.tipo === 'porcentagem' && !(num(x.base) >= 1))) ? { aPreencher: true } : {}, x.sl && !temLim ? { semLimite: true } : {}, x.orig ? { orig: x.orig } : {}); });
  /* v0.6.14 · ITEM 382: toda mudança de parâmetro vira um registro no histórico, com a data a partir da qual vale */
  const doc = { nome: n, cientifico: $('#pg-s').value.trim(), categoria: PG.cat, culturas: PG.culturas.slice(), indicadores: inds, obs: ($('#pg-obs') || { value: '' }).value.trim() };
  /* o antes é o que o histórico diz para hoje (revisor B1: se o cadastro divergiu, salvar acerta os dois) */
  const itens = Hist.itensEdicao(velho ? (velho.indicadores || []).map(i => Sev.naData(i, hojeStr())) : [], inds), mud = pgMudancaLe();
  if (itens.length) histRegistra({ id: id, nome: n }, velho ? 'editada' : 'criada', itens, velho ? mud : { desde: hojeStr(), motivo: '' });
  const falhou = () => toast('A praga não foi salva: confira a conexão e tente de novo'); /* revisor I6 */
  if (velho) { DB.col('pragas').update(id, doc, 'Praga ' + n).catch(falhou); voltar(); toast('Praga salva'); setTimeout(() => abrirPraga(id), 0); }
  else { DB.col('pragas').set(id, doc, 'Praga ' + n).catch(falhou); voltar(); toast('Praga cadastrada'); }
}
function abrirPraga(id) {
  const p = D.pragas.find(x => x.id === id); if (!p) return;
  const ft = p.foto ? '<div class="prg-ft"><img src="' + esc(p.foto) + '" alt="Foto de ' + esc(p.nome) + '"><button class="ib" data-act="prgFotoTira" data-v="' + esc(p.id) + '" aria-label="Tirar a foto">' + ico('lixo') + '</button></div>' : '';
  const fonte = p.fonte && p.fonte.url ? '<div class="prg-fonte">Do catálogo · <a href="' + esc(p.fonte.url) + '" target="_blank" rel="noopener">' + esc(p.fonte.titulo || 'fonte') + '</a></div>' : '';
  sheetTroca('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Voltar">' + ico('voltar') + '</button><h1>' + esc(p.nome) + '<small><i>' + esc(p.cientifico || '') + '</i></small></h1></div><div class="form larg">' + ft +
    '<div class="kv"><span>Categoria</span><b>' + esc(p.categoria || '') + '</b><span>Culturas</span><b>' + esc(culturasTxt(p).replace(/^t/, 'T')) + '</b></div>' +
    prgAvisos(p) + (p.indicadores || []).map(i => { const L = Sev.limitesDe(i, 'padrao'); return '<div class="rv-p"><b>' + esc(i.nome) + '</b><small>' + esc(descInd(i)) + ' · ' + esc(limTxt(i)) + '</small>' + (L ? regua(L.c, i, 'Onde a cor muda', { metodologia: 'padrao' }) : '') + '</div>'; }).join('') +
    (p.obs ? '<div class="prg-obs"><b>Observação</b><p>' + esc(p.obs) + '</p></div>' : '') + fonte + prgHistResumo(p) + '</div>' +
    (nvPodeFazenda() ? '<div class="rodape"><button class="btn" data-act="prgFoto" data-v="' + esc(p.id) + '">' + ico('cam') + (p.foto ? 'Trocar foto' : 'Pôr foto') + '</button><button class="btn pr" data-act="prgEd" data-v="' + esc(p.id) + '">' + ico('lapis') + 'Editar</button></div>' : '')); /* v0.7.2 */
}
/* ---- foto da praga (ITEM 376): reduzida como a do ponto, mas menor (lado de 640 px), porque viaja com o cadastro ---- */
let FOTO_PRG = null;
function prgFoto(id) { FOTO_PRG = id; const f = $('#prg-ft'); if (f) { f.value = ''; f.click(); } }
async function prgFotoEscolhida(arq) {
  const id = FOTO_PRG; FOTO_PRG = null; if (!arq || !id) return;
  /* revisor I2: não espera a nuvem confirmar (sem sinal, a confirmação só chega depois); a gaveta só é refeita se ainda estiver aberta nesta praga */
  let url; try { url = await Fotos.reduzir(arq, 640); } catch (e) { toast('Não deu para usar esta foto'); return; }
  DB.col('pragas').update(id, { foto: url }, 'Foto da praga').catch(() => toast('A foto não foi salva'));
  toast('Foto salva (' + Fotos.kb(url) + ' KB)'); setTimeout(() => prgReabre(id), 120);
}
function prgFotoTira(id) { DB.col('pragas').update(id, { foto: null }, 'Foto da praga').catch(() => toast('A foto não foi tirada')); toast('Foto tirada'); setTimeout(() => prgReabre(id), 120); }
const prgReabre = id => { const sh = $('#sh'); if (sh && sh.classList.contains('open') && sh.querySelector('[data-act=prgEd][data-v="' + id + '"]')) abrirPraga(id); };

/* ---- catálogo (ITEM 372 e 373) ---- */
const CT = { cult: null, sel: new Set() };
const catGrupo = (t, l) => l.length ? '<div class="gr">' + t + '</div>' + l.join('') : '';
function catAbre() {
  const linha = c => { const n = c.pragas.length, ja = c.pragas.filter(q => Catalogo.jaTem(D.pragas, q, c.nome)).length;
    return '<button class="row" data-act="catCult" data-v="' + esc(c.nome) + '"><div class="g"><b>' + esc(c.nome) + '</b><small>' + n + (n === 1 ? ' praga' : ' pragas') + (ja ? ' · ' + ja + ' já no cadastro' : '') + '</small></div>' + ico('dir', 'sp') + '</button>'; };
  const C = Catalogo.CULTURAS, html = '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Catálogo de pragas<small>Escolha a cultura</small></h1></div><div class="lista" id="ctl">' +
    catGrupo('Perenes', C.filter(c => c.tipo === 'perene').map(linha)) + catGrupo('Anuais, hortaliças e grãos', C.filter(c => c.tipo === 'anual').map(linha)) + catGrupo('Para todas as culturas', C.filter(c => c.tipo === 'geral').map(linha)) +
    '<div class="cat-nota">Lista montada com publicações da Embrapa (a fonte de cada cultura aparece na lista dela). Confira com o agrônomo antes de definir os limites.</div></div>';
  if ($('#sh').classList.contains('open')) { sheetTroca('sh', html); entra($('#ctl')); } else sheet('sh', html);
}
function catCultura(nome) {
  const c = Catalogo.cultura(nome); if (!c) return; CT.cult = c.nome; CT.sel = new Set(c.pragas.map((q, k) => k).filter(k => !Catalogo.jaTem(D.pragas, c.pragas[k], c.nome)));
  const porCat = {}; c.pragas.forEach((q, k) => (porCat[q.categoria] = porCat[q.categoria] || []).push(k));
  const lista = ['Inseto', 'Ácaro', 'Nematoide', 'Doença', 'Inimigo natural'].filter(t => porCat[t]).map(t => catGrupo(t === 'Inseto' ? 'Insetos' : t === 'Ácaro' ? 'Ácaros' : t === 'Doença' ? 'Doenças' : t === 'Nematoide' ? 'Nematoides' : 'Inimigos naturais', porCat[t].map(k => catItem(c, k)))).join('');
  sheetTroca('sh', '<div class="top"><button class="ib" data-act="catAbre" aria-label="Voltar">' + ico('voltar') + '</button><h1>' + esc(c.nome) + '<small>' + (Catalogo.geral(c) ? 'Valem para todas as culturas' : 'Toque para marcar ou desmarcar') + '</small></h1></div><div class="lista" id="cti">' + lista +
    '<div class="cat-nota">Entram com um indicador de presença e sem limite: são contadas na visita, mas não pintam o mapa até você pôr Controle e Dano. Fonte: <a href="' + esc(c.fonte.url) + '" target="_blank" rel="noopener">' + esc(c.fonte.titulo) + '</a>.</div></div>' +
    '<div class="rodape"><button class="btn" data-act="catTodas" id="ct-td"></button><button class="btn pr" data-act="catAdd" id="ct-ad"></button></div>');
  entra($('#cti')); catRodape();
}
function catItem(c, k) {
  const q = c.pragas[k], ja = Catalogo.jaTem(D.pragas, q, c.nome), on = CT.sel.has(k), ex = !ja && Catalogo.acha(D.pragas, q);
  return '<button class="row cat-it' + (ja ? ' ja' : '') + '" data-act="catTg" data-v="' + k + '"' + (ja ? ' aria-disabled="true"' : ' aria-pressed="' + on + '"') + '><i class="ck' + (on || ja ? ' on' : '') + '">' + ico('check') + '</i><div class="g"><b>' + esc(q.nome) + '</b><small><i>' + esc(q.cientifico) + '</i>' +
    (ja ? ' · já no cadastro' : ex ? ' · já cadastrada, entra nesta cultura' : '') + '</small></div></button>';
}
function catRodape() {
  const c = Catalogo.cultura(CT.cult), livres = c ? c.pragas.map((q, k) => k).filter(k => !Catalogo.jaTem(D.pragas, c.pragas[k], c.nome)) : [], n = CT.sel.size, td = $('#ct-td'), ad = $('#ct-ad');
  if (td) { td.textContent = livres.length && n === livres.length ? 'Desmarcar todas' : 'Marcar todas'; td.classList.toggle('des', !livres.length); }
  if (ad) { ad.innerHTML = ico('mais') + (n ? 'Adicionar ' + n + (n === 1 ? ' praga' : ' pragas') : 'Nada marcado'); ad.classList.toggle('des', !n); }
}
function catTroca(k) {
  const c = Catalogo.cultura(CT.cult); if (!c || Catalogo.jaTem(D.pragas, c.pragas[k], c.nome)) return;
  if (CT.sel.has(k)) CT.sel.delete(k); else CT.sel.add(k);
  const b = $$('#cti .cat-it').find(x => x.dataset.v === String(k)); if (b) { const on = CT.sel.has(k); b.setAttribute('aria-pressed', on); b.querySelector('.ck').classList.toggle('on', on); }
  catRodape();
}
function catTodas() {
  const c = Catalogo.cultura(CT.cult); if (!c) return; const livres = c.pragas.map((q, k) => k).filter(k => !Catalogo.jaTem(D.pragas, c.pragas[k], c.nome));
  const todas = livres.length && CT.sel.size === livres.length; CT.sel = new Set(todas ? [] : livres);
  $$('#cti .cat-it').forEach(b => { if (b.classList.contains('ja')) return; const on = CT.sel.has(+b.dataset.v); b.setAttribute('aria-pressed', on); b.querySelector('.ck').classList.toggle('on', on); });
  catRodape();
}
/* entra no cadastro: praga nova com a cultura; praga que já existe (mesmo nome) ganha a cultura na lista dela.
   Praga que já vale para todas as culturas fica como está. "Todas as culturas" e "Inimigos naturais" entram sem cultura. */
function catAdiciona() {
  const c = Catalogo.cultura(CT.cult); if (!c || !CT.sel.size || !$('#sh').classList.contains('open')) return; const geral = Catalogo.geral(c); let novas = 0, ligadas = 0;
  [...CT.sel].sort((a, b) => a - b).forEach(k => { const q = c.pragas[k], ex = Catalogo.acha(D.pragas, q);
    if (ex) { if (!geral && (ex.culturas || []).length && !Catalogo.daCultura(ex, c.nome)) { DB.col('pragas').update(ex.id, { culturas: ex.culturas.concat([c.nome]) }, 'Praga ' + ex.nome); ligadas++; } return; }
    const id = DB.novoId(); DB.col('pragas').set(id, { nome: q.nome, cientifico: q.cientifico, categoria: q.categoria, culturas: geral ? [] : [c.nome], indicadores: [Catalogo.indicadorPadrao(id, q.categoria)], origem: 'catalogo', fonte: { titulo: c.fonte.titulo, url: c.fonte.url } }, 'Praga ' + q.nome); novas++; });
  CT.sel = new Set(); voltar(); toast([novas ? novas + (novas === 1 ? ' praga cadastrada' : ' pragas cadastradas') : '', ligadas ? ligadas + (ligadas === 1 ? ' praga ligada' : ' pragas ligadas') + ' a ' + c.nome : ''].filter(Boolean).join(' e ') || 'Nada mudou');
  setTimeout(() => { prgFiltroRefaz(); prgRefaz(); }, 60);
}
/* busca e foto: ligados quando a tela abre (o filtro é refeito ao mudar o cadastro) */
function prgBuscaLiga() { const b = $('#prg-b'); if (b) b.oninput = () => { PRG.busca = b.value; prgRefaz(); }; }
function prgFiltroRefaz() { const f = $('#pfl'); if (f) { f.innerHTML = prgFiltroHTML(); prgBuscaLiga(); } }
I.prg = () => {
  prgBuscaLiga(); const f = $('#prg-ft'); if (f) f.onchange = () => prgFotoEscolhida(f.files && f.files[0]);
  const im = $('#imp-arq'); if (im) im.onchange = () => impEscolhido(im.files && im.files[0]); /* v0.6.14 · ITEM 386 */
};

