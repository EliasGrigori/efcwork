/* Vértice Docs v0.6.41 — Planilha: contas da segmentação de dados de tabela (S1), sem tela. A tela fica em segmentacaoUi.jsx. */
import { textoCelula } from './grade.js';
import { estiloDe, largPadrao, altPadrao } from './modelo.js';
import { chave, textoFaixa } from './ref.js';
import { ehErro } from './valores.js';
import * as D from './dados.js';
import * as FT from './filtrosTabela.js';
import { arrumarDin, comFora, foraDe, itensDosBotoes, lerFonte, mesmoCampo, rotuloCampo } from './dinamica.js'; /* v0.6.228 */
import { abaDaRef, dinsDaAba, expandir, ligadoA, mesmaLista, refsVivas } from './dinamicasVarias.js'; /* v0.6.233 */
import { estadoDoTempo } from './linhaTempo.js';

/** Como o filtro lê as células de uma aba (texto mostrado, valor e cor), para a tabela que pode estar em outra aba. */
export function lerAba(c, motor, abaId) {
  const aba = c.abas[abaId];
  return {
    textoDe: (l, cc) => textoCelula(motor, c, abaId, l, cc).t,
    x: {
      valorDe: (l, cc) => { const v = motor.valor(abaId, l, cc); return v && typeof v === 'object' && !ehErro(v) ? null : v; },
      corDe: (l, cc) => { const e = estiloDe(c, aba.cel[chave(l, cc)]); return { fundo: e.fundo || '', cor: e.cor || '' }; },
    },
  };
}

/** Tabela e coluna da segmentação (a coluna é achada pelo título, que pode ter mudado de lugar). null se não existe mais. */
export function colunaDaSeg(c, motor, s) {
  const t = c.tabelas && c.tabelas[s.tab];
  if (!t || !t.cab || !c.abas[t.aba]) return null;
  for (let cc = t.c1; cc <= t.c2; cc++) {
    const tit = Array.isArray(t.cols) && t.cols[cc - t.c1] != null ? t.cols[cc - t.c1] : textoCelula(motor, c, t.aba, t.l1, cc).t;
    if (String(tit) === String(s.cn)) return { t, col: cc };
  }
  return null;
}

const guardados = new WeakMap(); /* c → Map(aba|campo → itens): a grade redesenha a cada rolagem; a lista só é relida quando a planilha muda */
/** O que a segmentação mostra: { t, col, alvo: { k, fil }, ler, itens: [{ t, ok, marcado }], filtrada, todos }. */
export function estadoDaSeg(c, motor, s) {
  if (s.tempo) return estadoDoTempo(c, motor, s); /* v0.6.233: linha do tempo */
  if (s.din) { /* v0.6.228: botões de uma tabela dinâmica: { din, campo, itens: [{ t, k, ok, marcado }], filtrada } */
    let m = guardados.get(c); if (!m) guardados.set(c, (m = new Map()));
    const refs = refsVivas(expandir(c), s), ref = refs[0]; if (!ref) return null; /* v0.6.234: as ligadas que ainda existem */
    const campo = { n: s.cn, ...(s.g ? { g: s.g } : {}) }, ch = ref + '|' + rotuloCampo(campo);
    if (!m.has(ch)) { let l = null; try { l = itensDosBotoes(expandir(c), motor, ref, campo); } catch { l = null; } if (l) l.sort((a, b) => (a.ok === b.ok ? 0 : a.ok ? -1 : 1)); m.set(ch, l); }
    const itens = m.get(ch); return itens && { din: ref, refs, campo, itens, filtrada: itens.some((i) => !i.marcado) };
  }
  const r = colunaDaSeg(c, motor, s);
  if (!r) return null;
  const { t, col } = r, aba = c.abas[t.aba];
  const alvo = FT.filtroDaAbaNaTabela(aba, t) ? { k: null, fil: aba.fil } : { k: s.tab, fil: FT.filDaTabela(t) || { cr: {}, fx: textoFaixa(FT.faixaDaTabela(t)) } };
  const ler = lerAba(c, motor, t.aba);
  const valores = D.valoresDaColuna(alvo.fil, col, ler.textoDe, ler.x.valorDe, ler.x.corDe);
  const cr = alvo.fil.cr && alvo.fil.cr[col];
  const sel = cr && Array.isArray(cr.v) ? new Set(cr.v) : null;
  const itens = valores.map((v) => ({ t: v.t, ok: v.ok, marcado: sel ? sel.has(v.t) : true }));
  itens.sort((a, b) => (a.ok === b.ok ? 0 : a.ok ? -1 : 1)); // sem dados por último (o resto fica na ordem crescente)
  return { t, col, alvo, ler, itens, filtrada: !!cr, todos: valores.map((v) => v.t) };
}

/** Botões de tabela dinâmica: os itens que ficam escondidos depois de tocar em k (null = nada muda). limpar = k null. */
export function foraAoTocar(e, k, somar) {
  if (k == null) return [];
  const sel = somar ? new Set(e.itens.filter((i) => i.marcado).map((i) => i.k)) : new Set([k]);
  if (somar) { if (sel.has(k)) sel.delete(k); else sel.add(k); if (!sel.size) return null; }
  return e.itens.filter((i) => !sel.has(i.k)).map((i) => i.k);
}
export const dinComFora = (c, e, fora, ref = e.din) => comFora(arrumarDin(expandir(c).abas[ref].din), e.campo, fora);
/** As tabelas dinâmicas que podem dividir estes botões (ou linha do tempo): mesma lista e, se o campo está agrupado, os mesmos grupos. [{ ref, nome, on }] */
export function conexoesDoSeg(c, motor, s) {
  const ex = expandir(c), vivas = refsVivas(ex, s), eu = ex.abas[vivas[0]] && ex.abas[vivas[0]].din; if (!eu) return [];
  const def = (d) => (s.g === 'fx' ? JSON.stringify((d.fx || {})[s.cn]) : s.g === 'gi' ? JSON.stringify((d.ag || {})[s.cn]) : ''), out = [];
  for (const ref of Object.keys(ex.abas)) { const d = ex.abas[ref].din; if (!d || !(c.ordem || []).includes(abaDaRef(ref)) || !mesmaLista(c, d, eu) || def(d) !== def(eu)) continue; const a = arrumarDin(d); out.push({ ref, on: vivas.includes(ref), nome: `${c.abas[abaDaRef(ref)].nome}${a.area ? '!' + chave(a.area.l1, a.area.c1) : ''}`, campos: [...a.lin, ...a.col].map(rotuloCampo).join(', ') }); }
  return out;
}
/** Liga os botões a estas tabelas dinâmicas: { mud (a lista de botões), dins: [{ ref, novo }] } — as que entram ganham o filtro de agora; as que saem ficam sem ele. */
export function ligarSeg(c, motor, abaId, nome, refs) {
  const ex = expandir(c), aba = c.abas[abaId], s = aba.seg.find((x) => x.nome === nome), antes = refsVivas(ex, s), nova = { ...normalSeg(aba, s), din: refs[0], novo: 1 }; delete nova.tb; if (refs.length > 1) nova.tb = refs.slice(1);
  const mud = { [caminhoSeg(abaId)]: aba.seg.map((x) => (x.nome === nome ? nova : normalSeg(aba, x))) }; if (!s.novo) mud[`conteudo.abas.${abaId}.segFora`] = [...(aba.segFora || []), s.nome];
  const eu = arrumarDin(ex.abas[antes[0]].din), f = { n: s.cn, ...(s.g ? { g: s.g } : {}) }, per = eu.per.find((x) => x.n === s.cn), outro = (ref) => (c.ordem || []).some((id) => ((id === abaId ? mud[caminhoSeg(abaId)] : c.abas[id].seg) || []).some((x) => ligadoA(x, ref) && x.cn === s.cn && !!x.tempo === !!s.tempo && (x.g || '') === (s.g || '')));
  const dins = [...new Set([...refs, ...antes])].map((ref) => {
    const d = arrumarDin(ex.abas[ref].din), entra = refs.includes(ref), sai = !entra && !outro(ref);
    if (s.tempo) return { ref, novo: entra ? { ...d, per: [...d.per.filter((x) => x.n !== s.cn), ...(per ? [per] : [])] } : sai ? { ...d, per: d.per.filter((x) => x.n !== s.cn) } : d };
    return { ref, novo: entra ? comFora(d, f, foraDe(eu, f)) : sai ? { ...d, ocu: d.ocu.filter((x) => !mesmoCampo(x, f)) } : d };
  });
  return { mud, dins };
}

/** Os campos que podem virar botões: [{ t, n, g }] (data entra por ano, trimestre e mês, como agrupada). */
export function camposDaDinamica(c, motor, abaId) {
  const d = arrumarDin(expandir(c).abas[abaId].din), f = lerFonte(c, motor, d.src); if (f.erro) return [];
  return f.campos.flatMap((x) => (x.data ? ['ano', 'tri', 'mes'].map((g) => ({ n: x.n, g })) : (d.fx || {})[x.n] ? [{ n: x.n, g: 'fx' }] : [...((d.ag || {})[x.n] ? [{ n: x.n, g: 'gi' }] : []), { n: x.n }])) /* v0.6.234: faixas e grupos */.map((x) => ({ ...x, t: rotuloCampo(x) }));
}
/** Botões novos para a tabela dinâmica da aba dinId, desenhados na aba abaId, ao lado do resumo. A caixa nasce do tamanho dos itens
    (até 8 linhas de botões); min = altura de um botão na tela (28 no mouse, 44 no toque);
    embaixo = no celular, onde à direita do resumo já é fora da tela. */
export function novasSegsDin(c, abaId, dinId, campos, motor = null, min = 28, embaixo = false) {
  const altura = (x, cols) => { let n = 4; try { n = itensDosBotoes(expandir(c), motor, dinId, x).length; } catch { /* sem a lista: 4 */ } return 13 + min + Math.min(min > 28 ? 5 : 8, Math.max(1, Math.ceil(n / cols))) * (min + 3); };
  const ex = expandir(c), aba = ex.abas[abaId], a = ex.abas[dinId].din.area, usados = nomesDeSeg(c), todas = dinsDaAba(c.abas[abaDaRef(abaId)]).map((d) => d.area).filter(Boolean), base = abaId === dinId && a ? (embaixo ? { l: Math.max(...todas.map((x) => x.l2)) + 2, c: a.c1 } : { l: a.l1, c: Math.max(...todas.map((x) => x.c2)) + 2 }) : { l: 1, c: 1 };
  const ja = (aba.seg || []).map((s) => normalSeg(aba, s)); let y = 0; for (const s of ja) if (s.c === base.c && s.l === base.l) y = Math.max(y, (s.dy || 0) + s.h + 10);
  /* uma embaixo da outra (sem cascata): o painel de campos cobre a direita da tela */
  const novas = campos.map((x) => { const t = rotuloCampo(x), cols = x.g === 'mes' ? 3 : 1, h = altura(x, cols), s = { nome: nomeLivre(t, usados), titulo: t, din: dinId, cn: x.n, ...(x.g ? { g: x.g } : {}), cols, alt: 25, l: base.l, c: base.c, dx: 0, dy: y, w: SEG.W, h, novo: 1 }; y += h + 10; return s; });
  return { [caminhoSeg(abaId)]: [...ja, ...novas] };
}

/** O filtro novo depois de tocar num valor. somar = Ctrl+toque ou seleção múltipla. null = nada muda. */
export function filtroAoTocar(e, texto, somar) {
  const { fil } = e.alvo;
  let sel;
  if (!somar) sel = [texto];
  else {
    const atual = new Set(e.itens.filter((i) => i.marcado).map((i) => i.t));
    if (atual.has(texto)) atual.delete(texto); else atual.add(texto);
    if (!atual.size) return null; // como no Excel, fica pelo menos um valor
    sel = [...atual];
  }
  return D.comCriterio(fil, e.col, sel, e.todos);
}
export const filtroLimpo = (e) => { const cr = { ...(e.alvo.fil.cr || {}) }; delete cr[e.col]; return { ...e.alvo.fil, cr }; };

/** Tamanho da segmentação em px a 100%: como no Excel ("mover, mas não dimensionar com as células"), linhas e colunas
    escondidas embaixo dela (o próprio filtro esconde) não a encolhem. */
export function tamanhoDaSeg(aba, a) {
  let w = -a.dx1 + a.dx2, h = -a.dy1 + a.dy2;
  for (let cc = a.c1; cc < a.c2; cc++) w += aba.larg && aba.larg[cc] != null ? aba.larg[cc] : largPadrao(aba);
  for (let l = a.l1; l < a.l2; l++) h += aba.alt && aba.alt[l] != null ? aba.alt[l] : altPadrao(aba);
  return { w: Math.max(60, w), h: Math.max(60, h) };
}

/* ---------- v0.6.42 (S2): criar, mover, mudar o tamanho, apagar e configurar ---------- */
export const SEG = { W: 184, H: 240, W_MIN: 80, H_MIN: 80 }; // tamanho do Excel ao inserir (4,87 cm × 6,35 cm)
export const caminhoSeg = (abaId) => `conteudo.abas.${abaId}.seg`;

/** Lugar da segmentação como os outros objetos da grade: célula (l, c), folga (dx, dy) e tamanho (w, h) em px a 100%.
    A da v0.6.41 guardava as duas células do Excel (a); vira este formato na hora. */
export function posDaSeg(aba, s) {
  if (s.a && s.l == null) { const t = tamanhoDaSeg(aba, s.a); return { l: s.a.l1, c: s.a.c1, dx: s.a.dx1, dy: s.a.dy1, w: t.w, h: t.h }; }
  return { l: s.l || 0, c: s.c || 0, dx: s.dx || 0, dy: s.dy || 0, w: s.w || SEG.W, h: s.h || SEG.H };
}
/** A segmentação no formato novo (sem o "a" da v0.6.41). */
export function normalSeg(aba, s) { const { a: _a, ...resto } = s; return { ...resto, ...posDaSeg(aba, s) }; }

/** Para o arquivo: as duas células (de e até) com as folgas em px, andando pelas larguras e alturas da aba
    (linha escondida conta a altura que ela teria, como no tamanho da tela). */
export function duasCelulas(aba, p) {
  const larg = (cc) => (aba.larg && aba.larg[cc] != null ? aba.larg[cc] : largPadrao(aba)), alt = (l) => (aba.alt && aba.alt[l] != null ? aba.alt[l] : altPadrao(aba));
  const andar = (i0, d0, tam, med) => { let i = i0, resto = d0 + tam; while (resto >= med(i) && med(i) > 0 && i < i0 + 2000) { resto -= med(i); i++; } return [i, Math.round(resto)]; };
  const [c2, dx2] = andar(p.c, p.dx, p.w, larg), [l2, dy2] = andar(p.l, p.dy, p.h, alt);
  return { c1: p.c, dx1: Math.round(p.dx), l1: p.l, dy1: Math.round(p.dy), c2, dx2, l2, dy2 };
}

/** Os nomes de segmentação usados no livro (o nome é único no arquivo, como no Excel). */
export function nomesDeSeg(c) {
  const n = new Set();
  for (const id of c.ordem || []) { const a = c.abas[id]; for (const s of (a && a.seg) || []) n.add(String(s.nome).toLowerCase()); for (const x of (a && a.segFora) || []) n.add(String(x).toLowerCase()); }
  return n;
}
export const nomeLivre = (base, usados) => { let n = base, k = 0; while (usados.has(n.toLowerCase())) n = `${base} ${++k}`; usados.add(n.toLowerCase()); return n; };

/** Os títulos das colunas da tabela k: [{ col, titulo }]. */
export function colunasDaTabela(c, motor, k) {
  const t = c.tabelas[k], out = [];
  for (let cc = t.c1; cc <= t.c2; cc++) out.push({ col: cc, titulo: String(Array.isArray(t.cols) && t.cols[cc - t.c1] != null ? t.cols[cc - t.c1] : textoCelula(motor, c, t.aba, t.l1, cc).t) });
  return out;
}

/** Inserir › Segmentação de dados: uma segmentação para cada título escolhido, à direita da tabela, em cascata
    (como o Excel faz). novo = 1: feita no app (o arquivo do Excel ainda não leva; S3). */
export function novasSegs(c, abaId, k, titulos) {
  const t = c.tabelas[k], aba = c.abas[abaId], usados = nomesDeSeg(c);
  const naMesma = t.aba === abaId;
  const base = naMesma ? { l: t.l1, c: t.c2 + 2 } : { l: 1, c: 1 };
  /* v0.6.61 (V56-02): a nova procura o primeiro degrau da cascata que esteja livre (antes a 2ª nascia em cima da 1ª) */
  const ocupados = new Set((aba.seg || []).filter((x) => x.l === base.l && x.c === base.c).map((x) => Math.round((x.dx || 0) / 24)));
  const degrau = () => { let d = 0; while (ocupados.has(d)) d++; ocupados.add(d); return d; };
  const novas = titulos.map((tit) => { const d = degrau(); return { nome: nomeLivre(tit, usados), titulo: tit, tab: k, cn: tit, cols: 1, alt: 25, l: base.l, c: base.c, dx: 24 * d, dy: 24 * d, w: SEG.W, h: SEG.H, novo: 1 }; });
  return { [caminhoSeg(abaId)]: [...((aba.seg || []).map((s) => normalSeg(aba, s))), ...novas] };
}

/** Muda uma segmentação (lugar, tamanho, título, colunas). mexida = 1 nas que vieram do Excel: o arquivo leva a mudança. */
export function comSeg(c, abaId, nome, campos) {
  const aba = c.abas[abaId];
  return { [caminhoSeg(abaId)]: (aba.seg || []).map((s) => (s.nome === nome ? { ...normalSeg(aba, s), ...campos, ...(s.novo ? {} : { mexida: 1 }) } : normalSeg(aba, s))) };
}

/** Apagar: sai da aba; a que veio do Excel fica anotada em segFora (o arquivo deixa de levá-la). Como no Excel, o filtro
    que ela fazia sai junto, se nenhuma outra segmentação mexe na mesma coluna. ler = lerAba da aba da tabela (para refazer as linhas). */
export function apagarSeg(c, motor, abaId, nome) {
  const aba = c.abas[abaId], s = (aba.seg || []).find((x) => x.nome === nome);
  if (!s) return {};
  const resto = (aba.seg || []).filter((x) => x.nome !== nome).map((x) => normalSeg(aba, x));
  const mud = { [caminhoSeg(abaId)]: resto.length ? resto : undefined };
  if (!s.novo) mud[`conteudo.abas.${abaId}.segFora`] = [...(aba.segFora || []), s.nome];
  if (s.din) { /* v0.6.234: em todas as tabelas dinâmicas ligadas. O filtro de um campo que está numa área fica (é o do painel); o que só existia nos botões, ou o período da linha do tempo, sai junto */
    const ex = expandir(c), f = { n: s.cn, ...(s.g ? { g: s.g } : {}) }, segs = (id) => (id === abaId ? resto : c.abas[id].seg) || [], outro = (ref) => (c.ordem || []).some((id) => segs(id).some((x) => ligadoA(x, ref) && x.cn === s.cn && !!x.tempo === !!s.tempo && (x.g || '') === (s.g || '')));
    const dins = refsVivas(ex, s).filter((ref) => !outro(ref)).map((ref) => { const d = arrumarDin(ex.abas[ref].din); return s.tempo ? (d.per.some((x) => x.n === s.cn) ? { ref, novo: { ...d, per: d.per.filter((x) => x.n !== s.cn) } } : null) : d.ocu.some((x) => mesmoCampo(x, f)) ? { ref, novo: { ...d, ocu: d.ocu.filter((x) => !mesmoCampo(x, f)) } } : null; }).filter(Boolean);
    return { mud, dins, din: dins.length ? dins[0].novo : null, aba: s.din };
  }
  const outra = (c.ordem || []).some((id) => ((id === abaId ? resto : c.abas[id].seg) || []).some((x) => x.tab === s.tab && x.cn === s.cn));
  const e = !outra && estadoDaSeg(c, motor, s);
  if (e && e.filtrada) Object.assign(mud, FT.mudancasDosFiltros(c, e.t.aba, e.alvo.k, filtroLimpo(e), e.ler.textoDe, e.ler.x));
  return mud;
}
