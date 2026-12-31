/* Vértice Docs — os números e textos de uma faixa do livro, para os gráficos que vieram do Excel (v0.6.1; arquivo próprio desde a v0.6.18). */
import { calcular, faixasDe } from '../regras.js';
import { chave, letraCol } from '../ref.js';
import { ehErro } from '../valores.js';
import { ehMat, ehRef } from '../tipos.js';
import { formatar } from '../formato.js';
import { estiloDe } from '../modelo.js';
import { celulasDoResumo, ehRefResumo } from '../cxLer.js'; /* v0.6.260 */

/** ref → { num:[...], txt:[...] } lido do livro (pulando linhas/colunas ocultas, como o Excel). */
export function lerFaixaDoLivro(c, motor, abaDoGrafico, ocultosTambem = false) {
  return (ref) => {
    if (!ref || typeof ref !== 'object') return null;
    if (ref.f0) return daFormula(c, motor, abaDoGrafico, ref.f0, ocultosTambem); /* v0.6.309 (D-228): nome definido, conta ou outro arquivo */
    const id = ref.aba || abaDoGrafico;
    const A = c.abas[id];
    if (A && ehRefResumo(ref.fx)) { const q = celulasDoResumo(A, ref.fx); if (!q) return { num: [], txt: [] }; if (q.nome) return { num: [null], txt: [q.nome] }; const um = lerFaixaDoLivro(c, motor, id, true), l = q.ls.map((x) => um({ fx: letraCol(q.c) + (x + 1) })); return { num: l.map((x) => x.num[0]), txt: l.map((x) => x.txt[0]) }; } /* ligado à tabela dinâmica */
    const fs = faixasDe(ref.fx || '');
    if (!A || !fs.length) return null;
    if (fs.length > 1) { const um = lerFaixaDoLivro(c, motor, id, ocultosTambem), l = fs.slice(0, 200).map((f) => um({ fx: chave(f.l1, f.c1) + ':' + chave(f.l2, f.c2) })); return l.some((x) => !x) ? null : { num: l.flatMap((x) => x.num), txt: l.flatMap((x) => x.txt) }; } /* v0.6.309: várias áreas da mesma aba */
    const f = fs[0];
    if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 20000) return null;
    const num = [], txt = [];
    for (let l = f.l1; l <= f.l2; l++) {
      if (!ocultosTambem && A.ocL && A.ocL[l] && f.l2 > f.l1) continue;
      for (let cc = f.c1; cc <= f.c2; cc++) {
        if (!ocultosTambem && A.ocC && A.ocC[cc] && f.c2 > f.c1) continue;
        let v; try { v = motor.valor(id, l, cc); } catch { v = null; }
        if (v && typeof v === 'object') v = null;
        num.push(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'boolean' ? +v : null);
        const cel = A.cel && A.cel[letraCol(cc) + (l + 1)];
        let t = '';
        if (v != null && v !== '') { try { t = formatar(v, estiloDe(c, cel || {}).nf).t; } catch { t = String(v); } }
        txt.push(t);
      }
    }
    return { num, txt };
  };
}
/** a fonte do gráfico que não é uma faixa comum: "[0]!vendas" (nome definido, também com DESLOC), "'[1]Dados'!$B$1:$B$3" (outro arquivo) */
function daFormula(c, motor, aba, f0, ocultosTambem) {
  if (!motor || !motor.avaliarNo) return null; const m = /^(?:'((?:[^'[\]]|'')+)'|([^'!()[\]]+))!([\p{L}_\\][\p{L}\p{N}_.\\]*)$/u.exec(f0), nome = m && (m[1] != null ? m[1].replace(/''/g, "'") : m[2]).toLowerCase(), id = (nome && c.ordem.find((i) => c.abas[i].nome.toLowerCase() === nome)) || aba;
  let r; try { r = calcular(motor, id, m ? m[3] : f0.replace(/\[0\]!/g, ''), 0, 0); } catch { return null; }
  if (!r || ehErro(r)) return null; const num = [], txt = [], poe = (v0, nf) => { const v = v0 && typeof v0 === 'object' ? null : v0; num.push(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'boolean' ? +v : null); let t = ''; if (v != null && v !== '') try { t = formatar(v, nf).t; } catch { t = String(v); } txt.push(t); };
  if (ehRef(r)) { if (c.abas[r.abaId]) return lerFaixaDoLivro(c, motor, r.abaId, ocultosTambem)({ fx: chave(r.l1, r.c1) + ':' + chave(r.l2, r.c2) }); if ((r.l2 - r.l1 + 1) * (r.c2 - r.c1 + 1) > 20000) return null; for (let l = r.l1; l <= r.l2; l++) for (let k = r.c1; k <= r.c2; k++) poe(motor.valor(r.abaId, l, k)); return num.some((v, i) => v != null || txt[i]) ? { num, txt } : null; }
  if (ehMat(r)) { for (const x of r.d) for (const v of x) poe(v); return num.length <= 20000 ? { num, txt } : null; }
  return null;
}
