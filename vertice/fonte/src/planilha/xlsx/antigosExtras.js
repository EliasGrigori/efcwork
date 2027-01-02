/* Vértice Docs v0.6.237 — .xls e .ods: gráficos, imagens, formatação condicional e validação. Os leitores (xlsExtras.js e odsExtras.js) entregam
   uma descrição simples de cada coisa; aqui ela vira o mesmo que vem de um .xlsx, pelos mesmos leitores (graficosXlsx.js e extras.js). Sem tela.
   Por aba: extra = { cfs: [{ fx, a: atributos da regra, fs: [fórmulas], e: estilo, dentro: miolo pronto }], vals: [{ a, f1, f2 }],
   objs: [{ t: 'imagem', pos, bytes, mime, nome } | { t: 'grafico', pos, G }] }; pos = { l, c, dx, dy, w, h } em px. */
import { lerFormaDaAncora } from './formasXlsx.js'; import { limparForma } from '../formas.js'; /* v0.6.259 */
import { escapar } from './xml.js';
import { lerCondicionais, lerValidacoes } from './extras.js';
import { gDoXml, ligarRefsAoLivro } from './graficosXlsx.js';
import { figuraParaTexto } from './imagensXlsx.js';
import { tirarPrefixos } from './formulas.js';
import { idObjeto, imagemValida, IMG } from '../objetos.js';

const e = (t) => escapar(String(t ?? ''), true), at = (o) => Object.entries(o).filter(([, v]) => v != null && v !== false).map(([k, v]) => ` ${k}="${e(v === true ? 1 : v)}"`).join('');
const hx = (c) => String(c).replace('#', '').toUpperCase();
const solido = (c) => `<a:solidFill><a:srgbClr val="${hx(c)}"/></a:solidFill>`;
const linhaX = (l) => (!l ? '' : l.nenhum ? '<a:ln><a:noFill/></a:ln>' : `<a:ln${l.larg ? ` w="${Math.round(l.larg * 12700)}"` : ''}>${l.cor ? solido(l.cor) : ''}</a:ln>`);
const spX = (p, l) => { const s = (p === 'nenhum' ? '<a:noFill/>' : p ? solido(p) : '') + linhaX(l); return s ? `<c:spPr>${s}</c:spPr>` : ''; };
const textoX = (t, tam, neg, cor, f) => f ? `<c:title><c:tx><c:strRef><c:f>${e(f)}</c:f></c:strRef></c:tx><c:overlay val="0"/><c:txPr><a:bodyPr/><a:p><a:pPr><a:defRPr sz="${Math.round((tam || 14) * 100)}" b="${neg ? 1 : 0}"/></a:pPr></a:p></c:txPr></c:title>` : `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="${Math.round((tam || 14) * 100)}" b="${neg ? 1 : 0}"/></a:pPr><a:r><a:rPr sz="${Math.round((tam || 14) * 100)}" b="${neg ? 1 : 0}">${cor ? solido(cor) : ''}</a:rPr><a:t>${e(t)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>`;
const rotX = (r) => (r ? `<c:dLbls><c:showLegendKey val="0"/><c:showVal val="${r.val ? 1 : 0}"/><c:showCatName val="${r.cat ? 1 : 0}"/><c:showSerName val="0"/><c:showPercent val="${r.pct ? 1 : 0}"/></c:dLbls>` : '');
/** v0.6.243: valores guardados dentro do gráfico (sem célula): lista → numLit ou strLit */
const dentroX = (l, num) => { const n = num && l.every((v) => v === '' || v == null || Number.isFinite(+v)) ? 'num' : 'str'; return `<c:${n}Lit><c:ptCount val="${l.length}"/>${l.map((v, i) => (v === '' || v == null ? '' : `<c:pt idx="${i}"><c:v>${e(v)}</c:v></c:pt>`)).join('')}</c:${n}Lit>`; };
const TAG = { bar: 'barChart', line: 'lineChart', area: 'areaChart', pie: 'pieChart', doughnut: 'doughnutChart', scatter: 'scatterChart', radar: 'radarChart', bubble: 'bubbleChart', stock: 'stockChart', surface: 'surface3DChart' };

/** A descrição do gráfico → XML como o do .xlsx. G = { titulo: { t, tam, neg, cor }, legenda: 'b'|'t'|'l'|'r'|null, x, y, x2, y2: { titulo, grade, oculto, min, max, passo, inverter, fmt },
    fundo, area, grupos: [{ tipo, dir, agrup, espaco, sobrepor, furo, giro, variar, eixo2, marcas, series: [{ nome: { f } | { t }, cats, vals, cor, linha, pontos: [{ i, cor }], marca, semMarca, suave, rot, explodir }] }] } */
export function xmlDoGraficoAntigo(G) {
  let i = 0; const eixos = [], circ = (t) => t === 'pie' || t === 'doughnut';
  const serie = (s, g) => {
    const disp = g.tipo === 'scatter' || g.tipo === 'bubble', soLinha = g.tipo === 'line' || g.tipo === 'scatter' || g.tipo === 'stock' || (g.tipo === 'radar' && !g.cheio), k = i++;
    const nm = s.nome ? `<c:tx>${s.nome.f ? `<c:strRef><c:f>${e(s.nome.f)}</c:f></c:strRef>` : `<c:v>${e(s.nome.t)}</c:v>`}</c:tx>` : '';
    const marca = !soLinha ? '' : s.semMarca ? '<c:marker><c:symbol val="none"/></c:marker>' : s.marca ? `<c:marker><c:symbol val="${s.marca.f || 'circle'}"/><c:size val="${s.marca.tam || 7}"/>${spX(s.marca.cor || s.cor, s.marca.cor || s.cor ? { cor: s.marca.cor || s.cor } : null)}</c:marker>` : '';
    return `<c:ser><c:idx val="${k}"/><c:order val="${k}"/>${nm}${soLinha ? spX(null, s.linha || (s.cor ? { cor: s.cor, larg: 2.25 } : null)) : spX(s.cor, s.linha)}${marca}`
      + (s.explodir ? `<c:explosion val="${s.explodir}"/>` : '') + (s.pontos || []).map((p) => `<c:dPt><c:idx val="${p.i}"/>${spX(p.cor, p.linha)}</c:dPt>`).join('') + rotX(s.rot)
      + (s.cats ? `<c:${disp ? 'xVal' : 'cat'}>${typeof s.cats === 'object' ? dentroX(s.cats, disp) : `<c:strRef><c:f>${e(s.cats)}</c:f></c:strRef>`}</c:${disp ? 'xVal' : 'cat'}>` : '') + (s.vals ? `<c:${disp ? 'yVal' : 'val'}>${typeof s.vals === 'object' ? dentroX(s.vals, true) : `<c:numRef><c:f>${e(s.vals)}</c:f></c:numRef>`}</c:${disp ? 'yVal' : 'val'}>` : '') + (g.tipo === 'bubble' && s.tams ? `<c:bubbleSize>${typeof s.tams === 'object' ? dentroX(s.tams, true) : `<c:numRef><c:f>${e(s.tams)}</c:f></c:numRef>`}</c:bubbleSize>` : '') + (soLinha && g.tipo !== 'radar' ? `<c:smooth val="${s.suave ? 1 : 0}"/>` : '') + '</c:ser>'; /* v0.6.332: bolhas e ações */
  };
  const eixo = (E, id, cruza, tipo, pos, y2) => { const q = E || {}; eixos.push(`<c:${tipo}Ax><c:axId val="${id}"/><c:scaling><c:orientation val="${q.inverter ? 'maxMin' : 'minMax'}"/>${q.max != null ? `<c:max val="${q.max}"/>` : ''}${q.min != null ? `<c:min val="${q.min}"/>` : ''}</c:scaling><c:delete val="${q.oculto ? 1 : 0}"/><c:axPos val="${pos}"/>${q.grade ? `<c:majorGridlines>${spX(null, { cor: q.grade === true ? '#d9d9d9' : q.grade, larg: 0.75 })}</c:majorGridlines>` : ''}${q.titulo ? textoX(q.titulo.t, q.titulo.tam || 10, q.titulo.neg, q.titulo.cor) : ''}<c:numFmt formatCode="${e(q.fmt || 'General')}" sourceLinked="${q.fmt ? 0 : 1}"/><c:majorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="${cruza}"/><c:crosses val="${y2 ? 'max' : 'autoZero'}"/>${q.passo ? `<c:majorUnit val="${q.passo}"/>` : ''}</c:${tipo}Ax>`); };
  const corpo = G.grupos.filter((g) => g.series.length).map((g) => {
    const ids = g.eixo2 ? [33, 44] : [11, 22], ss = g.series.map((s) => serie(s, g)).join(''), pre = {
      bar: `<c:barDir val="${g.dir || 'col'}"/><c:grouping val="${g.agrup || 'clustered'}"/>`, line: `<c:grouping val="${g.agrup && g.agrup !== 'clustered' ? g.agrup : 'standard'}"/>`, area: `<c:grouping val="${g.agrup && g.agrup !== 'clustered' ? g.agrup : 'standard'}"/>`, scatter: '<c:scatterStyle val="lineMarker"/>', surface: `<c:wireframe val="${g.arame ? 1 : 0}"/>`, radar: `<c:radarStyle val="${g.cheio ? 'filled' : 'marker'}"/>` }[g.tipo] || '';
    const pos = { bar: `<c:gapWidth val="${g.espaco ?? 150}"/>${g.sobrepor ? `<c:overlap val="${g.sobrepor}"/>` : ''}`, line: '<c:marker val="1"/>', pie: `<c:firstSliceAng val="${g.giro || 0}"/>`, doughnut: `<c:firstSliceAng val="${g.giro || 0}"/><c:holeSize val="${g.furo || 50}"/>`, stock: `<c:hiLowLines/>${g.series.length > 3 ? `<c:upDownBars><c:gapWidth val="150"/><c:upBars>${g.alta ? spX(g.alta) : ''}</c:upBars><c:downBars>${g.baixa ? spX(g.baixa) : ''}</c:downBars></c:upDownBars>` : ''}` }[g.tipo] || '';
    return `<c:${TAG[g.tipo] || 'barChart'}>${pre}${g.tipo === 'surface' ? '' : `<c:varyColors val="${g.variar || circ(g.tipo) ? 1 : 0}"/>`}${ss}${pos}${circ(g.tipo) ? '' : ids.map((x) => `<c:axId val="${x}"/>`).join('')}${g.tipo === 'surface' ? '<c:axId val="55"/>' : ''}</c:${TAG[g.tipo] || 'barChart'}>`;
  }).join('').replace(/(<\/?c:)surface3DChart/g, (q, a) => a + (G.grupos.some((g) => g.topo) ? 'surfaceChart' : 'surface3DChart'));
  const temEixo = G.grupos.filter((g) => !circ(g.tipo) && g.series.length); if (temEixo.length) {
    const p = temEixo[0], deitado = p.tipo === 'bar' && p.dir === 'bar', disp = p.tipo === 'scatter' || p.tipo === 'bubble';
    eixo(G.x, 11, 22, disp ? 'val' : 'cat', deitado ? 'l' : 'b'); eixo(G.y, 22, 11, 'val', deitado ? 'b' : 'l'); if (p.tipo === 'surface') eixo({}, 55, 11, 'ser', 'b');
    if (temEixo.some((g) => g.eixo2)) { eixo({ ...(G.x2 || {}), oculto: true }, 33, 44, 'cat', 'b'); eixo(G.y2, 44, 33, 'val', 'r', true); }
  }
  const T = G.titulo;
  return `<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><c:roundedCorners val="0"/><c:chart>${T && (T.t || T.f) ? textoX(T.t, T.tam, T.neg, T.cor, T.f) : ''}<c:autoTitleDeleted val="${T && (T.t || T.f) ? 0 : 1}"/>${G.grupos.some((g) => g.tipo === 'surface' && !g.topo) ? `<c:view3D><c:rotX val="${G.grupos[0].rotX}"/><c:rotY val="${G.grupos[0].rotY}"/></c:view3D>` : ''}<c:plotArea><c:layout/>${corpo}${eixos.join('')}${G.area ? spX(G.area) : ''}</c:plotArea>${G.legenda ? `<c:legend><c:legendPos val="${G.legenda}"/><c:overlay val="0"/></c:legend>` : ''}<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart>${G.fundo ? spX(G.fundo, G.borda || null) : ''}</c:chartSpace>`;
}

/** Põe no conteúdo já montado (montarLivro) o que veio em cada aba. abas = as mesmas que foram para montarLivro. */
export async function completarLivro(res, abas) {
  const { conteudo: c, relatorio: rel } = res, idDoNome = (n) => c.ordem.find((id) => c.abas[id].nome.toLowerCase() === String(n).toLowerCase()) || null, conta = new Map(), fora = (item, detalhe = '', n = 1) => { const q = conta.get(item) || { item, qtd: 0, detalhe }; q.qtd += n; conta.set(item, q); };
  const conv = (f) => tirarPrefixos(f), avisos = new Set(); let soGuardado = 0;
  for (let i = 0; i < abas.length; i++) {
    const x = abas[i].extra, aba = c.abas['a' + (i + 1)]; if (!x || !aba) continue;
    if (x.vals && x.vals.length) {
      const v = lerValidacoes(x.vals.map((q) => `<dataValidation${at(q.a)}>${q.f1 != null ? `<formula1>${e(q.f1)}</formula1>` : ''}${q.f2 != null ? `<formula2>${e(q.f2)}</formula2>` : ''}</dataValidation>`).join(''), conv, aba.nome);
      if (v.val.length) { aba.val = v.val; rel.extras.validacoes += v.val.length; rel.extras.listas += v.val.filter((q) => q.t === 'list').length; } if (v.ignoradas) fora('Validação de dados de tipo desconhecido', '', v.ignoradas);
    }
    if (x.cfs && x.cfs.length) {
      const dxfs = x.cfs.map((q) => q.e || {}), cor = (dentro, tag = 'color') => { const m = new RegExp(`<(?:x14:)?${tag}\\b[^>]*rgb="([0-9A-Fa-f]{6,8})"`).exec(dentro || ''); return m ? '#' + m[1].slice(-6).toLowerCase() : null; };
      const cf = lerCondicionais(x.cfs.map((q, k) => `<conditionalFormatting sqref="${e(q.fx)}"><cfRule${at({ ...q.a, dxfId: q.dentro ? null : k, priority: k + 1 })}>${(q.fs || []).map((f) => `<formula>${e(f)}</formula>`).join('')}${q.dentro || ''}</cfRule></conditionalFormatting>`).join(''), dxfs, conv, aba.nome, cor);
      if (cf.regras.length) { aba.cf = cf.regras; const nb = cf.regras.filter((r) => r.t === 'dataBar').length; rel.extras.condicionais += cf.regras.length - nb; if (nb) rel.extras.barras = (rel.extras.barras || 0) + nb; }
      const perdeu = Object.values(cf.fora).reduce((s, n) => s + n, 0); if (perdeu) fora('Regras de formatação condicional que o Vértice Docs não entende', '', perdeu);
    }
    if (aba.val || aba.cf) rel.extras.abasComRegras.push(aba.nome);
    for (const o of x.objs || []) {
      const pos = { l: o.pos.l, c: o.pos.c, dx: Math.max(0, Math.round(o.pos.dx || 0)), dy: Math.max(0, Math.round(o.pos.dy || 0)) };
      if (o.t === 'imagem') {
        const src = o.bytes && o.bytes.length ? await figuraParaTexto(o.bytes, o.mime) : ''; if (!imagemValida(src)) { fora('Imagens', src ? 'formato que não abre' : 'figura grande demais'); continue; }
        (aba.objs || (aba.objs = [])).push({ id: idObjeto(), tipo: 'imagem', ...pos, w: Math.max(IMG.W_MIN, Math.round(o.pos.w)), h: Math.max(IMG.H_MIN, Math.round(o.pos.h)), src, nome: String(o.nome || '').slice(0, 200) }); rel.extras.imagens = (rel.extras.imagens || 0) + 1; continue;
      }
      if (o.t === 'forma') { /* v0.6.259 */
        const w = Math.max(1, Math.round(o.pos.w)), h = Math.max(1, Math.round(o.pos.h)); let f = null;
        if (o.partes) f = limparForma({ partes: o.partes, w, h, w0: o.pos.w, h0: o.pos.h, nome: o.nome || 'Forma' }, { id: idObjeto(), ...pos });
        else { const figs = o.figs || [], relsD = new Map(figs.map((q, k) => ['f' + k, { alvo: `f${k}.${{ 'image/jpeg': 'jpg', 'image/x-emf': 'emf', 'image/x-wmf': 'wmf' }[q.mime] || 'png'}` }])); try { const r = await lerFormaDaAncora(o.xml, { zip: { bytes: async (n) => (figs[parseInt(n.slice(1), 10)] || {}).bytes }, relsD, tema: null, fontes: {}, aba, geo: { ...pos, w, h } }); f = r.obj; } catch { f = null; } }
        if (!f) { fora('Formas e caixas de texto'); continue; } f.id = idObjeto(); for (const k of ['xo', 'xoRels', 'xoNs', 'xoSig']) delete f[k]; (aba.objs || (aba.objs = [])).push(f); rel.extras.formas = (rel.extras.formas || 0) + 1; continue;
      }
      const r = gDoXml(xmlDoGraficoAntigo(o.G)); if (r.fora) { fora('Gráficos', r.fora); continue; }
      const g = { ...r.g }; delete g.xo; delete g.xoSig; soGuardado += ligarRefsAoLivro(g, idDoNome, aba.id); delete g.xoSig; delete g.xoAbas; for (const a of r.avisos || []) avisos.add(a);
      (aba.objs || (aba.objs = [])).push({ id: idObjeto(), tipo: 'grafico', ...pos, w: Math.max(60, Math.round(o.pos.w)), h: Math.max(40, Math.round(o.pos.h)), g }); rel.extras.graficos++;
    }
  }
  if (soGuardado) rel.avisos.push(`${soGuardado === 1 ? 'Uma série de gráfico usa' : `${soGuardado} séries de gráfico usam`} dados de outro arquivo, de várias áreas ou de uma aba que não veio: ${soGuardado === 1 ? 'ela fica' : 'elas ficam'} sem os números.`);
  for (const a of avisos) rel.avisos.push(`Gráficos: ${a}.`);
  rel.fora.push(...conta.values()); return res;
}
