/* Vértice Docs · Documento (prova 2, 02/12/2026): abre o .docx no modelo do Vértice.
   O que o editor já entende (parágrafo com texto e o formato de cada trecho) vira modelo; todo o resto vira "ilha":
   o XML original guardado inteiro, mostrado só para ver, e gravado de volta igual. */
import { lerZip } from '../../planilha/xlsx/zip.js';
import { filhos, desescapar, textoVisivel } from './xmlBruto.js'; import { arrumarPacote } from './arrumarPacote.js';

/* filhos de um trecho de texto (w:r) que o editor sabe tratar; w:lastRenderedPageBreak é só lembrete de onde o Word quebrou a página */
const DO_TEXTO = new Set(['w:t', 'w:tab', 'w:lastRenderedPageBreak', 'w:noBreakHyphen', 'w:softHyphen']);
/* v0.6.132 (0.7.3b): o hífen não separável e o opcional do Word viram os caracteres deles (U+2011 e U+00AD) e voltam iguais */
const CARACTERE = { 'w:tab': '\t', 'w:noBreakHyphen': '\u2011', 'w:softHyphen': '\u00AD' };

/* v0.6.145 (0.7.5b): a alteração controlada de um trecho (inserção ou exclusão do Word): { t: 'ins' | 'del', id, autor, data } */
export const chaveRev = (r) => (r ? `${r.t}|${r.id}|${r.autor}|${r.data}${r.ins ? `|${r.ins.id}|${r.ins.autor}|${r.ins.data}` : ''}` : '');
/** Junta trechos vizinhos com o mesmo formato (e a mesma alteração controlada): a forma comparável de um parágrafo. */
export function juntar(itens) {
  const out = [];
  for (const it of itens) {
    const u = out[out.length - 1];
    if (it.tipo === 'texto' && u && u.tipo === 'texto' && u.rPr === it.rPr && chaveRev(u.rev) === chaveRev(it.rev)) u.texto += it.texto;
    else if (it.tipo !== 'texto' || it.texto) out.push({ ...it });
  }
  return out;
}
export const assinatura = (pPr, itens) => JSON.stringify([pPr, juntar(itens).map((i) => (i.tipo === 'texto' ? (i.rev ? [i.rPr, i.texto, chaveRev(i.rev)] : [i.rPr, i.texto]) : [i.bruto]))]);

function lerTrecho(xml, r, del = false) {
  const fs = filhos(xml, r.dentroIni, r.dentroFim);
  let rPr = '', texto = '';
  for (const f of fs) {
    if (f.nome === 'w:rPr') { rPr = xml.slice(f.ini, f.fim); continue; }
    if (del && f.nome === 'w:delText') { texto += desescapar(xml.slice(f.dentroIni, f.dentroFim)); continue; } /* v0.6.145: o texto excluído */
    if (!DO_TEXTO.has(f.nome) || (del && f.nome === 'w:t')) return null;
    if (f.nome === 'w:t') { const d = xml.slice(f.dentroIni, f.dentroFim); if (d.includes('<')) return null; texto += desescapar(d); } /* v0.6.263: etiqueta dentro do texto: guarda como veio (saía escrita na tela) */
    else texto += CARACTERE[f.nome] || '';
  }
  return { tipo: 'texto', texto, rPr };
}
const atr = (abre, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(abre); return m ? desescapar(m[1]) : ''; };
/** v0.6.145 (0.7.5b): <w:ins> e <w:del> só com trechos de texto viram texto editável com a marca da alteração; o resto continua ilha */
function lerRevisao(xml, f) {
  const del = f.nome === 'w:del';
  const rev = { t: del ? 'del' : 'ins', id: atr(f.abre, 'w:id'), autor: atr(f.abre, 'w:author'), data: atr(f.abre, 'w:date') };
  const out = [];
  for (const r of filhos(xml, f.dentroIni, f.dentroFim)) {
    if (r.nome === 'w:del' && !del) { const l = lerRevisao(xml, r); if (!l || l.some((x) => x.rev.ins)) return null; for (const x of l) out.push({ ...x, rev: { ...x.rev, ins: { id: rev.id, autor: rev.autor, data: rev.data } } }); continue; } /* v0.6.298: inserido por um e excluído por outro */
    if (r.nome !== 'w:r') return null;
    const t = lerTrecho(xml, r, del);
    if (!t) return null;
    out.push({ ...t, rev });
  }
  return out.some((x) => x.texto) ? out : null; /* v0.6.263: alteração sem texto (só a marca) fica guardada como veio */
}

/* v0.6.109: trecho com quebra (<w:br/>, <w:cr/>) no meio do texto, como "Fortaleza<w:br/>Tel": vira texto com o formato
   do trecho e a quebra sozinha num trecho com o mesmo rPr (antes o trecho todo virava ilha e perdia o tamanho da letra) */
const CAMPO = new Set(['w:fldChar', 'w:instrText']); /* v0.6.326 (D-293): campo e texto no mesmo trecho (outros programas gravam assim): "Página 2 de 6" aparecia só "6" */
const QUEBRAS = new Set(['w:br', 'w:cr', 'w:drawing', 'w:pict', 'w:object', 'mc:AlternateContent', ...CAMPO]); /* v0.6.263: e o desenho junto do texto no mesmo trecho (o texto sumia) */
const QUEBRAS_SO = new Set(['w:br', 'w:cr']); /* sozinho no trecho: o desenho continua sendo o trecho inteiro, com os mesmos bytes */
function dividirTrecho(xml, r) {
  const fs = filhos(xml, r.dentroIni, r.dentroFim);
  let rPr = '';
  const out = [];
  for (const f of fs) {
    if (f.nome === 'w:rPr') { rPr = xml.slice(f.ini, f.fim); continue; }
    if (QUEBRAS.has(f.nome)) { const b = '<w:r>' + rPr + xml.slice(f.ini, f.fim) + '</w:r>'; out.push({ tipo: 'ilha', bruto: b, nome: 'w:r', texto: textoVisivel(b) }); continue; }
    if (!DO_TEXTO.has(f.nome)) return null;
    if (f.nome === 'w:t' && xml.slice(f.dentroIni, f.dentroFim).includes('<')) return null;
    const t = f.nome === 'w:t' ? desescapar(xml.slice(f.dentroIni, f.dentroFim)) : CARACTERE[f.nome] || '';
    const u = out[out.length - 1];
    if (u && u.tipo === 'texto') u.texto += t; else out.push({ tipo: 'texto', texto: t, rPr });
  }
  if (fs.some((f) => CAMPO.has(f.nome)) && !out.some((i) => i.tipo === 'texto' && i.texto.trim())) return null;
  return out.some((i) => i.tipo === 'ilha') && (fs.length > 2 || QUEBRAS_SO.has((fs[fs.length - 1] || {}).nome) || out.some((i) => i.tipo === 'ilha' && /w:type="(?:page|column)"/.test(i.bruto))) /* v0.6.319: quebra de página e texto no mesmo trecho */ ? out : null;
}

export function lerParagrafo(xml, p) {
  const fs = filhos(xml, p.dentroIni, p.dentroFim);
  let pPr = '';
  const itens = [];
  for (const f of fs) {
    const bruto = xml.slice(f.ini, f.fim);
    if (f.nome === 'w:pPr') { pPr = bruto; continue; }
    const rv = f.nome === 'w:ins' || f.nome === 'w:del' ? lerRevisao(xml, f) : null; /* v0.6.145 */
    if (rv) { itens.push(...rv); continue; }
    const t = f.nome === 'w:r' ? lerTrecho(xml, f) : null;
    const d = !t && f.nome === 'w:r' ? dividirTrecho(xml, f) : null;
    if (d) itens.push(...d);
    else itens.push(t || { tipo: 'ilha', bruto, nome: f.nome, texto: textoVisivel(bruto) });
  }
  /* v0.6.113: <w:p/> (parágrafo vazio fechado) abre como <w:p>, senão o parágrafo escrito saía "<w:p/>texto</w:p>" (XML quebrado) */
  return { tipo: 'p', abre: p.vazio ? p.abre.replace(/\s*\/>$/, '>') : p.abre, pPr, itens: juntar(itens), bruto: xml.slice(p.ini, p.fim), assin: assinatura(pPr, itens) };
}

/** document.xml → { antes, depois, blocos } */
export function lerCorpo(xml) {
  const doc = filhos(xml).find((f) => f.nome === 'w:document');
  const body = doc && filhos(xml, doc.dentroIni, doc.dentroFim).find((f) => f.nome === 'w:body');
  if (!body) throw new Error('O .docx não tem corpo (w:body).');
  const blocos = filhos(xml, body.dentroIni, body.dentroFim).map((f) => (f.nome === 'w:p' ? lerParagrafo(xml, f) : { tipo: 'ilha', nome: f.nome, bruto: xml.slice(f.ini, f.fim), texto: textoVisivel(xml.slice(f.ini, f.fim)) }));
  return { antes: xml.slice(0, body.dentroIni), depois: xml.slice(body.dentroFim), blocos };
}

/** bytes do .docx → modelo do Documento. As outras partes do pacote ficam guardadas como vieram. */
export async function lerDocx(bytes) {
  let z; try { z = lerZip(bytes); } catch (e) { throw new Error(String((e && e.message) || e).replace('do Excel (.xlsx)', 'do Word (.docx)')); } /* v0.6.257 */
  let partes = [];
  try { for (const nome of z.nomes) partes.push({ nome, dados: await z.bytes(nome) }); } catch (e) { throw new Error((e && e.message) || 'o arquivo está quebrado: uma parte dele não abre.'); }
  partes = arrumarPacote(partes); /* v0.6.263: Word da internet, formato strict e o XML de outros programas */
  if (!partes.some((p) => p.nome === 'word/document.xml')) throw new Error(z.tem('META-INF/manifest.xml') && z.tem('content.xml') ? 'este arquivo é do LibreOffice (.odt), só com o nome trocado para .docx. Abra no LibreOffice e use Salvar como › Word (.docx).' : 'Não é um documento do Word (.docx): falta word/document.xml.');
  const xml = new TextDecoder().decode(partes.find((p) => p.nome === 'word/document.xml').dados);
  return { partes, corpo: lerCorpo(xml) };
}
