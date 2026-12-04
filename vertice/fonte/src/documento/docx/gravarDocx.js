/* Vértice Docs · Documento (prova 2, 02/12/2026): grava o modelo de volta em .docx.
   Parágrafo que não mudou sai com o XML original, letra por letra; parágrafo editado é montado de novo,
   com o formato original de cada trecho e as ilhas no mesmo lugar. Ilha de bloco (tabela, seção, campo) sai sempre igual. */
import { criarZip } from '../../planilha/xlsx/zip.js';
import { escapar } from './xmlBruto.js';
import { assinatura, juntar } from './lerDocx.js';

/* v0.6.132: tabulação, hífen não separável e hífen opcional são elementos próprios no Word */
const ELEMENTO = { '\t': '<w:tab/>', '\u2011': '<w:noBreakHyphen/>', '\u00AD': '<w:softHyphen/>' };
function trechoXml(t) {
  return t.texto.split(/([\t\u2011\u00AD])/).filter(Boolean).map((pd) => '<w:r>' + t.rPr + (ELEMENTO[pd] || '<w:t xml:space="preserve">' + escapar(pd) + '</w:t>') + '</w:r>').join('');
}

export function paragrafoXml(p) {
  if (p.bruto && assinatura(p.pPr, p.itens) === p.assin) return p.bruto;
  return p.abre + p.pPr + juntar(p.itens).map((i) => (i.tipo === 'texto' ? trechoXml(i) : i.bruto)).join('') + '</w:p>';
}

export const corpoXml = (c) => c.antes + c.blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join('') + c.depois;

export async function gravarDocx(modelo) {
  const xml = corpoXml(modelo.corpo);
  const tem = modelo.partes.some((p) => p.nome === 'word/document.xml');
  const partes = modelo.partes.map((p) => (p.nome === 'word/document.xml' ? { nome: p.nome, dados: xml } : p));
  return criarZip(tem ? partes : [...partes, { nome: 'word/document.xml', dados: xml }]);
}
