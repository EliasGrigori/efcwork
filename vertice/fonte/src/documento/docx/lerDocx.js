/* Vértice Docs · Documento (prova 2, 02/12/2026): abre o .docx no modelo do Vértice.
   O que o editor já entende (parágrafo com texto e o formato de cada trecho) vira modelo; todo o resto vira "ilha":
   o XML original guardado inteiro, mostrado só para ver, e gravado de volta igual. */
import { lerZip } from '../../planilha/xlsx/zip.js';
import { filhos, desescapar, textoVisivel } from './xmlBruto.js';

/* filhos de um trecho de texto (w:r) que o editor sabe tratar; w:lastRenderedPageBreak é só lembrete de onde o Word quebrou a página */
const DO_TEXTO = new Set(['w:t', 'w:tab', 'w:lastRenderedPageBreak', 'w:noBreakHyphen', 'w:softHyphen']);
/* v0.6.132 (0.7.3b): o hífen não separável e o opcional do Word viram os caracteres deles (U+2011 e U+00AD) e voltam iguais */
const CARACTERE = { 'w:tab': '\t', 'w:noBreakHyphen': '\u2011', 'w:softHyphen': '\u00AD' };

/** Junta trechos vizinhos com o mesmo formato: a forma comparável de um parágrafo. */
export function juntar(itens) {
  const out = [];
  for (const it of itens) {
    const u = out[out.length - 1];
    if (it.tipo === 'texto' && u && u.tipo === 'texto' && u.rPr === it.rPr) u.texto += it.texto;
    else if (it.tipo !== 'texto' || it.texto) out.push({ ...it });
  }
  return out;
}
export const assinatura = (pPr, itens) => JSON.stringify([pPr, juntar(itens).map((i) => (i.tipo === 'texto' ? [i.rPr, i.texto] : [i.bruto]))]);

function lerTrecho(xml, r) {
  const fs = filhos(xml, r.dentroIni, r.dentroFim);
  let rPr = '', texto = '';
  for (const f of fs) {
    if (f.nome === 'w:rPr') { rPr = xml.slice(f.ini, f.fim); continue; }
    if (!DO_TEXTO.has(f.nome)) return null;
    if (f.nome === 'w:t') texto += desescapar(xml.slice(f.dentroIni, f.dentroFim));
    else texto += CARACTERE[f.nome] || '';
  }
  return { tipo: 'texto', texto, rPr };
}

/* v0.6.109: trecho com quebra (<w:br/>, <w:cr/>) no meio do texto, como "Fortaleza<w:br/>Tel": vira texto com o formato
   do trecho e a quebra sozinha num trecho com o mesmo rPr (antes o trecho todo virava ilha e perdia o tamanho da letra) */
const QUEBRAS = new Set(['w:br', 'w:cr']);
function dividirTrecho(xml, r) {
  const fs = filhos(xml, r.dentroIni, r.dentroFim);
  let rPr = '';
  const out = [];
  for (const f of fs) {
    if (f.nome === 'w:rPr') { rPr = xml.slice(f.ini, f.fim); continue; }
    if (QUEBRAS.has(f.nome)) { const b = '<w:r>' + rPr + xml.slice(f.ini, f.fim) + '</w:r>'; out.push({ tipo: 'ilha', bruto: b, nome: 'w:r', texto: textoVisivel(b) }); continue; }
    if (!DO_TEXTO.has(f.nome)) return null;
    const t = f.nome === 'w:t' ? desescapar(xml.slice(f.dentroIni, f.dentroFim)) : CARACTERE[f.nome] || '';
    const u = out[out.length - 1];
    if (u && u.tipo === 'texto') u.texto += t; else out.push({ tipo: 'texto', texto: t, rPr });
  }
  return out.some((i) => i.tipo === 'ilha') ? out : null;
}

export function lerParagrafo(xml, p) {
  const fs = filhos(xml, p.dentroIni, p.dentroFim);
  let pPr = '';
  const itens = [];
  for (const f of fs) {
    const bruto = xml.slice(f.ini, f.fim);
    if (f.nome === 'w:pPr') { pPr = bruto; continue; }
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
  const z = lerZip(bytes);
  if (!z.tem('word/document.xml')) throw new Error('Não é um documento do Word (.docx): falta word/document.xml.');
  const partes = [];
  for (const nome of z.nomes) partes.push({ nome, dados: await z.bytes(nome) });
  const xml = new TextDecoder().decode(partes.find((p) => p.nome === 'word/document.xml').dados);
  return { partes, corpo: lerCorpo(xml) };
}
