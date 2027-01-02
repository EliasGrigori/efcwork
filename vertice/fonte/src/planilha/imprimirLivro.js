/* Vértice Docs — Planilha: imprimir e PDF sem depender da tela (v0.6.17). Estas funções saíram do Planilha.jsx sem mudar
   o que fazem: recebem o conteúdo (c) e o motor de contas e devolvem as páginas. Servem à tela (Imprimir, PDF, Compartilhar)
   e à Ponte 2 (preencher uma cópia em memória e imprimir a pedido do EFCwork). */
import { imprimirMoldura } from '../ui/imprimirMoldura.js';
import { RX_FIGURA, vistaDaImagem } from '../nucleo/figuras.js'; /* v0.6.259 */
import { MAX_LIN, MAX_COL, chave, lerChave, textoFaixa, normalFaixa, lerEndereco } from './ref.js';
import { svgDaImagem } from './imagemAparencia.js';
import { eixo, largPadrao, altPadrao, estiloDe, mescladas, mesclaEm } from './modelo.js';
import { textoCelula } from './grade.js';
import { objetosDaAba } from './objetos.js';
import { folgaDoDesenho, semDicaSa, svgDaForma } from './formas.js'; import { visiveis } from './organizar.js'; /* v0.6.337 */
import { dadosDaFaixa, faixaDoResumo } from './graficos.js';
import { TEMA_CLARO, svgDoGrafico } from './desenhoGrafico.js';
import { barraDeDados, temBarras, iconeCondicional, temIcones } from './regras.js'; /* v0.6.177: e os ícones */
import { lerFaixaDoLivro } from './xlsx/graficosXlsx.js';
import { dadosDoMini, temMini } from './minigraficos.js'; import { temFoto } from './fotoCelula.js'; import { fotoDaCelula, fotoParaPapel } from './fotoInternet.js'; /* v0.6.231 e v0.6.232 */
import { paginar, normalizarImp, lerAreas, PX_PT } from './impressao.js'; import { larguraHelvetica } from './impressaoPdf.js';
import { desenharPaginas, svgDaPagina, FATOR_FONTE } from './paginaDesenho.js';

/** Texto da célula ligada a uma forma (caixa de texto que mostra o valor da célula). */
export const lerLigadoDe = (c, motor, idPadrao) => (lg) => {
  const idA = lg && lg.aba && c.abas[lg.aba] ? lg.aba : idPadrao;
  const p = lg && lerChave(lg.ref);
  if (!p) return '';
  try { return textoCelula(motor, c, idA, p.l, p.c).t; } catch { return ''; }
};

/** Lê a faixa dos dados de um gráfico ("A1:C20" ou "Resumo!A1:C20") e devolve { d, erro, fx, aba }. */
/** v0.6.246: a foto da IMAGEM no papel, no lugar do texto (se o site não deixa copiar, sai o texto) */
const fotoWeb = (motor, id, l, c, t) => { const f = t && fotoDaCelula(motor, id, l, c), im = f && fotoParaPapel(f, t); return im ? { foto: im, t: '' } : {}; };

export function lerDadosGrafico(c, motor, texto, porLinhas, abaPadrao, mostrarOcultos = false) {
  let t = String(texto || '').trim();
  let abaD = abaPadrao;
  const m = /^(?:'([^']+)'|([^!]+))!(.+)$/.exec(t);
  if (m) {
    const nome = (m[1] || m[2]).trim();
    const id = c.ordem.find((x) => c.abas[x].nome.toLocaleLowerCase('pt-BR') === nome.toLocaleLowerCase('pt-BR'));
    if (!id) return { erro: `Não achei a aba "${nome}".`, d: { cats: [], series: [] } };
    abaD = id; t = m[3].trim();
  }
  const rs = faixaDoResumo(c.abas[abaD], t); /* v0.6.228: gráfico ligado à tabela dinâmica */
  if (rs && !rs.f) return { erro: c.abas[abaD] && (c.abas[abaD].din || c.abas[abaD].dins) ? 'O resumo precisa de um campo em Linhas e outro em Valores para virar gráfico.' : 'A tabela dinâmica deste gráfico não existe mais.', d: { cats: [], series: [] } };
  const f0 = rs ? rs.f : lerEndereco(t.toUpperCase());
  if (!f0) return { erro: t ? 'Diga as células, por exemplo A1:C20.' : '', d: { cats: [], series: [] } };
  const f = normalFaixa(f0);
  if ((f.l2 - f.l1 + 1) > 5000 || (f.c2 - f.c1 + 1) > 60) return { erro: 'Faixa grande demais para um gráfico (até 5.000 linhas e 60 colunas).', d: { cats: [], series: [] } };
  const AD = c.abas[abaD];
  /* v0.6.1: como no Excel, linhas e colunas ocultas ficam fora (a não ser que o gráfico peça para mostrar) */
  const oc0 = !mostrarOcultos && AD && (AD.ocL || AD.ocC) ? { l: AD.ocL || {}, c: AD.ocC || {} } : null, ocultos = rs ? faixaDoResumo(AD, t, oc0).ocultos : oc0;
  const fmtDe = (l, cc) => { const x = AD && AD.cel[chave(l, cc)]; return x ? estiloDe(c, x).nf || null : null; };
  const d = dadosDaFaixa(f, (l, cc) => { const v = motor.valor(abaD, l, cc); return v && typeof v === 'object' ? null : v; }, (l, cc) => textoCelula(motor, c, abaD, l, cc).t, porLinhas, fmtDe, ocultos, rs && rs.resumo);
  return { d, fx: rs ? t : textoFaixa(f), aba: abaD, ocultas: rs ? 0 : d.ocultas || 0 };
}

/** O que a impressão precisa saber de uma aba: tamanhos, texto de cada célula, mescladas e os objetos já desenhados. */
/** SVG de um gráfico da aba idA. O do Excel (e o do Excel 2016) lê as células pelas referências dele e usa temaXl; k aumenta só esse. */
export function svgDoGraficoDoLivro(c, motor, idA, g, { w, h, tema = TEMA_CLARO, temaXl = tema, k = 1 }) {
  if (g.t === 'excel' || g.t === 'cx') return svgDoGrafico(g, null, { w: w * k, h: h * k, tema: temaXl, lerFaixa: lerFaixaDoLivro(c, motor, idA, g.plano && g.plano.soVisiveis === false) });
  const ld = lerDadosGrafico(c, motor, g.dados.fx, !!g.porLinhas, g.dados.aba && c.abas[g.dados.aba] ? g.dados.aba : idA, !!(g.op && g.op.ocultos));
  return svgDoGrafico(g, ld.d, { w, h, tema });
}

export function fonteImpressao(c, motor, idA, nomeArquivo) {
  const A = c.abas[idA];
  const ec = eixo(A.larg, A.ocC, largPadrao(A), MAX_COL), el = eixo(A.alt, A.ocL, altPadrao(A), MAX_LIN);
  const ms = mescladas(A);
  const comBarras = temBarras(A), comIcones = temIcones(A);
  const comMini = temMini(A), escMini = new Map();
  const objetos = visiveis(objetosDaAba(A)).map((o) => {
    const folga = folgaDoDesenho(o); if (folga) o = { ...o, folga }; /* v0.6.328 (D-310) */
    if (o.tipo === 'grafico') {
      return { ...o, svg: svgDoGraficoDoLivro(c, motor, idA, o.g, { w: o.w, h: o.h }) };
    }
    /* v0.6.8 (Grok): o texto das formas também vai como texto (invisível, por cima da imagem) para dar para pesquisar no PDF */
    if (o.tipo === 'forma') { o = semDicaSa(o); /* v0.6.341 */
      const ll = lerLigadoDe(c, motor, idA);
      const texto = (o.partes || []).map((pp) => (pp.texto && pp.texto.ligado ? ll(pp.texto.ligado) || '' : pp.texto && pp.texto.pars ? pp.texto.pars.map((q) => (q.runs || []).map((r) => r.t || '').join('')).join(' ') : '')).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      return { ...o, svg: svgDaForma(o, Math.max(1, o.w), Math.max(1, o.h), { lerLigado: ll, uid: 'imp' + o.id }), ...(texto ? { textoOculto: texto.slice(0, 500) } : {}) };
    }
    /* v0.6.78: a imagem do Excel (logotipo, marca d'água) sai como imagem; antes caía no desenho da assinatura (linha + "Picture") */
    if (o.tipo === 'imagem') {
      const src = RX_FIGURA.test(String(o.src || '')) ? vistaDaImagem(o.src) : '';
      return { ...o, svg: svgDaImagem(o, src, 'imp' + o.id) }; /* v0.6.191 (F136): com corte, giro, espelho e moldura */
    }
    const nome = String(o.nome || '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const lin = Math.round(o.h * 0.72);
    return { ...o, svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${o.w} ${o.h}" width="${o.w}" height="${o.h}">${o.rub ? `<image href="${o.rub}" xlink:href="${o.rub}" x="6" y="2" width="${o.w - 12}" height="${lin - 4}" preserveAspectRatio="xMidYMax meet"/>` : ''}<line x1="6" y1="${lin}" x2="${o.w - 6}" y2="${lin}" stroke="#222" stroke-width="1"/><text x="${o.w / 2}" y="${lin + 14}" text-anchor="middle" font-size="12" font-family="Helvetica, Arial" fill="#222">${nome}</text></svg>` };
  });
  return {
    tamCol: (k) => ec.tam(k), tamLin: (k) => el.tam(k),
    /* v0.6.18 (D-45): a barra de dados vai junto; "só a barra" esconde o número */
    celula: (l, k) => { const tc = textoCelula(motor, c, idA, l, k), cf = A.cel[chave(l, k)]; const barra = comBarras && typeof tc.v === 'number' ? barraDeDados(motor, c, idA, l, k) : null; const icone = comIcones && typeof tc.v === 'number' ? iconeCondicional(motor, c, idA, l, k) : null; return { t: (barra && barra.semValor) || (icone && icone.semValor) ? '' : tc.t, al: tc.al, e: tc.e, v: tc.v, cor: tc.cor, ...(tc.ck != null ? { ck: tc.ck } : {}), ...(tc.rt ? { rt: tc.rt } : {}), ...(barra ? { barra } : {}), ...(icone ? { icone } : {}), ...(temFoto(cf) ? { foto: cf.im } : fotoWeb(motor, idA, l, k, tc.t)), ...(comMini && A.mini[chave(l, k)] ? { mini: dadosDoMini(motor, c, idA, l, k, escMini) } : {}) }; },
    mescla: (l, k) => mesclaEm(ms, l, k),
    objetos, aba: A.nome, arquivo: nomeArquivo || 'Planilha', agora: new Date(),
  };
}

/** Área usada: células com valor, fórmula, preenchimento ou borda, mais os objetos. */
export function areaUsada(c, motor, idA) {
  const A = c.abas[idA];
  let l2 = -1, c2 = -1;
  const fim = new Map(); /* a última célula com texto de cada linha */
  for (const [k, x] of Object.entries(A.cel || {})) {
    if (!x) continue;
    const e = x.s ? (c.estilos[x.s] || {}) : {};
    if (x.v === undefined && x.f === undefined && !e.fundo && !e.bd && !x.im) continue;
    const p = lerChave(k);
    /* fórmula que dá vazio (a folga copiada até o fim) não estica a impressão */
    if (p && !e.fundo && !e.bd && (x.v === '' || x.f !== undefined)) { let v; try { v = motor.valor(idA, p.l, p.c); } catch { v = null; } if (v == null || v === '') continue; }
    if (p) { if (p.l > l2) l2 = p.l; if (p.c > c2) c2 = p.c; }
    if (p && (x.v !== undefined || x.f !== undefined)) { const u = fim.get(p.l); if (!u || p.c > u.c) fim.set(p.l, { c: p.c, e, x }); }
  }
  const ec = eixo(A.larg, A.ocC, largPadrao(A), MAX_COL), el = eixo(A.alt, A.ocL, altPadrao(A), MAX_LIN);
  for (const o of visiveis(objetosDaAba(A))) { const fg = folgaDoDesenho(o), d = fg && Math.max(...fg) >= 4 ? fg : [0, 0, 0, 0]; /* v0.6.328: a forma virada conta até onde ela chega */ const cf = ec.em(ec.pos(o.c) + o.dx + o.w + d[2] - 1), lf = el.em(el.pos(o.l) + o.dy + o.h + d[3] - 1); if (lf > l2) l2 = lf; if (cf > c2) c2 = cf; }
  /* v0.6.328 (D-304): o texto que passa da última coluna usada sai inteiro, como no Excel (antes era cortado na beirada) */
  const ms = mescladas(A);
  for (const [l, u] of fim) {
    const e = u.e, larg = ec.tam(u.c); if (e.qb || e.rot || larg <= 0 || (typeof u.x.v === 'string' && u.x.v.length * (e.tam || 11) < larg * 0.9) || mesclaEm(ms, l, u.c)) continue;
    const tc = textoCelula(motor, c, idA, l, u.c); if (typeof tc.v !== 'string' || tc.al === 'd' || !tc.t || String(tc.t).includes('\n')) continue;
    const w = larguraHelvetica(String(tc.t), (e.tam || 11) * FATOR_FONTE, !!e.b) / PX_PT + 3, sobra = tc.al === 'c' ? (w - larg) / 2 : w - larg; if (sobra <= 1) continue;
    const cf = ec.em(ec.pos(u.c) + larg + sobra); if (cf > c2) c2 = Math.min(cf, u.c + 60);
  }
  for (const k of Object.keys(A.mini || {})) { const p = lerChave(k); if (p) { if (p.l > l2) l2 = p.l; if (p.c > c2) c2 = p.c; } }
  for (const m of mescladas(A)) { if (m.l2 > l2) l2 = m.l2; if (m.c2 > c2) c2 = m.c2; }
  return l2 < 0 ? null : { l1: 0, c1: 0, l2, c2 };
}

/** As páginas da impressão. alvo: 'todas' (abas visíveis), 'aba' ou 'sel' (a faixa dada). Devolve { paginas, esc, aviso }. */
export function gerarImpressao(c, motor, { imp, alvo, abaId, faixa, nomeArquivo, editavel }) {
  const ids = alvo === 'todas' ? c.ordem.filter((x) => !c.abas[x].oculta) : [abaId];
  const partes = []; let esc = 1, aviso = '';
  for (const idA of ids) {
    const impA = idA === abaId ? imp : normalizarImp(c.abas[idA].imp);
    let areas = null;
    if (alvo === 'sel' && idA === abaId) areas = [normalFaixa(faixa)];
    else if (impA.area) { areas = lerAreas(impA.area); if (!areas && idA === abaId) aviso = `"${impA.area}" não é uma área válida (use, por exemplo, A1:F40).`; }
    if (!areas || !areas.length) { const u = areaUsada(c, motor, idA); areas = u ? [u] : []; }
    if (!areas.length) continue;
    if (areas.reduce((s, a) => s + (a.l2 - a.l1 + 1) * (a.c2 - a.c1 + 1), 0) > 3000000) { aviso = 'Área grande demais para imprimir de uma vez: escolha uma parte.'; continue; }
    const fonte = fonteImpressao(c, motor, idA, nomeArquivo);
    if (editavel && idA === abaId) fonte.editavel = editavel; /* v0.6.76: modo documento */
    /* v0.6.292: cada parte da área sai na página dela, todas na mesma escala (a menor), como no Excel */
    const faz = (im) => areas.map((a) => paginar(im, a, fonte.tamCol, fonte.tamLin, { objetos: fonte.objetos || [] }));
    let pgs = faz(impA); const menor = Math.min(...pgs.map((p) => p.esc)); if (pgs.length > 1 && pgs.some((p) => p.esc !== menor)) pgs = faz({ ...impA, escala: { ...impA.escala, modo: 'pct', pct: menor * 100 } });
    const nPg = pgs.reduce((s, p) => s + p.paginas.length, 0);
    if (nPg > 500) { aviso = `Daria ${nPg} páginas: escolha uma área menor ou use "Aba toda numa página" / "Todas as colunas numa página".`; continue; }
    if (idA === abaId) esc = pgs[0].esc;
    pgs.forEach((pg, i) => partes.push({ pg, fonte, primeira: !i, num1: i ? undefined : impA.num1 }));
  }
  /* numera as páginas no conjunto todo (v0.6.292: antes cada aba recomeçava do 1); a aba com número próprio recomeça nele */
  const total = partes.reduce((s, p) => s + p.pg.paginas.length, 0), todas = []; let num = 1;
  for (const p of partes) { if (p.num1 != null) num = p.num1; for (const x of desenharPaginas(p.pg, p.fonte, { ini: num, total, primeira: p.primeira })) todas.push(x); num += p.pg.paginas.length; }
  if (!todas.length && !aviso) aviso = 'Não há nada para imprimir: a aba está vazia.';
  return { paginas: todas, esc, aviso };
}

/** A página da janela de imprimir. v0.6.280: cada folha no seu papel (a pasta inteira com abas em pé e deitadas saía toda no papel da
    primeira, e a aba deitada ficava cortada ou encolhida). */
export function paginaParaImprimir(paginas, titulo) {
  const papeis = [], qual = (p) => { const k = p.W + 'x' + p.H; let i = papeis.findIndex((x) => x.k === k); if (i < 0) { papeis.push({ k, W: p.W, H: p.H }); i = papeis.length - 1; } return i; };
  const folhas = paginas.map((p, i) => `<div class="pg pp${qual(p)}">${svgDaPagina(p, { id: 'i' + i + '_' })}</div>`).join('');
  const css = papeis.map((x, i) => `${i ? `@page pp${i}` : '@page'}{size:${x.W}pt ${x.H}pt;margin:0}.pp${i}{width:${x.W}pt;height:${x.H}pt;${i ? `page:pp${i}` : ''}}`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${String(titulo || 'planilha').replace(/[<>&]/g, '')}</title><style>${css}html,body{margin:0;padding:0;background:#fff}.pg{overflow:hidden;page-break-after:always;break-after:page;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg:last-child{page-break-after:auto;break-after:auto}.pg svg{display:block;width:100%;height:100%}</style></head><body>${folhas}</body></html>`;
}

/** Manda as páginas para a impressora (janela de imprimir do navegador), por um quadro escondido. */
export async function imprimirPaginas(paginas, titulo) {
  if (!paginas.length) return;
  const html = paginaParaImprimir(paginas, titulo);
  const fr = document.createElement('iframe');
  fr.setAttribute('aria-hidden', 'true');
  fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(fr);
  const d = fr.contentDocument;
  d.open(); d.write(html); d.close();
  /* v0.6.280: espera as fotos das páginas ficarem prontas (até 8 s); antes eram sempre 250 ms, e foto grande saía em branco */
  const fotos = [...new Set([...d.querySelectorAll('image')].map((i) => i.getAttribute('href') || i.getAttribute('xlink:href')).filter(Boolean))];
  await Promise.race([Promise.all([new Promise((ok) => setTimeout(ok, 250)), ...fotos.map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; }))]), new Promise((ok) => setTimeout(ok, 8000))]);
  imprimirMoldura(fr);
}
