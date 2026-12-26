/* Vértice Docs v0.6.266 (0.8.62) · os lançamentos (registros) na nuvem do Cwork e o número único. Pedido do Elias de 26/12/2026.
   Nada muda no Cwork nem nas regras do Firebase: o registro vai pela mesma porta dos documentos (recurso 'nuvem'), dentro de um
   "envelope" que o Cwork guarda e não mostra:
   - id na nuvem = 'reg-' + id (pasta do Cwork) ou 'rgp-' + id (pasta própria do Vértice, que só Administrador e Líder ★ recebem);
   - ficha do envelope: status 'lixeira' (os Impressos do Cwork e as versões antigas do Vértice pulam), codigo = o número do
     lançamento (sai na lista sem abrir o arquivo) e registro = a ficha de verdade; pastaNome = uma das 5 (é o que a regra aceita).
   O número SIGLA-ANO-NNNN sai de uma sequência na nuvem (id 'seq-SIGLA-ANO'), gravada com a versão esperada: se dois aparelhos
   pedirem juntos, um grava e o outro tenta de novo com o seguinte. Parte sem tela (testada no node). */

export const PASTA_BASE = 'Formulários';
const CINCO = ['Etiquetas', 'Fichas e custódias', 'Formulários', 'Fluxogramas', 'POPs e procedimentos']; /* = PASTAS_NUVEM (sincroniza.js) */
const RE_REG = /^(?:reg|rgp)-(.+)$/;

const nomeCw = (l) => (l && String(l.pasta || '').startsWith('cw:') ? l.pasta.slice(3) : '');
/** É registro de pasta própria do Vértice (não é uma das 5 do Cwork)? */
export const pastaPropria = (f) => !!(f && f.lanc) && !CINCO.includes(nomeCw(f.lanc));
/** O registro vai para a nuvem? Sem número ainda (lançado sem internet), espera. */
export const registroSobe = (f) => !!(f && f.lanc && !f.lanc.aguarda);
export const idNaNuvem = (f) => (pastaPropria(f) ? 'rgp-' : 'reg-') + f.id;
export const idDoRegistro = (idN) => { const m = RE_REG.exec(String(idN || '')); return m ? m[1] : null; };

export function embrulhar(ficha) {
  const real = { ...ficha }; delete real.nuvem;
  return { id: idNaNuvem(ficha), nome: ficha.nome, tipo: ficha.tipo, status: 'lixeira', pastaNome: pastaPropria(ficha) ? PASTA_BASE : nomeCw(ficha.lanc), codigo: ficha.lanc.numero, alteradoPor: ficha.alteradoPor || '', registro: real };
}

/** A nuvem com os registros no lugar deles: por fora, o registro tem o id e a ficha de sempre. */
export function comRegistros(remoto, { podeSalvar = true } = {}) {
  if (!remoto) return null;
  const mapa = new Map(); let crua = [];
  return {
    cru: remoto,
    /** a última lista como veio (com as sequências, os ajustes e os números dos registros) */
    ultimaLista: () => crua,
    async listar() {
      crua = (await remoto.listar()) || [];
      const out = [];
      for (const it of crua) {
        const id = idDoRegistro(it && it.id);
        if (!id) { if (it && !/^(?:seq|cfg)-/.test(it.id)) out.push(it); continue; }
        if (!podeSalvar && it.id.startsWith('rgp-')) continue; /* pasta própria: só Administrador e Líder */
        mapa.set(id, it.id); out.push({ ...it, id, status: 'lancado' });
      }
      return out;
    },
    async ler(id) {
      const d = await remoto.ler(mapa.get(id) || id);
      return d && d.ficha && d.ficha.registro ? { ...d, ficha: { ...d.ficha.registro, id } } : d;
    },
    gravar(d, esperada) {
      if (!d.ficha.lanc) return remoto.gravar(d, esperada);
      const env = embrulhar(d.ficha); mapa.set(d.ficha.id, env.id);
      return remoto.gravar({ ...d, ficha: env }, esperada);
    },
  };
}

const maisAntigo = (a, b) => (a && b ? (String(a.em) <= String(b.em) ? a : b) : a || b || null);
/**
 * O mesmo registro mudou em dois aparelhos (um cancelou, o outro arquivou): junta as duas mudanças. O conteúdo de um registro nunca
 * muda, então não existe "cópia em conflito" de registro.
 */
export function juntarRegistro(n, m) {
  if (!n || !m || !n.lanc || !m.lanc) return null;
  const a = n.lanc, b = m.lanc, numerado = String(b.numeradoEm || '') > String(a.numeradoEm || '') ? b : a;
  const lanc = { ...a, numero: numerado.numero, cancelado: maisAntigo(a.cancelado, b.cancelado), obsoleto: maisAntigo(a.obsoleto, b.obsoleto), arquivado: maisAntigo(a.arquivado, b.arquivado) };
  if (numerado.numeradoEm) lanc.numeradoEm = numerado.numeradoEm;
  if (numerado.antigos) lanc.antigos = numerado.antigos;
  const x = { ...n, lanc, status: lanc.cancelado ? 'cancelado' : lanc.obsoleto ? 'obsoleto' : 'lancado' };
  if (lanc.cancelado) { x.cancelado = true; x.motivo = lanc.cancelado.motivo; }
  return x;
}

/**
 * v0.6.269: o mesmo PDF (o conteúdo igual) com a ficha mudada em dois aparelhos (um renomeou, o outro acertou a validade ou renovou):
 * vale a mudança mais nova e nenhuma renovação se perde; antes virava uma "cópia em conflito" de um arquivo igual.
 */
export function juntarPdf(n, m) {
  const a = n && n.ficha, b = m && m.ficha, pa = n && n.pacote, pb = m && m.pacote;
  if (!a || !b || a.tipo !== 'pdf' || b.tipo !== 'pdf' || !pa || !pb || pa.fmt !== pb.fmt || typeof pa.dados !== 'string' || pa.dados !== pb.dados) return null;
  if (b.status === 'lixeira' || a.status === 'lixeira') return null; /* a lixeira tem a regra dela (nuvem.js) */
  const nova = String(b.alteradoEm || '') >= String(a.alteradoEm || '') ? b : a, x = { ...a, ...nova, pastaNome: nova.pastaNome || a.pastaNome };
  const s = maisAntigo(a.substituido, b.substituido); if (s) x.substituido = s;
  return x;
}

/* ---------- o número único ---------- */
export const idSequencia = (sigla, ano) => `seq-${sigla}-${ano}`;
const numeroTx = (sigla, ano, n) => `${sigla}-${ano}-${String(n).padStart(4, '0')}`;
const parteFinal = (numero, pre) => { const t = String(numero || ''); if (!t.startsWith(pre)) return 0; const k = parseInt(t.slice(pre.length), 10); return k > 0 ? k : 0; };
/** O maior número já usado com a sigla no ano: nos registros deste aparelho e nos da lista da nuvem (até os cancelados). */
export function maiorUsado(fichas, lista, sigla, ano) {
  const pre = `${sigla}-${ano}-`; let m = 0;
  for (const f of fichas || []) if (f && f.lanc) { m = Math.max(m, parteFinal(f.lanc.numero, pre)); for (const x of f.lanc.antigos || []) m = Math.max(m, parteFinal(x.numero, pre)); }
  for (const it of lista || []) if (it && idDoRegistro(it.id)) m = Math.max(m, parteFinal(it.codigo, pre));
  return m;
}
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * Reserva o próximo número na nuvem. Quem grava primeiro leva; o outro recebe o seguinte. A sequência guarda quem pediu cada um
 * dos últimos 60 números (explica um número pulado: reservado e o lançamento não terminou).
 */
export async function reservarNumero({ remoto, sigla, ano, minimo = 0, quem = '', agora = () => new Date().toISOString(), tentativas = 12, espera = 120 }) {
  const id = idSequencia(sigla, ano);
  for (let i = 0; i < tentativas; i++) {
    const d = await remoto.ler(id), u = (d && d.ficha && Number(d.ficha.ultimo)) || 0, n = Math.max(u, minimo) + 1, em = agora();
    const r = await remoto.gravar({ pacote: null, ficha: { id, nome: `Número dos lançamentos ${sigla} ${ano}`, tipo: 'sequencia', status: 'lixeira', pastaNome: PASTA_BASE, codigo: '', ultimo: n, dados: [...((d && d.ficha && d.ficha.dados) || []), { n, por: String(quem).slice(0, 80), em }].slice(-60) } }, d ? d.versao : 0);
    if (r && r.ok) return { numero: numeroTx(sigla, ano, n), n };
    await dorme(espera * (1 + Math.random()) * Math.min(i + 1, 4));
  }
  throw new Error('a nuvem não respondeu com um número livre'); /* "não respondeu" conta como rede: o registro espera o número */
}
/** Só olha qual seria o próximo (para a janela mostrar). */
export async function preverNumero({ remoto, sigla, ano, minimo = 0 }) {
  const d = await remoto.ler(idSequencia(sigla, ano)); return numeroTx(sigla, ano, Math.max((d && d.ficha && Number(d.ficha.ultimo)) || 0, minimo) + 1);
}
