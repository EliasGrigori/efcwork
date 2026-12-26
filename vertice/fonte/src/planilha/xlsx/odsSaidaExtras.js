/* Vértice Docs v0.6.243 — salvar como .ods: validação, formatação condicional, filtros, formas e o estilo de cada célula no jeito do
   OpenDocument. É o caminho de volta de odsExtras.js e de ods.js. Sem tela. */
import { lerGuardada } from '../formula.js';
import { ancoraDe, faixasDe } from '../regras.js';
import { chave, lerChave } from '../ref.js';
import { abaOds, e, formulaOds, paragrafos } from './odsTexto.js';

const fx1 = (f) => formulaOds(lerGuardada(String(f)));
const semDolar = (nome) => abaOds(nome).slice(1);
/** "B2:B7 D2" → "Dados.B2:Dados.B7 Dados.D2:Dados.D2" */
export const faixasTx = (nome, fx) => { const n = semDolar(nome); return String(fx).split(' ').filter(Boolean).map((p) => { const [a, b = a] = p.split(':'); return `${n}.${a}:${n}.${b}`; }).join(' '); };

/* ---------- validação ---------- */
const OPV = { equal: '=', notEqual: '!=', greaterThan: '>', lessThan: '<', greaterThanOrEqual: '>=', lessThanOrEqual: '<=' };
/** as regras da aba → [{ nome, xml, faixas }] ; quem não dá vira fora(motivo) */
export function validacoesParaOds(aba, n0, fora) {
  const out = [];
  for (const r of aba.val || []) {
    const fs = faixasDe(r.fx); if (!fs.length) continue; const b = ancoraDe(fs), nome = 'val' + (n0 + out.length + 1); let cond = '';
    try {
      const f1 = r.f1 != null && r.f1 !== '' ? (r.t === 'list' && String(r.f1)[0] === '"' ? null : fx1(r.f1)) : '', f2 = r.f2 != null && r.f2 !== '' ? fx1(r.f2) : '';
      if (r.t === 'list') cond = `cell-content-is-in-list(${f1 === null ? String(r.f1).slice(1, -1).split(',').map((x) => `"${x.trim()}"`).join(';') : f1})`;
      else if (r.t === 'custom') cond = `is-true-formula(${f1})`;
      else if (r.t && r.t !== 'any' && f1 !== '') {
        const op = r.op || 'between', q = r.t === 'textLength' ? 'cell-content-text-length' : 'cell-content', entre = op === 'between' || op === 'notBetween';
        cond = `${{ whole: 'cell-content-is-whole-number() and ', decimal: 'cell-content-is-decimal-number() and ', date: 'cell-content-is-date() and ', time: 'cell-content-is-time() and ' }[r.t] || ''}${entre ? `${q}-is-${op === 'between' ? 'between' : 'not-between'}(${f1},${f2})` : `${q}()${OPV[op] || '='}${f1}`}`;
      }
    } catch { fora('regra de validação'); continue; }
    const msg = (t, on, tit, m, x = '') => (on || tit || m ? `<table:${t}${x}${tit ? ` table:title="${e(tit)}"` : ''} table:display="${!!on}">${m ? paragrafos(m) : ''}</table:${t}>` : '');
    out.push({ nome, fs, xml: `<table:content-validation table:name="${nome}"${cond ? ` table:condition="of:${e(cond)}"` : ''} table:allow-empty-cell="${!!r.vz}"${r.t === 'list' ? ` table:display-list="${r.sd ? 'none' : 'unsorted'}"` : ''} table:base-cell-address="${e(semDolar(aba.nome))}.${chave(b.l, b.c)}">${msg('help-message', r.mi, r.mit, r.mim)}${msg('error-message', r.me, r.met, r.mem, ` table:message-type="${r.ee === 'warning' ? 'warning' : r.ee === 'information' ? 'information' : 'stop'}"`)}</table:content-validation>` });
  }
  return out;
}

/* ---------- formatação condicional ---------- */
const TCF = { min: 'minimum', max: 'maximum', num: 'number', percent: 'percent', percentile: 'percentile', formula: 'formula', autoMin: 'auto-minimum', autoMax: 'auto-maximum' };
/** regras → o XML da aba; estiloCf(e) devolve o nome do estilo que a regra aplica */
export function condicionaisParaOds(aba, estiloCf, fora) {
  const out = [];
  for (const r of aba.cf || []) {
    const fs = faixasDe(r.fx || ''); if (!fs.length) continue; const b = ancoraDe(fs), A1 = `[.${chave(b.l, b.c)}]`, base = `${e(semDolar(aba.nome))}.${chave(b.l, b.c)}`; let x = '', v = null;
    try {
      const pt = (p, extra = '') => `calcext:value="${e(p.v == null ? 0 : typeof p.v === 'number' ? p.v : fx1(p.v))}" calcext:type="${typeof p.v === 'string' && p.t !== 'formula' ? 'formula' : TCF[p.t] || 'number'}"${extra}`, ent = (p) => `<calcext:formatting-entry ${pt(p)}/>`, asp = '"' + String(r.tx ?? '').replace(/"/g, '""') + '"';
      if (r.t === 'colorScale' && r.es) x = `<calcext:color-scale>${r.es.pts.map((p) => `<calcext:color-scale-entry ${pt(p, ` calcext:color="${p.cor}"`)}/>`).join('')}</calcext:color-scale>`;
      else if (r.t === 'dataBar' && r.b) { const q = r.b; x = `<calcext:data-bar calcext:min-length="${q.minL ?? 10}" calcext:max-length="${q.maxL ?? 90}"${q.semValor ? ' calcext:show-value="false"' : ''}${q.lisa ? ' calcext:gradient="false"' : ''} calcext:negative-color="${q.neg || q.cor || '#ff0000'}" calcext:axis-position="${q.eixo === 'meio' ? 'middle' : q.eixo === 'nao' || !q.x14 ? 'none' : 'automatic'}" calcext:positive-color="${q.cor || '#638ec6'}" calcext:axis-color="${q.corEixo || '#000000'}">${ent(q.min || { t: 'min' })}${ent(q.max || { t: 'max' })}</calcext:data-bar>`; }
      else if (r.t === 'iconSet' && r.ic) { if (r.ic.rev) { fora('conjunto de ícones na ordem inversa'); continue; } x = `<calcext:icon-set calcext:icon-set-type="${r.ic.nome}"${r.ic.semValor ? ' calcext:show-value="false"' : ''}>${r.ic.pts.map(ent).join('')}</calcext:icon-set>`; }
      else switch (r.t) {
        case 'cellIs': v = r.op === 'between' || r.op === 'notBetween' ? `${r.op === 'between' ? 'between' : 'not-between'}(${fx1(r.f1)},${fx1(r.f2)})` : (OPV[r.op] || '=') + fx1(r.f1); break;
        case 'expression': v = `formula-is(${fx1(r.f1)})`; break;
        case 'containsText': v = `contains-text(${asp})`; break; case 'notContainsText': v = `not-contains-text(${asp})`; break; case 'beginsWith': v = `begins-with(${asp})`; break; case 'endsWith': v = `ends-with(${asp})`; break;
        case 'containsBlanks': v = `formula-is(LEN(TRIM(${A1}))=0)`; break; case 'notContainsBlanks': v = `formula-is(LEN(TRIM(${A1}))>0)`; break;
        case 'containsErrors': v = 'is-error'; break; case 'notContainsErrors': v = 'is-no-error'; break; case 'duplicateValues': v = 'duplicate'; break; case 'uniqueValues': v = 'unique'; break;
        case 'top10': v = `${r.bx ? 'bottom' : 'top'}-${r.pc ? 'percent' : 'elements'}(${Math.max(1, Math.floor(r.n || 10))})`; break;
        case 'aboveAverage': v = `${r.ab === 0 ? 'below' : 'above'}${r.ig ? '-equal' : ''}-average`; break;
        default: fora('regra de cor'); continue;
      }
    } catch { fora('regra de cor'); continue; }
    if (v != null) x = `<calcext:condition calcext:apply-style-name="${estiloCf(r.e || {})}" calcext:value="${e(v)}" calcext:base-cell-address="${base}"/>`;
    if (x) out.push(`<calcext:conditional-format calcext:target-range-address="${e(faixasTx(aba.nome, r.fx))}">${x}</calcext:conditional-format>`);
  }
  return out.length ? `<calcext:conditional-formats>${out.join('')}</calcext:conditional-formats>` : '';
}

/* ---------- filtros ---------- */
/** { nome, faixa, fil, botoes } → <table:database-range>; só a lista de valores vai como critério (as linhas escondidas vão sempre) */
export function filtroParaOds(nomeAba, { nome, fx, fil, setas = true }, fora) {
  const [a] = fx.split(':').map(lerChave), cr = Object.entries((fil && fil.cr) || {}), conds = [];
  for (const [col, q] of cr) { if (!Array.isArray(q.v) || !q.v.length) { fora('critério de filtro (as linhas escondidas continuam escondidas)'); continue; } const n = +col - a.c, its = q.v.map((v) => `<table:filter-set-item table:value="${e(v)}"/>`).join(''); conds.push(q.v.length === 1 ? `<table:filter-condition table:field-number="${n}" table:value="${e(q.v[0])}" table:operator="="/>` : `<table:filter-condition table:field-number="${n}" table:value="${e(q.v[0])}" table:operator="=">${its}</table:filter-condition>`); }
  return `<table:database-range table:name="${e(nome)}" table:target-range-address="${e(faixasTx(nomeAba, fx))}"${setas ? ' table:display-filter-buttons="true"' : ''}>${conds.length ? `<table:filter>${conds.length > 1 ? `<table:filter-and>${conds.join('')}</table:filter-and>` : conds[0]}</table:filter>` : ''}</table:database-range>`;
}

/* ---------- estilo da célula ---------- */
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c.toLowerCase() : null);
const RISCO = { dotted: 'dotted', hair: 'dotted', dashed: 'dashed', mediumDashed: 'dashed', dashDot: 'dash-dot', mediumDashDot: 'dash-dot', slantDashDot: 'dash-dot', dashDotDot: 'dash-dot-dot', mediumDashDotDot: 'dash-dot-dot', double: 'double-thin' };
export function propsDeTexto(s) {
  let t = ''; if (s.fonte) t += ` style:font-name="${e(s.fonte)}"`; if (s.tam) t += ` fo:font-size="${s.tam}pt"`; if (s.b != null) t += ` fo:font-weight="${s.b ? 'bold' : 'normal'}"`; if (s.i != null) t += ` fo:font-style="${s.i ? 'italic' : 'normal'}"`;
  if (s.u) t += ' style:text-underline-style="solid" style:text-underline-width="auto" style:text-underline-color="font-color"'; else if (s.u === false) t += ' style:text-underline-style="none"'; if (s.st) t += ' style:text-line-through-style="solid" style:text-line-through-type="single"'; else if (s.st === false) t += ' style:text-line-through-style="none"';
  if (hex(s.cor)) t += ` fo:color="${hex(s.cor)}"`; return t;
}
/** o estilo do Vértice → as propriedades do OpenDocument (o miolo de <style:style>) */
export function miolodoEstilo(s) {
  let c = '', p = ''; const f = hex(s.fundo) || (s.fundo && s.fundo.t === 'degrade' ? hex((s.fundo.paradas || [])[0] && s.fundo.paradas[0].cor) : null); if (f) c += ` fo:background-color="${f}"`;
  for (const [k, lado] of [['t', 'top'], ['b', 'bottom'], ['l', 'left'], ['r', 'right']]) { const q = s.bd && s.bd[k]; if (!q) continue; const tr = (s.bdt && RISCO[s.bdt[k]]) || 'solid', cor = hex(s.bdcs && s.bdcs[k]) || hex(s.bdc) || '#000000'; c += ` fo:border-${lado}="${tr === 'double-thin' ? '2.49pt' : q >= 3 ? '2.49pt' : q >= 2 ? '1.76pt' : '0.74pt'} ${tr} ${cor}"`; }
  if (s.av) c += ` style:vertical-align="${{ t: 'top', m: 'middle', b: 'bottom' }[s.av] || 'bottom'}"`; if (s.qb) c += ' fo:wrap-option="wrap"'; if (s.enc) c += ' style:shrink-to-fit="true"'; if (s.lib) c += ' style:cell-protect="none"';
  if (s.rot === 255) c += ' style:direction="ttb"'; else if (s.rot) c += ` style:rotation-angle="${s.rot > 90 ? 450 - s.rot : s.rot}" style:rotation-align="none"`;
  const al = { e: 'start', c: 'center', d: 'end' }[s.al], jus = s.alx === 'justify' || s.alx === 'distributed'; if (al || jus) { c += ` style:text-align-source="${s.alx === 'fill' ? 'fix" style:repeat-content="true' : 'fix'}"`; p += ` fo:text-align="${jus ? 'justify' : al}"`; } if (s.ind) p += ` fo:margin-left="${Math.round(s.ind * 353) / 1000}cm"`;
  const t = propsDeTexto(s); return (c ? `<style:table-cell-properties${c}/>` : '') + (p ? `<style:paragraph-properties${p}/>` : '') + (t ? `<style:text-properties${t}/>` : '');
}

/* ---------- formas ---------- */
export const DESENHO = { rect: 'rectangle', roundRect: 'round-rectangle', ellipse: 'ellipse', triangle: 'isosceles-triangle', rtTriangle: 'right-triangle', diamond: 'diamond', parallelogram: 'parallelogram', trapezoid: 'trapezoid', hexagon: 'hexagon', octagon: 'octagon', plus: 'cross', star5: 'star5', rightArrow: 'right-arrow', leftArrow: 'left-arrow', upArrow: 'up-arrow', downArrow: 'down-arrow', leftRightArrow: 'left-right-arrow', upDownArrow: 'up-down-arrow', homePlate: 'pentagon-right', chevron: 'chevron', can: 'can', cube: 'cube', heart: 'heart', sun: 'sun', moon: 'moon', smileyFace: 'smiley', wedgeRectCallout: 'rectangular-callout', wedgeRoundRectCallout: 'round-rectangular-callout', wedgeEllipseCallout: 'round-callout', cloudCallout: 'cloud-callout', flowChartProcess: 'flowchart-process', flowChartDecision: 'flowchart-decision', flowChartTerminator: 'flowchart-terminator', flowChartDocument: 'flowchart-document', flowChartInputOutput: 'flowchart-data', flowChartConnector: 'flowchart-connector' };
/** forma → [{ x, y, xml(atributos do lugar) }]; estG(props) cria o estilo de desenho. As partes com desenho livre ficam de fora. */
export function formaParaOds(o, { estG, estT, linkDe, figura, lerLigado, fora }) {
  const kx = o.w / (o.w0 || o.w || 1), ky = o.h / (o.h0 || o.h || 1), out = [];
  for (const p of o.partes || []) {
    const [x, y, w, h] = [(p.x || 0) * kx, (p.y || 0) * ky, (p.w || 0) * kx, (p.h || 0) * ky], L = p.linha, lk = p.link && linkDe(p.link);
    const traco = L && L.t === 'solido' ? ` draw:stroke="solid" svg:stroke-width="${L.larg || 0.75}pt" svg:stroke-color="${hex(L.cor) || '#808080'}"` : ' draw:stroke="none"';
    if (p.g === 'img') { if (p.src) out.push({ x, y, w, h, xml: figura(p.src) }); else fora('forma'); continue; }
    if (p.g === 'line' || /^straight/.test(p.g || '')) { const n = estG(traco + (L && L.fim ? ' draw:marker-end="Arrow" draw:marker-end-width="0.2cm"' : '') + (L && L.ini ? ' draw:marker-start="Arrow" draw:marker-start-width="0.2cm"' : '')); out.push({ x, y, w, h, linha: { n, vira: !!p.fh !== !!p.fv } }); continue; }
    const d = DESENHO[p.g]; if (!d) { fora('forma de desenho livre'); continue; }
    const F = p.preench, c = F && (F.t === 'solido' ? hex(F.cor) : F.t === 'degrade' ? hex(((F.paradas || [])[0] || {}).cor) : null), T = p.texto; let pars = (T && T.pars) || [];
    if (T && T.ligado) { const v = T.ligado.v ?? lerLigado(T.ligado); if (v != null) { const q = pars[0] || {}, r = (q.runs || [])[0] || {}; pars = [{ ...q, runs: [{ ...r, t: String(v) }] }]; } } /* caixa que mostra uma célula: vai o valor de agora */
    const n = estG(`${c ? ` draw:fill="solid" draw:fill-color="${c}"${F.alfa != null && F.alfa < 1 ? ` draw:opacity="${Math.round(F.alfa * 100)}%"` : ''}` : ' draw:fill="none"'}${traco} draw:textarea-vertical-align="${{ ctr: 'middle', b: 'bottom' }[T && T.anc] || 'top'}" draw:textarea-horizontal-align="justify" draw:auto-grow-height="false" fo:wrap-option="wrap"${T && T.ins ? ['left', 'top', 'right', 'bottom'].map((k, i) => ` fo:padding-${k}="${(T.ins[i] || 0) * 0.75}pt"`).join('') : ''}`);
    const txt = pars.map((q) => `<text:p text:style-name="${estT('p', ` fo:text-align="${{ ctr: 'center', r: 'end', just: 'justify' }[q.al] || 'start'}"`)}">${(q.runs || []).map((r) => { const s = `<text:span text:style-name="${estT('t', propsDeTexto({ tam: r.tam || q.tam || T.tam || 11, cor: r.cor || T.cor, b: !!r.neg, i: r.it || undefined, u: r.sub || undefined, st: r.tach || undefined, fonte: r.fonte }))}">${paragrafos(r.t).replace(/^<text:p>|<\/text:p>$/g, '').replace(/<\/text:p><text:p>/g, '<text:line-break/>')}</text:span>`; return lk ? `<text:a xlink:href="${e(lk)}" xlink:type="simple">${s}</text:a>` : s; }).join('')}</text:p>`).join('');
    const canto = p.g === 'roundRect' ? ` draw:modifiers="${Math.round(Math.min(50000, (p.adj && p.adj.adj) ?? 16667) * 0.216)}"` : ''; out.push({ x, y, w, h, forma: { n, txt, d: `draw:type="${d}"${canto}${p.fh ? ' draw:mirror-horizontal="true"' : ''}${p.fv ? ' draw:mirror-vertical="true"' : ''}`, gira: p.rot } });
  }
  return out;
}
/** lugar e tamanho em cm; gira = graus no sentido do relógio, em volta do centro */
export const quadroPos = (x, y, w, h, gira = 0) => {
  const cm = (v) => `${Math.round((v / 96) * 2.54 * 1000) / 1000}cm`, tam = ` svg:width="${cm(w)}" svg:height="${cm(h)}"`; if (!gira) return { cm, at: ` svg:x="${cm(x)}" svg:y="${cm(y)}"${tam}` };
  const r = (gira * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return { cm, at: `${tam} draw:transform="rotate (${Math.round(-r * 1e6) / 1e6}) translate (${cm(x + w / 2 - (c * w) / 2 + (s * h) / 2)} ${cm(y + h / 2 - (s * w) / 2 - (c * h) / 2)})"` };
};
