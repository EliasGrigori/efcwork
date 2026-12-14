/* ===== carga.js ===== */
/* Monitoramento · carga.js — carga dos limites revisados (v0.6.14, ITEM 386). Lógica pura, sem tela. Prefixo: Carga.
   O arquivo (.json) sai da planilha de revisão pelo tools/carga/planilha-para-carga.py e é aberto em Pragas › Importar.
   Formato: { formato: 'monitoramento-limites', versao: 1, titulo, data, pragas: [ { chave, nome, cientifico, categoria,
     culturas: [c], conferir, obs, catalogo: { nome, confiavel } | null, fonte: { titulo, url } | null,
     indicadores: [ { nome, tipo, base, unidade, c, d } ] } ] }
   Regras (respostas A a F de 29/11/2026):
   - praga que já veio de uma carga (mesma `chave`) ou que é o mesmo cadastro (o nome do catálogo, só nesta cultura) é ATUALIZADA;
     o resto entra como praga NOVA, com o nome do Cropwise (nome repetido ganha a cultura entre parênteses);
   - nunca sobrescreve: limite que já existe e é diferente fica como está e aparece na lista "não muda";
   - campo em branco entra vazio, marcado como "a preencher"; "Conferir" na planilha vira "a conferir" no app;
   - nada é apagado. */
const Carga = (function () {
  const C = typeof Catalogo !== 'undefined' ? Catalogo : (typeof require !== 'undefined' ? require('./catalogo.js') : null);
  const TIPOS = ['media', 'porcentagem', 'presenca'], CATS = ['Inseto', 'Ácaro', 'Doença', 'Nematoide', 'Inimigo natural'];
  const num = v => (v === '' || v == null || isNaN(+v) ? null : +v);
  /* confere o arquivo; devolve a lista de problemas (vazia = pode seguir) */
  function valida(j) {
    const e = [];
    if (!j || typeof j !== 'object') return ['O arquivo não é uma carga de limites.'];
    if (j.formato !== 'monitoramento-limites') e.push('O arquivo não é uma carga de limites do Monitoramento.');
    if (j.versao !== 1) e.push('Versão do arquivo desconhecida (' + j.versao + ').');
    if (!Array.isArray(j.pragas) || !j.pragas.length) e.push('O arquivo não traz pragas.');
    (j.pragas || []).forEach((p, k) => {
      const q = 'Praga ' + (k + 1) + (p && p.nome ? ' (' + p.nome + ')' : '') + ': ';
      if (!p || !String(p.nome || '').trim()) { e.push(q + 'falta o nome.'); return; }
      if (CATS.indexOf(p.categoria) < 0) e.push(q + 'categoria desconhecida.');
      if (!Array.isArray(p.indicadores) || !p.indicadores.length) e.push(q + 'sem indicadores.');
      (p.indicadores || []).forEach((i, n) => {
        const r = q + 'indicador ' + (n + 1) + ': ', c = num(i.c), d = num(i.d);
        if (!String(i.nome || '').trim()) e.push(r + 'falta o nome.');
        if (TIPOS.indexOf(i.tipo) < 0) e.push(r + 'tipo desconhecido.');
        if ((c == null) !== (d == null)) e.push(r + 'só um dos limites veio preenchido.');
        if (c != null && !(c > 0 && d > c)) e.push(r + 'o Dano precisa ser maior que o Controle, e o Controle maior que 0.');
        if (c != null && i.tipo !== 'media' && d > 100) e.push(r + 'o Dano não pode passar de 100 %.');
      });
    });
    return e;
  }
  const inimigo = cat => cat === 'Inimigo natural';
  /* o indicador do app a partir do da carga */
  function indDe(id, i, cat) {
    const c = inimigo(cat) ? null : num(i.c), d = inimigo(cat) ? null : num(i.d), base = i.tipo === 'porcentagem' ? num(i.base) : null;
    const o = { id: id, nome: String(i.nome).trim(), tipo: i.tipo, mapa: !inimigo(cat) };
    if (c != null) o.limites = { padrao: { c: c, d: d } };
    if (i.tipo !== 'presenca' && i.unidade) o.unidade = String(i.unidade).trim().toLowerCase();
    if (base != null && base >= 1) o.base = Math.round(base);
    if (!inimigo(cat) && (c == null || (i.tipo === 'porcentagem' && !(base >= 1)))) o.aPreencher = true;
    o.orig = String(i.nome).trim(); /* revisor D2: o nome da planilha fica guardado; renomear no app não duplica na próxima carga */
    return o;
  }
  const H = typeof Hist !== 'undefined' ? Hist : require('./hist.js'), P = H.paramsDe;
  const semLim = i => !(i.limites && i.limites.padrao);
  const soNesta = (p, cult) => (p.culturas || []).length === 1 && C.canon(p.culturas[0]) === C.canon(cult);
  /* o plano: o que entra, o que muda e o que fica como está. `novoId` gera os ids (o do banco no app). */
  function plano(j, pragas, novoId) {
    pragas = pragas || []; const itens = [], usados = new Set(pragas.map(p => C.norm(p.nome))), alvos = new Set();
    /* nomes que se repetem (na carga ou no cadastro) ganham a cultura: "Tripes (Coco)" */
    const conta = {}; j.pragas.forEach(p => { const k = C.norm(p.nome); conta[k] = (conta[k] || 0) + 1; });
    j.pragas.forEach(p => {
      const cult = (p.culturas || [])[0] || '';
      /* revisor B2: um cadastro recebe uma linha só por carga, e só se ele vale só para esta cultura (praga de várias culturas não mistura limites) */
      let alvo = pragas.find(x => x.chave && x.chave === p.chave && !alvos.has(x.id)) ||
        (p.catalogo && p.catalogo.confiavel ? pragas.find(x => !x.chave && !alvos.has(x.id) && C.norm(x.nome) === C.norm(p.catalogo.nome) && soNesta(x, cult)) : null);
      if (alvo) { alvos.add(alvo.id);
        const inds = (alvo.indicadores || []).map(i => Object.assign({}, i)), reg = [], conflitos = [];
        p.indicadores.forEach(i => {
          const ex = inds.find(x => C.norm(x.orig || '') === C.norm(i.nome)) || inds.find(x => !x.orig && C.norm(x.nome) === C.norm(i.nome));
          if (!ex) { const n = indDe(alvo.id + '_' + novoId(), i, alvo.categoria); inds.push(n); reg.push({ ind: n.id, nome: n.nome, ev: 'novo', antes: null, depois: P(n) }); return; }
          const n = indDe(ex.id, i, alvo.categoria), a = P(ex), b = P(n);
          if (['tipo', 'base', 'c', 'd'].every(k => String(a[k] == null ? '' : a[k]) === String(b[k] == null ? '' : b[k]))) return;
          /* revisor I4: só preenche o que está vazio, campo por campo; o que já tem valor diferente nunca é trocado */
          const limDif = !semLim(ex) && (a.c !== b.c || a.d !== b.d), baseDif = a.base != null && b.base != null && a.base !== b.base;
          if (a.tipo !== b.tipo || limDif || baseDif) { conflitos.push({ nome: ex.nome, hoje: a, carga: b }); return; }
          const m = Object.assign({}, ex); if (semLim(ex) && n.limites) m.limites = Object.assign({}, ex.limites || {}, { padrao: n.limites.padrao }); if (a.base == null && n.base) m.base = n.base;
          if (!m.orig) m.orig = n.orig;
          const fl = !(m.limites && m.limites.padrao) || (m.tipo === 'porcentagem' && !(m.base >= 1)); if (fl && !inimigo(alvo.categoria)) m.aPreencher = true; else delete m.aPreencher;
          if (H.igual(a, P(m))) return; inds[inds.indexOf(ex)] = m; reg.push({ ind: m.id, nome: m.nome, ev: 'mudou', antes: a, depois: P(m) });
        });
        const patch = { indicadores: inds, chave: p.chave };
        if (p.conferir && !alvo.conferir) patch.conferir = true;
        if (p.obs && !alvo.obs) patch.obs = p.obs;
        itens.push({ acao: reg.length || patch.conferir || patch.obs || alvo.chave !== p.chave ? 'atualiza' : 'igual', p: p, alvo: alvo, id: alvo.id, nome: alvo.nome, patch: patch, reg: reg, conflitos: conflitos });
        return;
      }
      let nome = String(p.nome).trim(); const k = C.norm(nome);
      if (conta[k] > 1 || usados.has(k)) nome = nome + ' (' + cult + ')';
      for (let n = 2; usados.has(C.norm(nome)); n++) nome = String(p.nome).trim() + ' (' + cult + ' ' + n + ')';
      usados.add(C.norm(nome));
      const id = novoId(), nomes = {}, inds = p.indicadores.map(i => {
        let nm = String(i.nome).trim(); for (let n = 2; nomes[C.norm(nm)]; n++) nm = String(i.nome).trim() + ' ' + n; nomes[C.norm(nm)] = 1;
        return indDe(id + '_' + novoId(), Object.assign({}, i, { nome: nm }), p.categoria); });
      const doc = { nome: nome, cientifico: p.cientifico || '', categoria: p.categoria, culturas: (p.culturas || []).slice(), indicadores: inds, origem: 'planilha', chave: p.chave };
      if (p.conferir) doc.conferir = true; if (p.obs) doc.obs = p.obs; if (p.fonte && p.fonte.url) doc.fonte = p.fonte;
      itens.push({ acao: 'nova', p: p, id: id, nome: nome, doc: doc, reg: inds.map(i => ({ ind: i.id, nome: i.nome, ev: 'novo', antes: null, depois: P(i) })), conflitos: [] });
    });
    const inds = itens.flatMap(x => x.acao === 'nova' ? x.doc.indicadores : x.patch.indicadores.filter(i => x.reg.some(r => r.ind === i.id)));
    const resumo = { novas: itens.filter(x => x.acao === 'nova').length, atualizadas: itens.filter(x => x.acao === 'atualiza').length, iguais: itens.filter(x => x.acao === 'igual').length,
      indicadores: inds.length, comLimite: inds.filter(i => i.limites && i.limites.padrao).length, falta: inds.filter(i => i.aPreencher).length,
      conferir: itens.filter(x => (x.doc || x.patch).conferir).length, conflitos: itens.reduce((t, x) => t + x.conflitos.length, 0) };
    return { itens: itens, resumo: resumo };
  }
  return { valida, plano, indDe };
})();
if (typeof module !== 'undefined') module.exports = Carga;

