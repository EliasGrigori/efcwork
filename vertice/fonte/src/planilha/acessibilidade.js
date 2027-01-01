/* Vértice Docs · Planilha (v0.6.338): Revisão › Verificar Acessibilidade e o que o painel Navegação mostra. Conta pura, sem tela. */
import { estiloDe, mescladas } from './modelo.js';
import { letraCol, lerChave, lerEndereco } from './ref.js';
import { nomeDoObjeto } from './organizar.js';

export const CATS = { alt: ['erro', 'Sem texto alternativo', 'Quem usa leitor de tela ouve a descrição no lugar da figura.'], titulos: ['erro', 'Tabela sem linha de títulos', 'A linha de títulos diz o que cada coluna tem.'], contraste: ['aviso', 'Letra difícil de ler', 'A cor da letra está perto demais da cor do fundo.'], mescladas: ['aviso', 'Células mescladas', 'Atrapalham a leitura linha por linha e a classificação. Prefira Centralizar na Seleção.'], link: ['dica', 'Link pouco claro', 'O texto do link deve dizer para onde ele leva.'], nome: ['dica', 'Aba com nome padrão', 'Um nome que diga o que há na aba ajuda a se achar.'] };
const lum = (h) => { const n = parseInt(h.slice(1), 16), f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); }, HEX = /^#[0-9a-f]{6}$/i;
export const razao = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const textoAlt = (o) => (o.tipo === 'grafico' ? (o.g.nv && o.g.nv.d) || o.g.titulo || (o.g.plano && o.g.plano.titulo && o.g.plano.titulo.texto) || '' : o.tipo === 'imagem' ? (/^(?:Picture|Imagem|Image|Figura|Logo)? ?\d*$|\.(?:png|jpe?g|gif|webp|svg)$/i.test(String(o.nome || '').trim()) ? '' : o.nome) : 'ok');
/** o objeto com o texto alternativo t */
export const comTextoAlt = (o, t) => (o.tipo === 'grafico' ? { ...o, g: { ...o.g, nv: { ...(o.g.nv || {}), d: t } } } : { ...o, nome: t });
/** → [{ cat, t (o que é), abaId, l?, c?, obj?, s?: [estilos], n }] */
export function verificar(c) {
  const out = [];
  for (const id of c.ordem) {
    const a = c.abas[id]; if (a.oculta || a.painel) continue; const cheia = Object.keys(a.cel).length > 0 || (a.objs || []).length > 0;
    for (const o of a.objs || []) if (!o.oc && !String(textoAlt(o) || '').trim()) out.push({ cat: 'alt', t: nomeDoObjeto(o, a.objs), abaId: id, obj: o.id, l: o.l, c: o.c });
    const ruins = new Map(); for (const k of Object.keys(a.cel)) { const x = a.cel[k]; if (!x) continue;
      if (x.s && (x.v !== undefined && x.v !== '' || x.f != null)) { if (!ruins.has(x.s)) { const e = estiloDe(c, x), cor = HEX.test(e.cor || '') ? e.cor : null, f = HEX.test(e.fundo || '') ? e.fundo : '#ffffff', r = cor ? razao(cor, f) : 99; ruins.set(x.s, r < ((e.tam || 11) >= 18 || (e.b && (e.tam || 11) >= 14) ? 3 : 4.5) ? { n: 0, k, r, cor, f } : null); } const q = ruins.get(x.s); if (q) q.n++; }
      if (x.lk && typeof x.v === 'string' && /^(?:https?:\/\/\S+|www\.\S+|(?:clique |veja )?aqui|link|saiba mais)$/i.test(x.v.trim())) { const p = lerChave(k); out.push({ cat: 'link', t: `${k}: ${x.v.trim().slice(0, 40)}`, abaId: id, l: p.l, c: p.c }); }
    }
    for (const [s, q] of ruins) if (q) { const p = lerChave(q.k); out.push({ cat: 'contraste', t: `${q.n === 1 ? q.k : `${q.n} células, a partir de ${q.k}`} (${q.r.toFixed(1).replace('.', ',')}:1)`, abaId: id, l: p.l, c: p.c, s, cores: [q.cor, q.f] }); }
    const ms = mescladas(a); if (ms.length) out.push({ cat: 'mescladas', t: ms.length === 1 ? `${letraCol(ms[0].c1)}${ms[0].l1 + 1}:${letraCol(ms[0].c2)}${ms[0].l2 + 1}` : `${ms.length} áreas mescladas`, abaId: id, l: ms[0].l1, c: ms[0].c1 });
    if (cheia && c.ordem.length > 1 && /^(?:Planilha|Plan|Sheet|Folha|Aba) ?\d+$/i.test(a.nome)) out.push({ cat: 'nome', t: a.nome, abaId: id });
  }
  for (const t of Object.values(c.tabelas || {})) if (c.abas[t.aba] && !t.cab) out.push({ cat: 'titulos', t: t.nome, abaId: t.aba, l: t.l1, c: t.c1 }); const peso = { erro: 0, aviso: 1, dica: 2 }; return out.sort((x, y) => peso[CATS[x.cat][0]] - peso[CATS[y.cat][0]]);
}
/** Exibir › Navegação: [{ id, nome, oculta, itens: [{ tipo, t, l, c, l2, c2, obj }] }] */
export function mapaDaPasta(c) {
  const nomes = Object.values(c.nomes || {}).filter((n) => n && n.n && n.ref && !/^_xlnm/i.test(n.n)).map((n) => ({ n: n.n, e: lerEndereco(String(n.ref).replace(/\$/g, '')) })).filter((q) => q.e && q.e.aba);
  return c.ordem.map((id) => { const a = c.abas[id], itens = []; for (const t of Object.values(c.tabelas || {})) if (t.aba === id) itens.push({ tipo: 'tabela', t: t.nome, l: t.l1, c: t.c1, l2: t.l2, c2: t.c2 }); for (const d of [a.din, ...(a.dins || [])]) if (d && d.nome !== undefined) itens.push({ tipo: 'dinamica', t: d.nome || 'Tabela dinâmica', l: d.l ?? d.l1 ?? 0, c: d.c ?? d.c1 ?? 0 }); for (const q of nomes) if (q.e.aba.toLowerCase() === a.nome.toLowerCase()) itens.push({ tipo: 'nome', t: q.n, l: q.e.l1, c: q.e.c1, l2: q.e.l2, c2: q.e.c2 }); for (const o of a.objs || []) itens.push({ tipo: o.tipo, t: nomeDoObjeto(o, a.objs), l: o.l, c: o.c, obj: o.id, oc: !!o.oc }); return { id, nome: a.nome, oculta: !!a.oculta, itens }; });
}
