/* Vértice Docs · Planilha (v0.6.251): colar o que veio de fora (Excel, Google Planilhas, página, texto com tabulação), em pedaços
   (nucleo/tarefa.js), para 50 mil células não travarem a tela. A regra de cada célula é a mesma de sempre (antes ficava em Planilha.jsx). */
import { Lote } from './operacoes.js';
import { chave, MAX_LIN, MAX_COL } from './ref.js';
import { celOuHerdada, estiloDe, paraGuardarValor } from './modelo.js';
import { ler as lerFormula } from './formula.js';
import { lerEntrada } from './entrada.js';
import { formatoDaFormula } from './formatoAuto.js';

/** linhasTx = [[{ texto, formula? }]]; larguras(r) alarga as colunas dos números (só a tela sabe medir). Devolve { lote, area, corrigidas, invalidas } */
export function* passosColarDeFora({ c, abaId, destino, linhasTx, modo = 'tudo', zero = null, lembrar = false, nfDe, larguras }) {
  const aba = c.abas[abaId], lote = new Lote(c), memoNovo = {}; let corrigidas = 0, invalidas = 0, maxC = 0, q = 0;
  for (let i = 0; i < linhasTx.length; i++) {
    const lin = linhasTx[i]; maxC = Math.max(maxC, lin.length);
    for (let j = 0; j < lin.length; j++) {
      const x = lin[j], l = destino.l1 + i, col = destino.c1 + j; if (++q % 200 === 0) yield;
      if (l >= MAX_LIN || col >= MAX_COL) continue;
      const k = chave(l, col), atual = celOuHerdada(aba, l, col, lote.pegar(abaId, k)) || {}, est = estiloDe({ estilos: lote.estilos }, atual), nova = { ...atual };
      delete nova.v; delete nova.f;
      if (x.formula && modo !== 'valores') {
        try { lerFormula(x.formula.replace(/^=/, ''), 'en'); nova.f = x.formula.replace(/^=/, ''); } catch { nova.v = x.texto; }
      } else {
        let r = lerEntrada(x.texto, est.nf || 'General');
        if (r.zeroNaFrente) {
          const esc = (aba.zeros || {})[col] || zero;
          if (esc === 't') r = { v: r.zeroNaFrente, texto: true };
          if (zero && lembrar && !(aba.zeros || {})[col]) memoNovo[col] = zero;
        }
        if (r.f != null) nova.f = r.f;
        else if (!r.vazio && !r.erro) nova.v = paraGuardarValor(r.v);
        else if (r.erro) nova.v = x.texto;
        const nfNovo = r.nf || (r.f != null ? formatoDaFormula(r.f, nfDe) : null);
        if (nfNovo && (!est.nf || /^general$/i.test(est.nf))) { const s = lote.estilo({ ...est, nf: nfNovo }); if (s) nova.s = s; }
        if (r.aviso && /letra O/.test(r.aviso)) corrigidas++;
        if (r.aviso && /não é uma data/.test(r.aviso)) invalidas++;
      }
      lote.por(abaId, k, nova);
    }
  }
  const r = { lote, corrigidas, invalidas, area: { l1: destino.l1, c1: destino.c1, l2: Math.min(MAX_LIN - 1, destino.l1 + linhasTx.length - 1), c2: Math.min(MAX_COL - 1, destino.c1 + maxC - 1) } };
  if (larguras) larguras(r);
  if (Object.keys(memoNovo).length) lote.outras[`conteudo.abas.${abaId}.zeros`] = { ...(aba.zeros || {}), ...memoNovo };
  return r;
}
export function avisosDaColagem({ corrigidas, invalidas }) {
  const a = [];
  if (corrigidas) a.push(`${corrigidas} ${corrigidas === 1 ? 'data tinha' : 'datas tinham'} a letra O no lugar do zero e ${corrigidas === 1 ? 'foi corrigida' : 'foram corrigidas'}`);
  if (invalidas) a.push(`${invalidas} ${invalidas === 1 ? 'data não existe e ficou' : 'datas não existem e ficaram'} como texto`);
  return a.length ? a.join('; ') + '.' : '';
}
