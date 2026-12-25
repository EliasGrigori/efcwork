/* Vértice Docs · Documento (v0.6.250): tabela e gráfico do Documento ligados a uma Planilha do Vértice (no Word, Editar Links para
   Arquivos). A ligação vai no Texto Alternativo da tabela ou do gráfico: uma frase que a pessoa entende e, no fim, [vtc1|...]. O Word
   guarda isso ao salvar, então a ligação sobrevive à ida e volta. Modos: p = avisa e pergunta; s = atualiza sozinha; n = só quando pedir. */
import { noTblPr } from './estilosTabela.js';
import { paraPm } from './esquema.js';
import { gradeDe } from './tabelaPm.js';
import { comReserva } from './figura.js'; /* v0.6.255 */

const escA = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), desA = (s) => String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
export const MODOS = [['p', 'Avisar e perguntar'], ['s', 'Atualizar sozinha'], ['n', 'Só quando eu pedir']];
/** impressão digital de um texto (53 bits) */
export function digital(t) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
/** m: { tipo: 't' | 'g', id (da planilha), aba, alvo (área, * = a parte com dados, ou o id do gráfico), op: { cores, grade, repetir, novas }, modo, dig, selo, nome } */
export function textoDaMarca(m) {
  const op = (m.op && m.op.cores !== false ? 'c' : '') + (m.op && m.op.grade ? 'g' : '') + (m.op && m.op.repetir ? 'r' : '') + (m.op && m.op.novas ? 'n' : ''); /* n (v0.6.255): o gráfico leva as linhas novas */
  return `${m.tipo === 'g' ? 'Gráfico ligado' : 'Tabela ligada'} à planilha "${String(m.nome || '').replace(/[[\]|]/g, ' ').replace(/"/g, "'").slice(0, 80)}" do Vértice Docs. [vtc1|${[m.tipo, m.id, m.aba, m.alvo, op, m.modo || 'p', m.dig || '', m.selo || ''].map(encodeURIComponent).join('|')}]`;
}
export function lerMarca(t) {
  const x = /\[vtc1\|([^\]]*)\]/.exec(t || ''); if (!x) return null;
  let p; try { p = x[1].split('|').map(decodeURIComponent); } catch { return null; } if (p.length < 8 || !/^[tg]$/.test(p[0]) || !p[1]) return null;
  return { tipo: p[0], id: p[1], aba: p[2], alvo: p[3], op: { cores: p[4].includes('c'), grade: p[4].includes('g'), repetir: p[4].includes('r'), ...(p[4].includes('n') ? { novas: true } : {}) }, modo: /^[psn]$/.test(p[5]) ? p[5] : 'p', dig: p[6], selo: p[7], nome: (/planilha "([^"]*)"/.exec(t) || ['', ''])[1] };
}
const descTabela = (cab) => desA((/<w:tblDescription\b[^>]*w:val="([^"]*)"/.exec(cab || '') || [])[1]), descGrafico = (b) => desA((/<wp:docPr\b[^>]*\bdescr="([^"]*)"/.exec(b || '') || [])[1]);
export const marcarTabela = (xml, m) => noTblPr(xml, 'tblDescription', m ? `<w:tblDescription w:val="${escA(textoDaMarca(m))}"/>` : null);
export const marcarGrafico = (b, m) => comReserva(b.replace(/<wp:docPr\b[^>]*?(\/?)>/, (t, f) => { const s = t.replace(/\s+descr="[^"]*"/, ''); return m ? s.slice(0, s.length - (f ? 2 : 1)) + ` descr="${escA(textoDaMarca(m))}"${f}>` : s; }));
/** as ligações que estão no documento, na ordem: [{ pos, m }] */
export function ligacoesDoDoc(doc) {
  const out = []; doc.descendants((n, pos) => { const t = n.type.name, d = t === 'tabela' ? descTabela(n.attrs.cabeca) : t === 'ilhaInline' && /<cx?:chart\b/.test(n.attrs.bruto || '') ? descGrafico(n.attrs.bruto) : ''; if (d) { const m = lerMarca(d); if (m) out.push({ pos, m }); } return true; });
  return out;
}
export const seloDaFicha = (f, hoje = new Date()) => [f.alteradoEm || '', f.gravacao || 0, hoje.getFullYear() * 10000 + (hoje.getMonth() + 1) * 100 + hoje.getDate()].join('.');

/** a parte da planilha pronta para entrar: { tipo, g | xml, dig, nomeAba } ou { erro } (livro: { c, motor }) */
export async function lerDaPlanilha(livro, m) {
  const { c, motor } = livro; if (!c.abas[m.aba]) return { erro: 'A aba não existe mais na planilha.' };
  if (m.tipo === 'g') { const G = await import('./graficoDaPlanilha.js'), r = G.graficoParaWord(c, motor, m.aba, m.alvo, !!(m.op && m.op.novas)); return r.erro ? r : { tipo: 'g', ...r, dig: digital(r.xml), nomeAba: c.abas[m.aba].nome }; }
  const P = await import('./planilhaTabela.js'), g = P.lerArea(c, m.aba, motor, m.alvo === '*' ? '' : m.alvo); if (g.erro) return g;
  return { tipo: 't', g, dig: digital(JSON.stringify(g.linhas)), nomeAba: c.abas[m.aba].nome };
}
export async function abrirLivro(conteudo) { const [{ Motor }, { normalizarPlanilha }] = await Promise.all([import('../planilha/motor.js'), import('../planilha/modelo.js')]), c = normalizarPlanilha(conteudo); return { c, motor: new Motor(c) }; }

/** confere cada ligação com a planilha guardada: [{ pos, m, estado: 'igual' | 'mudou' | 'sumiu' | 'erro', erro, novo, selo }] */
export async function conferir(ligs, banco, tudo = false) {
  const livros = new Map(), out = [];
  for (const { pos, m } of ligs) {
    if (!livros.has(m.id)) livros.set(m.id, (async () => { const r = await banco.backend.um(m.id); if (!r || r.ficha.status === 'lixeira' || r.ficha.tipo !== 'planilha') return null; const selo = seloDaFicha(r.ficha); let L = null; return { ficha: r.ficha, selo, livro: () => (L = L || banco.abrir(m.id).then((x) => abrirLivro(x.conteudo))) }; })());
    const p = await livros.get(m.id).catch(() => null); if (!p) { out.push({ pos, m, estado: 'sumiu', erro: 'A planilha não está neste aparelho (foi excluída ou está em outro).' }); continue; }
    if (!tudo && m.selo === p.selo) { out.push({ pos, m, estado: 'igual', nome: p.ficha.nome, selo: p.selo }); continue; }
    try { const livro = await p.livro(), novo = await lerDaPlanilha(livro, m); out.push(novo.erro ? { pos, m, estado: 'erro', erro: novo.erro, nome: p.ficha.nome, selo: p.selo } : { pos, m, estado: novo.dig === m.dig ? 'igual' : 'mudou', novo, livro, nome: p.ficha.nome, selo: p.selo }); } catch (e) { out.push({ pos, m, estado: 'erro', erro: (e && e.message) || String(e), nome: p.ficha.nome }); }
  }
  return out;
}
/** a tabela nova no lugar da antiga: com as mesmas larguras (se as colunas são as mesmas), o alinhamento e o estilo que a pessoa deu */
async function tabelaNova(ed, no, r, m, larguraPt) {
  const { tabelaDaPlanilha } = await import('./planilhaTabela.js'), velhas = gradeDe(no.attrs.cabeca), igual = velhas.length === r.g.larg.length;
  let xml = tabelaDaPlanilha(r.g, larguraPt, '', m.op, igual ? velhas : null);
  const pr = /<w:tblPr\b[\s\S]*?<\/w:tblPr>/.exec(no.attrs.cabeca || ''); if (pr) xml = xml.replace(/<w:tblPr>[\s\S]*?<\/w:tblPr>/, () => (igual ? pr[0] : pr[0].replace(/<w:tblW\b[^>]*\/>/, (/<w:tblW\b[^>]*\/>/.exec(xml) || [''])[0])));
  return paraPm({ blocos: [{ tipo: 'ilha', nome: 'w:tbl', bruto: marcarTabela(xml, m), texto: '' }] }, ed.view.state.schema, ed.E()).firstChild;
}
/** cada atualização cria uma parte nova (assim o Desfazer acha o gráfico de antes). Sem nada para desfazer, as partes que o documento não usa mais saem */
function semGraficosSoltos(ed) {
  const ps = ed.partes(); if (ed.podeDesfazer()) return ps; const rels = ps.find((p) => p.nome === 'word/_rels/document.xml.rels'); if (!rels) return ps;
  const usado = JSON.stringify(ed.corpo().blocos), fora = [...rels.texto.matchAll(/<Relationship\b[^>]*\bId="(rIdGraf\d+)"[^>]*\bTarget="charts\/(chart(?:Ex)?\d+)\.xml"[^>]*\/>/g)].filter((m) => !usado.includes(m[1] + '\\"') && !usado.includes(m[1] + '"')); if (!fora.length) return ps;
  const nomes = new Set(), ex = fora.filter((m) => /Ex/.test(m[2])).map((m) => m[2].slice(7)); for (const n of ex) for (const x of [`word/charts/styleEx${n}.xml`, `word/charts/colorsEx${n}.xml`, `word/media/graficoEx${n}.png`]) nomes.add(x); /* v0.6.255 */
  for (const m of fora) { nomes.add(`word/charts/${m[2]}.xml`); const rn = `word/charts/_rels/${m[2]}.xml.rels`, rl = ps.find((p) => p.nome === rn); nomes.add(rn); for (const x of ((rl && rl.texto) || '').matchAll(/Target="\.\.\/embeddings\/([^"]+)"/g)) nomes.add('word/embeddings/' + x[1]); }
  return ps.filter((p) => !nomes.has(p.nome)).map((p) => (p === rels ? { ...p, texto: fora.reduce((t, m) => t.replace(m[0], '').replace(new RegExp(`<Relationship\\b[^>]*\\bId="${m[1]}foto"[^>]*/>`), ''), p.texto) } : p.nome === '[Content_Types].xml' ? { ...p, texto: fora.reduce((t, m) => t.replace(new RegExp(`<Override\\b[^>]*PartName="/word/charts/(?:${m[2]}|${/Ex/.test(m[2]) ? `(?:style|colors)Ex${m[2].slice(7)}` : m[2]})\\.xml"[^>]*/>`, 'g'), ''), p.texto) } : p));
}
/** troca na folha as ligações que mudaram (um passo só no Desfazer). Devolve quantas trocou */
export async function atualizar(ed, itens, larguraPt) {
  const prontos = [], K = itens.some((x) => x.m.tipo === 'g') ? await Promise.all([import('./graficoDoc.js'), import('./graficoDaPlanilha.js')]) : null; let partes = K ? semGraficosSoltos(ed) : ed.partes();
  for (const it of itens) {
    if (!it.novo) continue; const no = ed.view.state.doc.nodeAt(it.pos), m = { ...it.m, dig: it.novo.dig, selo: it.selo || '', nome: it.nome || it.m.nome }; if (!no) continue;
    if (it.m.tipo === 't' && no.type.name === 'tabela') prontos.push({ pos: it.pos, no, novo: await tabelaNova(ed, no, it.novo, m, larguraPt) });
    else if (it.m.tipo === 'g' && no.type.name === 'ilhaInline') {
      const xl = await K[1].pastaDoGrafico(it.livro.c, it.livro.motor, it.novo.xml), r = await K[0].comGraficoDaPlanilha(partes, it.novo, xl); partes = r.partes; let b = no.attrs.bruto; const e = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(b);
      if (!!r.novo !== /<cx:chart\b/.test(b) && e) b = K[0].trechoGrafico({ rId: r.rId, rImg: r.rImg, novo: r.novo, cx: e[1], cy: e[2], id: (/<wp:docPr\b[^>]*\bid="(\d+)"/.exec(b) || [0, 1])[1] }); /* v0.6.255: na planilha o gráfico virou de outra família (Colunas virou Funil) */
      else { b = b.replace(/(<cx?:chart\b[^>]*r:id=")[^"]+"/, `$1${r.rId}"`); if (r.novo) b = r.rImg ? b.replace(/(<a:blip\b[^>]*r:embed=")[^"]+"/, `$1${r.rImg}"`) : b.replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/, '<mc:Fallback></mc:Fallback>'); }
      prontos.push({ pos: it.pos, no, attrs: { ...no.attrs, bruto: marcarGrafico(b, m) } });
    }
  }
  const doc = ed.view.state.doc; if (!prontos.length || prontos.some((p) => doc.nodeAt(p.pos) !== p.no)) return 0; /* a pessoa mexeu enquanto lia: fica para a próxima */
  if (partes !== ed.partes()) ed.porPartes(partes);
  const tr = ed.view.state.tr; for (const p of prontos.sort((a, b) => b.pos - a.pos)) if (p.novo) tr.replaceWith(p.pos, p.pos + p.no.nodeSize, p.novo); else tr.setNodeMarkup(p.pos, null, p.attrs);
  ed.view.dispatch(ed.fecharPasso(tr)); return prontos.length;
}
/** muda a marca (modo) ou tira a ligação (m = null): a tabela ou o gráfico fica como está */
export function mudarMarca(ed, pos, m) {
  const no = ed.view.state.doc.nodeAt(pos); if (!no) return false; const tb = no.type.name === 'tabela';
  ed.view.dispatch(ed.fecharPasso(ed.view.state.tr.setNodeMarkup(pos, null, tb ? { ...no.attrs, cabeca: marcarTabela(no.attrs.cabeca, m) } : { ...no.attrs, bruto: marcarGrafico(no.attrs.bruto, m) }))); return true;
}
