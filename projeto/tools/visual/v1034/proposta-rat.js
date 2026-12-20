/* PROPOSTA da varredura versão 2 · Rateios (ITENS 1034 a 1038). Só para as fotos da página de aprovação: carrega por cima do app montado.
   Nada disto está no app; o que passar vai para src/ (rateio.js, rateio.css, lanca.js). */
(function () {
  const css = document.createElement('style');
  /* 1037 · Escolher quais, no celular: o nome inteiro e a linha de baixo inteira */
  css.textContent = '@media(max-width:599px){.rt-pkl .fm-pki b,.rt-pkl .cb-ck small{white-space:normal;overflow:visible;text-overflow:clip}}';
  document.head.appendChild(css);

  /* 1034 · a tabela com partes: Pendentes, Com solicitação, Canceladas e Todos (o filtro "Situação" sai: a parte já diz) */
  const comPartes = cfg => {
    if (!cfg || cfg.id !== 'rt-lista' || cfg.grupos) return cfg;
    cfg.grupos = { v: r => r.canc ? 'canc' : r.sol ? 'sol' : 'pend', ordem: [['pend', 'Pendentes'], ['sol', 'Com solicitação'], ['canc', 'Canceladas']] };
    cfg.filtros = (cfg.filtros || []).filter(f => f.k !== 'si');
    return cfg;
  };
  const filtOrig = tbFiltrar; tbFiltrar = function (cfg) { comPartes(cfg); return filtOrig.apply(this, arguments); };
  const htmlOrig = tbHTML; tbHTML = function (cfg) { comPartes(cfg); return htmlOrig.apply(this, arguments); };

  /* 1038 · o nome da página igual ao do menu: "Rateios" */
  const cabOrig = cabecalho; cabecalho = function (o) { if (o && o.titulo === 'Rateio' && S.rota.area === 'rateios') o = Object.assign({}, o, { titulo: 'Rateios' }); return cabOrig.call(this, o); };

  /* 1035 e 1036 · Emitir: as notas saem do corpo; O.S no ícone ao lado do passo 3; a nota do fim no ícone do título */
  const desfaz = s => s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const fOrig = LC_FORM.rtEmit;
  LC_FORM.rtEmit = function (f) {
    const r = fOrig.apply(this, arguments); if (!r) return r;
    const av = [...r.corpo.matchAll(/<div class="fm-av ">[\s\S]*?<span>([\s\S]*?)<\/span><\/div>/g)];
    av.forEach(m => {
      const t = desfaz(m[1]);
      if (/remessa/.test(t)) { r.corpo = r.corpo.replace(m[0], lcDicaTxt(t)).replace('<p class="gv-h">3 · O.S das remessas</p>', '<p class="gv-h rt-gh">3 · O.S das remessas' + lcDica('Sobre a O.S das remessas') + '</p>'); }
      else if (/Com a solicitação emitida/.test(t)) { r.corpo = r.corpo.replace(m[0], ''); r.ajuda = esc(t); }
    });
    return r;
  };
  /* o ícone do passo também abre e fecha o texto logo abaixo */
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.rt-gh [data-act="fm-dica"]'); if (!t) return; const p = t.closest('.rt-gh').nextElementSibling; if (p && p.classList.contains('fm-dica')) { p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); } });
  try { render(); } catch (e) {}
})();
