/* PROPOSTA da varredura versão 2 · Início (ITENS 1027 a 1033). Só para as fotos da página de aprovação: carrega por cima do app montado.
   Nada disto está no app; o que passar vai para src/ (moderno.css, tarefas.js, tarefas.css, inicio.js). */
(function () {
  const css = document.createElement('style');
  css.textContent = [
    /* 1027 · Pede atenção: o número sem caixinha, na cor do aviso */
    '.mo-atn{background:none!important;min-width:32px;height:auto;padding:0;place-items:center start;font-size:18px}',
    /* 1028 · contador ao lado do nome do painel sem caixinha (como os totais das tabelas) */
    '.ini-gr .pn .hd em{background:none;padding:0;font-size:12px;color:var(--tx3)}',
    /* 1029 · Próximas coletas: o dia sem caixinha; hoje em dourado */
    '.mo-dia{border:0;background:none;width:44px;height:auto}.mo-dia.hj{background:none}.mo-dia.hj b{color:var(--aTx)}',
    /* 1030 · celular: o nome da tarefa inteiro (quebra em mais de uma linha) */
    '@media(max-width:599px){.pn .tf-li .tx b{white-space:normal;overflow:visible;text-overflow:clip}}',
    '.fm-r .fm-dib{margin-left:6px}'
  ].join('\n');
  document.head.appendChild(css);

  /* 1031 · tarefa sem prazo: sem a pílula "no prazo" (o grupo "Sem prazo" já diz) */
  const linhaOrig = tfLinha;
  tfLinha = function (t) {
    const h = linhaOrig.apply(this, arguments);
    return !t.prazo && t.status === 'todo' ? h.replace(/<span class="pill ok">no prazo<\/span>/, '') : h;
  };

  /* 1032 · Nova tarefa: a explicação da rotina sai de baixo do campo Repete e vai para o ícone de informação */
  const fOrig = LC_FORM.tfEd;
  LC_FORM.tfEd = function (f) {
    const r = fOrig.apply(this, arguments), m = r.corpo.match(/<div class="fm-av ">[\s\S]*?<span>([\s\S]*?)<\/span><\/div>/);
    if (!m) return r;
    const txt = m[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    r.corpo = r.corpo.replace(m[0], '').replace('<span class="fm-r">Repete</span>', '<span class="fm-r">Repete' + lcDica('Sobre a rotina') + '</span>');
    /* o texto fica logo depois do bloco do campo Repete (conta as div abertas e fechadas) */
    const k = r.corpo.indexOf('<span class="fm-r">Repete'), p = r.corpo.lastIndexOf('<div class="fm-c', k);
    const blocoFim = (() => { let d = 0; const re = /<div\b|<\/div>/g; re.lastIndex = p; let x; while ((x = re.exec(r.corpo))) { d += x[0] === '</div>' ? -1 : 1; if (d === 0) return x.index + 6; } return -1; })();
    if (blocoFim > 0) r.corpo = r.corpo.slice(0, blocoFim) + lcDicaTxt(txt) + r.corpo.slice(blocoFim);
    return r;
  };

  /* 1033 · Atalhos: quando ainda não há atalhos, o painel some (no lugar da frase) */
  const iniOrig = TELAS.inicio;
  TELAS.inicio = function () {
    return iniOrig.apply(this, arguments).replace(/<section class="pn"><div class="hd"><h3>Atalhos<\/h3><\/div><div class="cpo"><p class="ini-vz">[\s\S]*?<\/p><\/div><\/section>/, '');
  };
})();
