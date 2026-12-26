/* Vértice Docs · Procurar dentro dos arquivos (v0.6.282): tira de cada arquivo os pedaços de texto que se procuram, com o lugar de cada um.
   Sem tela e sem navegador (testado no node). Cada pedaço: { t: texto, onde: rótulo do lugar, ir: para onde o editor vai }. */
import { formatar } from '../planilha/formato.js';
import { Motor } from '../planilha/motor.js';

const semXml = (s) => s.replace(/<w:(?:tab|br|cr)\b[^>]*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
/** os parágrafos de um pedaço de XML do Word, sem o texto apagado (Controlar Alterações) nem os códigos de campo */
export function paragrafosDoXml(xml) {
  const out = [], limpo = String(xml || '').replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, '').replace(/<w:(?:delText|instrText)\b[^>]*>[\s\S]*?<\/w:(?:delText|instrText)>/g, '');
  for (const p of limpo.split(/<\/w:p>/)) { let t = ''; for (const m of p.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>/g)) t += m[1] != null ? semXml(m[1]) : ' '; if (t.trim()) out.push(t); }
  return out;
}
/* o bloco do documento em JSON: junta tudo que é XML dentro dele (o parágrafo guarda o texto em itens, com ou sem o XML pronto) */
function doBloco(b) {
  if (b.bruto && b.tipo !== 'p') return paragrafosDoXml(b.bruto);
  let t = ''; const extra = [];
  for (const it of b.itens || []) {
    if (typeof it.t === 'string') t += it.t; else if (typeof it.texto === 'string' && !it.bruto) t += it.texto;
    else if (it.bruto) { const l = paragrafosDoXml(it.bruto); if (/<wps:txbx|<w:txbxContent/.test(it.bruto)) extra.push(...l); else t += l.join(' '); }
  }
  if (!t && !(b.itens || []).length && b.bruto) return paragrafosDoXml(b.bruto);
  return [t, ...extra].filter((x) => x.trim());
}
const PARTE = [[/word\/header\d*\.xml$/, 'Cabeçalho'], [/word\/footer\d*\.xml$/, 'Rodapé'], [/word\/footnotes\.xml$/, 'Nota de rodapé'], [/word\/endnotes\.xml$/, 'Nota de fim'], [/word\/comments\.xml$/, 'Comentário']];
function doDocumento(c) {
  const out = [];
  for (const b of (c.corpo && c.corpo.blocos) || []) for (const t of doBloco(b)) out.push({ t, onde: b.tipo === 'p' ? '' : 'Tabela', ir: { texto: true } });
  for (const p of c.partes || []) { const n = p.texto && PARTE.find(([rx]) => rx.test(p.nome)); if (n) for (const t of paragrafosDoXml(p.texto)) out.push({ t, onde: n[1], ir: {} }); }
  return out;
}

const MAX_CONTAS = 60000;
function daPlanilha(c) {
  const out = [], abas = c.ordem.filter((id) => c.abas[id]), n = abas.reduce((a, id) => a + Object.keys(c.abas[id].cel || {}).length, 0);
  const temConta = abas.some((id) => { for (const k in c.abas[id].cel) if (c.abas[id].cel[k].f) return true; return false; });
  let motor = null; if (temConta && n <= MAX_CONTAS) { try { motor = new Motor(c); } catch { motor = null; } }
  for (const id of abas) {
    const a = c.abas[id]; if (a.nome) out.push({ t: a.nome, onde: 'Nome da aba', ir: { aba: id, cel: 'A1' } });
    for (const k in a.cel) {
      const x = a.cel[k]; let v = x.v;
      if (x.f) { v = undefined; if (motor) { const m = /^([A-Z]+)(\d+)$/.exec(k); let col = 0; for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64; try { v = motor.valor(id, +m[2] - 1, col - 1); } catch { v = undefined; } } }
      if (v === undefined || v === null || v === '' || typeof v === 'object') continue;
      const nf = x.s != null && c.estilos && c.estilos[x.s] ? c.estilos[x.s].nf : undefined; let t = String(v);
      if (typeof v !== 'string') { try { t = formatar(v, nf).t; } catch { /* fica o valor */ } if (typeof v === 'number') { const cru = String(Number(v.toPrecision(12))).replace('.', ','); if (cru !== t && !/[dmyh]/i.test(String(nf || '').replace(/"[^"]*"/g, ''))) t += ' (' + cru + ')'; } }
      out.push({ t, onde: `${a.nome.trim()}!${k}`, ir: { aba: id, cel: k } });
    }
    for (const k in a.com || {}) { const x = a.com[k], t = typeof x === 'string' ? x : [x.t || x.texto, ...(x.r || []).map((r) => r.t || r.texto)].filter(Boolean).join(' '); if (t) out.push({ t, onde: `Comentário em ${a.nome.trim()}!${k}`, ir: { aba: id, cel: k } }); }
  }
  return { l: out, semContas: temConta && !motor };
}
function doQuadro(c) {
  const out = [];
  for (const it of Object.values(c.itens || {})) {
    const col = (c.colunas || []).find((k) => k.id === it.col), onde = [it.cod, it.tit && it.texto ? it.tit : '', col && it.tipo !== 'legenda' ? col.nome : ''].filter(Boolean).join(' · ');
    const t = [it.tit, it.texto, it.nome, it.resp].filter((x) => typeof x === 'string' && x.trim()).join(' · '); if (t) out.push({ t, onde, ir: { item: it.id } });
    const com = [it.nota, ...(Array.isArray(it.notaR) ? it.notaR.map((r) => r && (r.t || r.texto)) : [])].filter((x) => typeof x === 'string' && x.trim()).join(' '); if (com) out.push({ t: com, onde: 'Comentário' + (it.cod ? ' em ' + it.cod : ''), ir: { item: it.id } });
  }
  return out;
}

/** { l: pedaços, semContas } de um arquivo { ficha, conteudo } */
export function textosDoArquivo({ ficha, conteudo }) {
  const c = conteudo; if (!c) return { l: [] };
  if (ficha.tipo === 'planilha' && c.abas) return daPlanilha(c);
  if (ficha.tipo === 'docx') return { l: doDocumento(c) };
  if (ficha.tipo === 'postits') return { l: doQuadro(c) };
  return { l: [] };
}

/* ---------- a procura ---------- */
export const dobrar = (s) => { let o = ''; const onde = []; let i = 0; for (const ch of String(s)) { const d = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); for (let k = 0; k < d.length; k++) onde.push(i); o += d; i += ch.length; } onde.push(i); return { o, onde }; };
/** "entre aspas" é o trecho exato; o resto, palavra por palavra (todas precisam estar no arquivo) */
export function termosDe(q) { const l = []; for (const m of String(q).matchAll(/"([^"]+)"|(\S+)/g)) { const t = dobrar(m[1] || m[2]).o.replace(/\s+/g, ' ').trim(); if (t && t !== '"') l.push(t); } return [...new Set(l)].slice(0, 8); }

/** os achados de um arquivo: null se falta alguma palavra. Melhores primeiro (mais palavras no mesmo pedaço). */
export function acharNoArquivo(pedacos, termos, nome = '', max = 40) {
  if (!termos.length) return null;
  const falta = new Set(termos), n0 = dobrar(nome).o, achados = []; let total = 0;
  for (const t of termos) if (n0.includes(t)) falta.delete(t);
  for (const p of pedacos) {
    const o = p.o || (p.o = dobrar(p.t).o.replace(/\s+/g, ' ')); let q = 0;
    for (const t of termos) if (o.includes(t)) { q++; falta.delete(t); }
    if (q) { total++; achados.push([q, achados.length, p]); }
  }
  if (falta.size) return null;
  achados.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  return { total, noNome: termos.some((t) => n0.includes(t)), l: achados.slice(0, max).map((x) => x[2]) };
}
/** o trecho em volta do primeiro achado, em partes { t, on } (on = pintado) */
export function trecho(texto, termos, volta = 60) {
  const s = String(texto).replace(/\s+/g, ' '), { o, onde } = dobrar(s), marcas = [];
  for (const t of termos) for (let i = o.indexOf(t); i >= 0 && marcas.length < 60; i = o.indexOf(t, i + t.length)) marcas.push([onde[i], onde[i + t.length]]);
  marcas.sort((a, b) => a[0] - b[0]); const ini = marcas.length ? marcas[0][0] : 0;
  let de = Math.max(0, ini - volta), ate = Math.min(s.length, ini + volta * 2);
  if (de > 0) { const e = s.indexOf(' ', de); if (e >= 0 && e < ini) de = e + 1; } if (ate < s.length) { const e = s.lastIndexOf(' ', ate); if (e > ini) ate = e; }
  const out = []; let i = de; if (de > 0) out.push({ t: '…', on: false });
  for (const [a, b] of marcas) { if (a < i || a >= ate) continue; if (a > i) out.push({ t: s.slice(i, a), on: false }); out.push({ t: s.slice(a, Math.min(b, ate)), on: true }); i = Math.min(b, ate); }
  if (i < ate) out.push({ t: s.slice(i, ate), on: false }); if (ate < s.length) out.push({ t: '…', on: false });
  return out;
}
