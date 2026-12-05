/* Vértice Docs · Documento (prova 2, 02/12/2026): grava o modelo de volta em .docx.
   Parágrafo que não mudou sai com o XML original, letra por letra; parágrafo editado é montado de novo,
   com o formato original de cada trecho e as ilhas no mesmo lugar. Ilha de bloco (tabela, seção, campo) sai sempre igual. */
import { criarZip } from '../../planilha/xlsx/zip.js';
import { escapar } from './xmlBruto.js';
import { assinatura, juntar, chaveRev } from './lerDocx.js';

/* v0.6.132: tabulação, hífen não separável e hífen opcional são elementos próprios no Word */
const ELEMENTO = { '\t': '<w:tab/>', '\u2011': '<w:noBreakHyphen/>', '\u00AD': '<w:softHyphen/>' };
function trechoXml(t) {
  const del = t.rev && t.rev.t === 'del'; /* v0.6.145: o texto excluído vai em <w:delText> */
  return t.texto.split(/([\t\u2011\u00AD])/).filter(Boolean).map((pd) => '<w:r>' + t.rPr + (ELEMENTO[pd] || (del ? '<w:delText xml:space="preserve">' + escapar(pd) + '</w:delText>' : '<w:t xml:space="preserve">' + escapar(pd) + '</w:t>')) + '</w:r>').join('');
}
const at = (s) => escapar(String(s || '')).replace(/"/g, '&quot;');
/* v0.6.145 (0.7.5b): os trechos vizinhos da mesma alteração controlada saem dentro de um <w:ins> ou <w:del>, como o Word grava */
function itensXml(itens) {
  let out = '', aberto = '';
  for (const i of itens) {
    const k = i.tipo === 'texto' ? chaveRev(i.rev) : '';
    if (k !== aberto) { if (aberto) out += aberto.startsWith('del') ? '</w:del>' : '</w:ins>'; if (k) out += `<w:${i.rev.t} w:id="${at(i.rev.id)}" w:author="${at(i.rev.autor || 'Autor')}"${i.rev.data ? ` w:date="${at(i.rev.data)}"` : ''}>`; aberto = k; }
    out += i.tipo === 'texto' ? trechoXml(i) : i.bruto;
  }
  if (aberto) out += aberto.startsWith('del') ? '</w:del>' : '</w:ins>';
  return out;
}

export function paragrafoXml(p) {
  if (p.bruto && assinatura(p.pPr, p.itens) === p.assin) return p.bruto;
  return p.abre + p.pPr + itensXml(juntar(p.itens)) + '</w:p>';
}

export const corpoXml = (c) => c.antes + c.blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join('') + c.depois;

export async function gravarDocx(modelo) {
  const xml = corpoXml(modelo.corpo);
  const tem = modelo.partes.some((p) => p.nome === 'word/document.xml');
  const partes = modelo.partes.map((p) => (p.nome === 'word/document.xml' ? { nome: p.nome, dados: xml } : p));
  return criarZip(tem ? partes : [...partes, { nome: 'word/document.xml', dados: xml }]);
}
