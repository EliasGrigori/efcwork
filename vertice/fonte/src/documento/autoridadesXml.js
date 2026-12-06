/* Vértice Docs · Documento (v0.6.153, 0.7.6e): Referências › Índice de Autoridades, como no Word.
   Marcar Citação põe um campo escondido TA ao lado do texto ({ TA \l "citação longa" \s "abreviada" \c 1 }); a citação abreviada que
   aparece de novo ganha só { TA \s "abreviada" }. O índice (campo TOA) junta as citações por categoria, em ordem, com as páginas. */
import { escapar, desescapar } from './docx/xmlBruto.js';
import { estilosDoArquivo } from './partesDoc.js';

/** as categorias do Word em português (o número vai no \c) */
export const CATEGORIAS = ['Casos', 'Estatutos', 'Outras Autoridades', 'Regras', 'Tratados', 'Regulamentações', 'Disposições Constitucionais'];
export const GALERIA_TOA = 'Table of Authorities';
export const ehIndiceAutoridades = (b) => !!b && b.includes(`<w:docPartGallery w:val="${GALERIA_TOA}"/>`);

const limpa = (s) => String(s || '').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
/** o código do campo TA: a primeira marca leva a citação longa e a categoria; as outras só a abreviada */
export function codigoTA({ longa = '', curta = '', categoria = 1 }) {
  const l = limpa(longa), c = limpa(curta) || l;
  return l ? ` TA \\l "${l}" \\s "${c}" \\c ${Math.min(7, Math.max(1, Number(categoria) || 1))} ` : ` TA \\s "${c}" `;
}
/** o campo TA inteiro (começo, código e fim, sem resultado: fica escondido como no Word) */
export const taXml = (o) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve">${escapar(codigoTA(o))}</w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
/** lê o código: { longa, curta, categoria } ou null */
export function lerTA(instr) {
  const t = desescapar(String(instr || ''));
  if (!/^\s*TA\b/i.test(t)) return null;
  const arg = (k) => (new RegExp(`\\\\${k}\\s+"([^"]*)"`).exec(t) || [])[1] || '';
  return { longa: limpa(arg('l')), curta: limpa(arg('s')), categoria: Number((/\\c\s+"?(\d+)/.exec(t) || [])[1]) || 0 };
}

/** as citações marcadas: marcas = [{ instr, pagina }] → [{ categoria, longa, curta, paginas: ['2', '5'] }] */
export function citacoesDoTexto(marcas) {
  const lista = [], porCurta = new Map(), porLonga = new Map(), soltas = [];
  for (const m of marcas) {
    const c = lerTA(m.instr); if (!c) continue;
    if (c.longa) {
      let o = porLonga.get(c.longa.toLowerCase());
      if (!o) { o = { categoria: c.categoria || 1, longa: c.longa, curta: c.curta || c.longa, paginas: [] }; porLonga.set(c.longa.toLowerCase(), o); lista.push(o); }
      porCurta.set((c.curta || c.longa).toLowerCase(), o);
      if (!o.paginas.includes(String(m.pagina))) o.paginas.push(String(m.pagina));
    } else if (c.curta) soltas.push({ curta: c.curta, pagina: String(m.pagina) });
  }
  for (const s of soltas) { const o = porCurta.get(s.curta.toLowerCase()); if (o && !o.paginas.includes(s.pagina)) o.paginas.push(s.pagina); }
  for (const o of lista) o.paginas.sort((a, b) => Number(a) - Number(b) || a.localeCompare(b));
  return lista;
}
/** as abreviadas já usadas (para Marcar Citação mostrar a lista) */
export const curtasDoTexto = (marcas) => citacoesDoTexto(marcas).map((o) => ({ curta: o.curta, longa: o.longa, categoria: o.categoria }));

/** o estilo do Word (achado pelo nome em inglês) ou um novo com esse nome */
function comEstilo(estilosXml, nome, idBase, corpo) {
  const achado = estilosDoArquivo(estilosXml).find((s) => s.nome.toLowerCase() === nome);
  if (achado) return { xml: estilosXml, id: achado.id };
  const ids = new Set(estilosDoArquivo(estilosXml).map((s) => s.id));
  let id = idBase; while (ids.has(id)) id += '1';
  return { xml: String(estilosXml).replace(/<\/w:styles>\s*$/, `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nome}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/>${corpo}</w:style></w:styles>`), id };
}
/** os dois estilos do índice: o título da categoria (toa heading) e a linha da citação (table of authorities) */
export function comEstilosAutoridades(estilosXml) {
  const t = comEstilo(estilosXml, 'toa heading', 'TituloAutoridades', '<w:pPr><w:spacing w:before="120"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr>');
  const l = comEstilo(t.xml, 'table of authorities', 'IndiceAutoridades', '<w:pPr><w:ind w:left="220" w:hanging="220"/></w:pPr>');
  return { xml: l.xml, titulo: t.id, linha: l.id };
}

/** o índice inteiro: um campo TOA por categoria (como o Word faz com "Todas"), dentro de um w:sdt para a tela saber desenhar
    o = { categoria: 0 (todas) ou 1 a 7, passim: true, lider: 'dot'|'hyphen'|'underscore'|'none' } */
export function indiceAutoridadesXml(citacoes, o, est, larguraTw, semente = 1) {
  const cats = o.categoria ? [Number(o.categoria)] : CATEGORIAS.map((_, i) => i + 1);
  const campo = (f) => `<w:r><w:fldChar w:fldCharType="${f}"/></w:r>`, lider = o.lider || 'dot';
  const tabs = `<w:tabs><w:tab w:val="right"${lider !== 'none' ? ` w:leader="${lider}"` : ''} w:pos="${larguraTw}"/></w:tabs>`;
  const ps = [];
  for (const c of cats) {
    const l = citacoes.filter((x) => (x.categoria || 1) === c).sort((a, b) => a.longa.localeCompare(b.longa, 'pt-BR', { sensitivity: 'base' }));
    if (!l.length && !o.categoria) continue;
    const ini = campo('begin') + `<w:r><w:instrText xml:space="preserve"> TOA \\h \\c "${c}"${o.passim !== false ? ' \\p' : ''} </w:instrText></w:r>` + campo('separate');
    ps.push(`<w:p><w:pPr><w:pStyle w:val="${est.titulo}"/></w:pPr>${ini}<w:r><w:t>${escapar(CATEGORIAS[c - 1])}</w:t></w:r>${l.length ? '' : campo('end')}</w:p>`);
    l.forEach((x, i) => {
      const pg = o.passim !== false && x.paginas.length >= 5 ? 'passim' : x.paginas.join(', ');
      ps.push(`<w:p><w:pPr><w:pStyle w:val="${est.linha}"/>${tabs}</w:pPr><w:r><w:t xml:space="preserve">${escapar(x.longa)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${escapar(pg)}</w:t></w:r>${i === l.length - 1 ? campo('end') : ''}</w:p>`);
    });
  }
  if (!ps.length) ps.push(`<w:p>${campo('begin')}<w:r><w:instrText xml:space="preserve"> TOA \\h \\c "1" \\p </w:instrText></w:r>${campo('separate')}<w:r><w:t xml:space="preserve">Nenhuma entrada de índice de autoridades foi encontrada. Marque as citações com Marcar Citação.</w:t></w:r>${campo('end')}</w:p>`);
  return `<w:sdt><w:sdtPr>${o.categoria ? '' : '<w:tag w:val="toa-todas"/>'}<w:id w:val="${700000 + (semente % 200000)}"/><w:docPartObj><w:docPartGallery w:val="${GALERIA_TOA}"/></w:docPartObj></w:sdtPr><w:sdtContent>${ps.join('')}</w:sdtContent></w:sdt>`;
}
/** as opções do índice que está no texto (para Atualizar manter o que foi escolhido) */
export function opcoesDoIndice(bruto) {
  const cs = [...String(bruto || '').matchAll(/TOA[^<]*\\c "(\d+)"/g)].map((m) => Number(m[1]));
  return { categoria: /<w:tag w:val="toa-todas"\/>/.test(bruto) ? 0 : cs[0] || 0, passim: /TOA[^<]*\\p/.test(bruto), lider: (/w:leader="(\w+)"/.exec(bruto) || [])[1] || (/<w:tabs>/.test(bruto) ? 'none' : 'dot') };
}
