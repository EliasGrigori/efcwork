/* Vértice Docs · Documento (v0.6.150, 0.7.6b): Legendas, Índice de Ilustrações, Indicador e Referência Cruzada, como no Word.
   - Legenda: parágrafo no estilo Legenda com "Figura " + campo SEQ (o número) + o texto; o rótulo e o número ficam dentro de um
     indicador _Ref… (é para ele que a Referência Cruzada aponta).
   - Campos simples do Word (w:fldSimple): SEQ (número), REF (o texto do indicador), PAGEREF (a página). Atualizar Campos refaz os números.
   - Índice de Ilustrações: igual ao Sumário (sumarioXml.js), mas com as legendas de um rótulo (campo TOC \h \z \c "Figura").
   - Indicador: w:bookmarkStart / w:bookmarkEnd com o nome (começa com letra, sem espaço, até 40). Os que começam com _ são escondidos.
   Parte sem tela (testada no node). */
import { escapar, desescapar } from './docx/xmlBruto.js';
import { estilosDoArquivo } from './partesDoc.js';

export const ROTULOS = ['Figura', 'Tabela', 'Equação'];
export const GALERIA_IND = 'Table of Figures';
const des = (s) => desescapar(String(s));
const at = (s) => escapar(String(s)).replace(/"/g, '&quot;');

/* ---------- campos simples ---------- */
/** o campo simples: { instr, codigo (SEQ, REF, PAGEREF…), args } ou null */
export function campoSimples(bruto) {
  const m = /^<w:fldSimple\b[^>]*\sw:instr="([^"]*)"/.exec(String(bruto || ''));
  if (!m) return null;
  const instr = des(m[1]).trim(), partes = instr.split(/\s+/);
  return { instr, codigo: (partes[0] || '').toUpperCase(), args: partes.slice(1) };
}
/** o mesmo campo com outro resultado (o texto que aparece) */
export function comResultado(bruto, texto, rPr = null) {
  const r = rPr != null ? rPr : ((/<w:r\b[^>]*>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(bruto) || [])[1] || '');
  const abre = /^<w:fldSimple\b[^>]*?(?=\/?>)/.exec(bruto)[0];
  return `${abre}><w:r>${r}<w:t xml:space="preserve">${escapar(String(texto))}</w:t></w:r></w:fldSimple>`;
}
export const seqXml = (rotulo, n) => `<w:fldSimple w:instr=" SEQ ${at(rotulo.replace(/\s/g, '_'))} \\* ARABIC "><w:r><w:rPr><w:noProof/></w:rPr><w:t>${n}</w:t></w:r></w:fldSimple>`;
export const refXml = (marca, tipo, texto, link = true, mais = '') => `<w:fldSimple w:instr=" ${tipo} ${marca}${mais}${link ? ' \\h' : ''} "><w:r>${mais === ' \\f' ? '<w:rPr><w:vertAlign w:val="superscript"/></w:rPr>' : ''}<w:t xml:space="preserve">${escapar(String(texto))}</w:t></w:r></w:fldSimple>`;

/* ---------- indicadores ---------- */
export const nomeValido = (n) => /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9_]{0,39}$/.test(String(n || ''));
/** o nome de indicador: tira espaço e o que o Word não aceita */
export const limparNome = (n) => String(n || '').normalize('NFC').trim().replace(/\s+/g, '_').replace(/[^A-Za-zÀ-ÿ0-9_]/g, '').replace(/^[^A-Za-zÀ-ÿ]+/, '').slice(0, 40);
export const marcaIni = (id, nome) => `<w:bookmarkStart w:id="${id}" w:name="${at(nome)}"/>`;
export const marcaFim = (id) => `<w:bookmarkEnd w:id="${id}"/>`;
/** o maior id de indicador usado num XML */
export const maiorId = (xml) => Math.max(0, ...[...String(xml || '').matchAll(/<w:bookmark(?:Start|End)\b[^>]*?w:id="(\d+)"/g)].map((m) => Number(m[1])));
/** um nome _Ref… que ainda não existe */
export function nomeRef(usados) { let k = 100000000 + Math.floor(Math.random() * 800000000); while (usados.has('_Ref' + k)) k++; usados.add('_Ref' + k); return '_Ref' + k; }

/* ---------- legenda ---------- */
/** o estilo Legenda (o "caption" do Word, em qualquer língua): devolve { xml, id } com o estilo acrescentado quando falta */
export function comEstiloLegenda(estilosXml) {
  const achado = estilosDoArquivo(estilosXml).find((s) => s.nome.toLowerCase() === 'caption');
  if (achado) return { xml: estilosXml, id: achado.id };
  const ids = new Set(estilosDoArquivo(estilosXml).map((s) => s.id));
  let id = 'Legenda'; while (ids.has(id)) id += '1';
  const def = `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="35"/><w:unhideWhenUsed/><w:qFormat/><w:pPr><w:spacing w:after="200" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:i/><w:iCs/><w:color w:val="44546A"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>`;
  return { xml: String(estilosXml).replace(/<\/w:styles>\s*$/, def + '</w:styles>'), id };
}
/** o parágrafo da legenda: [rótulo número] dentro do indicador, depois o separador e o texto */
export function legendaXml({ rotulo, numero, texto, estilo, marca, idMarca, semRotulo = false, separador = ' – ' }) {
  const t = String(texto || '').trim();
  return `<w:p><w:pPr><w:pStyle w:val="${estilo}"/></w:pPr>${marcaIni(idMarca, marca)}${semRotulo ? '' : `<w:r><w:t xml:space="preserve">${escapar(rotulo)} </w:t></w:r>`}${seqXml(rotulo, numero)}${marcaFim(idMarca)}${t ? `<w:r><w:t xml:space="preserve">${escapar(separador + t)}</w:t></w:r>` : ''}</w:p>`;
}

/* ---------- números (Atualizar Campos) ---------- */
/**
 * Refaz os números dos campos SEQ na ordem do texto (um contador por rótulo; \r n recomeça em n; \c repete o último).
 * lista: [{ chave, bruto }] na ordem do documento → Map chave → número (texto)
 */
export function numerosSeq(lista) {
  const conta = new Map(), out = new Map();
  for (const x of lista) {
    const c = campoSimples(x.bruto);
    if (!c || c.codigo !== 'SEQ') continue;
    const rot = (c.args[0] || '').toLowerCase();
    const r = c.args.indexOf('\\r'), rep = c.args.includes('\\c');
    let n = conta.get(rot) || 0;
    if (r >= 0 && /^\d+$/.test(c.args[r + 1] || '')) n = Number(c.args[r + 1]);
    else if (!rep) n += 1;
    conta.set(rot, n);
    if (!c.args.includes('\\h')) out.set(x.chave, String(n));
  }
  return out;
}

/* ---------- índice de ilustrações ---------- */
/** a legenda de um parágrafo: { rotulo, numero, texto, marca } ou null (texto = a linha toda, como o Word mostra no índice) */
export function legendaDoParagrafo(itens) {
  let rotulo = '', marca = '', numero = '';
  for (const it of itens) {
    if (it.bruto) { const c = campoSimples(it.bruto); if (c && c.codigo === 'SEQ' && !rotulo) { rotulo = (c.args[0] || '').replace(/_/g, ' '); numero = it.texto || ''; } const b = /<w:bookmarkStart\b[^>]*w:name="(_Ref[^"]*)"/.exec(it.bruto); if (b && !marca) marca = b[1]; }
  }
  if (!rotulo) return null;
  const texto = itens.map((it) => (it.tipo === 'texto' ? it.texto : (it.texto && it.texto !== '\n' ? it.texto : ''))).join('').replace(/\s+/g, ' ').trim();
  return { rotulo, numero, texto, marca };
}
export const codigoDoIndice = (rotulo, o = {}) => ` TOC \\h \\z \\c "${rotulo.replace(/\s/g, '_')}" `;
export const ehIndiceIlustracoes = (bruto) => !!bruto && bruto.includes(`<w:docPartGallery w:val="${GALERIA_IND}"/>`);
export const rotuloDoIndice = (bruto) => { const m = /TOC [^<]*\\c &quot;([^&]*)&quot;|TOC [^<]*\\c "([^"]*)"/.exec(String(bruto || '')); return m ? (m[1] || m[2] || '').replace(/_/g, ' ') : 'Figura'; };
/** o índice inteiro (w:sdt): linhas = [{ texto, marca, pagina }]; estilo = id do "table of figures" */
export function indiceXml(linhas, { rotulo, lider = 'dot', numeros = true, links = true }, estilo, twips, semente = 1) {
  const cod = codigoDoIndice(rotulo), campo = (f) => `<w:r><w:fldChar w:fldCharType="${f}"/></w:r>`, instr = `<w:r><w:instrText xml:space="preserve">${escapar(cod)}</w:instrText></w:r>`;
  const tabs = numeros ? `<w:tabs><w:tab w:val="right"${lider !== 'none' ? ` w:leader="${lider}"` : ''} w:pos="${twips}"/></w:tabs>` : '';
  const ps = [];
  if (!linhas.length) ps.push(`<w:p><w:pPr><w:pStyle w:val="${estilo}"/>${tabs}</w:pPr>${campo('begin')}${instr}${campo('separate')}<w:r><w:t xml:space="preserve">Nenhuma entrada de índice de ilustrações foi encontrada.</w:t></w:r>${campo('end')}</w:p>`);
  linhas.forEach((l, i) => {
    const ini = i === 0 ? campo('begin') + instr + campo('separate') : '';
    const num = numeros ? `<w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:tab/></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:instrText xml:space="preserve"> PAGEREF ${l.marca} \\h </w:instrText></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:t>${escapar(String(l.pagina))}</w:t></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>` : '';
    const miolo = `<w:r><w:rPr><w:noProof/></w:rPr><w:t xml:space="preserve">${escapar(l.texto)}</w:t></w:r>${num}`;
    ps.push(`<w:p><w:pPr><w:pStyle w:val="${estilo}"/>${tabs}<w:rPr><w:noProof/></w:rPr></w:pPr>${ini}${links && l.marca ? `<w:hyperlink w:anchor="${l.marca}" w:history="1">${miolo}</w:hyperlink>` : miolo}${i === linhas.length - 1 ? campo('end') : ''}</w:p>`);
  });
  return `<w:sdt><w:sdtPr><w:id w:val="${200000 + (semente % 700000)}"/><w:docPartObj><w:docPartGallery w:val="${GALERIA_IND}"/></w:docPartObj></w:sdtPr><w:sdtContent>${ps.join('')}</w:sdtContent></w:sdt>`;
}
/** o estilo "table of figures" (acrescentado quando falta) */
export function comEstiloIndice(estilosXml) {
  const achado = estilosDoArquivo(estilosXml).find((s) => s.nome.toLowerCase() === 'table of figures');
  if (achado) return { xml: estilosXml, id: achado.id };
  const ids = new Set(estilosDoArquivo(estilosXml).map((s) => s.id));
  let id = 'IndicedeIlustracoes'; while (ids.has(id)) id += '1';
  return { xml: String(estilosXml).replace(/<\/w:styles>\s*$/, `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="table of figures"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/><w:pPr><w:spacing w:after="0"/></w:pPr></w:style></w:styles>`), id };
}
