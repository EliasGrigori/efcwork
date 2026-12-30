/* Vértice Docs · Documento (v0.6.144, 0.7.5a): os comentários do Word, como ficam no .docx.
   - o texto de cada comentário mora em word/comments.xml (<w:comment w:id w:author w:date w:initials> com parágrafos);
   - quem responde a quem e se está resolvido mora em word/commentsExtended.xml (w15:commentEx, ligado pelo w14:paraId
     do último parágrafo do comentário: w15:paraIdParent = a resposta, w15:done="1" = resolvido);
   - no texto ficam três marcas: <w:commentRangeStart w:id/>, <w:commentRangeEnd w:id/> e o trecho com <w:commentReference w:id/>.
   Parte sem tela (testada no node). Nada daqui guarda o nome de ninguém além do autor que a pessoa escreveu. */
import { filhos, desescapar, escapar } from './docx/xmlBruto.js';
import { comLinhasNovas, textoDoP, trechosComLetra } from './notaTrecho.js'; /* v0.6.300: a letra do comentário */

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const COM = 'word/comments.xml', EXT = 'word/commentsExtended.xml', IDS = 'word/commentsIds.xml', EXS = 'word/commentsExtensible.xml';
const RELS = 'word/_rels/document.xml.rels', CT = '[Content_Types].xml';
const NS_W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const NS_MC = 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
const NS_W14 = 'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"';
const NS_W15 = 'xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"';
const TIPO_COM = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments';
const TIPO_EXT = 'http://schemas.microsoft.com/office/2011/relationships/commentsExtended';
const CT_COM = 'application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml';
const CT_EXT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.commentsExtended+xml';

const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, t) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: t } : p)) : [...partes, { nome, texto: t }]);
const semParte = (partes, nome) => partes.filter((p) => p.nome !== nome);
const at = (tag, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(tag); return m ? desescapar(m[1]) : ''; };
const attr = (s) => escapar(String(s)).replace(/"/g, '&quot;');

/** o texto de um comentário: um parágrafo por linha (os w:t, as tabulações e as quebras) */
function textoDoComentario(xml, c) {
  const linhas = [];
  for (const p of filhos(xml, c.dentroIni, c.dentroFim)) {
    if (p.nome !== 'w:p') continue;
    let s = '';
    xml.slice(p.dentroIni, p.dentroFim).replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br(?:\s[^>]*)?\/>/g, (m, t) => { s += t !== undefined ? desescapar(t) : m === '<w:tab/>' ? '\t' : '\n'; return ''; });
    linhas.push(s);
  }
  return linhas.join('\n');
}
const paraIdDe = (xml, c) => { const ps = filhos(xml, c.dentroIni, c.dentroFim).filter((p) => p.nome === 'w:p'); return ps.length ? at(ps[ps.length - 1].abre, 'w14:paraId') : ''; };

/** v0.6.300: { letra: [[{ t, n, i, s, r }]] } só quando algum trecho tem negrito, itálico, sublinhado ou riscado */
function letraDoComentario(xml, c) { if (!/<w:(?:b|i|u|strike)\b/.test(xml.slice(c.dentroIni, c.dentroFim))) return {}; const l = filhos(xml, c.dentroIni, c.dentroFim).filter((p) => p.nome === 'w:p').map((p) => trechosComLetra(xml.slice(p.ini, p.fim))); return l.some((x) => x.some((y) => y.n || y.i || y.s || y.r)) ? { letra: l } : {}; }

/** os comentários do documento, na ordem do comments.xml: [{ id, autor, iniciais, data, texto, paraId, pai, resolvido }] */
export function lerComentarios(partes) {
  const xml = texto(partes, COM);
  if (!xml) return [];
  const raiz = filhos(xml).find((f) => f.nome === 'w:comments');
  if (!raiz) return [];
  const ext = new Map();
  for (const m of texto(partes, EXT).matchAll(/<w15:commentEx\b[^>]*\/?>/g)) ext.set(at(m[0], 'w15:paraId'), { pai: at(m[0], 'w15:paraIdParent'), feito: /^(1|true)$/.test(at(m[0], 'w15:done')) });
  const lista = filhos(xml, raiz.dentroIni, raiz.dentroFim).filter((c) => c.nome === 'w:comment').map((c) => ({
    id: at(c.abre, 'w:id'), autor: at(c.abre, 'w:author'), iniciais: at(c.abre, 'w:initials'), data: at(c.abre, 'w:date'),
    texto: textoDoComentario(xml, c), paraId: paraIdDe(xml, c), ...letraDoComentario(xml, c),
  }));
  const porPara = new Map(lista.filter((c) => c.paraId).map((c) => [c.paraId, c.id]));
  for (const c of lista) { const e = ext.get(c.paraId) || {}; c.pai = (e.pai && porPara.get(e.pai)) || null; c.resolvido = !!e.feito; }
  for (const c of lista) if (c.pai) { const p = lista.find((x) => x.id === c.pai); if (p && p.resolvido) c.resolvido = true; } /* a resposta segue o comentário de cima, como no Word */
  return lista;
}

/** o próximo w:id livre (o comments.xml e as marcas do texto dividem a mesma numeração) */
export function idLivre(partes, textoDoc = '') {
  let n = -1;
  for (const m of (texto(partes, COM) + textoDoc).matchAll(/<w:(?:comment|commentRangeStart|commentRangeEnd|commentReference)\b[^>]*\sw:id="(\d+)"/g)) n = Math.max(n, Number(m[1]));
  return String(n + 1);
}
/** um w14:paraId novo (8 dígitos hexadecimais abaixo de 80000000, como o Word pede), que não esteja em uso */
export function paraIdLivre(partes, semente = Date.now()) {
  const usados = new Set([...texto(partes, COM).matchAll(/w14:paraId="([0-9A-Fa-f]{8})"/g)].map((m) => m[1].toUpperCase()));
  let x = (Math.abs(Math.floor(semente)) * 2654435761) % 0x7fffffff;
  for (;;) { x = (x * 48271 + 11) % 0x7fffffff; const h = x.toString(16).toUpperCase().padStart(8, '0'); if (!usados.has(h) && h !== '00000000') return h; }
}

/** as três marcas do comentário no texto */
export const marcas = (id) => ({ ini: `<w:commentRangeStart w:id="${id}"/>`, fim: `<w:commentRangeEnd w:id="${id}"/>`, ref: `<w:r><w:commentReference w:id="${id}"/></w:r>` });
export const iniciaisDe = (nome) => String(nome || '').split(/\s+/).filter(Boolean).slice(0, 3).map((p) => p[0].toUpperCase()).join('') || '?';

function paragrafosXml(t, paraId) {
  const linhas = String(t || '').replace(/\r/g, '').split('\n');
  return linhas.map((l, i) => {
    const pid = i === linhas.length - 1 ? paraId : paraIdLivre([], paraId.charCodeAt(0) * 7919 + i * 104729 + l.length);
    const ps = l.split('\t').map((pd) => (pd ? `<w:t xml:space="preserve">${escapar(pd)}</w:t>` : '')).join('<w:tab/>');
    return `<w:p w14:paraId="${pid}" w14:textId="77777777">${i === 0 ? '<w:r><w:annotationRef/></w:r>' : ''}<w:r>${ps}</w:r></w:p>`;
  }).join('');
}
const comentarioXml = (c) => `<w:comment w:id="${attr(c.id)}" w:author="${attr(c.autor || 'Autor')}"${c.data ? ` w:date="${attr(c.data)}"` : ''} w:initials="${attr(c.iniciais || iniciaisDe(c.autor))}">${paragrafosXml(c.texto, c.paraId)}</w:comment>`;

function garantirLigacoes(partes) {
  let p = partes;
  const rels = texto(p, RELS);
  const rid = (pre) => { let k = 1; while (new RegExp(`Id="${pre}${k}"`).test(rels)) k++; return pre + k; };
  let r = rels;
  if (r && !r.includes(TIPO_COM)) r = r.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rid('rIdCom')}" Type="${TIPO_COM}" Target="comments.xml"/></Relationships>`);
  if (r && !r.includes(TIPO_EXT)) r = r.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rid('rIdComEx')}" Type="${TIPO_EXT}" Target="commentsExtended.xml"/></Relationships>`);
  if (r !== rels) p = comParte(p, RELS, r);
  let ct = texto(p, CT);
  const ct0 = ct;
  if (ct && !ct.includes('PartName="/word/comments.xml"')) ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/word/comments.xml" ContentType="${CT_COM}"/></Types>`);
  if (ct && !ct.includes('PartName="/word/commentsExtended.xml"')) ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/word/commentsExtended.xml" ContentType="${CT_EXT}"/></Types>`);
  if (ct !== ct0) p = comParte(p, CT, ct);
  return p;
}

/** acrescenta um comentário (ou uma resposta, com pai = id do comentário de cima). c = { id, autor, data, texto, pai, paraId } */
export function comComentario(partes, c) {
  let p = garantirLigacoes(partes);
  const paraId = c.paraId || paraIdLivre(p, Number(c.id) * 1009 + Date.parse(c.data || 0) || 1);
  const novo = comentarioXml({ ...c, paraId });
  const xml = texto(p, COM) || `${CAB}<w:comments ${NS_W} ${NS_W14} ${NS_MC} mc:Ignorable="w14"></w:comments>`;
  const xml2 = /<w:comments\b[^>]*\/>/.test(xml) ? xml.replace(/<w:comments\b([^>]*)\/>/, `<w:comments$1>${novo}</w:comments>`) : xml.replace(/<\/w:comments>\s*$/, novo + '</w:comments>');
  p = comParte(p, COM, /xmlns:w14=/.test(xml2) ? xml2 : xml2.replace(/<w:comments\b/, `<w:comments ${NS_W14}`));
  const lista = lerComentarios(partes);
  const pai = c.pai ? lista.find((x) => x.id === c.pai) : null;
  const ex = texto(p, EXT) || `${CAB}<w15:commentsEx ${NS_MC} ${NS_W15} mc:Ignorable="w15"></w15:commentsEx>`;
  const linha = `<w15:commentEx w15:paraId="${paraId}"${pai && pai.paraId ? ` w15:paraIdParent="${pai.paraId}"` : ''} w15:done="0"/>`;
  p = comParte(p, EXT, /<w15:commentsEx\b[^>]*\/>/.test(ex) ? ex.replace(/<w15:commentsEx\b([^>]*)\/>/, `<w15:commentsEx$1>${linha}</w15:commentsEx>`) : ex.replace(/<\/w15:commentsEx>\s*$/, linha + '</w15:commentsEx>'));
  return p;
}

/** troca o texto de um comentário (o autor e a data ficam) */
export function comTexto(partes, id, t, autor = null) {
  const xml = texto(partes, COM), c = lerComentarios(partes).find((x) => x.id === String(id));
  if (!c) return partes;
  const re = new RegExp(`<w:comment\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</w:comment>`);
  const quem = autor ? { autor, iniciais: iniciaisDe(autor) } : {};
  return comParte(partes, COM, xml.replace(re, (tudo) => {
    const novo = comentarioXml({ ...c, ...quem, texto: t, paraId: c.paraId || paraIdLivre(partes) }), ps = filhos(tudo)[0], velhos = ps ? filhos(tudo, ps.dentroIni, ps.dentroFim) : [];
    /* v0.6.300: o comentário formatado no Word guarda a letra do que não mudou (antes virava texto simples) */
    if (!velhos.length || velhos.some((p) => p.nome !== 'w:p') || !/<w:rPr>/.test(tudo) || /<w:br\b/.test(tudo)) return novo;
    const linhas = String(t || '').replace(/\r/g, '').split('\n'), xs = velhos.map((p) => tudo.slice(p.ini, p.fim)), simples = novo.match(/<w:p\b[\s\S]*?<\/w:p>/g), semRef = (x) => x.replace(/<w:r\b[^>]*>(?:<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*<\/w:rPr>)?<w:annotationRef\/><\/w:r>/, ''), l = comLinhasNovas(xs, linhas, (y) => semRef(simples[linhas.indexOf(y)]));
    const semId = (x) => x.replace(/^(<w:p\b[^>]*?)\sw14:paraId="[^"]*"/, '$1'), pid = c.paraId || paraIdLivre(partes); l.forEach((x, i) => { if (i < l.length - 1) { if (x.includes(`w14:paraId="${pid}"`)) l[i] = semId(x); } else l[i] = semId(x).replace(/^<w:p\b/, `<w:p w14:paraId="${pid}"`); });
    return novo.slice(0, novo.indexOf('>') + 1) + l.join('') + '</w:comment>';
  }));
}

/** antes de salvar como Word: tira o comentário que perdeu as marcas (o texto comentado foi apagado, como faz o Word) e a marca
    que aponta para comentário que não existe mais. corpo = o corpo do Documento ({ blocos }) */
export function limparComentarios(partes, corpo) {
  const todo = JSON.stringify(corpo.blocos, (k, v) => (v && v.tipo === 'p' && v.itens ? { itens: v.itens, pPr: v.pPr } : v)); /* v0.6.301: o que vale são os trechos de agora, não o XML de quando o parágrafo chegou */
  const noTexto = new Set([...todo.matchAll(/<w:comment(?:RangeStart|RangeEnd|Reference)\b[^>]*?\sw:id=\\?"(\d+)/g)].map((m) => m[1]));
  const lista = lerComentarios(partes);
  if (!lista.length && !noTexto.size) return { partes, corpo };
  const fica = new Set(lista.filter((c) => noTexto.has(c.id) || (c.pai && noTexto.has(c.pai))).map((c) => c.id));
  const fora = lista.filter((c) => !fica.has(c.id)).map((c) => c.id);
  let p = fora.length ? semParteDeComentarios(semComentarios(partes, fora)) : partes;
  const soltas = [...noTexto].filter((id) => !fica.has(id));
  if (!soltas.length) return { partes: p, corpo };
  const limpa = (b) => (typeof b === 'string' ? semMarcasXml(b, soltas) : b);
  const blocos = corpo.blocos.map((b) => ({ ...b, ...(b.bruto ? { bruto: limpa(b.bruto) } : {}), ...(b.itens ? { itens: b.itens.map((i) => (i.bruto ? { ...i, bruto: limpa(i.bruto) } : i)).filter((i) => i.tipo !== 'ilha' || i.bruto) } : {}) }));
  return { partes: p, corpo: { ...corpo, blocos } };
}

/** marca (ou desmarca) como resolvido: vale para o comentário e as respostas dele */
export function comResolvido(partes, id, feito = true) {
  const lista = lerComentarios(partes), c = lista.find((x) => x.id === String(id));
  if (!c) return partes;
  let p = partes;
  if (!c.paraId) { p = comTexto(p, c.id, c.texto); return comResolvido(p, id, feito); }
  const ids = [c, ...lista.filter((x) => x.pai === c.id)].map((x) => x.paraId).filter(Boolean);
  let ex = texto(p, EXT);
  if (!ex) { p = garantirLigacoes(p); ex = `${CAB}<w15:commentsEx ${NS_MC} ${NS_W15} mc:Ignorable="w15"></w15:commentsEx>`; }
  for (const pid of ids) {
    const re = new RegExp(`<w15:commentEx\\b[^>]*w15:paraId="${pid}"[^>]*/>`);
    if (re.test(ex)) ex = ex.replace(re, (m) => (/w15:done="/.test(m) ? m.replace(/w15:done="[^"]*"/, `w15:done="${feito ? 1 : 0}"`) : m.replace(/\s*\/>$/, ` w15:done="${feito ? 1 : 0}"/>`)));
    else ex = ex.replace(/<\/w15:commentsEx>\s*$/, `<w15:commentEx w15:paraId="${pid}" w15:done="${feito ? 1 : 0}"/></w15:commentsEx>`);
  }
  return comParte(p, EXT, ex);
}

/** tira comentários (com as respostas deles) do comments.xml e das partes ligadas; ids = os de cima ou de respostas soltas */
export function semComentarios(partes, ids) {
  const lista = lerComentarios(partes), fora = new Set(ids.map(String));
  for (const c of lista) if (c.pai && fora.has(c.pai)) fora.add(c.id);
  const pids = new Set(lista.filter((c) => fora.has(c.id)).map((c) => c.paraId).filter(Boolean));
  let xml = texto(partes, COM);
  for (const id of fora) xml = xml.replace(new RegExp(`<w:comment\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</w:comment>`), '');
  let p = comParte(partes, COM, xml);
  if (texto(p, EXT)) p = comParte(p, EXT, texto(p, EXT).replace(/<w15:commentEx\b[^>]*\/>/g, (m) => (pids.has(at(m, 'w15:paraId')) ? '' : m)));
  if (texto(p, IDS)) {
    const dur = new Set();
    p = comParte(p, IDS, texto(p, IDS).replace(/<w16cid:commentId\b[^>]*\/>/g, (m) => { if (pids.has(at(m, 'w16cid:paraId'))) { dur.add(at(m, 'w16cid:durableId')); return ''; } return m; }));
    if (texto(p, EXS)) p = comParte(p, EXS, texto(p, EXS).replace(/<w16cex:commentExtensible\b[^>]*(?:\/>|>[\s\S]*?<\/w16cex:commentExtensible>)/g, (m) => (dur.has(at(m, 'w16cex:durableId')) ? '' : m)));
  }
  return p;
}

/** documento sem nenhum comentário: tira as partes e as ligações (o Word reclama de comments.xml vazio? não, mas fica mais limpo) */
export function semParteDeComentarios(partes) {
  if (lerComentarios(partes).length) return partes;
  let p = partes;
  for (const n of [COM, EXT, IDS, EXS]) p = semParte(p, n);
  const rels = texto(p, RELS);
  if (rels) p = comParte(p, RELS, rels.replace(/<Relationship\b[^>]*Target="comments(?:Extended|Ids|Extensible)?\.xml"[^>]*\/>/g, ''));
  const ct = texto(p, CT);
  if (ct) p = comParte(p, CT, ct.replace(/<Override PartName="\/word\/comments(?:Extended|Ids|Extensible)?\.xml"[^>]*\/>/g, ''));
  return p;
}

/** tira as marcas de um comentário de um pedaço de XML do texto (ilha) */
export const semMarcasXml = (bruto, ids) => {
  let b = bruto;
  for (const id of ids) b = b.replace(new RegExp(`<w:commentRange(?:Start|End)\\b[^>]*\\sw:id="${id}"[^>]*/>`, 'g'), '').replace(new RegExp(`<w:r\\b[^>]*>(?:(?!</w:r>)[\\s\\S])*?<w:commentReference\\b[^>]*\\sw:id="${id}"[^>]*/>(?:(?!</w:r>)[\\s\\S])*?</w:r>`, 'g'), '').replace(new RegExp(`<w:commentReference\\b[^>]*\\sw:id="${id}"[^>]*/>`, 'g'), '');
  return b;
};
/** que marca de comentário é esta ilha (só a marca, sozinha): { tipo: 'ini' | 'fim' | 'ref', id } ou null */
export function marcaDaIlha(bruto) {
  const m = /^<w:commentRange(Start|End)\b[^>]*\sw:id="(\d+)"[^>]*\/>$/.exec(bruto);
  if (m) return { tipo: m[1] === 'Start' ? 'ini' : 'fim', id: m[2] };
  const r = /^<w:r\b[^>]*>(?:<w:rPr>[\s\S]*?<\/w:rPr>)?<w:commentReference\b[^>]*\sw:id="(\d+)"[^>]*\/><\/w:r>$/.exec(bruto);
  return r ? { tipo: 'ref', id: r[1] } : null;
}
/** ids de comentário que aparecem num pedaço de XML */
export const idsNoXml = (bruto) => [...new Set([...String(bruto || '').matchAll(/<w:comment(?:RangeStart|RangeEnd|Reference)\b[^>]*\sw:id="(\d+)"/g)].map((m) => m[1]))];

/** a data de agora como o Word a entende. v0.6.257 (D-127): o Word grava a hora do relógio de quem escreveu (e ainda põe um Z no fim, sem
    querer dizer hora de Londres). Antes o comentário feito aqui às 9h30 aparecia no Word às 12h30, e o do Word das 9h30 aparecia aqui às 6h30 */
export const dataWord = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
let doWord = false;
export const definirHoraDoWord = (partes) => { doWord = /<Application>[^<]*Microsoft/i.test(texto(partes || [], 'docProps/app.xml')); };
/** o instante (ms) de uma data de comentário ou de alteração */
export const instante = (d) => Date.parse(doWord ? String(d || '').replace(/Z$/, '') : d);
