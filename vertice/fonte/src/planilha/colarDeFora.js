/* Vértice Docs · Planilha (v0.6.251): colar o que veio de fora (Excel, Google Planilhas, página, texto com tabulação), em pedaços
   (nucleo/tarefa.js), para 50 mil células não travarem a tela. A regra de cada célula é a mesma de sempre (antes ficava em Planilha.jsx). */
import { Lote } from './operacoes.js';
import { chave, MAX_LIN, MAX_COL } from './ref.js';
import { celOuHerdada, estiloDe, paraGuardarValor, valorGuardado } from './modelo.js';
import { ler as lerFormula } from './formula.js';
import { lerEntrada } from './entrada.js';
import { formatoDaFormula } from './formatoAuto.js'; import { rtDe } from './ricoCelula.js'; import { mescladas } from './modelo.js'; import { textoFaixa } from './ref.js'; import { urlSegura } from './inserir.js';

/** linhasTx = [[{ texto, formula? }]]; larguras(r) alarga as colunas dos números (só a tela sabe medir). Devolve { lote, area, corrigidas, invalidas } */
export function* passosColarDeFora({ c, abaId, destino, linhasTx, modo = 'tudo', zero = null, lembrar = false, nfDe, larguras, mesc = null, comEstilo = false }) { /* v0.6.312: x.e = o formato que veio junto (colarHtml.js); mesc = as mescladas, a partir do canto; comEstilo: a célula sem formato lá também fica sem formato aqui */
  const aba = c.abas[abaId], lote = new Lote(c), memoNovo = {}; let corrigidas = 0, invalidas = 0, maxC = 0, q = 0;
  for (let i = 0; i < linhasTx.length; i++) {
    const lin = linhasTx[i]; maxC = Math.max(maxC, lin.length);
    for (let j = 0; j < lin.length; j++) {
      const x = lin[j], l = destino.l1 + i, col = destino.c1 + j; if (++q % 200 === 0) yield;
      if (l >= MAX_LIN || col >= MAX_COL) continue;
      const k = chave(l, col), atual = celOuHerdada(aba, l, col, lote.pegar(abaId, k)) || {}, est0 = estiloDe({ estilos: lote.estilos }, atual), nova = { ...atual }; let est = est0;
      delete nova.v; delete nova.f; delete nova.rt; delete nova.da; delete nova.lg; delete nova.fo;
      if (modo !== 'valores' && comEstilo) { if (x.e || !x.coberta) { est = { ...(x.e || {}), ...(est0.lib ? { lib: est0.lib } : {}) }; const s = lote.estilo(est); if (s) nova.s = s; else delete nova.s; } if (nova.lk) delete nova.lk; const u = x.lk && urlSegura(x.lk); if (u) nova.lk = { t: 'u', u }; }
      if (x.formula && modo !== 'valores') {
        try { lerFormula(x.formula.replace(/^=/, ''), 'en'); nova.f = x.formula.replace(/^=/, ''); } catch { nova.v = x.texto; }
      } else {
        let r = x.v !== undefined ? { v: x.v } : x.str && x.texto ? { v: x.texto } : lerEntrada(x.texto, est.nf || 'General'); if (x.num !== undefined && !/^#/.test(x.texto) && est.nf !== '@' && r.f == null) { if (typeof r.v !== 'number' || est.nf) r = { v: x.num }; else r.v = x.num; } /* o número inteiro, sem o arredondamento da tela */
        if (r.zeroNaFrente) {
          const esc = (aba.zeros || {})[col] || zero;
          if (esc === 't') r = { v: r.zeroNaFrente, texto: true };
          if (zero && lembrar && !(aba.zeros || {})[col]) memoNovo[col] = zero;
        }
        if (r.f != null) nova.f = r.f;
        else if (!r.vazio && !r.erro) nova.v = paraGuardarValor(r.v);
        else if (r.erro) nova.v = x.texto;
        if (x.rt && modo !== 'valores' && rtDe({ v: nova.v, rt: x.rt })) nova.rt = x.rt;
        const nfNovo = r.nf || (r.f != null ? formatoDaFormula(r.f, nfDe) : null);
        if (nfNovo && (!est.nf || /^general$/i.test(est.nf))) { const s = lote.estilo({ ...est, nf: nfNovo }); if (s) nova.s = s; }
        if (r.aviso && /letra O/.test(r.aviso)) corrigidas++;
        if (r.aviso && /não é uma data/.test(r.aviso)) invalidas++;
      }
      lote.por(abaId, k, nova);
    }
  }
  const r = { lote, corrigidas, invalidas, area: { l1: destino.l1, c1: destino.c1, l2: Math.min(MAX_LIN - 1, destino.l1 + linhasTx.length - 1), c2: Math.min(MAX_COL - 1, destino.c1 + maxC - 1) } };
  if (modo !== 'valores' && comEstilo && ((mesc && mesc.length) || (q > 1 && (aba.mesc || []).length))) { const a = r.area, em = (mesc || []).map((m) => ({ l1: m.l1 + destino.l1, l2: m.l2 + destino.l1, c1: m.c1 + destino.c1, c2: m.c2 + destino.c1 })).filter((m) => m.l2 < MAX_LIN && m.c2 < MAX_COL), tem = mescladas(aba), fica = tem.filter((m) => m.l2 < a.l1 || m.l1 > a.l2 || m.c2 < a.c1 || m.c1 > a.c2); if (em.length || fica.length !== tem.length) lote.outras[`conteudo.abas.${abaId}.mesc`] = [...fica, ...em].map(textoFaixa); }
  if (larguras) larguras(r);
  if (Object.keys(memoNovo).length) lote.outras[`conteudo.abas.${abaId}.zeros`] = { ...(aba.zeros || {}), ...memoNovo };
  return r;
}
/** v0.6.317: o que veio do Excel (ou de outro programa) vira uma cópia como a daqui de dentro, para o Colar Especial, o Transpor e as outras opções. Devolve o clip ou null */
export function* passosClipDeFora({ c, linhasTx, rica, nfDe, zero = 't' }) {
  const id = '\u0001fora', C = linhasTx.reduce((m, l) => Math.max(m, l.length), 0); if (!C) return null;
  const faz = { ...c, ordem: [...c.ordem, id], abas: { ...c.abas, [id]: { nome: 'fora', cel: {} } } }, r = yield* passosColarDeFora({ c: faz, abaId: id, destino: { l1: 0, c1: 0 }, linhasTx, zero, nfDe, comEstilo: !!(rica && rica.comEstilo) }), linhas = [];
  for (let i = 0; i < linhasTx.length; i++) { if (i % 50 === 0) yield; const lin = []; for (let j = 0; j < C; j++) { const cel = r.lote.pegar(id, chave(i, j)) || null, x = linhasTx[i][j]; let valor = cel && cel.v !== undefined ? valorGuardado(cel) : null; if (cel && cel.f != null && x) { const y = x.num !== undefined ? { v: x.num } : lerEntrada(String(x.texto ?? '').replace(/^=.*/, ''), 'General'); valor = y.v ?? null; } lin.push({ cel: cel && Object.keys(cel).length ? cel : null, estilo: cel && cel.s ? r.lote.estilos[cel.s] : null, valor }); } linhas.push(lin); }
  return { fora: true, soTexto: !(rica && rica.comEstilo), abaId: null, f: { l1: 0, c1: 0, l2: linhas.length - 1, c2: C - 1 }, linhas, larguras: null, largs: (rica && rica.larg) || {}, mesc: (rica && rica.comEstilo && rica.mesc) || [], regras: { val: [], cf: [], com: [], mini: [] } };
}
export function avisosDaColagem({ corrigidas, invalidas }) {
  const a = [];
  if (corrigidas) a.push(`${corrigidas} ${corrigidas === 1 ? 'data tinha' : 'datas tinham'} a letra O no lugar do zero e ${corrigidas === 1 ? 'foi corrigida' : 'foram corrigidas'}`);
  if (invalidas) a.push(`${invalidas} ${invalidas === 1 ? 'data não existe e ficou' : 'datas não existem e ficaram'} como texto`);
  return a.length ? a.join('; ') + '.' : '';
}
