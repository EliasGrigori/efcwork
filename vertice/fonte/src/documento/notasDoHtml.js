/* Vértice Docs · Documento (v0.6.301): o que o Word põe na área de transferência quando o texto tem nota de rodapé, nota de fim ou comentário.
   No HTML dele a marca vira "[1]" com um link e o texto da nota vai solto no fim da página: aqui eles voltam a ser nota e comentário.
   A marca vira um sinal no meio do texto (letras que ninguém usa), o conteúdo vai para o fim, e depois de lido cada coisa volta ao lugar.
   Só textos, sem tela. */
import { porNotas } from './juntarNotas.js';
import { refXml, tipoNota } from './notasXml.js';
import { marcas, iniciaisDe } from './comentariosXml.js';

const A = '\uE0F0', Z = '\uE0F1', sinal = (x) => A + x + Z;
const semEnt = (t) => t.replace(/&quot;/g, '"').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** o div que começa em i, até o fim dele: { fim, dentro } */
function divInteiro(h, i) {
  const rx = /<(\/?)div\b[^>]*>/gi; rx.lastIndex = i; let n = 0, ini = -1, m;
  while ((m = rx.exec(h))) { if (m[1]) n--; else { n++; if (ini < 0) ini = rx.lastIndex; } if (!n) return { fim: rx.lastIndex, dentro: h.slice(ini, m.index) }; }
  return { fim: h.length, dentro: h.slice(ini < 0 ? i : ini) };
}

/** acha as notas e os comentários no HTML do Word: { html, itens } ou null quando não há */
export function notasDoWord(html0) {
  if (!/mso-element:\s*["']?(?:footnote|endnote|comment)\b(?!-)/i.test(html0) || html0.includes(A)) return null;
  let html = html0; const itens = [];
  for (;;) { /* o conteúdo, um por um */
    const m = /<div\b[^>]*mso-element:\s*["']?(footnote|endnote|comment)(?![-\w])[^>]*>/i.exec(html); if (!m) break;
    const d = divInteiro(html, m.index), t = m[1].toLowerCase()[0]; html = html.slice(0, m.index) + html.slice(d.fim);
    if (t === 'c') {
      const id = (/_(?:ms)?ocom_(\w+)|_com_(\w+)/i.exec(d.dentro) || []), n = id[1] || id[2]; if (!n) continue;
      const autor = (/mso-comment-author:\s*(?:"([^"]*)"|&quot;([\s\S]*?)&quot;|([^;"'>]+))/i.exec(d.dentro) || []);
      itens.push({ t, id: n, autor: semEnt(autor[1] || autor[2] || autor[3] || '').trim(), html: d.dentro.replace(/<a\b[^>]*msocomoff[^>]*>[\s\S]*?<\/a>/gi, '').replace(/<span\b[^>]*mso-special-character:\s*comment[^>]*>(?:[\s\u00a0]|&nbsp;|<!\[[^>]*>)*<\/span>/gi, '') });
    } else {
      const n = (/\bid=["']?((?:ftn|edn)\w+)/i.exec(m[0]) || [])[1]; if (!n) continue; let ja = false;
      itens.push({ t, id: n, html: d.dentro.replace(new RegExp(`<a\\b[^>]*#_${t === 'f' ? 'ftn' : 'edn'}ref[^>]*>[\\s\\S]*?</a>`, 'gi'), () => { if (ja) return ''; ja = true; return sinal('m'); }) });
    }
  }
  html = html.replace(/<div\b[^>]*mso-element:\s*["']?(?:footnote|endnote|comment)-list[^>]*>/gi, '\uE0F2');
  for (let i; (i = html.indexOf('\uE0F2')) >= 0;) { const f = html.indexOf('</div>', i); html = html.slice(0, i) + html.slice(f < 0 ? html.length : f + 6); } /* a linha de separação e o resto da lista */
  const tem = new Set(itens.map((i) => i.t + i.id)), vistos = new Set();
  html = html.replace(/<a\b[^>]*href=["']?#_((?:ftn|edn)(?!ref)\w+)[^>]*>[\s\S]*?<\/a>/gi, (m, id) => { const k = (/^ftn/i.test(id) ? 'f' : 'e') + id; return tem.has(k) ? sinal(k) : m; });
  html = html.replace(/<a\b[^>]*mso-comment-reference:\s*["']?([^;"'>]*?)_(\w+?)(?=[;"'\s>])[^>]*>/gi, (m, ini, id) => {
    const i = itens.find((x) => x.t === 'c' && x.id === id); if (!i || vistos.has(id)) return m; vistos.add(id); i.ini = semEnt(ini);
    const d = /mso-comment-date:\s*(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/i.exec(m); if (d) i.data = `${d[1]}-${d[2]}-${d[3]}T${d[4]}:${d[5]}:00`; return m.replace(/^/, sinal('s' + id));
  }).replace(/<a\b[^>]*msocomanchor[^>]*#_msocom_(\w+)[^>]*>[\s\S]*?<\/a>/gi, (m, id) => (tem.has('c' + id) ? sinal('c' + id) : '')).replace(/<span\b[^>]*mso-special-character:\s*comment[^>]*>(?:[\s\u00a0]|&nbsp;)*<\/span>/gi, '');
  const uso = itens.filter((i) => html.includes(sinal(i.t + i.id))); /* só o que tem a marca no pedaço copiado */
  const cauda = uso.map((i, k) => `<p>${sinal('N' + k)}</p>${i.html}`).join(''), b = html.search(/<\/body>/i);
  return { html: b < 0 ? html + cauda : html.slice(0, b) + cauda + html.slice(b), itens: uso };
}

/** troca os sinais por marcas do Word dentro dos trechos */
function comMarcas(x, por) {
  return x.replace(/<w:r\b[^>]*>(<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*<\/w:rPr>)?((?:(?!<\/w:r>)[\s\S])*?)<\/w:r>/g, (tudo, r = '', d) => (!tudo.includes(A) ? tudo
    : `<w:r>${r}${d.replace(/\uE0F0([^\uE0F1]*)\uE0F1/g, (m, k) => `</w:t></w:r>${por(k)}<w:r>${r}<w:t xml:space="preserve">`)}</w:r>`.replace(/<w:r>(?:<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*<\/w:rPr>)?<w:t(?:\s[^>]*)?><\/w:t><\/w:r>/g, '')));
}

/** depois de lido: o corpo sem a cauda e as notas nas partes delas */
export function separarNotasDoWord(p, { itens }) {
  const pedacos = p.corpo.split(/<w:p\b(?:(?!<\/w:p>)[\s\S])*?\uE0F0N\d+\uE0F1(?:(?!<\/w:p>)[\s\S])*?<\/w:p>/), num = new Map(itens.map((i, k) => [i.t + i.id, String(k + 1)]));
  const abertos = new Set(), por = (k) => { const t = k[0], n = num.get(t === 's' ? 'c' + k.slice(1) : k); if (!n) return ''; if (t === 's') { abertos.add(n); return marcas(n).ini; } if (t === 'c') return (abertos.has(n) ? '' : marcas(n).ini) + marcas(n).fim + marcas(n).ref; return refXml(t, n); };
  const corpo = comMarcas(pedacos[0], por), rel = p.partes.find((x) => x.nome === 'word/_rels/document.xml.rels').texto; let partes = p.partes;
  const l = itens.map((i, k) => {
    const T = i.t === 'c' ? null : tipoNota(i.t), n = String(k + 1), el = T ? T.nota : 'w:comment'; let x = pedacos[k + 1] || '<w:p/>';
    if (T) x = comMarcas(x, (q) => (q === 'm' ? `<w:r><w:rPr><w:rStyle w:val="${T.idRef}"/></w:rPr><${T.marca}/></w:r>` : '')).replace(/<w:p>(?:<w:pPr>)?/g, (m) => `<w:p><w:pPr><w:pStyle w:val="${T.idTexto}"/>${m.endsWith('<w:pPr>') ? '' : '</w:pPr>'}`);
    else x = x.replace(/<w:p\b[^>]*>(?:<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*<\/w:pPr>)?/, (m) => m + '<w:r><w:annotationRef/></w:r>');
    return { t: i.t, id: n, novo: n, xml: `<${el}>${x}</${el}>`, c: { autor: i.autor || 'Autor', iniciais: i.ini || iniciaisDe(i.autor), data: i.data || '', pai: null, resolvido: false } };
  });
  for (const a of ['footnotes', 'endnotes', 'comments']) partes = [...partes, { nome: `word/_rels/${a}.xml.rels`, texto: rel }];
  return { ...p, corpo, partes: porNotas(partes, [], l) };
}
