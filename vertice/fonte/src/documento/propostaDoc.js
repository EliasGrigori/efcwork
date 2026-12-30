/* Vértice Docs v0.6.290: propor mudança no Documento. Parte sem tela (a da planilha é planilha/revisao.js).
   Quem só lê muda o texto de uma CÓPIA; a proposta é a lista dos parágrafos mudados, e quem salva confere e aplica no documento de agora.
   item = { abaId: 'doc', aba: 'Texto', cel, av, at, dv, dt }: 'P12' = o texto do 12º parágrafo; 'NA12', 'NB12'... = parágrafo novo depois do 12º.
   av e dv = o texto com um sinal no lugar do que não é texto (imagem, campo, link), que nunca se perde; dv vazio (null) = tirar o parágrafo.
   O formato não viaja: o texto novo pega o do trecho do lado, e o que não mudou fica como está. */
import { Fragment, Slice } from 'prosemirror-model';
import { esquema, paraPm, dePm } from './esquema.js';
import { compararParagrafo, lcsPalavras, marcaDoParagrafo, partirPalavras } from './comparar.js';

export const MAX_ITENS = 300, MAX_TEXTO = 5000; /* os limites do Cwork (vtrev.js) */
const SINAL = 0xe000, sinal = (i) => String.fromCharCode(SINAL + i), ehSinal = (c) => c >= '\ue000' && c <= '\uf8ff';
const RE_SINAL = /[\ue000-\uf8ff]/g;
const MARCAS_COM = /<w:(?:commentRangeStart|commentRangeEnd|commentReference|bookmarkStart|bookmarkEnd|proofErr|permStart|permEnd)\b/;
const fantasma = (i) => MARCAS_COM.test(i.bruto) && !i.texto; /* marca sem corpo: não aparece para quem propõe, e fica no lugar */
const modelo = (no) => dePm(esquema.nodes.doc.create(null, [no]), { antes: '', depois: '' }).blocos[0];
const noDe = (p) => paraPm({ blocos: [p] }).firstChild;

/** O texto do parágrafo com os sinais, e o nome de cada um: { t, partes: ['[imagem]', ...] } */
export function textoComSinais(p) {
  let t = '', n = 0; const partes = [];
  for (const i of p.itens) {
    if (i.tipo === 'texto') { if (!(i.rev && i.rev.t === 'del')) t += i.texto.replace(RE_SINAL, ''); continue; }
    if (fantasma(i)) continue;
    t += sinal(n); n += 1;
    partes.push(i.texto === '\n' ? '\n' : i.texto && i.texto.trim() ? i.texto : /<w:(?:drawing|pict|object)\b/.test(i.bruto) ? '[imagem]' : /<m:oMath/.test(i.bruto) ? '[equação]' : /<w:(?:tab|ptab)\b/.test(i.bruto) ? '\t' : /<w:br\b[^>]*w:type="page"/.test(i.bruto) ? '[quebra de página]' : /<w:br\b/.test(i.bruto) ? '\n' : /footnoteReference|endnoteReference/.test(i.bruto) ? '[nota]' : '[item]');
  }
  return { t, partes };
}
export const paraMostrar = (t, partes) => String(t == null ? '' : t).replace(RE_SINAL, (c) => partes[c.charCodeAt(0) - SINAL] || '');

/** Os parágrafos que dá para propor, na ordem do documento, também os de dentro das tabelas:
    [{ n, bloco, dentro, pos, no, p, t, partes, tabela, sozinho }] (dentro = a ordem dele no bloco, para achar na folha; -1 = não dá para achar) */
export function paragrafosDe(corpo) {
  const doc = paraPm(corpo), out = [];
  doc.forEach((b, posB, bloco) => {
    if (b.type.name === 'paragrafo') { const p = modelo(b); out.push({ n: out.length + 1, bloco, dentro: 0, pos: posB, no: b, p, tabela: false, sozinho: doc.childCount < 3, ...textoComSinais(p) }); return; }
    if (b.type.name !== 'tabela') return;
    let k = 0, cega = false; b.descendants((x) => { if (x.type.name === 'ilhaBloco') cega = true; return !cega; }); /* célula com controle do Word: a ordem na folha não bate com a do texto */
    b.descendants((x, pos, pai) => { if (x.type.name !== 'paragrafo') return true; const p = modelo(x); out.push({ n: out.length + 1, bloco, dentro: cega ? -1 : k, pos: posB + 1 + pos, no: x, p, tabela: true, sozinho: pai.childCount < 2, ...textoComSinais(p) }); k += 1; return false; });
  });
  return { doc, lista: out };
}

/** O parágrafo com o texto novo: cada palavra que ficou guarda a letra dela; o texto novo pega a do lado. */
export function comTexto(p, novo) {
  const A = []; let n = 0; const soltos = [];
  for (const i of p.itens) {
    if (i.tipo === 'texto') { if (i.rev && i.rev.t === 'del') { soltos.push({ antes: A.length, i }); continue; } for (const s of partirPalavras(i.texto.replace(RE_SINAL, ''))) A.push({ k: s, i: { ...i, texto: s } }); }
    else if (fantasma(i)) soltos.push({ antes: A.length, i });
    else { A.push({ k: sinal(n), i }); n += 1; }
  }
  const B = []; let junto = ''; const fecha = () => { if (junto) for (const s of partirPalavras(junto)) B.push(s); junto = ''; };
  for (const c of String(novo)) { if (ehSinal(c)) { fecha(); B.push(c); } else junto += c; } fecha();
  const pares = new Map(lcsPalavras(A.map((x) => x.k), B)), deB = new Map([...pares].map(([a, b]) => [b, a])), itens = [];
  /* no lugar de uma palavra que saiu, a letra dela; senão, a do texto de antes */
  const letra = (j) => {
    let x = j - 1; while (x >= 0 && !deB.has(x)) x -= 1; const a = x >= 0 ? deB.get(x) : -1, saiu = A[a + (j - x)];
    if (saiu && !pares.has(a + (j - x)) && saiu.i.tipo === 'texto') return saiu.i.rPr || '';
    for (let k = a; k >= 0; k--) if (A[k].i.tipo === 'texto') return A[k].i.rPr || ''; for (const y of A) if (y.i.tipo === 'texto') return y.i.rPr || ''; return '';
  };
  let ultimo = 0; const solta = (ate) => { for (const s of soltos) if (s.antes >= ultimo && s.antes < ate) itens.push(s.i); };
  B.forEach((s, j) => {
    if (deB.has(j)) { const a = deB.get(j); solta(a + 1); ultimo = a + 1; const { rev, ...i } = A[a].i; itens.push(rev ? { ...i, rev } : i); return; }
    if (ehSinal(s)) return; /* um sinal que não é deste parágrafo */
    itens.push({ tipo: 'texto', texto: s, rPr: letra(j) });
  });
  for (const s of soltos) if (s.antes >= ultimo) itens.push(s.i);
  return { ...p, bruto: '', assin: '', itens: juntos(itens) };
}
const juntos = (l) => l.reduce((o, i) => { const u = o[o.length - 1]; if (u && i.tipo === 'texto' && u.tipo === 'texto' && !u.rev && !i.rev && (u.rPr || '') === (i.rPr || '')) u.texto += i.texto; else o.push({ ...i }); return o; }, []);

const semSecao = (pPr) => String(pPr || '').replace(/<w:sectPr\b[\s\S]*?<\/w:sectPr>|<w:sectPr\b[^>]*\/>/g, '');
const temSecao = (p) => /<w:sectPr\b/.test(p.pPr || '');
/** Um parágrafo novo com o jeito do de cima (como o Enter). */
const novoComo = (p, texto) => { const r = p.itens.find((i) => i.tipo === 'texto'); return { tipo: 'p', abre: '<w:p>', pPr: semSecao(p.pPr), bruto: '', assin: '', itens: texto ? [{ tipo: 'texto', texto, rPr: (r && r.rPr) || '' }] : [] }; };
export const podeTirar = (x) => !x.sozinho && !temSecao(x.p) && !(textoComSinais(x.p).partes.length);

const ordemNova = (cel) => (/^N([A-Z])(\d+)$/.exec(cel) || [])[1] || '';
const numero = (cel) => Number((/(\d+)$/.exec(cel) || [])[1] || 0);
export const ehNovo = (x) => /^N[A-Z]\d+$/.test(x.cel);
export const lugarDe = (x) => (ehNovo(x) ? `Novo, depois do parágrafo ${numero(x.cel)}` : `Parágrafo ${numero(x.cel)}`) + (x.dv === null && !ehNovo(x) ? ' (sai)' : '');

/** O rascunho { textos: { n: texto | null }, novos: [{ n, texto }] } → os itens da proposta. */
export function itensDe(lista, rasc) {
  const out = [];
  for (const x of lista) {
    const t = rasc.textos[x.n]; if (t !== undefined && t !== x.t) out.push({ abaId: 'doc', aba: 'Texto', cel: 'P' + x.n, av: x.t, at: paraMostrar(x.t, x.partes), dv: t, dt: t === null ? '' : paraMostrar(t, x.partes) });
    rasc.novos.filter((v) => v.n === x.n && v.texto.trim()).slice(0, 26).forEach((v, k) => out.push({ abaId: 'doc', aba: 'Texto', cel: 'N' + String.fromCharCode(65 + k) + x.n, av: x.t, at: '', dv: v.texto, dt: v.texto }));
  }
  return out;
}

const pal = (t) => new Set(partirPalavras(t).filter((s) => s.trim()));
/** Cada mudança contra o documento de agora: sit 'ok' | 'ja' | 'mudou' | 'sem'; alvo = o número do parágrafo hoje. */
export function avaliar(corpo, itens) {
  const { lista } = paragrafosDe(corpo), usados = new Set();
  const acha = (t, n, livre) => { let m = null; for (const x of lista) if (x.t === t && (!livre || !usados.has(x.n)) && (!m || Math.abs(x.n - n) < Math.abs(m.n - n))) m = x; return m; };
  return itens.map((x) => {
    const n = numero(x.cel), base = { ...x, abaId: 'doc', aba: 'Texto', agora: '' };
    if (!/^(?:P|N[A-Z])\d+$/.test(x.cel) || typeof x.av !== 'string') return { ...base, sit: 'sem' };
    if (ehNovo(x)) { const a = acha(x.av, n); if (!a) return { ...base, sit: 'sem' }; const viz = lista.slice(a.n, a.n + 1 + ordemNova(x.cel).charCodeAt(0) - 65).some((y) => y.t === x.dv); return { ...base, alvo: a.n, sit: viz ? 'ja' : 'ok' }; }
    const a = acha(x.av, n, true); if (a) { usados.add(a.n); return { ...base, alvo: a.n, agora: paraMostrar(a.t, a.partes), sit: x.dv === null && !podeTirar(a) ? 'conta' : 'ok' }; }
    const feito = x.dv === null ? null : acha(x.dv, n); if (feito) return { ...base, alvo: feito.n, sit: 'ja', agora: x.dt };
    const p = pal(x.av); let m = null, melhor = 0.5; /* o mais parecido, e o mais perto no empate */
    for (const y of lista) { if (usados.has(y.n) || !y.t || itens.some((z) => z.av === y.t)) continue; const q = pal(y.t); let c = 0; for (const s of q) if (p.has(s)) c += 1; const v = c / Math.max(1, p.size, q.size); if (v > melhor || (m && v === melhor && Math.abs(y.n - n) < Math.abs(m.n - n))) { m = y; melhor = v; } }
    if (!m) return { ...base, sit: 'sem' };
    usados.add(m.n); return { ...base, alvo: m.n, sit: 'mudou', agora: paraMostrar(m.t, m.partes) };
  });
}

/** Aplica os itens já avaliados. marcar = { autor, data }: em vez de trocar, mostra o que entra e o que sai (alterações marcadas). */
export function aplicarItens(corpo, itens, marcar = null) {
  const { doc, lista } = paragrafosDe(corpo), acoes = [];
  const rev = (t) => ({ t, id: String(900000 + acoes.length), autor: marcar.autor || 'Autor', data: marcar.data || '2026-01-01T00:00:00Z' });
  for (const x of itens) {
    const a = x.alvo && lista[x.alvo - 1]; if (!a) continue;
    if (ehNovo(x)) { const p = novoComo(a.p, x.dv); acoes.push({ pos: a.pos + a.no.nodeSize, ate: a.pos + a.no.nodeSize, o: ordemNova(x.cel), nos: [noDe(marcar ? marcaDoParagrafo(p, rev('ins')) : p)] }); continue; }
    if (x.dv === null) { if (!podeTirar(a)) continue; acoes.push({ pos: a.pos, ate: a.pos + a.no.nodeSize, o: '', nos: marcar ? [noDe(marcaDoParagrafo(a.p, rev('del')))] : [] }); continue; }
    const novo = comTexto(a.p, x.dv); acoes.push({ pos: a.pos, ate: a.pos + a.no.nodeSize, o: '', nos: [noDe(marcar ? compararParagrafo(a.p, novo, rev('ins'), rev('del')) : novo)] });
  }
  if (!acoes.length) return corpo;
  /* de trás para a frente: cada troca não muda o lugar das que faltam; os novos do mesmo parágrafo entram na ordem */
  acoes.sort((p, q) => q.pos - p.pos || q.ate - p.ate || (q.o < p.o ? -1 : 1));
  let d = doc; for (const x of acoes) d = d.replace(x.pos, x.ate, x.nos.length ? new Slice(Fragment.from(x.nos), 0, 0) : Slice.empty);
  return dePm(d, corpo);
}

/* ---------- o rascunho, guardado no aparelho por conta e por documento ---------- */
const chaveRasc = (uid, arq) => `efcdocs:rascunho-rev-doc:${uid}:${arq}`;
export function lerRascunhoDoc(g, uid, arq) { try { const r = JSON.parse(g.getItem(chaveRasc(uid, arq)) || 'null'); return r && Array.isArray(r.itens) && r.itens.length ? r : null; } catch { return null; } }
export function guardarRascunhoDoc(g, uid, arq, r) { try { if (r && r.itens.length) g.setItem(chaveRasc(uid, arq), JSON.stringify(r)); else g.removeItem(chaveRasc(uid, arq)); return true; } catch { return false; } }
/** O rascunho guardado, em cima do documento de agora: { textos, novos, fora } */
export function rascunhoDe(corpo, itens) {
  const textos = {}, novos = []; let fora = 0;
  for (const x of avaliar(corpo, itens)) { if (x.sit === 'ja') continue; if (x.sit !== 'ok') { fora += 1; continue; } if (ehNovo(x)) novos.push({ n: x.alvo, texto: x.dv }); else textos[x.alvo] = x.dv; }
  return { textos, novos, fora };
}
