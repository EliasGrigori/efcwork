/* Vértice Docs · Planilha (v0.6.312): colar do Excel, do Google Planilhas, do LibreOffice, do Word e de páginas com a formatação de lá: letra, cor de
   fundo, bordas, alinhamento, formato do número, mescladas, links e pedaços com outra letra. A tabela é lida pelo leitor de páginas (xlsx/xlsWeb.js):
   só texto, nada roda e nenhuma imagem é buscada. O valor continua entrando pelas regras de quem digita (colarDeFora.js). */
import { abaDoHtml, formatoMso } from './xlsx/xlsWeb.js'; import { codigoDePt } from './formato.js';

const LETRAS = ['tam', 'fonte'];
/** o número que veio junto (LibreOffice e Google), sem o arredondamento do que aparece */
function numeroDe(a) {
  if (a['x:num'] && isFinite(+a['x:num'])) return +a['x:num']; if (a.sdval && isFinite(+a.sdval) && !/BOOLEAN|LÓGICO/i.test(a.sdnum || '')) return +a.sdval;
  if (a['data-sheets-value']) try { const j = JSON.parse(a['data-sheets-value']); if (j && j[1] === 3 && typeof j[3] === 'number') return j[3]; } catch { /* sem o valor: vale o texto */ } return undefined;
}
/** lá é texto, mesmo parecendo número (001), ou verdadeiro e falso */
function tipoDe(a) { if (a.sdval && /BOOLEAN|LÓGICO/i.test(a.sdnum || '')) return { v: a.sdval !== '0' }; if (a['data-sheets-value']) try { const j = JSON.parse(a['data-sheets-value']); if (j && j[1] === 2) return { str: 1 }; if (j && j[1] === 4) return { v: !!j[4] }; } catch { /* vale o texto */ } return {}; }
function formatoDe(a) {
  if (a.sdnum) { /* LibreOffice: idioma;idioma do formato;formato (em inglês com maiúsculas; em português, com vírgula e "A" de ano) */
    const [l1, l2, ...r] = a.sdnum.split(';'), s = r.join(';'); if (!s || s.length > 100 || /^(BOOLEAN|LÓGICO|GERAL|GENERAL|STANDARD|@)$/i.test(s)) return s === '@' ? '@' : undefined; const cod = /^1046$|^2070$/.test(+l2 ? l2 : l1) ? codigoDePt(s) : s, data = /[DYHS]/.test(cod.replace(/"[^"]*"/g, '')) || /M{2,}/.test(cod);
    return data ? cod.split(/("[^"]*")/).map((p, i) => (i % 2 ? p : p.toLowerCase())).join('') : cod;
  }
  if (!a['data-sheets-numberformat']) return undefined; try { const j = JSON.parse(a['data-sheets-numberformat']); return j && typeof j[2] === 'string' && j[2] ? formatoMso(j[2].replace(/\[\$([^\]-]*)(?:-[\da-f]+)?\]/gi, '"$1"')) || undefined : undefined; } catch { return undefined; }
}
/** { linhas: [[{ texto, formula, e, rt, num, lk }]], mesc, comEstilo } ou null. comEstilo: veio de uma planilha: a célula sem nada também limpa o formato de baixo, como no Excel */
export function lerColagem(html) {
  if (!html || html.length > 30e6 || /data-efc-q=/.test(html) || !/<table[\s>]/i.test(html)) return null; const google = /google-sheets-html-origin|data-sheets-root/i.test(html); let r;
  try { r = abaDoHtml(google ? html.replace(/\btd\s*\{\s*border:\s*1px solid #cccccc;?\s*\}/gi, '').replace(/(<table\b[^>]*?)\sborder=(["']?)1\2/gi, '$1') : html, '', new Map(), { cola: true }); } catch { return null; } const { brutas, mesc, css, larg } = r; if (!brutas.length) return null;
  const td = {}; for (const x of css.get('td') || []) if (!x.pais.length) Object.assign(td, x.r); const base = google ? 'Arial' : String(td['font-family'] || '').split(',')[0].replace(/["']/g, '').trim(), tamB = google ? 10 : (/([\d.]+)pt/.exec(td['font-size'] || '') || [])[1] || 11;
  const planilha = google || /Excel\.Sheet|x:(?:str|num|fmla)|mso-number-format|sdval=|LibreOffice|OpenOffice|data-efc="/i.test(html), L = brutas.reduce((m, x) => Math.max(m, x.l), 0), linhas = Array.from({ length: L + 1 }, () => []), coberta = new Set(); for (const m of mesc) for (let l = m.l1; l <= Math.min(m.l2, L); l++) for (let c = m.c1; c <= Math.min(m.c2, m.c1 + 400); c++) if (l !== m.l1 || c !== m.c1) coberta.add(l + ':' + c);
  for (const x of brutas) {
    const e = { ...x.e }, tira = (o) => { for (const k of LETRAS) if (o[k] && (k === 'tam' ? o[k] === +tamB || o[k] === 11 : base && o[k].toLowerCase() === base.toLowerCase())) delete o[k]; if (o.cor === '#000000') delete o.cor; return o; }; tira(e); if (e.fundo === '#ffffff') delete e.fundo; const num = numeroDe(x.a || {}), nf = formatoDe(x.a || {}); if (nf && !e.nf) e.nf = nf; if (e.nf) e.nf = e.nf.replace(/"([^"]*[^" ])( +)"/g, '"$1"$2');
    if (e.al === 'd' && (num !== undefined || /^[-(]?\s*(?:R\$\s*)?-?[\d.,/:]+\)?%?$/.test(x.t))) delete e.al; if (e.al === 'e') delete e.al; /* o alinhamento que o Excel já faz sozinho */
    const rt = x.rt ? x.rt.map((q) => (q.p ? { ...tira({ ...q }), tam: tira({ ...q }).tam || 11 } : q)) : null; const lin = linhas[x.l]; while (lin.length < x.c) lin.push({ texto: '', falta: 1, ...(coberta.has(x.l + ':' + lin.length) ? { coberta: 1 } : {}) }); lin[x.c] = { texto: x.t, formula: x.f || null, ...tipoDe(x.a || {}), e, ...(rt ? { rt } : {}), ...(num !== undefined ? { num } : {}), ...(x.lk ? { lk: x.lk } : {}) };
  }
  for (const m of mesc) for (let l = m.l1; l <= Math.min(m.l2, L); l++) { while (linhas[l].length <= Math.min(m.c2, m.c1 + 400)) linhas[l].push({ texto: '', falta: 1, coberta: 1 }); } /* o tamanho da área conta as mescladas */
  return { linhas, larg: planilha ? larg : {}, mesc: mesc.map((m) => ({ ...m, l2: Math.min(m.l2, L) })).filter((m) => m.l2 > m.l1 || m.c2 > m.c1), comEstilo: planilha || brutas.some((x) => Object.keys(x.e).length) };
}
