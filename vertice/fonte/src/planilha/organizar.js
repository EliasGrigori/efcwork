/* Vértice Docs · Planilha (v0.6.337): Organizar os objetos da aba, como no Excel: Avançar, Recuar, Alinhar, Distribuir, Agrupar e o Painel de
   Seleção. Conta pura, sem tela. A ordem da lista é a ordem do desenho: o último fica por cima. o.oc = escondido; o.grp = o grupo dele;
   o.nm = o nome dado no Painel de Seleção. eixos = { linhas, colunas } (pos(i) e em(px), sem zoom). */
const TIPOS = { grafico: 'Gráfico', imagem: 'Imagem', botao: 'Botão', forma: 'Forma', assinatura: 'Assinatura' };
export const visiveis = (lista) => (lista && lista.some((o) => o.oc) ? lista.filter((o) => !o.oc) : lista || []);
export function nomeDoObjeto(o, lista) { if (o.nm) return o.nm; const g = o.g, t = o.tipo === 'grafico' ? (g.nv && g.nv.n && !/^(Gráfico|Chart) ?\d*$/.test(g.nv.n) && g.nv.n) || g.titulo || (g.plano && g.plano.titulo && g.plano.titulo.texto) : o.nome; if (t && String(t).trim()) return String(t).trim().slice(0, 80); const iguais = lista.filter((q) => q.tipo === o.tipo); return `${TIPOS[o.tipo] || 'Objeto'} ${iguais.indexOf(o) + 1}`; }
/** os ids escolhidos mais os que estão no mesmo grupo */
export function comGrupo(lista, ids) { const s = new Set(ids), g = new Set(lista.filter((o) => s.has(o.id) && o.grp).map((o) => o.grp)); if (g.size) for (const o of lista) if (o.grp && g.has(o.grp)) s.add(o.id); return s; }
/** onde: 'frente' | 'avancar' | 'recuar' | 'tras'. Devolve a lista nova, ou a mesma se não há o que mudar. */
export function ordenar(lista, ids, onde) {
  const s = comGrupo(lista, ids), sim = lista.filter((o) => s.has(o.id)), nao = lista.filter((o) => !s.has(o.id)); if (!sim.length || !nao.length) return lista; let r;
  if (onde === 'frente') r = [...nao, ...sim]; else if (onde === 'tras') r = [...sim, ...nao]; else if (onde === 'avancar') { r = lista.slice(); for (let i = r.length - 2; i >= 0; i--) if (s.has(r[i].id) && !s.has(r[i + 1].id)) [r[i], r[i + 1]] = [r[i + 1], r[i]]; } else { r = lista.slice(); for (let i = 1; i < r.length; i++) if (s.has(r[i].id) && !s.has(r[i - 1].id)) [r[i], r[i - 1]] = [r[i - 1], r[i]]; }
  return r.every((o, i) => o === lista[i]) ? lista : r;
}
export const caixa = (o, { linhas, colunas }) => ({ x: colunas.pos(o.c) + (o.dx || 0), y: linhas.pos(o.l) + (o.dy || 0), w: o.w, h: o.h });
/** o objeto com o canto em (x, y), em px da folha */
export function levar(o, x, y, { linhas, colunas }) { const X = Math.max(0, x), Y = Math.max(0, y), c = colunas.em(X + 0.01), l = linhas.em(Y + 0.01); return { ...o, c, l, dx: Math.max(0, Math.round((X - colunas.pos(c)) * 100) / 100), dy: Math.max(0, Math.round((Y - linhas.pos(l)) * 100) / 100) }; }
const igual = (a, b) => a.c === b.c && a.l === b.l && Math.abs(a.dx - b.dx) < 0.02 && Math.abs(a.dy - b.dy) < 0.02;
/** as peças que andam: cada grupo inteiro conta como uma */
function pecas(lista, ids, eixos) { const s = comGrupo(lista, ids), m = new Map(); for (const o of lista) if (s.has(o.id)) { const k = o.grp || o.id; if (!m.has(k)) m.set(k, []); m.get(k).push(o); } return [...m.values()].map((os) => { const q = os.map((o) => caixa(o, eixos)), x = Math.min(...q.map((r) => r.x)), y = Math.min(...q.map((r) => r.y)); return { os, x, y, w: Math.max(...q.map((r) => r.x + r.w)) - x, h: Math.max(...q.map((r) => r.y + r.h)) - y }; }); }
function aplicar(lista, ps, eixos) { const novo = new Map(); for (const p of ps) { const dx = (p.nx ?? p.x) - p.x, dy = (p.ny ?? p.y) - p.y; if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) continue; for (const o of p.os) { const r = caixa(o, eixos), n = levar(o, r.x + dx, r.y + dy, eixos); if (!igual(n, o)) novo.set(o.id, n); } } return novo.size ? lista.map((o) => novo.get(o.id) || o) : lista; }
export const ALINHAMENTOS = [['esquerda', 'Alinhar à Esquerda'], ['centro', 'Centralizar'], ['direita', 'Alinhar à Direita'], ['cima', 'Alinhar Parte Superior'], ['meio', 'Alinhar ao Meio'], ['baixo', 'Alinhar Parte Inferior'], ['distH', 'Distribuir Horizontalmente'], ['distV', 'Distribuir Verticalmente']];
/** como: uma das ALINHAMENTOS. → { lista } ou { erro } */
export function alinhar(lista, ids, como, eixos) {
  const ps = pecas(lista, ids, eixos), dist = como === 'distH' || como === 'distV'; if (ps.length < (dist ? 3 : 2)) return { erro: dist ? 'Para distribuir, escolha três objetos ou mais (Ctrl e clique em cada um).' : 'Para alinhar, escolha dois objetos ou mais (Ctrl e clique em cada um).' };
  const x0 = Math.min(...ps.map((p) => p.x)), x1 = Math.max(...ps.map((p) => p.x + p.w)), y0 = Math.min(...ps.map((p) => p.y)), y1 = Math.max(...ps.map((p) => p.y + p.h));
  if (dist) { const [k, t, a, b, n] = como === 'distH' ? ['x', 'w', x0, x1, 'nx'] : ['y', 'h', y0, y1, 'ny'], o = ps.slice().sort((p, q) => p[k] + p[t] / 2 - q[k] - q[t] / 2), vao = (b - a - o.reduce((s, p) => s + p[t], 0)) / (o.length - 1); let at = a; for (const p of o) { p[n] = at; at += p[t] + vao; } }
  else for (const p of ps) { if (como === 'esquerda') p.nx = x0; else if (como === 'direita') p.nx = x1 - p.w; else if (como === 'centro') p.nx = (x0 + x1 - p.w) / 2; else if (como === 'cima') p.ny = y0; else if (como === 'baixo') p.ny = y1 - p.h; else p.ny = (y0 + y1 - p.h) / 2; }
  return { lista: aplicar(lista, ps, eixos) };
}
/** anda com os outros escolhidos (e com o grupo) o mesmo tanto que o objeto id andou */
export function acompanhar(lista, ids, id, dx, dy, eixos) { const s = comGrupo(lista, [...ids, id]); s.delete(id); if (!s.size) return lista; return lista.map((o) => { if (!s.has(o.id)) return o; const r = caixa(o, eixos); return levar(o, r.x + dx, r.y + dy, eixos); }); }
export function agrupar(lista, ids, novoId) { const s = comGrupo(lista, ids); if (s.size < 2) return { erro: 'Para agrupar, escolha dois objetos ou mais (Ctrl e clique em cada um).' }; const fim = Math.max(...lista.map((o, i) => (s.has(o.id) ? i : -1))), g = novoId, dentro = lista.filter((o) => s.has(o.id)).map((o) => ({ ...o, grp: g })), r = lista.slice(0, fim + 1).filter((o) => !s.has(o.id)); return { lista: [...r, ...dentro, ...lista.slice(fim + 1)] }; }
export function desagrupar(lista, ids) { const s = comGrupo(lista, ids); if (!lista.some((o) => s.has(o.id) && o.grp)) return { erro: 'Nenhum dos objetos escolhidos está num grupo.' }; return { lista: lista.map((o) => { if (!s.has(o.id) || !o.grp) return o; const { grp, ...r } = o; void grp; return r; }) }; }
export const esconder = (lista, ids, sim) => { const s = comGrupo(lista, ids); return lista.map((o) => { if (!s.has(o.id) || !!o.oc === sim) return o; const { oc, ...r } = o; void oc; return sim ? { ...r, oc: 1 } : r; }); };
/** põe o objeto na posição i da lista (o Painel de Seleção mostra de trás para a frente) */
export function porNaPosicao(lista, id, i) { const o = lista.find((q) => q.id === id); if (!o) return lista; const r = lista.filter((q) => q.id !== id); r.splice(Math.max(0, Math.min(r.length, i)), 0, o); return r.every((q, k) => q === lista[k]) ? lista : r; }
/* ---------- .xlsx ---------- */
export const MARCA_OCULTO = 'Oculto no Vértice Docs';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** a âncora pronta com o nome e o "escondido" do Painel de Seleção */
export function ancoraComPainel(xml, o) { if (!o.oc && !o.nm) return xml; return xml.replace(/<xdr:cNvPr\b([^>]*?)(\/?)>/, (_, a, f) => { let b = a; if (o.nm) b = b.replace(/\sname="[^"]*"/, '') + ` name="${esc(o.nm)}"`; if (o.oc) b = b.replace(/\s(?:hidden|title)="[^"]*"/g, '') + ` hidden="1" title="${MARCA_OCULTO}"`; return `<xdr:cNvPr${b}${f}>`; }); }
export const escondidoPorNos = (el) => { const m = /<(?:\w+:)?cNvPr\b[^>]*>/.exec(el || ''); return !!m && /\shidden="(?:1|true)"/.test(m[0]) && m[0].includes(`title="${MARCA_OCULTO}"`); };
