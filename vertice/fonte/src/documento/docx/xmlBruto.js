/* Vértice Docs · Documento (prova 2, 02/12/2026): leitura do XML do Word guardando o texto original de cada pedaço.
   Não monta árvore: anda pelas tags e devolve, para cada filho direto, onde ele começa e termina no texto. É isso que
   permite gravar de volta, igual, tudo o que o editor ainda não conhece (as "ilhas"). */

/** Fim da tag que começa em i ('<'): devolve o índice logo depois do '>' (respeita aspas). */
function fimDaTag(xml, i) {
  let q = '';
  for (let k = i + 1; k < xml.length; k++) {
    const c = xml[k];
    if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '>') return k + 1;
  }
  throw new Error('XML do Word quebrado: tag sem fim.');
}

const nomeDa = (abre) => { const m = /^<\/?([\w:.-]+)/.exec(abre); if (!m) throw new Error('XML do Word quebrado: ' + abre.slice(0, 30)); return m[1]; };

/** Filhos diretos do trecho [ini, fim) do xml: [{ nome, ini, fim, abre, dentroIni, dentroFim, vazio }]. Texto solto é ignorado. */
export function filhos(xml, ini = 0, fim = xml.length) {
  const out = [];
  let i = ini;
  while (i < fim) {
    const lt = xml.indexOf('<', i);
    if (lt < 0 || lt >= fim) break;
    if (xml.startsWith('<?', lt) || xml.startsWith('<!--', lt)) { i = xml.startsWith('<!--', lt) ? xml.indexOf('-->', lt) + 3 : xml.indexOf('?>', lt) + 2; continue; }
    if (xml[lt + 1] === '/') break; /* fecha o pai */
    const fa = fimDaTag(xml, lt), abre = xml.slice(lt, fa), nome = nomeDa(abre);
    if (abre.endsWith('/>')) { out.push({ nome, ini: lt, fim: fa, abre, dentroIni: fa, dentroFim: fa, vazio: true }); i = fa; continue; }
    /* acha o fecho que casa, contando as aberturas do mesmo nome */
    let prof = 1, k = fa;
    while (prof > 0) {
      const p = xml.indexOf('<', k);
      if (p < 0) throw new Error('XML do Word quebrado: falta </' + nome + '>.');
      if (xml.startsWith('<!--', p)) { k = xml.indexOf('-->', p) + 3; continue; }
      const f = fimDaTag(xml, p), t = xml.slice(p, f);
      if (t[1] === '/') { if (nomeDa(t) === nome) prof--; } else if (!t.endsWith('/>') && t[1] !== '?' && nomeDa(t) === nome) prof++;
      if (prof === 0) { out.push({ nome, ini: lt, fim: f, abre, dentroIni: fa, dentroFim: p, vazio: false }); i = f; break; }
      k = f;
    }
  }
  return out;
}

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export const desescapar = (s) => s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e]));
export const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Todo o texto visível de um pedaço (os w:t e os w:tab), para mostrar uma ilha sem editar. */
export function textoVisivel(bruto) {
  let s = '';
  /* v0.6.109: o texto de dentro de desenhos e caixas de texto não é texto da linha (e o "plano B" em VML repetia o mesmo texto);
     a caixinha de marcar do formulário do Word (FORMCHECKBOX) aparece como ☐ ou ☒ */
  bruto = bruto.replace(/<mc:Fallback\b[\s\S]*?<\/mc:Fallback>|<w:drawing\b[\s\S]*?<\/w:drawing>|<w:pict\b[\s\S]*?<\/w:pict>|<w:txbxContent\b[\s\S]*?<\/w:txbxContent>/g, '')
    .replace(/<w:checkBox>([\s\S]*?)<\/w:checkBox>/g, (m, d) => `<w:t>${/<w:checked(?: w:val="(?:1|true)")?\/>/.test(d) || (!/<w:checked\b/.test(d) && /<w:default w:val="(?:1|true)"\/>/.test(d)) ? '☒' : '☐'}</w:t>`);
  /* v0.6.107: quebra de linha (<w:br/>, Shift+Enter) e <w:cr/> viram uma linha nova; a quebra de página e a de coluna não */
  bruto.replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:cr\/>|<w:br(?:\s[^>]*)?\/>|<w:delText(?:\s[^>]*)?>[^<]*<\/w:delText>/g, (m, t) => {
    if (t !== undefined) s += desescapar(t); else if (m === '<w:tab/>') s += '\t'; else if (m === '<w:cr/>' || (m.startsWith('<w:br') && !/w:type="(page|column)"/.test(m))) s += '\n';
    return '';
  });
  return s;
}
