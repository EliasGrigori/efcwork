/* Vértice Docs v0.6.232 — do .xls e do .ods para a planilha do Vértice: a parte comum aos dois leitores (xls.js e ods.js). Recebe as
   abas já lidas e monta o conteúdo e o mesmo relatório do .xlsx. A fórmula que o Vértice não entende fica só com o valor. Sem tela. */
import { chave, lerChave, letraCol, MAX_LIN, MAX_COL, textoFaixa } from '../ref.js';
import { lerGuardada, dependencias, escrever } from '../formula.js';
import { IMPL } from '../funcoes.js';
import { indiceEstilo } from '../modelo.js';
import { tirarPrefixos, RX_SO_DINAMICA } from './formulas.js'; import { urlSegura } from '../inserir.js'; import { rtDe } from '../ricoCelula.js';

const ehData = (nf) => !!nf && /[dmyhs]/i.test(nf.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')) && !/^[#0.,%E+\-\s]*$/.test(nf);
const MAX_CELULAS = 2500000;

/**
 * abas: [{ nome, oculta, cel: [{ l, c, v, f, e (estilo), semF, da, area, coberta }], larg, alt, ocL, ocC, mesc, cong, largP, altP, semGrade, com }]
 * nomes: [{ n, ref }] · fora: Map(item → quantos)
 */
export function montarLivro({ protPasta = null, iter = null, abas, nomes = [], fonte = 'Calibri', tam = 11, fora = new Map(), nomeArquivo, bytes = 0, agora = new Date(), tipo, aviso = '', aoProgresso = () => {} }) {
  if (!abas.length) throw new Error('O arquivo não tem nenhuma aba de planilha.');
  const rel = { arquivo: nomeArquivo, em: agora.toISOString(), bytes, formato: tipo, abas: [], fora: [], avisos: [], semCalculo: 0, exemplosSemCalculo: [], comRef: 0, exemploRef: '', celulas: 0, formulas: 0, extras: { validacoes: 0, listas: 0, condicionais: 0, notas: 0, conversas: 0, respostas: 0, abasComRegras: [], graficos: 0 } };
  const c = { v: 1, ordem: [], abas: {}, estilos: [{}], nomes: {}, seq: abas.length + 1 }; let estilos = [{}], soValor = 0;
  const cacheE = new Map(), cacheF = new Map(), sDe = (e) => { if (!e) return 0; if (cacheE.has(e)) return cacheE.get(e); const r = indiceEstilo(estilos, e); estilos = r.estilos; cacheE.set(e, r.s); return r.s; };
  /* o símbolo com o espaço dentro das aspas ("R$ ") fica como o Excel escreve ("R$" e o espaço) */
  const arrumaNf = (e) => { if (e && e.nf) e.nf = e.nf.replace(/"([^"]*[^" ])( +)"/g, '"$1"$2'); return e; };
  const conferir = (f0) => {
    if (cacheF.has(f0)) return cacheF.get(f0);
    let r; try { const arv = lerGuardada(tirarPrefixos(f0)), d = dependencias(arv).desconhecidas.filter((n) => !IMPL[n]); r = { f: escrever(arv, 'en'), falta: d.length ? 'função ' + [...new Set(d)].join(', ') : '' }; } catch { r = null; }
    if (cacheF.size > 60000) cacheF.clear(); cacheF.set(f0, r); return r;
  };
  const usados = new Set(), links = []; /* v0.6.243 */
  abas.forEach((A, ia) => {
    const id = 'a' + (ia + 1); let nome = String(A.nome || 'Planilha' + (ia + 1)).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31).trim() || 'Planilha' + (ia + 1); while (usados.has(nome.toLowerCase())) nome = nome.slice(0, 28) + ' ' + (ia + 1); usados.add(nome.toLowerCase());
    const aba = { id, nome, cel: {} }, ra = { nome, celulas: 0, formulas: 0, cortes: [] }; let lMax = -1, cMax = -1;
    for (const o of A.cel) { const cheia = o.v !== undefined && o.v !== '' && !o.coberta; if (cheia || o.f) { lMax = Math.max(lMax, o.l); cMax = Math.max(cMax, o.c); } }
    for (const o of A.cel) {
      if (o.l >= MAX_LIN || o.c >= MAX_COL) continue;
      const s = sDe(arrumaNf(o.e)), x = {}, est = o.e || {}; if (o.f && /^(TRUE|FALSE)(\(\))?$/.test(o.f)) o.f = null; /* verdadeiro e falso soltos são valores */
      if (s) x.s = s; if (o.lk) links.push([id, chave(o.l, o.c), o.lk]);
      if (!o.coberta && o.v !== undefined && !(o.v === '' && !o.f)) x.v = A.d1904 && typeof o.v === 'number' && ehData(est.nf) ? o.v + 1462 : o.v; if (o.rt && rtDe({ v: x.v, rt: o.rt }) && !o.f) x.rt = o.rt; /* v0.6.312 */
      if (o.f) { const r = conferir(o.f); if (r) { x.f = r.f; if (o.da || RX_SO_DINAMICA.test(r.f)) x.da = 1; else x.lg = 1; /* v0.6.257 (D-132): conta comum do Excel antigo e do LibreOffice não derrama */ if (/#REF!/.test(r.f)) { rel.comRef++; if (!rel.exemploRef) rel.exemploRef = `${nome}!${chave(o.l, o.c)}`; } if (r.falta) { rel.semCalculo++; if (rel.exemplosSemCalculo.length < 5) rel.exemplosSemCalculo.push({ f: r.f.slice(0, 120), motivo: r.falta }); } } else soValor++; } else if (o.semF) soValor++;
      if (x.v === undefined && x.f == null && !(s && (est.fundo || est.bd || (A.prot && est.lib)) || (s && o.l <= lMax && o.c <= cMax))) continue;
      aba.cel[chave(o.l, o.c)] = x; if (x.v !== undefined || x.f != null) ra.celulas++; if (x.f != null) ra.formulas++;
      if (++rel.celulas > MAX_CELULAS) throw new Error('O arquivo tem células demais para abrir aqui (mais de 2,5 milhões). Divida em partes menores.');
    }
    rel.celulas += ra.celulas - Object.keys(aba.cel).length; rel.formulas += ra.formulas;
    { const q = {}; for (const w of Object.values(A.larg || {})) q[w] = (q[w] || 0) + 1; const [w, n] = Object.entries(q).sort((a, b) => b[1] - a[1])[0] || []; if (n > 100 && +w >= 8) A.largP = +w; } /* a largura da maioria é a padrão */
    for (const k of ['larg', 'alt', 'ocL', 'ocC']) { const m = {}; for (const i of Object.keys(A[k] || {})) if (+i <= (k === 'larg' || k === 'ocC' ? Math.max(cMax + 40, 60) : Math.max(lMax + 200, 300)) && !(k === 'larg' && A.larg[i] === A.largP) && !(k === 'alt' && A.alt[i] === A.altP)) m[i] = A[k][i]; if (Object.keys(m).length) aba[k] = m; }
    for (const k of ['grpL', 'grpC']) if (A[k] && Object.keys(A[k]).length) aba[k] = A[k]; if (A.fil) { aba.fil = A.fil; const [p, q] = A.fil.fx.split(':').map(lerChave); if (p && q && aba.ocL && Object.keys(A.fil.cr || {}).length) for (const k of Object.keys(aba.ocL)) if (+k > p.l && +k <= q.l) (aba.ocF || (aba.ocF = {}))[k] = 1; } /* v0.6.259: escondidas pelo filtro */ if (A.cor) aba.cor = A.cor; /* v0.6.243 */
    if (A.imp) aba.imp = A.imp; /* v0.6.330 (D-328) */
    if (A.largP) aba.largP = A.largP; if (A.altP) aba.altP = A.altP;
    const mesc = (A.mesc || []).filter((m) => m.l2 > m.l1 || m.c2 > m.c1).map(textoFaixa); if (mesc.length) aba.mesc = mesc;
    if (A.cong && (A.cong.l || A.cong.c)) aba.cong = { l: A.cong.l || 0, c: A.cong.c || 0 };
    if (A.prot) { aba.prot = A.prot; rel.extras.protegidas = (rel.extras.protegidas || 0) + 1; (rel.extras.nomesProtegidas || (rel.extras.nomesProtegidas = [])).push(nome); } if (A.inter) { aba.inter = A.inter; rel.extras.intervalos = (rel.extras.intervalos || 0) + A.inter.length; } /* v0.6.242 */
    if (A.vistaXl) aba.vistaXl = A.vistaXl; if (A.ativa && !A.oculta) rel.ativa = id; /* v0.6.302 */ if (A.oculta) aba.oculta = A.oculta; if (A.semGrade) aba.semGrade = 1; if (A.com && Object.keys(A.com).length) { aba.com = A.com; rel.extras.notas += Object.keys(A.com).length; }
    c.ordem.push(id); c.abas[id] = aba; rel.abas.push(ra);
  });
  for (const [id, k, u] of links) { const x = c.abas[id].cel[k], m = /^#(?:\$?'((?:[^']|'')+)'|\$?([^'.!]+))[.!]\$?([A-Z]+)\$?(\d+)/i.exec(u), alvo = m && c.ordem.find((i) => c.abas[i].nome === (m[1] != null ? m[1].replace(/''/g, "'") : m[2])); if (!x) continue; if (alvo) x.lk = { t: 'a', a: alvo, r: m[3].toUpperCase() + m[4] }; else { const s = urlSegura(u); if (s) x.lk = { t: 'u', u: s }; } }
  if (c.ordem.every((id) => c.abas[id].oculta)) delete c.abas[c.ordem[0]].oculta;
  for (const q of nomes) { const k = q.n.toLowerCase(), r = conferir(q.ref); if (r && !c.nomes[k] && /^[A-Za-z_\\À-ÿ][\wÀ-ÿ.\\?]*$/.test(q.n)) c.nomes[k] = { n: q.n, ref: r.f }; }
  if (iter) c.iter = iter; /* v0.6.258 */
  if (protPasta) { c.protPasta = protPasta; rel.extras.pastaProtegida = true; }
  c.estilos = estilos; if (fonte) c.fonteBase = fonte; if (tam && tam !== 11) c.tamBase = tam; c.calcExcel = true;
  rel.avisos.push(aviso ? aviso : tipo === 'ods' ? 'O arquivo é do LibreOffice (.ods): aqui ele vira uma planilha do Vértice. Em Salvar como Excel, sai como .xlsx; para voltar ao LibreOffice, use Salvar como .ods.' : 'O arquivo é do Excel antigo (.xls): aqui ele vira uma planilha do Vértice e, ao salvar, sai como .xlsx.');
  if (soValor) rel.avisos.push(`${soValor.toLocaleString('pt-BR')} ${soValor === 1 ? 'fórmula veio' : 'fórmulas vieram'} só com o valor (usa ${soValor === 1 ? '' : 'm '}outro arquivo ou uma função que não existe aqui).`.replace('usa m', 'usam'));
  rel.fora = [...fora].map(([item, qtd]) => ({ item, qtd, detalhe: '' }));
  c.importado = rel; aoProgresso({ fase: 'pronto' }); void letraCol;
  return { conteudo: c, relatorio: rel };
}
