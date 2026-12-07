/* MAQUETE da varredura versão 2 · Qualidade (ITENS 863 a 874). Só nas fotos; NÃO entra no app. pcQual(['863', ...]) liga os itens. */
(function () {
  let LIG = []; const tem = k => LIG.indexOf(k) >= 0;
  const linha = (rot, val, c) => '<div class="' + (c || '') + '"><span>' + esc(rot) + '</span><b class="num">' + esc(val) + '</b></div>';
  const ci = () => '<span class="pq-ci" aria-hidden="true">' + ic('info') + '</span>';
  /* 863: Análise de problemas na tabela padrão, com as partes na aba (Em aberto, Concluídas, Canceladas, Todos) */
  function anpTabela() {
    const u = S.user, todas = S.anl.slice().sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))), ab = todas.filter(x => x.situacao === 'aberta'), venc = ab.filter(anpVencida).length;
    const meta = ['<span>' + ab.length + ' em aberto</span>', venc ? metaPl(venc + ' com prazo vencido', 'cr', 'alerta') : '', '<span>' + todas.length + ' no total</span>'];
    const h = cabecalho({ titulo: 'Análise de problemas', abaNome: 'Análise de problemas', meta: meta.filter(Boolean), acoes: isSup(u) ? '<button type="button" class="bt pr" data-act="anp-nova">' + ic('mais') + 'Nova análise</button>' : '' });
    const anTxt = x => { if (x.situacao !== 'aberta') return ''; const I = anInfo({ t: 'anp', id: x.id }), fa = I ? anFalta(I) : []; return fa.length ? (anComecado(x) ? 'Análise incompleta' : 'Sem análise') : 'Análise completa'; };
    const anPill = x => { const t = anTxt(x); if (!t) return ''; return '<span class="pill ' + (t === 'Análise completa' ? 'ok' : t === 'Análise incompleta' ? 'wa' : '') + '">' + esc(t) + '</span>'; };
    return h + tbHTML({ id: 'anp-lista', titulo: 'Análise de problemas', unidade: 'análises', unidade1: 'análise', linhas: todas, aoClicar: id => anAbrir({ t: 'anp', id: id }),
      grupos: { v: x => x.situacao === 'aberta' ? 'aberta' : x.situacao === 'concluida' ? 'concluida' : 'cancelada', ordem: [['aberta', 'Em aberto'], ['concluida', 'Concluídas'], ['cancelada', 'Canceladas']], alerta: anpVencida },
      busca: x => [x.numero, x.titulo, x.descricao, x.respNome, x.local].join(' '), vazio: 'Nenhuma análise com este filtro.',
      cols: [{ k: 'nu', rot: 'Nº', v: x => String(x.numero || '').replace(/^ANP-\d{4}-/, 'ANP ') }, { k: 'pb', rot: 'Problema', v: x => x.titulo || '', cls: 'forte', longo: true },
        { k: 'or', rot: 'Origem', v: x => ANP_ORIG[x.origem] || '' }, { k: 'rp', rot: 'Responsável', v: x => x.respNome || '' },
        { k: 'pz', rot: 'Prazo', tipo: 'data', v: x => x.prazo, html: x => x.prazo ? '<span' + (anpVencida(x) ? ' class="nq-venc"' : '') + '>' + esc(fmtD(x.prazo)) + '</span>' : '' },
        { k: 'an', rot: 'Análise', v: anTxt, html: anPill }, { k: 'ac', rot: 'Ações', v: x => { const l = anAtivas(x.acoes); return l.length ? l.filter(a => a.st === 'feita').length + ' de ' + l.length : ''; } },
        { k: 'st', rot: 'Situação', v: x => (ANP_SIT[x.situacao] || ANP_SIT.aberta)[0], html: anpSitPill }] });
  }
  /* 864: Bugs e sugestões com Em aberto e Finalizados como partes na aba (sai o botão de Finalizados e o título "· Finalizados") */
  function bugsTabela() {
    const l = S.bugs.slice().sort((a, b) => String(b.ts).localeCompare(String(a.ts))), ab = l.filter(bsAberto), nv = ab.filter(b => (b.status || 'novo') === 'novo').length;
    const meta = ['<span>' + ab.length + ' em aberto</span>', bsPode() && nv ? metaPl(nv + (nv === 1 ? ' novo para ver' : ' novos para ver'), 'wa', 'alerta') : ''];
    const c = cabecalho({ titulo: 'Bugs e sugestões', abaNome: 'Bugs e sugestões', meta: meta.filter(Boolean), acoes: '<div class="bs-acs"><button type="button" class="bt pr" data-act="bs-novo">' + ic('mais') + 'Reportar ou sugerir</button></div>' });
    return c + tbHTML({ id: 'bs-todos', titulo: 'Bugs e sugestões', unidade: 'relatos', unidade1: 'relato', linhas: l, aoClicar: bsAbre, imprimir: bsPdf,
      grupos: { v: b => bsAberto(b) ? 'ab' : 'fin', ordem: [['ab', 'Em aberto'], ['fin', 'Finalizados']], alerta: b => (b.status || 'novo') === 'novo', alertaNome: 'Tem relato novo para ver' },
      busca: b => [bsNum(b), b.titulo, b.descricao, b.porNome, bsAreaNome(b.area)].join(' '), vazio: 'Nada com este filtro.',
      cols: [{ k: 'nu', rot: 'Nº', tipo: 'num', v: b => Number(b.numero) || null, html: b => esc(bsNum(b)) }, { k: 'ti', rot: 'Tipo', v: b => (BS_TIPOS[b.tipo] || BS_TIPOS.bug)[0], html: bsTipoPill },
        { k: 'tt', rot: 'Título', v: b => b.titulo || '', cls: 'forte', longo: true }, { k: 'pr', rot: 'Prioridade', v: bsPriNome, html: bsPriPill }, { k: 'ar', rot: 'Parte do app', v: b => bsAreaNome(b.area) },
        { k: 'qm', rot: 'Quem', v: b => b.porNome || '' }, { k: 'dt', rot: 'Data', tipo: 'data', v: b => b.ts ? diaLocal(b.ts) : '' }, { k: 'fi', rot: 'Finalizado em', tipo: 'data', v: b => bsFimEm(b) ? diaLocal(bsFimEm(b)) : '' },
        { k: 'st', rot: 'Situação', v: b => (BS_SIT[b.status || 'novo'] || BS_SIT.novo)[0], html: bsSitPill }] });
  }
  const qualOrig = TELAS.qualidade;
  TELAS.qualidade = aba => aba === 'analise' && tem('863') ? anpTabela() : aba === 'bugs' && tem('864') ? bugsTabela() : qualOrig(aba);
  function aplica() {
    const ct = document.querySelector('.cs-ct'), gv = document.getElementById('gv');
    /* 865: cada número do ícone de informação com o seu nome */
    const pn = ct && ct.querySelector('.ci-pn');
    if (pn && !pn.dataset.pq && tem('865')) { pn.dataset.pq = 1; const rows = [];
      [...pn.children].forEach(d => { const s = d.querySelector('span'), b = d.querySelector('b'), t = s ? s.textContent : '', v = b ? b.textContent : '';
        let m;
        if ((m = t.match(/^Abertas? de (\d+)$/))) { rows.push(linha('Em aberto', v, '')); rows.push('@F' + (Number(m[1]) - Number(v))); }
        else if ((m = t.match(/^Em aberto de (\d+)$/))) { rows.push(linha('Em aberto', v, '')); rows.push('@T' + m[1]); }
        else if ((m = t.match(/^(Realizad[oa]s?) em (\d{4}) · (.+)$/))) { rows.push(linha('Realizados em ' + m[2], v, d.className)); rows.push(linha('Horas em ' + m[2], m[3], '')); }
        else rows.push(d.outerHTML); });
      const fim = rows.filter(r => /^@/.test(r)).map(r => r[1] === 'F' ? linha('Fechadas', r.slice(2), '') : linha('Total', r.slice(2), ''));
      pn.innerHTML = rows.filter(r => !/^@/.test(r)).concat(fim).join(''); }
    if (gv) {
      /* 868 */
      if (tem('868')) gv.querySelectorAll('.gv-tx>.gv-det').forEach(d => { const a = d.previousElementSibling; if (!a) return; d.classList.toggle('pq-sem', d.getBoundingClientRect().top > a.getBoundingClientRect().top + 6); });
      /* 869 */
      if (tem('869')) gv.querySelectorAll('.gv-fl dd').forEach(dd => { if (/^ · /.test(dd.textContent)) dd.textContent = dd.textContent.replace(/^ · /, ''); });
      /* 870 */
      if (tem('870')) gv.querySelectorAll('.dd-b span, .dd-l li').forEach(x => { if (x.firstChild && x.firstChild.nodeType === 3 && x.firstChild.nodeValue === 'Abertas (inclui as vencidas)') x.firstChild.nodeValue = 'Abertas e vencidas'; });
      /* 873: só o que falta, em amarelo; o que a análise pede fica no ícone de informação */
      if (tem('873')) gv.querySelectorAll('.fm-av').forEach(a => { const t = a.textContent; if (a.dataset.pq || !/A análise pede:|a análise pede/.test(t)) return; a.dataset.pq = 1;
        const m = t.match(/Falta: (.*?)\.?$/); a.outerHTML = '<div class="pq-falta">' + ic('alerta') + '<span>' + (m ? '<b>Falta:</b> ' + esc(m[1]) : '<b>Análise completa.</b>') + '</span>' + ci() + '</div>'; });
      /* 874: explicações longas dos formulários vão para o ícone de informação ao lado do nome da janela */
      if (tem('874')) { const h2 = gv.querySelector('.gv-tx h2'), tit = h2 ? h2.textContent : '';
        const sai = [/^O app anota sozinho/, /^Só o responsável escreve/, /^A lista pode ficar em branco/, /^Quem está na lista entra/, /^Escolha a pessoa: entram/, /^Nenhum comentário\./, /^Um print da tela/];
        let tirou = false; gv.querySelectorAll('.fm-av, .cl-nt, .bs-fnota, small, p').forEach(a => { const t = (a.textContent || '').trim(); if (sai.some(r => r.test(t)) && !a.closest('.gv-tx')) { a.style.display = 'none'; tirou = true; } });
        if (tirou && h2 && !h2.querySelector('.pq-ci')) h2.insertAdjacentHTML('beforeend', ci()); }
    }
  }
  let ag = false;
  new MutationObserver(() => { if (ag || !LIG.length) return; ag = true; requestAnimationFrame(() => { ag = false; try { aplica(); } catch (e) { console.error(e); } }); }).observe(document.body, { childList: true, subtree: true });
  window.pcQual = function (l) {
    document.documentElement.className.split(/\s+/).filter(c => /^pq\d/.test(c)).forEach(c => document.documentElement.classList.remove(c));
    LIG = Array.isArray(l) ? l : l === true ? ['863', '864', '865', '866', '867', '868', '869', '870', '871', '872', '873', '874'] : []; LIG.forEach(k => document.documentElement.classList.add('pq' + k));
    if (typeof render === 'function') render(); if (S.gv && typeof gvDesenha === 'function') gvDesenha(true); setTimeout(aplica, 60);
  };
})();
