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
const abre = (t, r) => `<w:${t} w:id="${at(r.id)}" w:author="${at(r.autor || 'Autor')}"${r.data ? ` w:date="${at(r.data)}"` : ''}>`, fecha = (k) => (k.startsWith('del') ? '</w:del>' + (k.split('|').length > 4 ? '</w:ins>' : '') : '</w:ins>');
function itensXml(itens) {
  let out = '', aberto = '';
  for (const i of itens) {
    const k = i.tipo === 'texto' ? chaveRev(i.rev) : '';
    if (k !== aberto) { if (aberto) out += fecha(aberto); if (k) out += (i.rev.ins ? abre('ins', i.rev.ins) : '') + abre(i.rev.t, i.rev); aberto = k; }
    out += i.tipo === 'texto' ? trechoXml(i) : i.bruto;
  }
  if (aberto) out += fecha(aberto);
  return out;
}

export function paragrafoXml(p) {
  if (p.bruto && assinatura(p.pPr, p.itens) === p.assin) return p.bruto;
  return p.abre + p.pPr + itensXml(juntar(p.itens)) + '</w:p>';
}

export const corpoXml = (c) => c.antes + c.blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join('') + c.depois;

/* v0.6.168 (0.8.0d): a tinta que ficou sem uso (o desfazer e a borracha deixam a versão de antes nas partes) não vai para o arquivo */
export function semTintaSolta(partes, xml) {
  const txt = (p) => (typeof p.texto === 'string' ? p.texto : typeof p.dados === 'string' ? p.dados : null);
  const com = (p, v) => (typeof p.texto === 'string' ? { ...p, texto: v } : { ...p, dados: v });
  const rp = partes.find((p) => p.nome === 'word/_rels/document.xml.rels');
  if (!rp || txt(rp) == null) return partes;
  const usados = new Set([...xml.matchAll(/r:(?:id|embed)="([^"]+)"/g)].map((m) => m[1])), fora = new Set();
  const rels = txt(rp).replace(/<Relationship\b[^>]*\/>/g, (r) => { const id = (/\bId="([^"]+)"/.exec(r) || [])[1], t = (/\bTarget="([^"]+)"/.exec(r) || [])[1] || ''; if (/^(ink\/ink\d+\.xml|media\/tinta\d+\.png)$/.test(t) && !usados.has(id)) { fora.add('word/' + t); return ''; } return r; });
  if (!fora.size) return partes;
  return partes.filter((p) => !fora.has(p.nome)).map((p) => (p === rp ? com(p, rels) : p.nome === '[Content_Types].xml' && txt(p) != null ? com(p, txt(p).replace(/<Override PartName="\/(word\/ink\/ink\d+\.xml)"[^>]*\/>/g, (m, n) => (fora.has(n) ? '' : m))) : p));
}
export async function gravarDocx(modelo) {
  const xml = corpoXml(modelo.corpo);
  const tem = modelo.partes.some((p) => p.nome === 'word/document.xml');
  const partes = semTintaSolta(modelo.partes, xml).map((p) => (p.nome === 'word/document.xml' ? { nome: p.nome, dados: xml } : p));
  return criarZip(tem ? partes : [...partes, { nome: 'word/document.xml', dados: xml }]);
}
