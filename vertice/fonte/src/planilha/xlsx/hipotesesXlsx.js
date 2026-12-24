/* Vértice Docs v0.6.239 — .xlsx: Cenários (<scenarios>) e Tabela de Dados (<f t="dataTable">), ida e volta. */
import { chave, lerChave, letraCol, textoFaixa } from '../ref.js';
import { escapar, tags } from './xml.js';

/* ---------- Tabela de Dados ---------- */
/** ao abrir: cada área { ref, dt2D, dtr, r1, r2 } vira as fórmulas TABLE(conta, entrada, valor...) */
export function porTabelasDeDados(aba, lista) {
  let n = 0; const abs = (k) => { const p = lerChave(k); return p ? `$${letraCol(p.c)}$${p.l + 1}` : null; }, sim = (v) => v === '1' || v === 'true';
  for (const q of lista) {
    const [a, b] = String(q.ref || '').split(':').map((x) => lerChave(x)), p = a, u = b || a, r1 = abs(q.r1 || ''), r2 = abs(q.r2 || ''); if (!p || p.l < 1 || p.c < 1 || !r1 || sim(q.del1) || sim(q.del2) || (sim(q.dt2D) && !r2) || (u.l - p.l + 1) * (u.c - p.c + 1) > 20000) continue; n++;
    for (let l = p.l; l <= u.l; l++) for (let c = p.c; c <= u.c; c++) {
      const cima = `${letraCol(c)}$${p.l}`, lado = `$${letraCol(p.c - 1)}${l + 1}`, k = chave(l, c), f = sim(q.dt2D) ? `TABLE($${letraCol(p.c - 1)}$${p.l},${r1},${cima},${r2},${lado})` : sim(q.dtr) ? `TABLE(${lado},${r1},${cima})` : `TABLE(${cima},${r1},${lado})`;
      aba.cel[k] = { ...(aba.cel[k] || {}), f }; if (aba.cel[k].v === undefined) delete aba.cel[k].v;
    }
  }
  return n;
}
const RX = /^TABLE\(([^,()]+),([^,()]+),([^,()]+)(?:,([^,()]+),([^,()]+))?\)$/, limpa = (t) => lerChave(String(t).replace(/\$/g, ''));
/** ao salvar: Map(célula → o que vai no <f>, ou '' para as outras células da área); as que não formam uma área certa ficam de fora (vão só com o valor) */
export function areasDeDados(aba) {
  const g = new Map(), out = new Map(); let soltas = 0;
  for (const k of Object.keys(aba.cel)) {
    const x = aba.cel[k]; if (!x || typeof x.f !== 'string' || x.f.slice(0, 6) !== 'TABLE(') continue; out.set(k, null); const m = RX.exec(x.f), p = lerChave(k); if (!m) continue; const [f, e1, v1, e2, v2] = m.slice(1).map((t) => (t == null ? null : limpa(t))); if (!f || !e1 || !v1 || (m[4] && (!e2 || !v2))) continue;
    let t = null, l0, c0; if (e2) { if (v1.c === p.c && v2.l === p.l && f.l === v1.l && f.c === v2.c) { t = 'dois'; l0 = f.l; c0 = f.c; } } else if (f.c === p.c && v1.l === p.l) { t = 'col'; l0 = f.l; c0 = v1.c; } else if (f.l === p.l && v1.c === p.c) { t = 'lin'; l0 = v1.l; c0 = f.c; } if (!t || p.l <= l0 || p.c <= c0) continue;
    const id = [t, l0, c0, chave(e1.l, e1.c), e2 ? chave(e2.l, e2.c) : ''].join('|'); if (!g.has(id)) g.set(id, { t, l0, c0, e1, e2, ps: [] }); g.get(id).ps.push(p);
  }
  for (const q of g.values()) { const f = { l1: Math.min(...q.ps.map((p) => p.l)), l2: Math.max(...q.ps.map((p) => p.l)), c1: Math.min(...q.ps.map((p) => p.c)), c2: Math.max(...q.ps.map((p) => p.c)) }; if (f.l1 !== q.l0 + 1 || f.c1 !== q.c0 + 1 || q.ps.length !== (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1)) continue; for (const p of q.ps) out.set(chave(p.l, p.c), ''); out.set(chave(f.l1, f.c1), `<f t="dataTable" ref="${textoFaixa(f)}" dt2D="${q.t === 'dois' ? 1 : 0}" dtr="${q.t === 'col' ? 0 : 1}" r1="${chave(q.e1.l, q.e1.c)}"${q.e2 ? ` r2="${chave(q.e2.l, q.e2.c)}"` : ''}/>`); }
  for (const v of out.values()) if (v === null) soltas++; return { mapa: out, soltas };
}

/* ---------- Cenários ---------- */
export function xmlDosCenarios(aba) {
  const l = (aba.cen || []).filter((s) => s && s.n && s.cel && Object.keys(s.cel).length); if (!l.length) return ''; const val = (v) => (typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v ?? ''));
  return `<scenarios current="0" show="0">${l.map((s) => { const ks = Object.keys(s.cel).slice(0, 32); return `<scenario name="${escapar(s.n, true)}"${s.tr === 0 ? '' : ' locked="1"'} count="${ks.length}" user="Vértice Docs"${s.t ? ` comment="${escapar(s.t, true)}"` : ''}>${ks.map((k) => `<inputCells r="${k}" val="${escapar(val(s.cel[k]), true)}"/>`).join('')}</scenario>`; }).join('')}</scenarios>`;
}
export function lerCenarios(xml) {
  const m = /<scenarios\b[^>]*>([\s\S]*?)<\/scenarios>/.exec(xml); if (!m) return []; const vistos = new Set();
  return tags(m[1], 'scenario').map((s) => { const cel = {}; for (const i of tags(s.dentro || '', 'inputCells')) { const k = String(i.a.r || '').replace(/\$/g, '').toUpperCase(); if (!lerChave(k) || i.a.deleted === '1') continue; const v = String(i.a.val ?? ''); cel[k] = v === 'TRUE' ? true : v === 'FALSE' ? false : v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : v; } const n = String(s.a.name || '').trim(), t = String(s.a.comment || '').trim(); return { n, cel, ...(t ? { t } : {}), ...(s.a.locked === '1' ? {} : { tr: 0 }) }; }).filter((s) => s.n && Object.keys(s.cel).length && !vistos.has(s.n.toLowerCase()) && vistos.add(s.n.toLowerCase()));
}
