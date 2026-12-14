/* MAQUETE · Impressos com documento renovado no Vértice (ITENS 1006 a 1008). Só nas fotos; NÃO entra no app.
   pqSemear() põe na memória da página 3 PDFs do Vértice INVENTADOS (só nomes de teste); pqSub(['1006a'|'1006b','1007']) liga a proposta. */
(function () {
  const ag = n => new Date(Date.now() - n * 864e5).toISOString();
  let LIG = []; const tem = k => LIG.indexOf(k) >= 0;
  window.pqSemear = () => {
    S.ivDocs = [
      { id: 'vtA', pasta: 'Fichas e custódias', versao: 1, em: ag(40), porNome: 'Pessoa Teste', nome: 'Certificado de teste A', tipo: 'pdf', status: '', codigo: 'EXT-T01', alteradoPor: 'Pessoa Teste', bytes: 120000, substituido: { em: ag(3), por: 'Pessoa Teste', novo: 'vtB' } },
      { id: 'vtB', pasta: 'Fichas e custódias', versao: 1, em: ag(3), porNome: 'Pessoa Teste', nome: 'Certificado de teste A', tipo: 'pdf', status: '', codigo: 'EXT-T01', alteradoPor: 'Pessoa Teste', bytes: 125000, renovaDe: 'vtA' },
      { id: 'vtC', pasta: 'Fichas e custódias', versao: 2, em: ag(10), porNome: 'Pessoa Teste', nome: 'Ficha de teste B', tipo: 'pdf', status: '', codigo: 'FIC-T02', alteradoPor: 'Pessoa Teste', bytes: 90000 }];
    S._ivLido = Date.now(); S._ivErro = ''; window.ivLer = async () => {}; try { localStorage.setItem('cw-tbparte-ip-docs', '"Fichas e custódias"'); delete S.tb['ip-docs']; } catch (e) {} render();
  };
  const tbOrig = window.tbHTML, sitOrig = window.ipSit, gvOrig = window.ivGaveta;
  window.tbHTML = cfg => { if (cfg && cfg.id === 'ip-docs') { if (tem('1006b')) cfg.linhas = cfg.linhas.filter(d => !(d._vt && d._vt.substituido)); else if (tem('1006a')) cfg.linhas.forEach(d => { if (d._vt && d._vt.substituido) d.status = 'obsoleto'; }); } return tbOrig(cfg); };
  window.ipSit = d => (tem('1006a') && d._vt && d._vt.substituido) ? ['Substituído', ''] : sitOrig(d);
  window.ivGaveta = id => {
    const o = gvOrig(id); if (!o || !tem('1007')) return o; const x = ivDe(id);
    if (x.substituido) { const n = ivDe(x.substituido.novo);
      o.pill = '<span class="pill">Substituído</span>'; o.cabAcoes = ''; /* o antigo não se troca */
      o.corpo = lcAv('<b>Substituído</b> em ' + esc(fmtD(diaLocal(x.substituido.em))) + ' por ' + esc(x.substituido.por) + ': este PDF não imprime mais. Use o vigente.', 'cr') + o.corpo.replace(/<div class="ip-bx">.*?<\/div>/, '');
      o.rodape = '<button type="button" class="bt">' + ic('baixar') + 'Baixar</button><span class="au-pesp"></span><button type="button" class="bt pr">' + ic('doc') + 'Abrir o vigente</button>';
      o.corpo = o.corpo.replace('<dl class="gv-fl">', '<dl class="gv-fl"><dt>Vigente</dt><dd>' + esc((n && n.codigo ? n.codigo + ' · ' : '') + (n ? n.nome : '')) + ' (' + esc(n ? fmtD(diaLocal(n.em)) : '') + ')</dd>');
    } else if (x.renovaDe) { const a = ivDe(x.renovaDe);
      o.corpo = o.corpo.replace('<dl class="gv-fl">', '<dl class="gv-fl"><dt>Renova</dt><dd>' + esc((a && a.codigo ? a.codigo + ' · ' : '') + (a ? a.nome : '')) + ' de ' + esc(a ? fmtD(diaLocal(a.em)) : '') + '</dd>'); }
    return o; };
  window.pqSub = l => { LIG = l || []; render(); if (S.gv) gvDesenha(true); };
})();
