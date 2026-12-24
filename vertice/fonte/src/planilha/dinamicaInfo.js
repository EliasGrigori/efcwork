/* Vértice Docs · Planilha (v0.6.238): INFODADOSTABELADINÂMICA (GETPIVOTDATA): o valor de uma tabela dinâmica pelo nome dos itens.
   Refaz a conta só com os itens pedidos, respeitando os filtros da tabela. */
import { calcularDinamica, itensDoCampo, lerFonte, nomesDosValores, nomeDoValor, arrumarDin } from './dinamica.js';
import { refDaCelula, expandir } from './dinamicasVarias.js';
import { aTexto, ehErro, E } from './valores.js';
import { ehRef } from './tipos.js';
import { chave } from './ref.js';

const igual = (a, b) => aTexto(a).trim().toLowerCase() === aTexto(b).trim().toLowerCase();
export const infoDinamica = () => ({
  GETPIVOTDATA: (args, ctx) => {
    const um = (i) => ctx.deref(ctx.av(args[i])), campo = um(0), r = ctx.av(args[1]); if (ehErro(campo)) return campo; if (!ehRef(r) || args.length % 2) return ehErro(r) ? r : E.REF;
    const motor = ctx.motor, aba = motor.c.abas[r.abaId], ref = aba && refDaCelula(aba, r.abaId, r.l1, r.c1); if (!ref) return E.REF;
    const c = expandir(motor.c), din = arrumarDin(c.abas[ref].din), nomes = nomesDosValores(din.val), iv = din.val.findIndex((v, i) => igual(nomes[i], campo) || igual(nomeDoValor(v), campo) || igual(v.n, campo)); if (iv < 0) return E.REF;
    const fonte = lerFonte(c, motor, din.src); if (fonte.erro) return E.REF;
    const usados = [...din.fil, ...din.col, ...din.lin, ...din.ocu].map((x) => ({ ...x, fora: x.fora || [] })), naTabela = new Set([...din.fil, ...din.col, ...din.lin].map((x) => x.n.toLowerCase()));
    for (let i = 2; i + 1 < args.length; i += 2) {
      const nome = um(i), item = um(i + 1); if (ehErro(nome)) return nome; if (ehErro(item)) return item; if (!naTabela.has(aTexto(nome).trim().toLowerCase())) return E.REF; let achou = false;
      for (const f of usados.filter((x) => igual(x.n, nome))) { const its = itensDoCampo(c, motor, fonte, f, din), q = its.filter((x) => x.v === item || igual(x.t, item) || (typeof item === typeof x.v && igual(x.v, item))); if (!q.length || q.every((x) => f.fora.includes(x.k))) continue; achou = true; const ks = new Set(q.map((x) => x.k)); f.fora = its.filter((x) => !ks.has(x.k)).map((x) => x.k); f.filt = undefined; }
      if (!achou) return E.REF;
    }
    const v = { ...din.val[iv], p: undefined }, x = calcularDinamica(c, motor, { ...din, fil: [], col: [], lin: [], val: [v], ocu: usados, area: undefined }); if (x.erro) return E.REF;
    /* sem Linhas nem Colunas, o resumo é só o total: a última célula com número */
    let ult; for (const [k, y] of x.cels) if (typeof y.v === 'number' || ehErro(y.v)) ult = [k, y.v]; void chave; return ult ? ult[1] : E.REF;
  },
});
