/* ===== armadilha.js ===== */
/* Monitoramento · armadilha.js — v0.7.34 · a armadilha da mosca-das-frutas como ponto fixo (ideia 890; ITEM 952 da proposta, aprovado em 09/12).
   Mais › Pontos fixos ganha o terceiro tipo, Armadilha (modelo McPhail ou Jackson), com o nome AR-01, AR-02... Tocar na armadilha abre a
   Leitura: o dia da coleta e quantas moscas havia. O app conta os dias desde a coleta anterior da mesma armadilha e mostra o MAD dela
   (moscas por armadilha por dia = moscas ÷ dias). As leituras vão para mon_moscas (como a chuva: quem tem o Monitoramento grava a sua e lê a de
   todos; dentro do Cwork v0.6.97 em diante). A primeira coleta de uma armadilha não tem MAD (não há dias para dividir).
   Ainda não: os limites do MAD por cultura e o relatório (Cwork, Relatórios › Monitoramento) e o MAD na situação do talhão (ITEM 953). Prefixo: ar. */
const AR_MODELOS = ['McPhail', 'Jackson'];
const arVivo = x => x && !x.apagado;
const arArmadilhas = () => (D.fixos || []).filter(f => f.tipo === 'Armadilha' && Array.isArray(f.pos));
/* as leituras de uma armadilha, da mais nova para a mais velha */
const arLeituras = id => (D.moscas || []).filter(x => arVivo(x) && x.fixoId === id && /^\d{4}-\d\d-\d\d$/.test(x.data || '')).sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : String(b.criado || '').localeCompare(String(a.criado || ''))));
/* a coleta anterior a um dia (a mais nova antes dele) */
const arAnterior = (id, dia) => arLeituras(id).find(x => x.data < dia) || null;
/* MAD de uma coleta: moscas ÷ dias desde a anterior; null sem anterior */
function arMad(moscas, dias) { return dias > 0 && moscas >= 0 ? Math.round(moscas / dias * 100) / 100 : null; }
const arNum = v => String(Math.round(v * 100) / 100).replace('.', ',');
const arMadTxt = v => (v == null ? '—' : arNum(v) + (v > 0 && v < 2 ? ' mosca por dia' : ' moscas por dia')); /* menos de 2: singular ("1,5 mosca") */
/* o nome sugerido do próximo ponto de cada tipo */
function arSugestao(tipo) {
  const pre = tipo === 'Armadilha' ? 'AR-' : tipo === 'Pluviômetro' ? 'PL-' : '';
  if (!pre) return 'Ponto ' + ((D.fixos || []).filter(f => f.tipo === 'Ponto genérico').length + 1);
  let n = (D.fixos || []).filter(f => f.tipo === tipo).length + 1; const ja = new Set((D.fixos || []).map(f => f.nome));
  while (ja.has(pre + String(n).padStart(2, '0'))) n++; return pre + String(n).padStart(2, '0');
}
/* o talhão onde a armadilha está (dentro do desenho); null fora de todos */
function arTalhao(f) { try { return (D.areas || []).find(a => !a.pousio && a.poly && a.poly.length > 2 && Geo.dentro(f.pos, a.poly)) || null; } catch (e) { return null; } }

/* ---- a folha da Leitura ---- */
function arLeitura(fixoId, deOnde) {
  const f = (D.fixos || []).find(x => x.id === fixoId); if (!f) return; S.arDe = deOnde || 'pfx'; const a = arTalhao(f);
  const ult = arLeituras(f.id).slice(0, 5);
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Leitura da ' + esc(f.nome || 'armadilha') + '</h2><small>' + esc(['Armadilha ' + (f.modelo || 'McPhail'), a ? a.nome : 'fora dos talhões', a && a.cultura ? a.cultura : ''].filter(Boolean).join(' · ')) + '</small></div><button class="ib" style="margin:-8px -8px 0 0" data-act="arVolta" aria-label="Fechar">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b"><div class="form" style="padding:0"><label class="fld"><span>Dia da coleta</span><input class="inp" type="date" id="ar-dia" value="' + hojeStr() + '" max="' + hojeStr() + '"></label>' +
    '<label class="fld"><span>Moscas na armadilha</span><input class="inp" type="number" inputmode="numeric" min="0" max="9999" step="1" id="ar-n" placeholder="0"></label></div>' +
    '<div class="kv ar-kv" id="ar-kv">' + arConta(f.id, hojeStr(), null) + '</div>' +
    (ult.length ? '<div class="tag" style="margin:14px 0 4px">Últimas coletas</div><div class="kv">' + ult.map(x => '<span>' + fmtD(x.data) + '</span><b>' + x.moscas + (x.moscas === 1 ? ' mosca' : ' moscas') + (x.mad != null ? ' · MAD ' + arNum(x.mad) : '') + '</b>').join('') + '</div>' : '') + '</div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="arVolta">Cancelar</button><button class="btn pr" data-act="arSalva" data-v="' + esc(f.id) + '">' + ico('check') + 'Salvar</button></div></div>');
  S.arId = f.id;
}
/* as duas linhas que mudam com o dia e as moscas */
function arConta(id, dia, moscas) {
  const ant = arAnterior(id, dia), dias = ant ? Sev.diasDesde(ant.data, dia) : null, mad = moscas == null ? null : arMad(moscas, dias);
  return '<span>Desde a última coleta</span><b>' + (ant ? dias + (dias === 1 ? ' dia' : ' dias') + ' (' + esc(fmtD(ant.data)) + ')' : 'primeira coleta') + '</b>' +
    '<span>MAD desta armadilha</span><b class="ar-mad">' + esc(ant ? arMadTxt(mad) : 'aparece a partir da segunda coleta') + '</b>';
}
function arRefaz() {
  const k = $('#ar-kv'), d = $('#ar-dia'), n = $('#ar-n'); if (!k || !d || !S.arId) return;
  const v = String(n.value).trim() === '' ? null : Math.max(0, Math.floor(+String(n.value).replace(',', '.')));
  k.innerHTML = arConta(S.arId, /^\d{4}-\d\d-\d\d$/.test(d.value) ? d.value : hojeStr(), isFinite(v) ? v : null);
}
document.addEventListener('input', e => { if (e.target && (e.target.id === 'ar-n' || e.target.id === 'ar-dia')) arRefaz(); });
function arSalva(fixoId) {
  const f = (D.fixos || []).find(x => x.id === fixoId); if (!f) return; const dia = $('#ar-dia').value, s = String($('#ar-n').value).trim(), n = +s.replace(',', '.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia > hojeStr()) { toast('Escolha o dia (hoje ou antes)'); return; }
  if (s === '' || !(n >= 0) || n > 9999 || Math.floor(n) !== n) { toast('Escreva quantas moscas havia (0 se nenhuma)'); $('#ar-n').focus(); return; }
  if (arLeituras(f.id).some(x => x.data === dia)) { toast('Já há uma coleta da ' + (f.nome || 'armadilha') + ' em ' + fmtD(dia)); return; }
  const ant = arAnterior(f.id, dia), dias = ant ? Sev.diasDesde(ant.data, dia) : null, mad = arMad(n, dias);
  nvGrava('moscas', { fixoId: f.id, data: dia, moscas: n, dias: dias, mad: mad, autor: usuario(), criado: new Date().toISOString() }, 'Leitura da ' + (f.nome || 'armadilha')).catch(() => toast('A leitura não foi guardada: tente de novo'));
  toast(n + (n === 1 ? ' mosca' : ' moscas') + ' em ' + fmtD(dia) + ' na ' + (f.nome || 'armadilha') + (mad != null ? ' · MAD ' + arNum(mad) : '')); arVolta();
}
function arVolta() { S.arId = null; if (S.arDe === 'pfx') { S.arDe = ''; voltar(); return; } voltar(); }


/* v0.7.43 · ITEM 953 (decisões do Elias por questionário, 15/12): o MAD entra na situação do talhão como mais uma praga.
   - Limites por cultura em D.cfg.madLimites { 'MAMÃO': { c, d } } (chave = cultura do talhão em maiúsculas), gravados pelo Cwork em
     Relatórios › Monitoramento › Limites (só o Líder ★ ou o Administrador); dois níveis, Controle e Dano, como as pragas.
   - Talhão com várias armadilhas: vale o MAIOR MAD; de cada armadilha conta só a coleta mais nova (a primeira coleta não tem MAD).
   - A leitura vale pelo mesmo "Limite de dias" das visitas (Mais › Configurações); passou, não pinta.
   - Cultura sem limite: o MAD aparece no resumo, mas não muda a cor. */
const arChave = c => String(c || '').trim().toUpperCase();
function arLimite(cultura) { const L = (D.cfg && D.cfg.madLimites) || {}, x = L[arChave(cultura)]; return x && typeof x.c === 'number' && typeof x.d === 'number' && x.c <= x.d ? x : null; }
function arMosca(a, hoje) {
  if (!a || a.encerrado) return null; hoje = hoje || hojeStr(); let m = null;
  arArmadilhas().forEach(f => {
    const t = arTalhao(f); if (!t || t.id !== a.id) return;
    const x = arLeituras(f.id).find(r => r.data <= hoje); if (!x || x.mad == null) return;
    const dias = Sev.diasDesde(x.data, hoje); if (Sev.vencida(dias, limDias())) return;
    if (!m || x.mad > m.mad) m = { mad: x.mad, data: x.data, dias: dias, nome: f.nome || 'armadilha', fixoId: f.id };
  });
  if (!m) return null; m.lim = arLimite(a.cultura); m.nivel = m.lim ? Sev.nivel(m.mad, m.lim) : null; return m;
}
/* junta a mosca ao nível das pragas: com visita válida (Equilíbrio, Controle, Dano) vale o pior dos dois; sem visita, vencida ou sem
   situação, só a mosca em Controle ou Dano muda a cor (o verde da mosca não esconde que falta visitar) */
function arJunta(n, m) {
  if (!m || !m.nivel) return n;
  if (n === 'E' || n === 'C' || n === 'D') return Sev.ORDEM[m.nivel] > Sev.ORDEM[n] ? m.nivel : n;
  return m.nivel === 'E' ? n : m.nivel;
}
function arSitArea(e, a) { const m = arMosca(a); if (!m) return e; return Object.assign({}, e, { mosca: m, nivelPragas: e.nivel, nivel: arJunta(e.nivel, m) }); }
/* a linha do resumo do talhão */
function arLinhaResumo(m) {
  if (!m) return '';
  return '<span>Mosca-das-frutas</span><b>MAD ' + arNum(m.mad) + ' · ' + esc(m.nome) + ' (' + fmtD(m.data) + ')' + (m.nivel ? ' · ' + esc(Sev.NOMES[m.nivel]) : ' · sem limite para a cultura') + '</b>';
}
