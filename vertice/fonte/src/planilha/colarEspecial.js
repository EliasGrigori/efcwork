/* Vértice Docs v0.6.198 (etapa 0.8.10, R51): Colar Especial em janela, como no Excel 365.
   Colar: Tudo, Fórmulas, Valores, Formatos, Comentários, Validação, Tudo exceto bordas, Larguras da coluna,
   Fórmulas e formatos de número, Valores e formatos de número. Operação: Nenhuma, Adição, Subtração, Multiplicação, Divisão.
   Ignorar em branco (a célula vazia de lá não apaga a daqui) e Transpor. Sem tela: dá para testar. */
import { Lote, moverFormula, transporFormula, colarRegras, colarMescladas, linhaDoClip, colunaDoClip } from './operacoes.js';
import { chave, MAX_LIN, MAX_COL } from './ref.js';
import { estiloDe, paraGuardarValor, largPadrao } from './modelo.js';

export const OPCOES_COLAR = [['tudo', 'Tudo'], ['formulas', 'Fórmulas'], ['valores', 'Valores'], ['formatos', 'Formatos'], ['comentarios', 'Comentários'], ['validacao', 'Validação'],
  ['semBordas', 'Tudo exceto bordas'], ['larguras', 'Larguras da coluna'], ['formulasNum', 'Fórmulas e formatos de número'], ['valoresNum', 'Valores e formatos de número']];
/** v0.6.317: o que veio de fora não traz comentário nem validação; só texto (sem tabela) também não traz formato nem largura */
export const servePara = (k, fora) => !fora || (fora.soTexto ? !['formatos', 'semBordas', 'larguras', 'comentarios', 'validacao'].includes(k) : k !== 'comentarios' && k !== 'validacao' && (k !== 'larguras' || Object.keys(fora.largs || {}).length > 0));
export const OPERACOES = [['nenhuma', 'Nenhuma'], ['somar', 'Adição'], ['subtrair', 'Subtração'], ['multiplicar', 'Multiplicação'], ['dividir', 'Divisão']];
const SINAL = { somar: '+', subtrair: '-', multiplicar: '*', dividir: '/' };
const CONTA = { somar: (a, b) => a + b, subtrair: (a, b) => a - b, multiplicar: (a, b) => a * b };
const COM_CONTEUDO = new Set(['tudo', 'formulas', 'valores', 'semBordas', 'formulasNum', 'valoresNum']);
const vazio = (item) => !item || ((!item.cel || (item.cel.v === undefined && item.cel.f == null)) && (item.valor == null || item.valor === ''));
const numero = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const txt = (n) => String(Math.round(n * 1e12) / 1e12);

/** op: { colar, operacao, ignorarBranco, transpor }. destino: a faixa escolhida (o canto de cima é onde cola). Devolve { lote, area } ou { erro }. */
export function colarEspecial(c, abaId, destino, clip, op, motor) {
  const colar = op.colar || 'tudo', operacao = op.operacao || 'nenhuma', transpor = !!op.transpor;
  const lote = new Lote(c);
  const L = clip.linhas.length, C = clip.linhas[0].length;
  const l0 = destino.l1, c0 = destino.c1;
  let repL = 1, repC = 1;
  if (!transpor) { const dl = destino.l2 - destino.l1 + 1, dc = destino.c2 - destino.c1 + 1; if (dl % L === 0 && dc % C === 0) { repL = dl / L; repC = dc / C; } }
  const nL = transpor ? C : L * repL, nC = transpor ? L : C * repC;
  if (colar === 'larguras') {
    const orig = c.abas[clip.abaId] || c.abas[abaId];
    for (let j = 0; j < nC && c0 + j < MAX_COL; j++) { const cj = colunaDoClip(clip, j % C); if (clip.fora) { if (clip.largs && clip.largs[cj] > 0) lote.outras[`conteudo.abas.${abaId}.larg.${c0 + j}`] = clip.largs[cj]; continue; } const w = orig.larg && orig.larg[cj] != null ? orig.larg[cj] : largPadrao(orig); lote.outras[`conteudo.abas.${abaId}.larg.${c0 + j}`] = w; }
    return { lote, area: { l1: l0, c1: c0, l2: Math.min(MAX_LIN - 1, l0 + nL - 1), c2: Math.min(MAX_COL - 1, c0 + nC - 1) } };
  }
  const blocos = [];
  for (let ri = 0; ri < repL; ri++) for (let rj = 0; rj < repC; rj++) {
    blocos.push({ l: l0 + ri * L, c: c0 + rj * C });
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) {
      const l = transpor ? l0 + j : l0 + ri * L + i, cc = transpor ? c0 + i : c0 + rj * C + j;
      if (l >= MAX_LIN || cc >= MAX_COL) continue;
      const item = clip.linhas[i][j];
      if (op.ignorarBranco && vazio(item)) continue;
      const k = chave(l, cc), atual = lote.pegar(abaId, k) || {};
      const nova = { ...atual };
      /* conteúdo */
      if (COM_CONTEUDO.has(colar)) {
        let f = null, v;
        const comFormula = colar !== 'valores' && colar !== 'valoresNum' && item && item.cel && item.cel.f != null;
        if (comFormula) f = transpor ? transporFormula(item.cel.f, linhaDoClip(clip, i), colunaDoClip(clip, j), l, cc) : moverFormula(item.cel.f, l - linhaDoClip(clip, i), cc - colunaDoClip(clip, j));
        else if (colar === 'valores' || colar === 'valoresNum') v = item && item.valor != null ? paraGuardarValor(item.valor) : undefined;
        else v = item && item.cel && item.cel.v !== undefined ? item.cel.v : item && item.valor != null ? paraGuardarValor(item.valor) : undefined;
        if (operacao !== 'nenhuma') {
          /* a conta junta o que já está aqui com o que veio (como o Excel): número com número; texto fica como está */
          const daqui = atual.f != null ? (motor ? numero(motor.valor(abaId, l, cc)) : null) : atual.v === undefined ? 0 : numero(atual.v);
          const de = item ? numero(item.valor) : 0;
          if (daqui == null || (de == null && !vazio(item))) { lote.por(abaId, k, nova); continue; }
          const b = de == null ? 0 : de;
          delete nova.v; delete nova.f;
          if (atual.f != null) nova.f = `(${atual.f})${SINAL[operacao]}${txt(b)}`;
          else if (operacao === 'dividir' && b === 0) nova.f = `${txt(daqui)}/0`;
          else if (operacao === 'dividir') nova.v = daqui / b;
          else nova.v = CONTA[operacao](daqui, b);
        } else {
          delete nova.v; delete nova.f; delete nova.rt; delete nova.da; delete nova.lg;
          if (f != null) { nova.f = f; if (item.cel.lg) nova.lg = 1; } else if (v !== undefined) { nova.v = v; if ((colar === 'tudo' || colar === 'semBordas') && item && item.cel && item.cel.rt && item.cel.v === v) nova.rt = item.cel.rt; /* v0.6.317 (D-238): a letra dos pedaços vai junto */ }
        }
        if (colar === 'tudo' || colar === 'semBordas') { delete nova.im; if (item && item.cel && item.cel.im && nova.f == null && nova.v === undefined) nova.im = { ...item.cel.im }; if (item && item.cel && item.cel.lk) nova.lk = { ...item.cel.lk }; }
      }
      /* formato */
      const de = (item && item.estilo) || {};
      if (clip.soTexto) { const aqui = estiloDe({ estilos: lote.estilos }, atual); if (de.nf && (colar === 'formulasNum' || colar === 'valoresNum' || (colar === 'tudo' && operacao === 'nenhuma' && (!aqui.nf || /^general$/i.test(aqui.nf))))) { const s = lote.estilo({ ...aqui, nf: de.nf }); if (s) nova.s = s; } } /* texto puro: o formato daqui fica; a data e a moeda reconhecidas entram */
      else if (colar === 'tudo' || colar === 'formatos') { const s = lote.estilo(de); if (s) nova.s = s; else delete nova.s; }
      else if (colar === 'semBordas') {
        const aqui = estiloDe({ estilos: lote.estilos }, atual), e = { ...de };
        delete e.bd; delete e.bdt; delete e.bdcs; if (aqui.bd) e.bd = aqui.bd; if (aqui.bdt) e.bdt = aqui.bdt; if (aqui.bdcs) e.bdcs = aqui.bdcs;
        const s = lote.estilo(e); if (s) nova.s = s; else delete nova.s;
      } else if (colar === 'formulasNum' || colar === 'valoresNum') {
        const e = { ...estiloDe({ estilos: lote.estilos }, atual) }; if (de.nf) e.nf = de.nf; else delete e.nf;
        const s = lote.estilo(e); if (s) nova.s = s; else delete nova.s;
      }
      if (colar !== 'comentarios' && colar !== 'validacao') lote.por(abaId, k, nova);
    }
  }
  if ((colar === 'tudo' || colar === 'semBordas' || colar === 'formatos') && !clip.soTexto && !op.ignorarBranco) colarMescladas(c, abaId, clip.mesc || [], blocos, { l: L, c: C }, lote, { transpor });
  /* regras que vão junto: validação, cores por regra e comentários */
  if (!transpor) {
    const modoRegras = colar === 'tudo' || colar === 'semBordas' ? 'tudo' : colar === 'formatos' ? 'formatos' : colar === 'comentarios' ? 'comentarios' : colar === 'validacao' ? 'validacao' : null;
    if (modoRegras) colarRegras(c, abaId, clip, blocos, modoRegras, lote, false);
  }
  return { lote, area: { l1: l0, c1: c0, l2: Math.min(MAX_LIN - 1, l0 + nL - 1), c2: Math.min(MAX_COL - 1, c0 + nC - 1) } };
}
