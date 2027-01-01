/* Vértice Docs · Documento (v0.6.148, 0.7.6a): as notas na tela, como no Word.
   - nota de rodapé: no pé da folha onde está a marca dela, com o traço de separação; o paginador reserva o lugar (paginar.js, alturaNota);
   - nota de fim: no fim do documento, depois do traço de separação (passa para a folha seguinte quando não cabe);
   - a nota se edita ali mesmo (clicar e escrever); ao sair da nota, o texto vai para o footnotes.xml (ou endnotes.xml).
   Só roda no navegador (precisa medir). As medidas são em pt. */
import { Decoration } from 'prosemirror-view';
import { filhos } from './docx/xmlBruto.js';
import { porEspacos } from './espacos.js'; import { lerParagrafo } from './docx/lerDocx.js';
import { desenharParagrafo, definirNotas } from './paginar.js';
import { formatarNumero } from './cabecalhoRefs.js'; import { flagsDaTela, comMarcas, FORMATO_NOTA } from './notaFormato.js';
import { lerNotas, numerosDasNotas, comTextoDaNota, opcoesDeNotas, formatoDeNumero } from './notasXml.js';

const PX = 4 / 3;
export const SEPARADOR = 14; /* o traço de separação (uma linha de 11 pt com folga) */
const RE_REF = /<w:r\b[^>]*>(?:(?!<\/w:r>)[\s\S])*?<w:(?:foot|end)noteRef\/>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/;

export function criarNotas(ctx) {
  const cache = new Map();
  let nums = new Map(), lista = { f: new Map(), e: new Map() }, opc = { f: {}, e: {} }, doc = null, E = null, W = 0;
  const num = (t, id) => { const n = nums.get(t + ':' + id); return n ? formatoDeNumero(opc[t].fmt, n + (opc[t].ini || 1) - 1) : ''; };

  /** o parágrafo da nota, com o sinal no começo trocado por texto (o número) */
  function paragrafosDaNota(t, nota) {
    const n = num(t, nota.id);
    return nota.paragrafos.map((s) => {
      const xml = s.replace(RE_REF, `<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:t>${n}</w:t></w:r>`);
      return lerParagrafo(xml, filhos(xml)[0]);
    });
  }
  let larguras = null; /* v0.6.230: a largura do corpo de cada seção */
  const chaveDe = (t, nota, w) => t + nota.id + '|' + num(t, nota.id) + '|' + w + '|' + nota.paragrafos.join('');
  function alturaDe(t, id, w = W) {
    const nota = lista[t].get(id);
    if (!nota) return 0;
    const k = chaveDe(t, nota, w);
    if (cache.has(k)) return cache.get(k);
    const caixa = doc.createElement('div');
    caixa.style.cssText = `position:absolute;left:-10000px;top:0;width:${w}pt`;
    doc.body.appendChild(caixa);
    let h = 0;
    try {
      porEspacos(paragrafosDaNota(t, nota).map((p) => { const d = desenharParagrafo(doc, p, E); caixa.appendChild(d.el); return d; }), E.somaEspaco); /* v0.6.325 (D-285) */
      h = caixa.getBoundingClientRect().height / PX;
    } finally { caixa.remove(); }
    if (cache.size > 800) cache.clear();
    cache.set(k, h);
    return h;
  }

  /** antes de medir: o número de cada nota e o que o paginador precisa saber */
  function preparar(documento, estilos, corpo, largura, geoS) {
    larguras = geoS ? geoS.map((g) => g.largura) : null;
    doc = documento; E = estilos; W = largura;
    const partes = ctx.partes();
    nums = numerosDasNotas(corpo);
    opc = { f: opcoesDeNotas(partes, 'f'), e: opcoesDeNotas(partes, 'e') };
    lista = { f: new Map(lerNotas(partes, 'f').map((n) => [n.id, n])), e: new Map(lerNotas(partes, 'e').map((n) => [n.id, n])) };
    definirNotas({ num });
    const temF = [...nums.keys()].some((k) => k[0] === 'f');
    return temF ? { alturaNota: (id, sec) => alturaDe('f', id, (larguras && larguras[sec]) || W), alturaSeparador: SEPARADOR } : {};
  }
  const temNotas = () => nums.size > 0;

  /** as notas de rodapé (ids) com a marca nas linhas de uma folha (lista de pedaços) */
  function idsDaFolha(fl, porBloco) {
    const ids = [];
    for (const p of fl) {
      const m = porBloco.get(p.bloco);
      if (m && m.refs) for (const r of m.refs) if (r.t === 'f' && r.linha >= p.de && r.linha < p.ate && lista.f.has(r.id) && !ids.includes(r.id)) ids.push(r.id);
    }
    return ids;
  }
  const alturaDoBloco = (ids, w = W) => (ids.length ? SEPARADOR + ids.reduce((s, id) => s + alturaDe('f', id, w), 0) : 0);

  /* ---- a nota na tela ---- */
  function notaEl(t, nota) {
    const el = doc.createElement('div');
    el.className = 'dc-nt'; el.setAttribute('data-nota-ed', t + ':' + nota.id);
    const ds = paragrafosDaNota(t, nota).map((p) => desenharParagrafo(doc, p, E)), ps = ds.map((d) => d.el); el.style.display = 'flow-root'; porEspacos(ds, E.somaEspaco);
    ps.forEach((p, i) => {
      p.setAttribute('contenteditable', 'true'); p.setAttribute('spellcheck', 'true'); p.classList.add('dc-nt-p');
      if (i === 0 && p.firstChild && p.firstChild.nodeType === 1) { p.firstChild.setAttribute('contenteditable', 'false'); p.firstChild.classList.add('dc-nt-n'); }
      el.appendChild(p);
    });
    const textoAtual = () => ps.map((p, i) => { const c = p.cloneNode(true); const n = c.querySelector('.dc-nt-n'); if (n && i === 0) n.remove(); return c.textContent.replace(/​/g, '').replace(i === 0 ? /^\s+/ : /^$/, ''); }).join('\n');
    const antes = nota.texto; let formatou = false;
    /* v0.6.285 (Grok 230.7): negrito, itálico e sublinhado na nota (Ctrl+N, Ctrl+I, Ctrl+S ou a faixa) vão para o Word; antes só apareciam na tela */
    const formatar = (id) => { const k = FORMATO_NOTA[id]; if (!k || !ctx.view.editable) return false; doc.execCommand('styleWithCSS', false, true); doc.execCommand(k); formatou = true; return true; };
    el.addEventListener('focusin', () => { ctx.notaFoco = formatar; });
    el.addEventListener('beforeinput', (ev) => { if (/^format(Bold|Italic|Underline)$/.test(ev.inputType)) formatou = true; });
    /** as mudanças de formato: o que está na tela contra o que o XML (já com o texto novo) desenharia */
    const comFormatoNovo = (partes, tela) => {
      const n2 = lerNotas(partes, t).find((x) => x.id === nota.id); if (!n2 || n2.paragrafos.length !== tela.length) return partes;
      const caixa = doc.createElement('div'); caixa.style.cssText = `position:absolute;left:-10000px;top:0;width:${W}pt`; doc.body.appendChild(caixa); let dele;
      try { dele = paragrafosDaNota(t, n2).map((p, i) => { const d = desenharParagrafo(doc, p, E).el; if (i === 0 && d.firstChild && d.firstChild.nodeType === 1) d.firstChild.classList.add('dc-nt-n'); caixa.appendChild(d); return d; }).map((d, i) => flagsDaTela(d, i === 0)); } finally { caixa.remove(); }
      return comMarcas(partes, t, nota.id, n2.paragrafos, tela, dele);
    };
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); ctx.view.focus(); return; }
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey) { const id = { n: 'formatar.negrito', i: 'formatar.italico', s: 'formatar.sublinhado' }[String(ev.key).toLowerCase()]; if (id && formatar(id)) { ev.preventDefault(); ev.stopPropagation(); return; } }
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); ev.stopPropagation(); ctx.view.focus(); }
    });
    el.addEventListener('focusout', (ev) => {
      if (ev.relatedTarget && el.contains(ev.relatedTarget)) return;
      if (ctx.notaFoco === formatar) ctx.notaFoco = null;
      const novo = textoAtual(), tela = formatou ? ps.map((p, i) => flagsDaTela(p, i === 0)) : null;
      if (novo === antes && !tela) return;
      setTimeout(() => { if (ctx.gravarPartes) { ctx.gravarPartes((p) => { const q = novo === antes ? p : comTextoDaNota(p, t, nota.id, novo); return tela ? comFormatoNovo(q, tela) : q; }, 'Nota'); ctx.refazer(); } }, 0);
    });
    return el;
  }
  function blocoDeNotas(t, ids, topo, com, w = W, x = 0) {
    const raiz = doc.createElement('div');
    raiz.className = 'dc-notas'; raiz.setAttribute('contenteditable', 'false');
    raiz.style.cssText = `position:absolute;left:${x}pt;width:${w}pt;top:${topo}pt`;
    if (com !== false) { const sep = doc.createElement('div'); sep.className = 'dc-notas-sep'; sep.style.height = SEPARADOR + 'pt'; raiz.appendChild(sep); }
    for (const id of ids) raiz.appendChild(notaEl(t, lista[t].get(id)));
    return raiz;
  }
  const textoDosIds = (t, ids) => ids.map((id) => id + ':' + (lista[t].get(id) || { paragrafos: [] }).paragrafos.join('')).join('|');

  /** o pé de uma folha que não é a última: widget (sem altura) antes do vão, com as notas no fundo do corpo */
  function widgetDaFolha(k, ids, pos, alturaCorpo, fimDoPedaco) {
    if (!ids.length) return null;
    const topo = alturaCorpo - alturaDoBloco(ids) - fimDoPedaco;
    const caixa = doc.createElement('div');
    caixa.className = 'dc-notas-ancora'; caixa.setAttribute('contenteditable', 'false'); caixa.style.cssText = 'position:relative;height:0;overflow:visible';
    caixa.appendChild(blocoDeNotas('f', ids, topo));
    return Decoration.widget(pos, caixa, { side: -2, key: 'nf' + k + ':' + topo.toFixed(1) + ':' + textoDosIds('f', ids) + ':' + ids.map((id) => num('f', id)).join(','), ignoreSelection: true, stopEvent: () => true });
  }

  /** o fim do documento: as notas de rodapé da última folha e as notas de fim (que passam de folha quando não cabem). Devolve
      { decoracao, folhasExtras } */
  function fimDoDocumento(ultimaFolha, porBloco, pos, g) { /* g = { alturaCorpo, alturaPag, topo, vao, fim (fim do texto na última folha, pt do corpo) } */
    const idsF = idsDaFolha(ultimaFolha, porBloco);
    const idsE = [...nums.keys()].filter((k) => k[0] === 'e').map((k) => k.slice(2)).filter((id) => lista.e.has(id));
    if (!idsF.length && !idsE.length) return null;
    const raiz = doc.createElement('div');
    raiz.className = 'dc-notas-fim'; raiz.setAttribute('contenteditable', 'false'); raiz.style.cssText = 'position:relative;overflow:visible';
    const ancora = doc.createElement('div'); ancora.style.cssText = 'position:relative;height:0'; raiz.appendChild(ancora);
    const hF = alturaDoBloco(idsF);
    if (idsF.length) ancora.appendChild(blocoDeNotas('f', idsF, g.alturaCorpo - hF - g.fim));
    let extras = 0;
    if (idsE.length) {
      let cur = g.fim + SEPARADOR + 12, limite = g.alturaCorpo - hF;
      const sep = doc.createElement('div'); sep.className = 'dc-notas-sep dc-notas-sep-fim'; sep.style.cssText = `height:${SEPARADOR}pt;margin-top:12pt`;
      raiz.appendChild(sep);
      for (const id of idsE) {
        const h = alturaDe('e', id), nota = lista.e.get(id);
        if (cur + h > limite + 0.01 && cur > 0) { /* não cabe: a nota vai para o alto da folha seguinte (do ponto em que está ao alto do corpo da próxima) */
          const salto = doc.createElement('div'); salto.style.height = (g.alturaPag + g.vao - cur) + 'pt';
          raiz.appendChild(salto); cur = 0; limite = g.alturaCorpo; extras++;
        }
        raiz.appendChild(notaEl('e', nota)); cur += h;
      }
    }
    return { decoracao: Decoration.widget(pos, raiz, { side: 1, key: 'nfim:' + g.fim.toFixed(1) + ':' + textoDosIds('f', idsF) + textoDosIds('e', idsE) + ':' + [...nums].map(([k, n]) => k + '=' + n + num(k[0], k.slice(2))).join(','), ignoreSelection: true, stopEvent: () => true }), folhasExtras: extras };
  }

  /** a numeração das marcas na tela (formato e começo) vai para o elemento do editor (contador de CSS) */
  function naVista(el) {
    if (!el) return;
    const f = opc.f, e = opc.e;
    el.style.counterReset = `nf ${(f.ini || 1) - 1} ne ${(e.ini || 1) - 1}`;
    el.setAttribute('data-nf', f.fmt || 'decimal'); el.setAttribute('data-ne', e.fmt || 'lowerRoman');
  }
  /** v0.6.236: onde fica cada nota: as de rodapé no pé da folha da marca, as de fim depois do texto, passando para folhas novas quando não
      cabem (também com seções: a folha nova é igual à última). Acrescenta as folhas que faltarem; serve para a tela e para a impressão. */
  let ultimo = null;
  const lugarDe = ({ FP, alturaCorpo, alturaPag, vao }) => { const f0 = FP && FP.lista[0], rl = f0 ? f0.left + f0.g.pag.esq : 0, rt = f0 ? f0.g.topo : 0; return (k) => { const f = FP && FP.lista[k]; return f ? { x: f.left + f.g.pag.esq - rl, y: f.top + f.g.topo - rt, w: f.g.largura, h: f.g.alturaCorpo ?? alturaCorpo } : { x: 0, y: k * (alturaPag + vao), w: W, h: alturaCorpo }; }; };
  function planejar(g) {
    const { FP, folhas, porBloco, vao, pares } = g, lugar = lugarDe(g), out = [];
    folhas.forEach((fl, k) => { const ids = idsDaFolha(fl, porBloco), l = lugar(k); if (ids.length) out.push({ t: 'f', k, ids, y: l.h - alturaDoBloco(ids, l.w), sep: true }); });
    const idsE = [...nums.keys()].filter((q) => q[0] === 'e').map((q) => q.slice(2)).filter((id) => lista.e.has(id)); if (!idsE.length) return out;
    let k = folhas.length - 1, l = lugar(k); const daF = out.find((x) => x.k === k);
    const fimTexto = (folhas[k] || []).reduce((mx, p) => { const m = porBloco.get(p.bloco); return Math.max(mx, m ? p.y + m.linhas.slice(p.de, p.ate).reduce((s, x) => s + x.altura, 0) : 0); }, 0);
    let cur = fimTexto + 12 + SEPARADOR, limite = l.h - (daF ? alturaDoBloco(daF.ids, l.w) : 0), seg = { t: 'e', k, ids: [], y: fimTexto + 12, sep: true }; out.push(seg);
    for (const id of idsE) {
      const h = alturaDe('e', id, l.w);
      if (cur + h > limite + 0.01 && cur > 0) {
        folhas.push([]); if (folhas.secoes) folhas.secoes.push(folhas.secoes[folhas.secoes.length - 1]);
        if (FP) { const u = FP.lista[FP.lista.length - 1], n = u.numero + 1, a = u.g.pag.altura + vao; FP.lista.push({ ...u, k: u.k + 1, top: u.top + a, numero: n, kind: pares && n % 2 === 0 ? 'even' : 'default', texto: formatarNumero(n, u.g.numeracao.fmt) }); FP.altura += a; }
        k = folhas.length - 1; l = lugar(k); cur = 0; limite = l.h; seg = { t: 'e', k, ids: [], y: 0, sep: false }; out.push(seg);
      }
      seg.ids.push(id); cur += h;
    }
    return out;
  }
  /** v0.6.230 (Grok 148.15): no documento com seções (ou colunas), todas as notas numa camada presa ao alto do texto, cada uma no pé da folha dela */
  function nasSecoes(g, plano) {
    const camada = doc.createElement('div'), lugar = lugarDe(g); let chave = '';
    camada.className = 'dc-notas-ancora dc-notas-secoes'; camada.setAttribute('contenteditable', 'false'); camada.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:visible';
    for (const { t, k, ids, y, sep } of plano) { const l = lugar(k); camada.appendChild(blocoDeNotas(t, ids, l.y + y, sep, l.w, l.x)); chave += `${t}${k}:${(l.y + y).toFixed(1)}:${l.w}:${textoDosIds(t, ids)}:${ids.map((id) => num(t, id)).join(',')};`; }
    if (plano.length) g.decos.push(Decoration.widget(0, camada, { side: -3, key: 'ns' + chave, ignoreSelection: true, stopEvent: () => true }));
  }
  /** no fim do cálculo das folhas: as notas da última folha e as de fim (acrescenta folhas quando as de fim passam) e a numeração na tela */
  function fim(g) {
    const { F, folhas, porBloco, pmDoc, decos, alturaCorpo, alturaPag, topo, vao } = g; ultimo = null;
    if (temNotas()) {
      const uf = folhas[folhas.length - 1] || [], up = uf[uf.length - 1], um = up && porBloco.get(up.bloco);
      ultimo = planejar(g);
      if (F) nasSecoes(g, ultimo); else {
        const nf = fimDoDocumento(uf, porBloco, pmDoc.content.size, { alturaCorpo, alturaPag, topo, vao, fim: um ? up.y + um.linhas.slice(up.de, up.ate).reduce((s, l) => s + l.altura, 0) : 0 });
        if (nf) decos.push(nf.decoracao);
      }
    }
    if (ctx.view) naVista(ctx.view.dom);
  }
  /** v0.6.236: as notas da folha k para a impressão e o PDF (antes só apareciam na tela), no corpo da folha, com a largura w */
  const paraImprimir = (k, w) => (ultimo || []).filter((x) => x.k === k && (x.ids.length || x.sep)).map((x) => blocoDeNotas(x.t, x.ids, x.y, x.sep, w));
  return { preparar, temNotas, fim, paraImprimir, idsDaFolha, widgetDaFolha, fimDoDocumento, naVista, num, alturaDe };
}
