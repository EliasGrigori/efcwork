/* Vértice Docs · Documento (v0.6.285, Grok 230.7): negrito, itálico e sublinhado dentro da nota de rodapé e da nota de fim.
   A nota se edita na própria folha (contenteditable); aqui o formato da tela é lido letra por letra e só o que mudou vai para o XML da nota
   (o resto do formato, vindo do Word, continua como estava). A parte do XML não usa a tela (testada no node). */
import { desescapar, escapar } from './docx/xmlBruto.js';
import { porRPr } from './docx/propsXml.js';
import { tipoNota, comParteDaNota } from './notasXml.js';

export const FORMATO_NOTA = { 'formatar.negrito': 'bold', 'formatar.italico': 'italic', 'formatar.sublinhado': 'underline' };
const EL = { b: 'w:b', i: 'w:i', u: 'w:u' };

/** o texto do parágrafo da nota na tela e o formato de cada letra: { t, f: ['b', 'bi', '', ...] } (sem o número da nota nem o espaço dele) */
export function flagsDaTela(p, primeiro) {
  let t = ''; const f = [], V = p.ownerDocument.defaultView;
  const anda = (n) => {
    if (n.nodeType === 3) {
      const s = n.data.replace(/\u200b/g, ''); if (!s) return;
      const c = V.getComputedStyle(n.parentElement); let u = false;
      for (let e = n.parentElement; e && e !== p.parentElement; e = e.parentElement) if (/underline/.test(V.getComputedStyle(e).textDecorationLine)) { u = true; break; }
      const k = (Number(c.fontWeight) >= 600 ? 'b' : '') + (/italic|oblique/.test(c.fontStyle) ? 'i' : '') + (u ? 'u' : '');
      t += s; for (let i = 0; i < s.length; i++) f.push(k); return;
    }
    if (n.nodeType === 1 && !(primeiro && n.classList.contains('dc-nt-n'))) n.childNodes.forEach(anda);
  };
  p.childNodes.forEach(anda);
  const corta = primeiro ? t.length - t.replace(/^\s+/, '').length : 0; return { t: t.slice(corta), f: f.slice(corta) };
}

/** o que muda: [{ de, ate, k: 'b'|'i'|'u', liga }] (posições no texto da tela) */
export function diferencas(tela, dele) {
  const out = []; if (tela.t !== dele.t) return out;
  for (const k of 'biu') for (let i = 0; i < tela.f.length;) {
    const a = tela.f[i].includes(k), b = dele.f[i].includes(k); if (a === b) { i++; continue; }
    let j = i + 1; while (j < tela.f.length && tela.f[j].includes(k) === a && dele.f[j].includes(k) === b) j++;
    out.push({ de: i, ate: j, k, liga: a }); i = j;
  }
  return out;
}

const RUN = /<w:r(?:\s[^>]*)?>(<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>)?([\s\S]*?)<\/w:r>/g, PECA = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:t\/>|<w:tab\/>|<w:br(?:\s[^>]*)?\/>/g;
const noRPr = (rPr, k, liga) => porRPr(rPr, EL[k], k === 'u' ? `<w:u w:val="${liga ? 'single' : 'none'}"/>` : `<${EL[k]}${liga ? '' : ' w:val="0"'}/>`);
/** o parágrafo da nota com as mudanças; corte = quantas letras do começo do XML não estão no texto da tela (o espaço depois do número) */
export function comDiferencas(xml, difs, corte = 0) {
  let pos = -corte;
  return xml.replace(RUN, (tudo, rPr = '', corpo) => {
    let s = '', at = 0, mexeu = false; const cab = /^<w:r(?:\s[^>]*)?>/.exec(tudo)[0], run = (r, x) => (x ? cab + r + x + '</w:r>' : '');
    for (const m of corpo.matchAll(PECA)) {
      const tx = m[1] !== undefined, t = tx ? desescapar(m[1]) : m[0] === '<w:t/>' ? '' : m[0] === '<w:tab/>' ? '\t' : '\n', a = pos, b = pos + t.length; pos = b;
      const meus = difs.filter((d) => d.de < b && d.ate > a); if (!meus.length) continue;
      mexeu = true; s += run(rPr, corpo.slice(at, m.index)); at = m.index + m[0].length;
      const pontos = [...new Set([a, b, ...meus.flatMap((d) => [Math.max(a, d.de), Math.min(b, d.ate)])])].sort((x, y) => x - y);
      for (let i = 0; i < pontos.length - 1; i++) {
        let r = rPr; for (const d of meus) if (d.de <= pontos[i] && d.ate >= pontos[i + 1]) r = noRPr(r, d.k, d.liga);
        s += run(r, tx ? `<w:t xml:space="preserve">${escapar(t.slice(pontos[i] - a, pontos[i + 1] - a))}</w:t>` : m[0]);
      }
    }
    return mexeu ? s + run(rPr, corpo.slice(at)) : tudo;
  });
}
const textoXml = (xml) => [...xml.matchAll(PECA)].map((m) => (m[1] !== undefined ? desescapar(m[1]) : m[0] === '<w:t/>' ? '' : m[0] === '<w:tab/>' ? '\t' : '\n')).join('');
/** as partes com o formato novo na nota */
export function comMarcas(partes, t, id, paragrafos, tela, dele) {
  const novos = paragrafos.map((p, i) => { const d = diferencas(tela[i], dele[i]); if (!d.length) return p; const x = textoXml(p), corte = i === 0 ? x.length - x.replace(/^\s+/, '').length : 0; return x.slice(corte) === tela[i].t ? comDiferencas(p, d, corte) : p; });
  return novos.every((x, i) => x === paragrafos[i]) ? partes : comParteDaNota(partes, tipoNota(t), id, paragrafos, novos);
}
