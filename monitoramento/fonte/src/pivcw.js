/* ===== pivcw.js ===== */
/* Monitoramento · pivcw.js — v0.7.5 · o pivô das áreas que vêm do Cwork. Prefixo: pc.
   v0.7.5 (com o Cwork v0.6.71; questionário de 03/12 10:3x, todas as recomendadas): a ligação parte↔talhão vai para a nuvem.
   O pivô novo grava `partes [{k, rumo0, rumo1, tal}]` (tal = id do talhão do Cwork, '' em pousio); o Ligar grava o tal da parte
   no pivô (só o Líder ou o Administrador gravam pivô); o talhão que o Cwork cadastrou com `monParte {pivoId, k}` (pergunta "Já
   está desenhado no Monitoramento?") e o talhão que outro aparelho ligou ganham o desenho sozinhos (pcAutoLiga), sem
   escrever por cima de um desenho feito à mão. A porta versão 3 traz `irPara` (abre Cadastros no Cwork) e `alvo` (o Cwork pede
   para abrir um talhão aqui: pcAlvo).
   v0.7.4 (relato do dono, 02/12 06:35: "só tenho 2 talhões plantados … um quadrante são 4 partes, 2 plantadas e 2 em pousio que nem estão
   cadastradas no Cwork"): o pivô aceita de 1 a 12 partes (+/−), com ou sem talhão do Cwork. Parte sem talhão = "Em pousio (sem talhão no
   Cwork)": só no desenho do pivô (documento `pivos`, campo semTalhao), em cinza, fora das listas de monitorar; o Monitoramento não cadastra
   talhão (isso é do Cwork, Coletas › Cadastros); depois a parte se liga a um talhão do Cwork, em Talhões (pcLigarAbre, pcLigarEscolhe e pcLigarOk).
   Relato do dono (02/12/2026 03:38): "não estou conseguindo cadastrar o pivô das áreas que vieram do Cwork". Causa: dentro do
   Cwork o "Novo pivô" sumia do Mais (v0.7.0) e, ao salvar, cada parte virava um talhão NOVO, que o Cwork recusa (talhão novo só se
   cadastra no Cwork), e mesmo assim a tela dizia "Pivô salvo".
   Questionário de 02/12 03:4x: cada parte é LIGADA a um talhão que já existe no Cwork, escolhido numa lista (janela retrátil) com os
   talhões daquele pivô; o Monitoramento grava nele só o desenho (geo*, pivoGeo). Código, cultura e hectares vêm do Cwork e só mudam
   lá. (v0.7.3 não deixava salvar parte sem talhão; a v0.7.4 deixa, como pousio, desde que ao menos uma parte tenha talhão.)
   Vale dentro do Cwork (Mon.ponte) e só para o pivô novo; editar e dividir um pivô continuam fora do Cwork, como na v0.7.0. */
const pcLiga = () => !!Mon.ponte && !PF.id;
const pcNorm = s => String(s || '').trim().toUpperCase();
/* os talhões ativos do Cwork de um pivô, na ordem do código */
const pcTalhoes = nome => D.talhoes.filter(t => t.doCwork && t.ativo !== false && pcNorm(t.pivo) && pcNorm(t.pivo) === pcNorm(nome)).sort((a, b) => String(a.codigo).localeCompare(String(b.codigo), 'pt-BR', { numeric: true }));
/* os pivôs anotados no Cwork que ainda não estão no mapa (nenhum pivô do Monitoramento com o mesmo nome) */
const pcPivos = () => { const ja = {}; D.pivos.forEach(p => { ja[pcNorm(p.nome)] = 1; }); const n = {}; D.talhoes.forEach(t => { const k = pcNorm(t.pivo); if (t.doCwork && t.ativo !== false && k && !ja[k]) n[k] = 1; }); return Object.keys(n).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })); };
const pcTal = id => D.talhoes.find(t => t.id === id) || null;
/* revisor 2: talhão desenhado como parte de um pivô que não chegou a existir (a nuvem recusou depois): pode ser ligado de novo */
const pcSolto = t => !!(t && t.pivoGeo && t.pivoGeo.pivoId && !D.pivos.some(p => p.id === t.pivoGeo.pivoId));
const pcCod = k => { const t = pcTal((PF.pt[k] || {}).tal); return t ? String(t.codigo || '') : ''; };
/* etapa 1: o nome do pivô é escolhido numa lista (não se digita) */
function pcNomeHTML() {
  const l = pcPivos();
  if (!l.length && !PF.nome) return '<div class="aviso C">Nenhum pivô do Cwork falta pôr no mapa. O pivô de cada talhão se anota no Cwork, em Coletas › Cadastros.</div>';
  const it = [['', 'Escolha o pivô']].concat((PF.nome && l.indexOf(PF.nome) < 0 ? [PF.nome] : []).concat(l).map(n => [n, n + ' · ' + plural(pcTalhoes(n).length, 'talhão', 'talhões')]));
  return '<div class="fld" style="flex:1"><span>Pivô do Cwork</span>' + ddHTML('pfpv', '', it, PF.nome || '', { aria: 'Pivô do Cwork' }) + '</div>';
}
/* escolher o pivô: as partes vêm com os talhões dele (um por parte, na ordem do código) */
function pcEscolhePivo(nome) {
  PF.nome = pcNorm(nome); const l = PF.nome ? pcTalhoes(PF.nome) : [];
  PF.n = Math.max(1, Math.min(PF_MAX, l.length || 1)); PF.cortes = cortesIguais(PF.n); PF.pt = []; pfPtAjusta(); PF.pt.forEach((pt, k) => { pt.tal = l[k] ? l[k].id : ''; });
  PF.tentou = false; PF.giro = 0; afZera(); pfCorpo(); /* v0.7.23: outro pivô começa sem giro e sem escolha */
}
/* etapa 2: em cada parte, a lista dos talhões do pivô; ao lado, a cultura e os hectares do Cwork (só para ler).
   v0.7.4: a primeira opção é "Em pousio (sem talhão no Cwork)": a parte fica só no desenho. */
const PC_SEM = 'Em pousio'; /* o texto inteiro, "Em pousio (sem talhão no Cwork)", fica na linha ao lado (a lista fechada é estreita no celular) */
const pcInfo = k => { const t = pcTal((PF.pt[k] || {}).tal); return t ? esc(capital(String(t.cultura || '').toLowerCase()) || 'Sem cultura') + ' · ' + (+t.hectares > 0 ? virg(+t.hectares) + ' ha' : 'sem hectares') : 'Em pousio (sem talhão no Cwork): só no desenho do pivô'; };
const pcTemSem = () => PF.pt.some(x => !x.tal);
/* v0.7.4: se o Cwork oferecer a função irPara na porta (Cwork v0.6.71), o aviso ganha o botão que leva a Coletas › Cadastros; sem ela, só o caminho escrito */
const pcPorta = () => (Mon.op && Mon.op.ponte) || null;
const pcPodeIr = () => { const pc = pcPorta(); return !!(pc && typeof pc.irPara === 'function'); };
const pcIrBotao = pivo => pcPodeIr() ? '<button class="btn" data-act="pcIr" data-v="' + esc(pivo) + '" style="margin-top:8px">' + ico('dir') + 'Abrir Cadastros no Cwork</button>' : '';
function pcIr(v) { const a = /^sem:/.test(v) ? (D.pousio || []).find(x => x.id === v) : null; const d = a ? { pivo: a.pivo, pivoId: a.pivoId, k: +v.split(':').pop() } : { pivo: v }; try { pcPorta().irPara('cadastros', d); } catch (e) { toast('Não consegui abrir o Cwork daqui. Abra Coletas › Cadastros por lá.'); } }
const pcAvisoHTML = () => '<div class="aviso C" id="pf-cw"' + (pcTemSem() ? '' : ' hidden') + '>O Monitoramento não cadastra talhão. A parte em pousio fica só no desenho do pivô (em cinza no mapa, depois de salvar). Depois de salvar o pivô, cadastre o talhão no Cwork (Coletas › Cadastros › Novo talhão) e escolha a parte em "Já está desenhado no Monitoramento?": ele ganha o lugar sozinho.' + pcIrBotao(PF.nome) + '</div>';
/* talhões do pivô, ainda sem lugar no mapa, que nenhuma parte escolheu: ficam sem lugar até serem ligados (aviso, não impede salvar) */
const pcFora = () => { const us = {}; PF.pt.slice(0, PF.n).forEach(x => { if (x.tal) us[x.tal] = 1; }); return pcTalhoes(PF.nome).filter(t => !us[t.id] && (!t.geo || pcSolto(t))); };
const pcForaHTML = () => { const f = pcFora(); return '<div class="aviso C" id="pf-fora"' + (f.length ? '' : ' hidden') + '>' + (f.length ? f.map(t => esc(t.codigo)).join(', ') + (f.length > 1 ? ' não estão em nenhuma parte e ficam' : ' não está em nenhuma parte e fica') + ' sem lugar no mapa até ' + (f.length > 1 ? 'serem ligados' : 'ser ligado') + '. Aumente o número de partes ou escolha em outra parte.' : '') + '</div>'; };
function pcAtualizaFora() { const e = $('#pf-fora'); if (!e) return; e.outerHTML = pcForaHTML(); }
function pcPartesHTML() {
  const l = pcTalhoes(PF.nome), it = [['', PC_SEM]].concat(l.map(t => [t.id, t.codigo]));
  return '<div class="pf-pts" role="group" aria-label="Partes do pivô"><div class="pf-pt pf-pc pf-cab"><span>Talhão do Cwork</span><span>Cultura e hectares (do Cwork)</span></div>' +
    PF.pt.map((pt, k) => '<div class="pf-pt pf-pc">' + ddHTML('pftal' + k, '', it, pt.tal || '', { aria: 'Talhão da parte ' + (k + 1) }) + '<small class="pf-inf" id="pf-inf' + k + '">' + pcInfo(k) + '</small></div>').join('') + '</div>' +
    pcAvisoHTML() + pcForaHTML() + (l.length ? '' : '<div class="aviso D">O ' + esc(PF.nome) + ' não tem talhão ativo no Cwork.</div>');
}
function pcTalEscolhe(k, v) { const pt = PF.pt[k]; if (!pt) return; pt.tal = v || ''; PF.tentou = false; const i = $('#pf-inf' + k); if (i) i.innerHTML = pcInfo(k); const av = $('#pf-cw'); if (av) av.hidden = !pcTemSem(); pcAtualizaFora(); prevPiv(); }
/* v0.7.4: ao diminuir o número de partes, avisa que talhões escolhidos nas partes que saíram voltaram para fora */
function pcSaiu(n1) { const c = PF.pt.slice(n1, PF.n).filter(x => x.tal).map(x => (pcTal(x.tal) || {}).codigo).filter(Boolean); return c.length ? 'Saiu a parte com o ' + c.join(', ') + '. Escolha-o de novo em outra parte, se quiser.' : ''; }
/* o que falta: ao menos uma parte com talhão do Cwork; os talhões escolhidos não se repetem e ainda estão sem lugar no mapa (parte em pousio é livre) */
function pcFalta() {
  if (!PF.pt.slice(0, PF.n).some(x => x.tal)) return { k: 0, campo: 'tal', txt: 'Escolha pelo menos um talhão do Cwork para o ' + PF.nome + '. Se ele não está na lista, cadastre primeiro no Cwork, em Coletas › Cadastros, com o pivô ' + PF.nome + '.' };
  for (let k = 0; k < PF.n; k++) {
    const id = (PF.pt[k] || {}).tal; if (!id) continue; const t = pcTal(id);
    if (!t) return { k, campo: 'tal', txt: 'O talhão da parte ' + (k + 1) + ' não está mais no Cwork. Escolha de novo.' };
    if (PF.pt.some((x, j) => j < k && x.tal === id)) return { k, campo: 'tal', txt: 'O ' + t.codigo + ' está em duas partes.' };
    if (t.geo && !pcSolto(t)) return { k, campo: 'tal', txt: 'O ' + t.codigo + ' já tem lugar no mapa. Para mudar, abra o próprio talhão em Talhões.' };
  }
  return null;
}
/* salvar: primeiro o pivô (na nuvem do Monitoramento); se a nuvem recusar, nada é gravado nos talhões e a tela continua.
   Sem resposta em 6 s (sem sinal), segue: o pivô fica esperando a internet e os desenhos ficam no celular, como sempre. */
async function pcSalva() {
  if (PF.salvando) return; const f = pcFalta(); if (f) { PF.tentou = true; desenhaKvPiv(); return; }
  PF.salvando = true; const b = $('#pf-sv'); if (b) { b.classList.add('des'); b.lastChild.textContent = 'Salvando'; }
  const volta = txt => { PF.salvando = false; if (b) { b.classList.remove('des'); b.lastChild.textContent = 'Salvar pivô'; } const av = $('#pf-av'); if (av) { av.innerHTML = '<div class="aviso D">' + esc(txt) + '</div>'; entra(av.firstChild); } };
  const cen = [+PF.cen[0].toFixed(6), +PF.cen[1].toFixed(6)], partes = partesPF(cen, 6), id = DB.novoId(), agora = new Date().toISOString(), quem = usuario();
  const sem = []; PF.pt.slice(0, PF.n).forEach((x, k) => { if (!x.tal) sem.push({ k, rumo0: Math.round(partes[k].rumo0 * 10) / 10, rumo1: Math.round(partes[k].rumo1 * 10) / 10 }); }); /* v0.7.4: a parte sem talhão só existe no desenho do pivô */
  const cult = (PF.pt.map(x => pcTal(x.tal)).find(t => t && pcNorm(t.cultura) !== POUSIO) || {}).cultura || ''; /* revisor 13 */
  const nome = PF.nome, pv = Promise.resolve(DB.col('pivos').set(id, { nome: PF.nome, centro: cen, raioM: PF.raio, n: PF.n, cultura: cult, semTalhao: sem, partes: PF.pt.slice(0, PF.n).map((x, k) => ({ k, rumo0: Math.round(partes[k].rumo0 * 10) / 10, rumo1: Math.round(partes[k].rumo1 * 10) / 10, tal: x.tal || '' })), criadoEm: agora, criadoPor: quem }, 'Pivô ' + PF.nome));
  const r = await Promise.race([pv.then(() => 'ok', e => e || new Error('recusou')), new Promise(ok => setTimeout(() => ok('espera'), 6000))]);
  if (r === 'espera') pv.catch(e => { const c = (e && e.code) || ''; toast('A nuvem recusou o pivô ' + nome + (c === 'permission-denied' ? ' (falta colar as regras no Firebase)' : '') + '. Os talhões ficaram com o desenho; depois de resolver, faça o pivô de novo em Mais › Novo pivô.'); }); /* revisor 2 */
  if (r !== 'ok' && r !== 'espera') { const c = (r && r.code) || ''; volta(c === 'permission-denied' ? 'A nuvem recusou o pivô: falta colar as regras do Monitoramento no Firebase. Nada foi salvo.' : c === 'so-lider' ? NV_SO_LIDER_TXT + '.' : 'O pivô não foi salvo: ' + ((r && r.message) || 'tente de novo') + '.'); return; }
  let falhou = 0;
  const pts = PF.pt.slice(0, PF.n);
  for (let k = 0; k < partes.length; k++) {
    if (!pts[k].tal) continue; /* v0.7.4: parte em pousio sem talhão: nada a gravar no Cwork */
    const s = partes[k], poly = s.poly.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]);
    try { await DB.col('talhoes').update(pts[k].tal, { geo: Geo.codifica(poly), geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: quem, geoP: 6, pivoGeo: { pivoId: id, rumo0: Math.round(s.rumo0 * 10) / 10, rumo1: Math.round(s.rumo1 * 10) / 10 } }, 'Lugar do ' + ((pcTal(pts[k].tal) || {}).codigo || '')); } catch (e) { falhou++; }
  }
  PF.salvando = false; const top = S.stack[S.stack.length - 1]; if (top && top.t === 'piv') { S.stack.pop(); mostrar(-1); } /* revisor 1: se a pessoa já saiu, não volta outra tela */
  const nl = pts.filter(x => x.tal).length;
  toast(falhou ? 'Pivô ' + nome + ' salvo, mas ' + plural(falhou, 'talhão ficou', 'talhões ficaram') + ' sem o desenho. Abra cada um em Talhões e marque o lugar como parte do ' + nome : 'Pivô ' + nome + ' salvo: ' + plural(nl, 'talhão ganhou', 'talhões ganharam') + ' o lugar no mapa' + (sem.length ? ' e ' + plural(sem.length, 'parte ficou', 'partes ficaram') + ' em pousio, sem talhão' : '') + (r === 'espera' ? ' (o pivô sobe para a nuvem quando houver internet)' : ''));
}

/* v0.7.4 · as partes do pivô sem talhão no Cwork viram "áreas de pousio" no desenho (cinza, fora das listas de monitorar).
   Uma parte deixa de ser "sem talhão" quando algum talhão (mesmo desativado) ganha o desenho dela (pivoGeo com o mesmo pivô e ângulo, comparado em círculo: 359,9 e 0 são o mesmo corte). */
const pcMesmoCorte = (a, b) => (d => Math.min(d, 360 - d) < 0.2)(Math.abs(a - b) % 360);
/* v0.7.5: as partes que o pivô conhece na nuvem: `partes` (pivô feito na v0.7.5 em diante, todas) ou `semTalhao` (v0.7.4, só as de pousio) */
const pcPartesPivo = p => (Array.isArray(p && p.partes) ? p.partes : Array.isArray(p && p.semTalhao) ? p.semTalhao : []).filter(x => x && x.rumo0 != null && x.rumo1 != null);
/* ligada: a nuvem diz qual talhão (tal), o Cwork cadastrou um talhão para ela (monParte) ou um talhão deste aparelho tem o desenho dela */
const pcLigada = (p, x) => !!(x.tal && pcTal(x.tal)) || D.talhoes.some(t => (t.monParte && t.monParte.pivoId === p.id && +t.monParte.k === +x.k && (!t.geo || t.geoFonte === 'pivo')) || /* revisor D: com desenho à mão, a parte continua cinza */ (t.pivoGeo && t.pivoGeo.pivoId === p.id && pcMesmoCorte(t.pivoGeo.rumo0, x.rumo0)));
function areasSemTalhao() {
  const r = [];
  (D.pivos || []).forEach(p => {
    const R = +(p.raioM || p.raio) || 0; if (!p.centro || !(R > 0)) return;
    pcPartesPivo(p).forEach(x => {
      if (pcLigada(p, x)) return;
      const poly = Geo.setor(p.centro, R, x.rumo0, x.rumo1, 6);
      r.push({ id: 'sem:' + p.id + ':' + x.k, nome: p.nome + ' · parte ' + (x.k + 1), tipo: 'setor', pivoId: p.id, rumo0: x.rumo0, rumo1: x.rumo1, poly, aneis: [poly], ha: 0, haDig: 0, haDesenho: 0, util: null, semCult: null, ruas: [], hectares: 0,
        cultura: 'Pousio', variedade: '', metodologia: 'padrao', prazoDias: 7, fazenda: '', pivo: p.nome, encerrado: true, pousio: true, semTalhao: true });
    });
  });
  return r;
}
const pcPousioTodo = () => areasPousio(D.talhoes).concat(areasSemTalhao());
/* o dono cadastrou o talhão no Cwork: ligar a parte a ele (grava só o desenho, como pcSalva) */
const PCL = { id: '', tal: '' };
/* os talhões ativos do pivô que ainda estão sem lugar no mapa (ou com lugar solto, de um pivô que não existe) */
const pcCandidatos = a => { const p = pivo(a.pivoId); return p ? pcTalhoes(p.nome).filter(t => !t.geo || pcSolto(t)) : []; };
function pcLigarAbre(id) {
  if (typeof desPode === 'function' && !desPode()) { toast(DES_SO_LIDER); return; } /* v0.7.7 · revisor: tocar na área em pousio no mapa também chegava aqui */
  const a = (D.pousio || []).find(x => x.id === id && x.semTalhao); if (!a) return;
  const l = pcCandidatos(a); PCL.id = id; PCL.tal = l.length === 1 ? l[0].id : ''; /* só um candidato: já vem escolhido; vários: a pessoa escolhe */
  const corpo = l.length
    ? '<p class="dica">' + esc(a.nome) + ' está em pousio, só no desenho. Escolha o talhão do Cwork que fica com este lugar no mapa.</p>' + ddHTML('psl', 'Talhão do Cwork', (l.length > 1 ? [['', 'Escolha o talhão']] : []).concat(l.map(t => [t.id, t.codigo])), PCL.tal, { aria: 'Talhão do Cwork' }) + '<p class="dica" id="psl-inf">' + pcInfoTal(PCL.tal) + '</p>'
    : '<div class="aviso C">Nenhum talhão do ' + esc(a.pivo) + ' no Cwork está esperando lugar no mapa. Cadastre no Cwork, em Coletas › Cadastros › Novo talhão, e escolha ' + esc(a.nome) + ' em "Já está desenhado no Monitoramento?": o talhão novo ganha este lugar sozinho.' + pcIrBotao(a.id) + '</div>';
  sheet('gsh2', '<div class="grip"></div><div class="sh-h"><h2>Ligar a um talhão do Cwork</h2></div><div class="sh-b" style="display:flex;flex-direction:column;gap:12px">' + corpo + '</div><div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">' + (l.length ? 'Cancelar' : 'Fechar') + '</button>' + (l.length ? '<button class="btn pr" data-act="psLiga">' + ico('check') + 'Ligar</button>' : '') + '</div></div>');
}
const pcInfoTal = id => { const t = pcTal(id); return t ? esc(capital(String(t.cultura || '').toLowerCase()) || 'Sem cultura') + ' · ' + (+t.hectares > 0 ? virg(+t.hectares) + ' ha' : 'sem hectares') + ' (do Cwork)' : ''; };
function pcLigarEscolhe(v) { PCL.tal = v; const i = $('#psl-inf'); if (i) i.innerHTML = pcInfoTal(v); }
async function pcLigarOk() {
  if (!PCL.tal) { toast('Escolha o talhão do Cwork.'); return; }
  const a = (D.pousio || []).find(x => x.id === PCL.id && x.semTalhao), t = pcTal(PCL.tal), p = a && pivo(a.pivoId); if (!a || !t || !p) { voltar(); return; }
  if (!pcCandidatos(a).some(c => c.id === t.id)) { voltar(); toast('O ' + t.codigo + ' já tem lugar no mapa. Abra a parte de novo.'); return; } /* ficou ligado em outro lugar enquanto a janela estava aberta */
  const poly = Geo.setor(p.centro, +(p.raioM || p.raio), a.rumo0, a.rumo1, 6).map(q => [+q[0].toFixed(6), +q[1].toFixed(6)]), agora = new Date().toISOString();
  voltar();
  try { await DB.col('talhoes').update(t.id, { geo: Geo.codifica(poly), geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: usuario(), geoP: 6, pivoGeo: { pivoId: p.id, rumo0: a.rumo0, rumo1: a.rumo1 } }, 'Lugar do ' + t.codigo); }
  catch (e) { toast('Não deu para ligar ao ' + t.codigo + ': ' + ((e && e.message) || 'tente de novo')); return; }
  const parte = a.nome.replace(/^.* · /, ''), k = +a.id.split(':').pop();
  /* v0.7.5: a ligação vai para a nuvem (outros aparelhos e o Cwork ficam sabendo); só o Líder ou o Administrador gravam pivô */
  if (!Mon.nuvem || !Mon.lider) { toast(t.codigo + ' ganhou o lugar da ' + parte + ' neste aparelho. ' + (Mon.nuvem ? 'Só o Líder ou o Administrador gravam a ligação na nuvem: em outro aparelho a parte ainda aparece sem talhão.' : '')); return; }
  try { let fresco = null; try { fresco = await DB.col('pivos').get(p.id); } catch (e) {} /* revisor A: lê o pivô de novo na nuvem antes de regravar a lista (outra ligação pode ter chegado) */
    await DB.col('pivos').update(p.id, { partes: pcPartesComTal(fresco || p, k, t.id) }, 'Ligação da ' + parte + ' do ' + p.nome); toast(t.codigo + ' ganhou o lugar da ' + parte + ' no mapa'); }
  catch (e) { toast(t.codigo + ' ganhou o lugar da ' + parte + ' neste aparelho, mas a nuvem recusou a ligação' + (((e && e.code) || '') === 'permission-denied' ? ' (falta colar as regras no Firebase)' : '') + '.'); }
}
/* v0.7.5: a lista de partes do pivô com o talhão da parte k marcado (o pivô da v0.7.4 só conhecia as partes em pousio) */
const pcPartesComTal = (p, k, tal) => pcPartesPivo(p).map(x => ({ k: +x.k, rumo0: x.rumo0, rumo1: x.rumo1, tal: +x.k === +k ? tal : (x.tal || '') }));
/* v0.7.5 · ligar sozinho: talhão sem desenho (ou com desenho solto, de um pivô que não existe) que o Cwork cadastrou para uma parte
   (monParte) ou que outro aparelho ligou (partes[].tal) ganha o desenho da parte. Nunca escreve por cima de desenho feito à mão. */
const PCA = { rodando: false, tentou: {} };
function pcAutoAlvos() {
  const r = [];
  D.talhoes.forEach(t => {
    if (t.geo && !(pcSolto(t) && t.geoFonte === 'pivo')) return; /* revisor C: desenho à mão nunca é trocado, nem com um pivoGeo antigo */
    let p = null, x = null;
    if (t.monParte && t.monParte.pivoId) { p = pivo(t.monParte.pivoId); x = p && pcPartesPivo(p).find(y => +y.k === +t.monParte.k); }
    if (!x) (D.pivos || []).some(q => { const y = pcPartesPivo(q).find(z => z.tal === t.id); if (y) { p = q; x = y; } return !!y; });
    const ocupada = p && x && D.talhoes.some(o => o.id !== t.id && o.geo && o.pivoGeo && o.pivoGeo.pivoId === p.id && pcMesmoCorte(o.pivoGeo.rumo0, x.rumo0)); /* revisor B: a parte já tem outro talhão neste aparelho: não sobrepõe */
    if (p && x && !ocupada && p.centro && +(p.raioM || p.raio) > 0 && !PCA.tentou[t.id + '|' + p.id + '|' + x.k]) r.push({ t, p, x });
  });
  return r;
}
function pcAutoLiga() {
  if (!Mon.ponte || PCA.rodando) return; const l = pcAutoAlvos(); if (!l.length) return;
  PCA.rodando = true; const agora = new Date().toISOString();
  (async () => {
    let n = 0;
    for (const { t, p, x } of l) {
      PCA.tentou[t.id + '|' + p.id + '|' + x.k] = 1; /* uma tentativa por talhão e parte nesta abertura (sem voltas sem fim) */
      const poly = Geo.setor(p.centro, +(p.raioM || p.raio), x.rumo0, x.rumo1, 6).map(q => [+q[0].toFixed(6), +q[1].toFixed(6)]);
      try { await DB.col('talhoes').update(t.id, { geo: Geo.codifica(poly), geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: usuario() || 'Cwork', geoP: 6, pivoGeo: { pivoId: p.id, rumo0: x.rumo0, rumo1: x.rumo1 } }, 'Lugar do ' + t.codigo); n++; }
      catch (e) { console.warn('ligar sozinho', t.codigo, e); }
    }
    PCA.rodando = false;
    if (n) toast(n === 1 ? l[0].t.codigo + ' ganhou sozinho o lugar da parte ' + (+l[0].x.k + 1) + ' do ' + l[0].p.nome + ' no mapa' : plural(n, 'talhão ganhou', 'talhões ganharam') + ' sozinhos o lugar das partes dos pivôs');
    if (pcAutoAlvos().length) pcAutoLiga();
  })();
}
/* v0.7.5 · o Cwork pediu para abrir um talhão (ícone com a forma, no Cadastro de talhões do Cwork) */
function pcAlvo(a) {
  const id = a && a.talhao; if (!id) return;
  const vai = (n) => {
    const t = D.talhoes.find(x => x.id === id);
    if (!t) { if (n < 20) setTimeout(() => vai(n + 1), 500); else toast('Este talhão ainda não chegou do Cwork. Confira a internet.'); return; }
    /* revisor F: janela aberta com algo digitado não fecha sem a pessoa */
    if ([...document.querySelectorAll('.open input, .open textarea')].some(e => e.type !== 'checkbox' && e.type !== 'radio' && e.type !== 'hidden' && String(e.value || '').trim())) { toast('Termine ou feche a janela aberta e toque de novo no ícone do talhão no Cwork.'); return; }
    while (layers.length) layers.pop()(); /* fecha gavetas e listas abertas; as telas de baixo continuam na pilha (o Voltar volta para elas) */
    if (S.stack.length > 1 && (S.stack[S.stack.length - 1].t === 'talDet' || S.stack[S.stack.length - 1].t === 'pontos')) { S.stack.pop(); if (!a.pontos) mostrar(-1); } /* revisor H: pedidos seguidos não empilham detalhes (v0.7.14: nem os pontos de coleta; indo para outros pontos, não desenha a tela de baixo no meio: o mapa dela pegaria o lugar do novo) */
    const top = S.stack[S.stack.length - 1];
    /* v0.7.14: a programação de coleta do Cwork pediu os pontos de coleta deste talhão */
    if (a.pontos && typeof a.pontos === 'object') { const q = a.pontos; if (!t.geo) { go('talDet', { id }); toast('Este talhão ainda não tem o desenho no mapa: os pontos de coleta precisam dele.'); return; }
      go('pontos', { id, n: Math.max(1, Math.min(300, Math.round(+q.n || 0))) || 1, prog: String(q.prog || '').slice(0, 80), rot: String(q.rot || '').slice(0, 40), corte: String(q.corte || '').slice(0, 30), antes: (Array.isArray(q.antes) ? q.antes : []).slice(0, 8).map(x => String(x).slice(0, 80)),
        /* v0.7.20: as outras áreas programadas (Cwork v0.6.83), para a folha impressa */
        outras: (Array.isArray(q.outras) ? q.outras : []).slice(0, 80).filter(x => x && x.id).map(x => ({ id: String(x.id).slice(0, 80), n: Math.max(1, Math.min(300, Math.round(+x.n || 0))) || 1, prog: String(x.prog || '').slice(0, 80), antes: (Array.isArray(x.antes) ? x.antes : []).slice(0, 8).map(y => String(y).slice(0, 80)) })) }); return; }
    if (!t.geo) { go('talDet', { id }); return; }
    if (!top || top.t !== 'tals') go('tals', { sel: id });
    setTimeout(() => { try { talEscolhe(id, true); } catch (e) {} }, 400);
  };
  vai(0);
}
function pcOuveAlvo() { const pc = pcPorta(); if (!pc || typeof pc.alvo !== 'function') return; try { const off = pc.alvo(a => { try { pcAlvo(a); } catch (e) { console.warn('alvo', e); } }); window.addEventListener('pagehide', () => { try { if (typeof off === 'function') off(); } catch (e) {} }); } catch (e) { console.warn('alvo', e); } }

