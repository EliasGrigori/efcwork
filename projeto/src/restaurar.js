/* EFCwork · restaurar.js — Administração › Backup › "Restaurar um backup" (v0.6.60). Prefixo: rs.
   Pedido do Elias (30/11/2026): um campo para anexar o backup (do EFCwork ou do EFClaudian) e pôr os dados de volta.
   Decisões (questionário): só o Principal; duas senhas (a de login: ao abrir e logo antes de gravar); NÃO altera o que já existe (só acrescenta o que falta
   e lista os conflitos); o Principal escolhe as áreas (Pessoas e as fotos vêm desligadas); prévia antes de gravar; arquivo de segurança baixado antes;
   Desfazer por 48 h NESTE aparelho (a lista do que entrou fica no IndexedDB); assinatura (SHA-256) nos backups novos.
   A auditoria (sv2_audit) NÃO é restaurada. Cada registro restaurado leva restauradoPor/restauradoEm/restauradoLote: as regras [R9] só deixam criar e
   apagar (48 h) com essa marca. Sem as regras novas o Firebase nega e o app diz isso, sem quebrar. Um único conferidor (rsValida) decide se o arquivo serve. */
const RS_TENT = 3, RS_TRAVA = 5 * 60e3, RS_ABERTO = 10 * 60e3, RS_LOTE = 10, RS_LOTE_BYTES = 6e6, RS_MAX_ARQ = 100 * 1048576, RS_DESFAZ = 48 * 3600e3, RS_DOC_MAX = 1040000;
const RS_NOMES = { sv2_users: 'Pessoas e permissões', sv2_notifs: 'Avisos', sv2_aprov: 'Aprovações', sv2_chat: 'Conversas', sv2_cfg: 'Configurações', sv2_docs: 'Controle de documentos', sv2_coletas: 'Coletas de campo', sv2_aguacol: 'Coletas de água', sv2_talhoes: 'Talhões',
  sv2_alm_itens: 'Almoxarifado · materiais', sv2_alm_mov: 'Almoxarifado · movimentações', sv2_alm_sol: 'Almoxarifado · solicitações', sv2_alm_equip: 'Almoxarifado · equipamentos', sv2_alm_inv: 'Almoxarifado · contagens', sv2_rnc: 'Não conformidades', sv2_tarefas: 'Tarefas', sv2_bugs: 'Bugs e sugestões',
  sv2_treinos: 'Treinamentos', sv2_impressos: 'Impressos', sv2_rem_docs: 'Documentos das remessas', vtd_arquivos: 'Documentos do Vértice (fichas)', vtd_partes: 'Documentos do Vértice (pedaços)' };
const rsNome = n => RS_NOMES[n] || (BK_FOTOS.indexOf(n) >= 0 ? 'Fotos · ' : '') + n;
const rsEFoto = n => BK_FOTOS.indexOf(n) >= 0;
let RS_ARQ = null; /* o arquivo lido e a prévia (fora de S: é grande e não deve ser copiado nem mostrado em depuração) */
const rsReg = n => rsN(n) + (n === 1 ? ' registro' : ' registros');
const rsN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rsAberto = () => !!(S._rs && S._rs.okEm && Date.now() - S._rs.okEm < RS_ABERTO);
const rsOcupado = () => !!(S._rs && (S._rs.etapa === 'lendo' || S._rs.etapa === 'gravando' || S._rs.etapa === 'desfazendo'));
function rsSai() { if (rsOcupado()) return; RS_ARQ = null; if (S._rs && S._rs.etapa !== 'fim') S._rs = null; } /* v0.6.61: o arquivo sai da memória; o resultado de uma restauração feita fica */
/* v0.6.61: relógios da tela (a trava da senha acabar e os 10 minutos sem uso), refeitos a cada desenho */
let RS_TT = 0, RS_TA = 0;
const rsNaTela = () => !!(S.rota && S.rota.area === 'adm' && S.rota.aba === 'backup');
function rsRelogios(trava) {
  clearTimeout(RS_TT); clearTimeout(RS_TA);
  if (trava) RS_TT = setTimeout(() => { if (rsNaTela() && !rsOcupado()) render(); }, trava + 300);
  if (S._rs && S._rs.okEm && !rsOcupado() && S._rs.etapa !== 'fim') RS_TA = setTimeout(() => { if (rsAberto() || rsOcupado() || !S._rs || S._rs.etapa === 'fim') return; S._rs = null; RS_ARQ = null; if (rsNaTela()) render(); }, Math.max(0, S._rs.okEm + RS_ABERTO - Date.now()) + 300);
}
window.addEventListener('hashchange', () => { if (!/^#\/adm\/backup/.test(location.hash)) rsSai(); });
const rsMsg = (t, ok) => { if (S._rs) S._rs.msg = t ? [t, !!ok] : null; const m = $('#rs-msg'); if (!m) return; m.textContent = t || ''; m.classList.toggle('ok', !!ok); };

/* ---------- guardar a lista do Desfazer (IndexedDB do aparelho, no mesmo banco do backup) ---------- */
async function rsGuarda(k, v) {
  try { const db = await bkBanco(); await new Promise((ok, no) => { const t = db.transaction('pasta', 'readwrite'), s = t.objectStore('pasta'); if (v === undefined) s.delete(k); else s.put(v, k); t.oncomplete = () => { db.close(); ok(); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }); return true; } catch (e) { console.warn('rs', e); return false; }
}
async function rsLe(k) {
  try { const db = await bkBanco(); return await new Promise(ok => { const t = db.transaction('pasta', 'readonly'), q = t.objectStore('pasta').get(k); let r = null; q.onsuccess = () => { r = q.result; }; t.oncomplete = () => { db.close(); ok(r || null); }; t.onerror = t.onabort = () => { db.close(); ok(null); }; }); } catch (e) { return null; }
}
/* a restauração mais recente desta pessoa, ainda dentro das 48 h */
async function rsCarregaUlt() {
  let u = await rsLe('desfazer'); if (u && (u.por !== (S.user && S.user.id) || !Array.isArray(u.itens) || !u.itens.length || Date.now() - Date.parse(u.em) > RS_DESFAZ)) { if (u && Date.now() - Date.parse(u.em) > RS_DESFAZ) rsGuarda('desfazer', undefined); u = null; }
  S._rsUlt = u; if (S.rota && S.rota.area === 'adm' && S.rota.aba === 'backup' && !rsOcupado()) render();
}

/* ---------- senha (a de login do Principal; o Firebase confere; nada fica guardado) ---------- */
const rsTrava = () => { try { const t = JSON.parse(localStorage.getItem('cw-rs-trava') || 'null'); return t && t.ate > Date.now() ? t.ate - Date.now() : 0; } catch (e) { return 0; } };
async function rsConfere(bt) {
  const campo = $('#rs-senha'), v = campo ? campo.value : '';
  const ms = rsTrava(); if (ms) { rsMsg('Senha errada demais. Tente de novo em ' + Math.ceil(ms / 60000) + ' min.'); return false; }
  if (!v) { rsMsg('Digite a sua senha.'); if (campo) campo.focus(); return false; }
  if (bt) bt.disabled = true;
  try {
    const ok = await Data.auth.verificar(v); if (campo) campo.value = '';
    if (ok) { try { localStorage.removeItem('cw-rs-n'); } catch {} return true; }
    let n = 0; try { n = Number(localStorage.getItem('cw-rs-n') || 0) + 1; localStorage.setItem('cw-rs-n', String(n)); if (n >= RS_TENT) { localStorage.setItem('cw-rs-trava', JSON.stringify({ ate: Date.now() + RS_TRAVA })); localStorage.removeItem('cw-rs-n'); } } catch {}
    Audit.log({ acao: 'restaurar', entidade: 'backup', resumo: 'Senha errada ao abrir a restauração de backup' });
    rsMsg(n >= RS_TENT ? 'Senha errada ' + RS_TENT + ' vezes. A restauração fica fechada por 5 minutos.' : 'Senha incorreta.' + (n ? ' Restam ' + (RS_TENT - n) + ' tentativas.' : '')); if (campo) campo.focus(); return false;
  } catch (e) { console.warn('rs senha', e); rsMsg('Não deu para conferir a senha agora. Confira a internet e tente de novo.'); return false; }
  finally { if (bt) bt.disabled = false; }
}

/* ---------- o conferidor único: tudo o que decide se um arquivo serve passa por aqui ---------- */
const rsVersaoNum = v => { const p = String(v || '').split('.').map(Number); return (p[0] || 0) * 1e6 + (p[1] || 0) * 1e3 + (p[2] || 0); };
const rsIdOk = id => typeof id === 'string' && id.length > 0 && id.length <= 1500 && id.indexOf('/') < 0 && id !== '.' && id !== '..' && !/^__.*__$/.test(id);
async function rsValida(j) {
  const r = { ok: false, erro: '', avisos: [], app: '', versao: '', geradoEm: '', assinatura: 'ausente', cols: [], ignoradas: [], invalidosTotal: 0 };
  if (!j || typeof j !== 'object' || Array.isArray(j)) { r.erro = 'Este arquivo não é um backup do EFCwork nem do EFClaudian.'; return r; }
  r.app = typeof j.app === 'string' ? j.app : ''; r.versao = typeof j.versao === 'string' ? j.versao : ''; r.geradoEm = typeof j.geradoEm === 'string' ? j.geradoEm : '';
  if (!/EFC/i.test(r.app)) { r.erro = 'Este arquivo não é um backup do EFCwork nem do EFClaudian' + (r.app ? ' (vem de "' + r.app.slice(0, 40) + '")' : ' (não diz de qual app veio)') + '.'; return r; }
  /* v0.6.63: o EFCwork guarda os registros em "cols"; o EFClaudian (backup de verdade, conferido em 30/11) guarda em "colecoes" */
  const ehObj = x => x && typeof x === 'object' && !Array.isArray(x);
  const fonte = r.app === 'EFCwork' ? (ehObj(j.cols) ? j.cols : null) : (ehObj(j.colecoes) ? j.colecoes : ehObj(j.cols) ? j.cols : null);
  if (!fonte) { r.erro = 'O arquivo não traz os registros (falta a parte "' + (r.app === 'EFCwork' ? 'cols' : 'colecoes') + '").'; return r; }
  if (j.assinatura && fonte !== j.cols) { r.erro = 'A assinatura do arquivo não combina com o formato dele. Não vou usar.'; return r; }
  if (j.assinatura) {
    if (!j.assinatura.cols || typeof crypto === 'undefined' || !crypto.subtle) { r.erro = typeof crypto === 'undefined' || !crypto.subtle ? 'Este navegador não consegue conferir a assinatura do arquivo. Abra o app pelo endereço seguro (https).' : 'A assinatura do arquivo está incompleta.'; return r; }
    let h = ''; try { h = await bkSha(JSON.stringify(j.cols)); } catch (e) { r.erro = 'Não deu para conferir a assinatura do arquivo.'; return r; }
    if (h !== j.assinatura.cols) { r.erro = 'O arquivo foi alterado ou ficou incompleto depois de salvo (a assinatura não confere). Não vou usar.'; return r; }
    r.assinatura = 'ok';
  } else if (r.app === 'EFCwork' && rsVersaoNum(r.versao) >= rsVersaoNum('0.6.60')) { r.erro = 'Este backup do EFCwork deveria ter assinatura e não tem. Não vou usar.'; return r; }
  else r.avisos.push('O arquivo não tem assinatura (backup antigo ou do EFClaudian): não dá para conferir se foi alterado. Só vale o que está dentro dele.');
  if (Array.isArray(j.semAcesso) && j.semAcesso.length) r.avisos.push('O backup avisa que não conseguiu guardar: ' + j.semAcesso.slice(0, 8).map(x => String(x).slice(0, 40)).join(', ') + '. Isso não vai voltar.');
  Object.keys(fonte).forEach(n => {
    const l = fonte[n];
    if (BK_RESTAURA.indexOf(n) < 0) { r.ignoradas.push(n); return; }
    if (!Array.isArray(l)) { r.ignoradas.push(n); return; }
    const docs = [], vistos = new Set(), lista = []; let inval = 0;
    const fora = (d, motivo) => { inval++; if (lista.length < 5000) lista.push([n, d && typeof d === 'object' && typeof d.id === 'string' ? d.id.slice(0, 120) : '(sem código)', motivo]); }; /* v0.6.61: vão para a lista "ficaram de fora" */
    l.forEach(d => { if (!d || typeof d !== 'object' || Array.isArray(d)) return fora(d, 'não é um registro'); if (d.id === undefined || d.id === null || d.id === '') return fora(d, 'sem código'); if (!rsIdOk(d.id)) return fora(d, 'código inválido'); if (vistos.has(d.id)) return fora(d, 'código repetido'); let tam = 0; try { tam = JSON.stringify(d).length; } catch (e) { return fora(d, 'não deu para ler'); } if (tam > RS_DOC_MAX) return fora(d, 'grande demais'); vistos.add(d.id); docs.push(d); });
    r.invalidosTotal += inval; if (l.length) r.cols.push({ n: n, label: rsNome(n), total: l.length, docs: docs, invalidos: inval, invLista: lista });
  });
  if (!r.cols.length) { r.erro = 'O arquivo não tem nenhum registro de uma área que o app restaura.'; return r; }
  r.ok = true; return r;
}

/* ---------- ler o arquivo e montar a prévia (nada é gravado) ---------- */
async function rsLerArq(file) {
  if (!file || !S._rs || rsOcupado() || !rsAberto()) return;
  if (file.size > RS_MAX_ARQ) { S._rs.erro = 'O arquivo tem ' + bkTam(file.size) + ': passa de ' + bkTam(RS_MAX_ARQ) + ' e o navegador não aguenta ler. Restaure por partes (um backup sem fotos é bem menor).'; render(); return; }
  if (!DEMO && navigator.onLine === false) { S._rs.erro = 'Sem internet: a prévia precisa conferir o que já existe na nuvem. Conecte e tente de novo.'; render(); return; }
  S._rs.etapa = 'lendo'; S._rs.erro = ''; S._rs.prog = 'Lendo o arquivo…'; render();
  const prog = t => { S._rs.prog = t; const e = $('#rs-prog-t'); if (e) e.textContent = t; };
  try {
    let j = null; try { j = JSON.parse(await file.text()); } catch (e) { S._rs.etapa = 'arquivo'; S._rs.erro = 'Não deu para ler o arquivo: não é um .json de backup.'; render(); return; }
    prog('Conferindo o arquivo…'); const v = await rsValida(j); j = null;
    if (!v.ok) { S._rs.etapa = 'arquivo'; S._rs.erro = v.erro; render(); return; }
    /* o que já existe no app: quem existe NÃO é tocado (vira conflito) */
    let feitos = 0; const lim = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tempo')), ms))]);
    const um = async c => {
      try {
        let ex;
        if (rsEFoto(c.n) || c.n === 'vtd_partes') { ex = new Set(); const ids = c.docs.map(d => d.id); for (let i = 0; i < ids.length; i += 8) (await lim(Promise.all(ids.slice(i, i + 8).map(id => Data.col(c.n).fresco(id))), 30000)).forEach((d, k) => { if (d) ex.add(ids[i + k]); }); } /* direto do servidor, nunca da memória do aparelho; os pedaços do Vértice (grandes) e as fotos, um por um */
        else ex = new Set((await lim(Data.col(c.n).frescos({}), 60000)).map(x => x.id));
        c.novos = c.docs.filter(d => !ex.has(d.id)); c.existem = c.docs.length - c.novos.length; c.conf = c.docs.filter(d => ex.has(d.id)).map(d => d.id);
      } catch (e) { c.semLeitura = (e && (e.code || e.message)) || 'erro'; c.novos = []; c.existem = 0; }
      c.docs = null; c.marcado = !c.semLeitura && c.n !== 'sv2_users' && !rsEFoto(c.n) && c.novos.length > 0; feitos++; prog('Conferindo o que já existe no app… ' + feitos + ' de ' + v.cols.length);
    };
    /* "docs" ainda é preciso no gravar: guarda só os novos (c.novos) */
    for (let i = 0; i < v.cols.length; i += 4) await Promise.all(v.cols.slice(i, i + 4).map(um));
    RS_ARQ = { nome: file.name, tam: file.size, v: v };
    S._rs.etapa = 'previa'; render();
  } catch (e) { console.error(e); S._rs.etapa = 'arquivo'; S._rs.erro = 'Não deu para montar a prévia agora. Confira a internet e tente de novo.'; render(); }
}
/* v0.6.61: quem entra em Pessoas e com qual perfil (para conferir antes de gravar) */
function rsPessoas() {
  const c = RS_ARQ && RS_ARQ.v.cols.find(x => x.n === 'sv2_users'); if (!c || !c.novos.length) return '';
  const q = {}; c.novos.forEach(d => { const k = PERFIL_NOMES[d.perfil] || 'sem perfil'; q[k] = (q[k] || 0) + 1; });
  return 'Entram ' + rsN(c.novos.length) + (c.novos.length === 1 ? ' pessoa: ' : ' pessoas: ') + Object.keys(q).map(k => esc(k) + ' (' + rsN(q[k]) + ')').join(', ') + '. ';
}
const rsSel = () => RS_ARQ ? RS_ARQ.v.cols.filter(c => c.marcado && c.novos.length) : [];
const rsTotalSel = () => rsSel().reduce((s, c) => s + c.novos.length, 0);
const rsConfSel = () => RS_ARQ ? RS_ARQ.v.cols.filter(c => c.marcado).reduce((s, c) => s + (c.existem || 0), 0) : 0; /* só as áreas marcadas */

/* ---------- gravar ---------- */
async function rsRestaurar() {
  if (!RS_ARQ || !rsAberto() || rsOcupado()) return;
  const sel = rsSel(); if (!sel.length) { rsMsg('Marque pelo menos uma área com registros novos.'); return; }
  if (!DEMO && navigator.onLine === false) { rsMsg('Sem internet: não dá para restaurar agora.'); return; }
  const lote = 'rs-' + Date.now().toString(36), total = rsTotalSel(), ini = new Date().toISOString(), conflitos = []; RS_ARQ.v.cols.filter(c => c.marcado).forEach(c => (c.conf || []).forEach(id => conflitos.push(c.n + '/' + id)));
  S._rs.etapa = 'gravando'; S._rs.prog = 'Guardando uma cópia de segurança do que existe agora…'; S._rs.pct = 0; render();
  const prog = (t, p) => { S._rs.prog = t; if (p != null) S._rs.pct = p; const e = $('#rs-prog-t'); if (e) e.textContent = t; const b = $('#rs-barra'); if (b) b.style.transform = 'scaleX(' + Math.max(0, Math.min(1, S._rs.pct || 0)) + ')'; };
  /* 1. a cópia de segurança: o backup do estado de agora (o mesmo do Salvar backup) é baixado ANTES de gravar qualquer coisa */
  let seg = '';
  try { const r = await bkLer(false, (a, b) => prog('Guardando uma cópia de segurança… ' + a + ' de ' + b, 0)); const incompl = sel.filter(c => r.falhas && r.falhas[c.n]).map(c => c.label); if (incompl.length) throw new Error('cópia incompleta: ' + incompl.join(', ')); const f = await bkArquivo(r, false); await bkEntrega(f, null); seg = f.nome; }
  catch (e) { console.error(e); S._rs.etapa = 'previa'; S._rs.msg = ['Não consegui guardar a cópia de segurança completa' + (/incompleta/.test(String(e && e.message)) ? ' (' + String(e.message).replace('cópia incompleta: ', 'faltou: ') + ')' : '') + ', então nada foi gravado. Confira a internet e tente de novo.', false]; render(); return; }
  Audit.log({ acao: 'restaurar', entidade: 'backup', resumo: 'Restauração iniciada: ' + RS_ARQ.nome + ' (' + total + ' registros novos em ' + sel.length + ' áreas, ' + conflitos.length + ' já existiam); cópia de segurança ' + seg });
  /* 2. os lotes (até 10 gravações cada: as regras olham o perfil 2 vezes por gravação e o Firebase aceita 20 consultas por lote) */
  const filas = []; sel.forEach(c => { let at = [], bytes = 0; c.novos.forEach(d => { const tam = JSON.stringify(d).length; if (at.length && (at.length >= RS_LOTE || bytes + tam > RS_LOTE_BYTES)) { filas.push({ n: c.n, ops: at }); at = []; bytes = 0; } at.push({ col: c.n, id: d.id, dados: d }); bytes += tam; }); if (at.length) filas.push({ n: c.n, ops: at }); });
  const res = {}; sel.forEach(c => { res[c.n] = { n: c.n, label: c.label, entrou: 0, negou: 0, erro: 0, motivo: '', existem: c.existem }; });
  /* o Desfazer guarda também o que uma restauração anterior (ainda dentro das 48 h) já tinha criado */
  const antes = S._rsUlt && S._rsUlt.por === S.user.id && Date.now() - Date.parse(S._rsUlt.em) <= RS_DESFAZ ? S._rsUlt.itens.slice() : [];
  const itens = [], falhas = [], pulados = []; let feitos = 0, pos = 0; const negadasSeg = {}, sucesso = {};
  const lim = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('sem resposta')), ms))]);
  const lista = () => ({ lote: lote, em: ini, por: S.user.id, arquivo: RS_ARQ.nome + (antes.length ? ' (e a restauração anterior)' : ''), itens: antes.filter(x => !itens.some(y => y[0] === x[0] && y[1] === x[1])).concat(itens), seguranca: seg });
  const gravaDesfazer = () => rsGuarda('desfazer', lista());
  const entra = (b, r, ret) => { sucesso[b] = true; (ret.criados || []).forEach(id => { r.entrou++; itens.push([r.n, id]); }); (ret.pulados || []).forEach(id => { pulados.push(r.n + '/' + id); }); };
  const um = async () => {
    while (pos < filas.length) {
      const b = filas[pos++], r = res[b.n];
      if ((negadasSeg[b.n] || 0) >= 3 && !sucesso[b.n]) { b.ops.forEach(o => { r.negou++; falhas.push([o.col, o.id, 'o Firebase negou']); }); feitos++; continue; }
      try { entra(b.n, r, await lim(Data.restaurarLote(b.ops, lote), 90000)); }
      catch (e) {
        const cod = (e && (e.code || e.message)) || 'erro', semResp = /sem resposta/.test(cod);
        if (semResp) { b.ops.forEach(o => { itens.push([o.col, o.id]); r.erro++; r.motivo = r.motivo || 'sem resposta (pode ter entrado)'; falhas.push([o.col, o.id, 'sem resposta: pode ter entrado, confira']); }); }
        else {
          /* um registro ruim não derruba os outros 9: tenta um por um (se o primeiro também for negado, o lote todo é negado) */
          for (let k = 0; k < b.ops.length; k++) {
            const o = b.ops[k];
            try { entra(b.n, r, await lim(Data.restaurarLote([o], lote), 90000)); }
            catch (e2) {
              const c2 = (e2 && (e2.code || e2.message)) || 'erro';
              if (/permission|denied/i.test(c2)) { if (k === 0) { negadasSeg[b.n] = (negadasSeg[b.n] || 0) + 1; r.motivo = r.motivo || 'o Firebase negou'; b.ops.forEach(x => { r.negou++; falhas.push([x.col, x.id, 'o Firebase negou']); }); break; } r.negou++; r.motivo = r.motivo || 'o Firebase negou'; falhas.push([o.col, o.id, 'o Firebase negou']); }
              else if (/sem resposta/.test(c2)) { itens.push([o.col, o.id]); r.erro++; r.motivo = r.motivo || 'sem resposta (pode ter entrado)'; falhas.push([o.col, o.id, 'sem resposta: pode ter entrado, confira']); }
              else { r.erro++; r.motivo = r.motivo || String(c2).slice(0, 80); falhas.push([o.col, o.id, r.motivo]); }
            }
          }
        }
      }
      feitos++; prog('Gravando… ' + rsN(itens.length + falhas.length + pulados.length) + ' de ' + rsN(total), feitos / filas.length);
      await gravaDesfazer(); /* a cada lote: se o navegador fechar no meio, o Desfazer já sabe o que entrou */
    }
  };
  try { await Promise.all([um(), um(), um()]); } catch (e) { console.error(e); }
  await gravaDesfazer(); S._rsUlt = itens.length || antes.length ? lista() : null; if (!itens.length && !antes.length) rsGuarda('desfazer', undefined);
  pulados.forEach(x => conflitos.push(x)); /* o que passou a existir entre a prévia e a gravação também fica como "já existia" */
  const negou = falhas.length;
  Audit.log({ acao: 'restaurar', entidade: 'backup', resumo: 'Restauração concluída (' + lote + '): entraram ' + Object.keys(res).reduce((t, k) => t + res[k].entrou, 0) + ', ficaram de fora ' + negou + ' e ' + conflitos.length + ' já existiam' });
  const entrouN = Object.keys(res).reduce((t, k) => t + res[k].entrou, 0), invalidos = []; RS_ARQ.v.cols.filter(c => c.marcado).forEach(c => (c.invLista || []).forEach(x => invalidos.push(x)));
  S._rs.fim = { lote: lote, entrou: entrouN, falhas: falhas, res: Object.keys(res).map(k => res[k]), conflitos: conflitos.length, listaConflitos: conflitos, invalidos: invalidos, nome: RS_ARQ.nome, seg: seg };
  S._rs.etapa = 'fim'; RS_ARQ = null; render();
}

/* ---------- desfazer (48 h) ---------- */
async function rsDesfazer() {
  const u = S._rsUlt; if (!u || rsOcupado() || !u.itens.length) return;
  if (Date.now() - Date.parse(u.em) > RS_DESFAZ) { rsMsgUlt('O prazo de 48 horas passou.'); return; }
  if (!DEMO && navigator.onLine === false) { rsMsgUlt('Sem internet: não dá para desfazer agora.'); return; }
  S._rs = S._rs || { etapa: 'fechado' }; S._rs.etapa = 'desfazendo'; S._rs.prog = 'Desfazendo… 0 de ' + rsN(u.itens.length); S._rs.pct = 0; render();
  const prog = (t, p) => { S._rs.prog = t; S._rs.pct = p; const e = $('#rs-prog-t'); if (e) e.textContent = t; const b = $('#rs-barra'); if (b) b.style.transform = 'scaleX(' + p + ')'; };
  let ok = 0; const sobrou = [], total = u.itens.length;
  for (let i = 0; i < u.itens.length; i += RS_LOTE) {
    const ops = u.itens.slice(i, i + RS_LOTE).map(x => ({ col: x[0], id: x[1] }));
    try { await Data.apagarLote(ops); ok += ops.length; }
    catch (e) { for (const o of ops) { try { await Data.apagarLote([o]); ok++; } catch (e2) { sobrou.push([o.col, o.id]); } } } /* um deles passou das 48 h ou foi negado: o resto continua */
    prog('Desfazendo… ' + rsN(ok + sobrou.length) + ' de ' + rsN(total), (ok + sobrou.length) / total);
  }
  Audit.log({ acao: 'restaurar', entidade: 'backup', resumo: 'Restauração desfeita (' + u.lote + '): apagados ' + ok + ', não apagados ' + sobrou.length });
  if (sobrou.length) { u.itens = sobrou; S._rsUlt = u; await rsGuarda('desfazer', u); } else { S._rsUlt = null; await rsGuarda('desfazer', undefined); }
  RS_ARQ = null; S._rs = { etapa: 'fechado', desfeito: { ok: ok, sobrou: sobrou.length } }; render();
}
const rsMsgUlt = t => { const m = $('#rs-msg-ult'); if (m) m.textContent = t; };

/* ---------- a lista dos que ficaram de fora ---------- */
function rsBaixaLista(f) {
  const l = ['Restauração ' + f.lote + ' · arquivo ' + f.nome, '', 'JÁ EXISTIAM (não foram alterados): ' + f.conflitos].concat(f.listaConflitos, ['', 'NÃO ENTRARAM (' + f.falhas.length + '): coleção/id · motivo'], f.falhas.map(x => x[0] + '/' + x[1] + ' · ' + x[2]), ['', 'SEM CÓDIGO VÁLIDO (' + (f.invalidos || []).length + '): coleção/código · motivo'], (f.invalidos || []).map(x => x[0] + '/' + x[1] + ' · ' + x[2]));
  const url = URL.createObjectURL(new Blob([l.join('\n')], { type: 'text/plain;charset=utf-8' })); ipSalvar(url, 'restauracao-' + f.lote + '-lista.txt'); setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ---------- a tela ---------- */
function rsTela() {
  if (!bkPode()) return '';
  if (S._rs && S._rs.okEm && !rsAberto() && !rsOcupado() && S._rs.etapa !== 'fim') { S._rs = null; RS_ARQ = null; } /* passou de 10 min aberta: fecha e solta o arquivo */
  if (S._rsUlt === undefined) { S._rsUlt = null; rsCarregaUlt(); }
  if (!rsTrava() && S._rs && S._rs.msg && /fechada por 5 minutos|errada demais/.test(S._rs.msg[0])) S._rs.msg = null; /* v0.6.61: a trava acabou, o aviso sai */
  const e = S._rs || { etapa: 'fechado' }, et = e.etapa;
  const msg = '<p class="en-msg' + (e.msg && e.msg[1] ? ' ok' : '') + '" id="rs-msg" role="status">' + esc(e.msg ? e.msg[0] : '') + '</p>';
  let c = '';
  const trava = rsTrava();
  const senha = (acao, rot, dica) => '<p class="ini-vz">' + esc(dica) + '</p><label class="cp">Sua senha de login<span class="en-sen"><input type="password" id="rs-senha" autocomplete="current-password" maxlength="128"' + (trava ? ' disabled' : '') + '><button type="button" class="bt ic-so" data-act="rs-ver" aria-label="Mostrar a senha">' + ic('olho') + '</button></span></label><div class="bk-bts"><button type="button" class="bt pr" data-act="' + esc(acao) + '"' + (trava ? ' disabled' : '') + '>' + esc(rot) + '</button><button type="button" class="bt" data-act="rs-fecha">' + ic('x') + 'Cancelar</button></div>' + msg;
  if (et === 'fechado') c = '<p class="ini-vz">Põe de volta os registros de um arquivo de backup (do EFCwork ou do EFClaudian). Só acrescenta o que está faltando: o que já existe no app não é alterado. Pede a sua senha para abrir e de novo antes de gravar.</p>' +
    (e.desfeito ? '<p class="en-msg ok">Restauração desfeita: ' + rsN(e.desfeito.ok) + ' registros apagados' + (e.desfeito.sobrou ? ', ' + rsN(e.desfeito.sobrou) + ' não puderam ser apagados.' : '.') + '</p>' : '') +
    '<div class="bk-bts"><button type="button" class="bt" data-act="rs-abrir">' + ic('cadeado') + 'Abrir a restauração</button></div>' + (trava ? '<p class="en-msg">Senha errada demais. Tente de novo em ' + Math.ceil(trava / 60000) + ' min.</p>' : '');
  else if (et === 'senha1') c = senha('rs-senha1', 'Continuar', 'Confirme que é você para abrir a restauração.');
  else if (et === 'arquivo') c = '<p class="ini-vz">Escolha o arquivo .json do backup. Nada é gravado ainda: primeiro você vê a prévia.</p>' + (e.erro ? '<p class="en-msg">' + esc(e.erro) + '</p>' : '') +
    '<input type="file" id="rs-arq" accept=".json,application/json" class="rs-in" tabindex="-1" aria-hidden="true"><div class="bk-bts"><button type="button" class="bt pr" data-act="rs-escolher">' + ic('sai') + 'Escolher o arquivo</button><button type="button" class="bt" data-act="rs-fecha">' + ic('x') + 'Fechar</button></div>';
  else if (et === 'lendo' || et === 'gravando' || et === 'desfazendo') c = '<p class="ini-vz" id="rs-prog-t" role="status">' + esc(e.prog || '') + '</p><div class="rs-barra" aria-hidden="true"><i id="rs-barra" style="transform:scaleX(' + (e.pct || 0) + ')"></i></div><p class="ini-vz">' + (et === 'gravando' ? 'Não feche esta tela até terminar.' : '') + '</p>';
  else if (et === 'previa' && RS_ARQ) {
    const v = RS_ARQ.v, tot = rsTotalSel(), conf = rsConfSel();
    c = '<p class="rs-arq"><b>' + esc(RS_ARQ.nome) + '</b> · ' + esc(bkTam(RS_ARQ.tam)) + '<br><span>' + esc(v.app) + (v.versao ? ' ' + esc(v.versao) : '') + (v.geradoEm ? ' · gerado em ' + esc(bkQuando(v.geradoEm)) : '') + ' · assinatura: ' + (v.assinatura === 'ok' ? 'conferida' : 'não tem') + '</span></p>' +
      v.avisos.map(a => '<p class="rs-av">' + ic('alerta') + '<span>' + esc(a) + '</span></p>').join('') +
      '<div class="rs-tb" role="table"><div class="rs-l rs-h" role="row"><span></span><span>Área</span><span>Arquivo</span><span>Novos</span><span>Existem</span></div>' +
      v.cols.map((x, i) => '<label class="rs-l' + (x.semLeitura ? ' sem' : '') + '" role="row"><input type="checkbox" data-rs-col="' + esc(i) + '"' + (x.marcado ? ' checked' : '') + (!x.novos.length ? ' disabled' : '') + ' aria-label="' + esc(x.label) + '"><span class="rs-n" title="' + esc(x.n) + '">' + esc(x.label) + (x.semLeitura ? '<small>sem leitura: ' + esc(x.semLeitura) + '</small>' : x.invalidos ? '<small>' + esc(x.invalidos) + ' sem código válido, ficam de fora</small>' : '') + '</span><span>' + rsN(x.total) + '</span><span><b>' + rsN(x.novos.length) + '</b></span><span>' + rsN(x.existem || 0) + '</span></label>').join('') + '</div>' +
      (v.ignoradas.length ? '<p class="ini-vz">Ignorado (o app não restaura): ' + esc(v.ignoradas.join(', ')) + '. A auditoria nunca é restaurada.</p>' : '') +
      '<p class="rs-res">Vai entrar: <b>' + rsN(tot) + '</b> ' + (tot === 1 ? 'registro novo' : 'registros novos') + ' em ' + rsSel().length + (rsSel().length === 1 ? ' área' : ' áreas') + '. Ficam como estão: <b>' + rsN(conf) + '</b> que já existem.</p>' + (RS_ARQ.v.cols.some(x => x.n === 'sv2_users' && x.marcado) ? '<p class="rs-av">' + ic('alerta') + '<span>' + rsPessoas() + 'Volta só o perfil: as contas de login (senhas) não voltam.</span></p>' : '') +
      '<div class="bk-bts"><button type="button" class="bt pr" data-act="rs-restaurar"' + (tot ? '' : ' disabled') + '>' + ic('recoleta') + 'Restaurar ' + rsReg(tot) + '</button><button type="button" class="bt" data-act="rs-outro">Outro arquivo</button></div>' + msg;
  }
  else if (et === 'senha2') c = senha('rs-senha2', 'Restaurar agora', 'Última confirmação: digite a senha de novo. Antes de gravar, o app baixa uma cópia de segurança do que existe agora.');
  else if (et === 'fim' && e.fim) {
    const f = e.fim, mal = f.res.filter(x => x.negou || x.erro);
    c = '<p class="rs-res">Pronto: ' + (f.entrou === 1 ? 'entrou' : 'entraram') + ' <b>' + rsN(f.entrou) + '</b> ' + (f.entrou === 1 ? 'registro' : 'registros') + '. Já existiam e não foram alterados: <b>' + rsN(f.conflitos) + '</b>. Não entraram: <b>' + rsN(f.falhas.length) + '</b>.' + ((f.invalidos || []).length ? ' Sem código válido: <b>' + rsN(f.invalidos.length) + '</b>.' : '') + '</p>' +
      '<div class="rs-tb rs-fim" role="table"><div class="rs-l rs-h" role="row"><span>Área</span><span>Entrou</span><span>Não entrou</span></div>' + f.res.map(x => '<div class="rs-l" role="row"><span class="rs-n" title="' + esc(x.n) + '">' + esc(x.label) + (x.motivo ? '<small>' + esc(x.motivo) + '</small>' : '') + '</span><span><b>' + rsN(x.entrou) + '</b></span><span>' + rsN(x.negou + x.erro) + '</span></div>').join('') + '</div>' +
      (mal.some(x => x.negou) ? '<p class="rs-av">' + ic('alerta') + '<span>O Firebase negou a gravação em algumas áreas. Confira se as regras novas (v0.6.61) já foram coladas no console.</span></p>' : '') +
      '<p class="ini-vz">Cópia de segurança do que existia antes: ' + esc(f.seg) + ' (em Downloads).</p>' +
      '<div class="bk-bts rs-col">' + (f.conflitos || f.falhas.length || (f.invalidos || []).length ? '<button type="button" class="bt" data-act="rs-lista">' + ic('baixar') + 'Baixar a lista do que ficou de fora</button>' : '') + '<button type="button" class="bt pr" data-act="rs-fecha">Concluir</button></div>';
  }
  const u = S._rsUlt && S.user && S._rsUlt.por === S.user.id ? S._rsUlt : null, ate = u ? Date.parse(u.em) + RS_DESFAZ : 0;
  const card = u && !rsOcupado() ? '<div class="rs-ult"><p><b>Última restauração:</b> ' + esc(bkQuando(u.em)) + ', ' + rsReg(u.itens.length) + ' (' + esc(u.arquivo || '') + '). Dá para desfazer até ' + esc(bkQuando(new Date(ate).toISOString())) + '.</p><div class="bk-bts"><button type="button" class="bt" data-act="rs-desfazer">' + ic('desfaz') + 'Desfazer a restauração</button></div><p class="en-msg" id="rs-msg-ult" role="status"></p></div>' : '';
  rsRelogios(trava);
  return '<div class="rs-fx"><section class="pn rs"><div class="hd"><h3>Restaurar um backup</h3></div><div class="cpo">' + c + card + '</div></section></div>';
}

/* ---------- ações ---------- */
document.addEventListener('click', async ev => {
  const t = ev.target.closest && ev.target.closest('[data-act^="rs-"]'); if (!t || !bkPode()) return;
  const a = t.getAttribute('data-act'), e = S._rs;
  if (a === 'rs-abrir') { if (rsTrava()) return; S._rs = { etapa: 'senha1' }; render(); setTimeout(() => { const i = $('#rs-senha'); if (i) i.focus(); }, 0); }
  else if (a === 'rs-fecha') { if (!rsOcupado()) { S._rs = null; RS_ARQ = null; render(); } }
  else if (a === 'rs-senha1') { if (e && e.etapa === 'senha1' && await rsConfere(t)) { S._rs = { etapa: 'arquivo', okEm: Date.now() }; render(); } else if (rsTrava()) render(); }
  else if (a === 'rs-escolher') { const i = $('#rs-arq'); if (i && rsAberto()) i.click(); else if (!rsAberto()) { S._rs = null; render(); } }
  else if (a === 'rs-outro') { if (e && !rsOcupado()) { RS_ARQ = null; e.etapa = 'arquivo'; e.msg = null; e.erro = ''; render(); } }
  else if (a === 'rs-restaurar') { if (e && e.etapa === 'previa' && rsTotalSel() && rsAberto()) { e.etapa = 'senha2'; e.msg = null; render(); setTimeout(() => { const i = $('#rs-senha'); if (i) i.focus(); }, 0); } }
  else if (a === 'rs-senha2') { if (e && e.etapa === 'senha2') { if (!rsAberto()) { S._rs = null; RS_ARQ = null; render(); return; } if (await rsConfere(t)) rsRestaurar(); else if (rsTrava()) { e.etapa = 'previa'; render(); } } }
  else if (a === 'rs-ver') { const i = $('#rs-senha'); if (i) { const mostra = i.type === 'password'; i.type = mostra ? 'text' : 'password'; t.setAttribute('aria-label', mostra ? 'Esconder a senha' : 'Mostrar a senha'); } }
  else if (a === 'rs-lista') { if (e && e.fim) rsBaixaLista(e.fim); }
  else if (a === 'rs-desfazer') { const u = S._rsUlt; if (u) csConfirma({ titulo: 'Desfazer a restauração?', texto: 'Apaga só ' + (u.itens.length === 1 ? 'o registro' : 'os ' + rsN(u.itens.length) + ' registros') + ' desta restauração. Se algum foi alterado depois, a alteração se perde (ou ele fica e entra em "não apagados").', sim: 'Desfazer', nao: 'Manter' }, () => rsDesfazer()); }
});
document.addEventListener('change', ev => {
  const t = ev.target; if (!t || !bkPode()) return;
  if (t.id === 'rs-arq') { const f = t.files && t.files[0]; t.value = ''; if (f) rsLerArq(f); }
  else if (t.hasAttribute && t.hasAttribute('data-rs-col') && RS_ARQ && S._rs && S._rs.etapa === 'previa') { const c = RS_ARQ.v.cols[Number(t.getAttribute('data-rs-col'))]; if (c) { c.marcado = t.checked; render(); } }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target && ev.target.id === 'rs-senha') { ev.preventDefault(); const b = $('[data-act="rs-senha1"],[data-act="rs-senha2"]'); if (b) b.click(); } });
