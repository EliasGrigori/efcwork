/* Vértice Docs · Documento (v0.6.136, 0.7.3f): Inserir › Gráfico e a aba Design do Gráfico, como no Word. O gráfico é o mesmo da
   Planilha (graficoPlano.js, desenhoGrafico.js e o XML c:chartSpace de graficosXlsx.js): a tabelinha de dados vira o gráfico do Word
   (word/charts/chartN.xml) com a pasta do Excel dentro (word/embeddings), para o Word e o LibreOffice abrirem e editarem os dados.
   Carrega só quando o documento tem gráfico ou ao inserir o 1º. */
import { construir } from '../planilha/graficoPlano.js';
import { dadosDaFaixa } from '../planilha/graficos.js';
import { xmlDoPlano, planoDoXml } from '../planilha/xlsx/graficosXlsx.js';
import { svgDoPlano, TEMA_CLARO } from '../planilha/desenhoGrafico.js';
import { ehCxXml, lerCx } from '../planilha/xlsx/cxXlsx.js'; import { svgDoCx } from '../planilha/desenhoCx.js'; /* v0.6.255 */
import { comNovoPartes, trechoNovo, fotoDoSvg } from './graficoNovoDoc.js';
import { criarZip } from '../planilha/xlsx/zip.js';

export const TIPOS_DOC = [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'], ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['dispersao', 'Dispersão (X Y)'], ['combinado', 'Colunas + Linha']];
const ABA = 'Planilha1';
const RELS = 'word/_rels/document.xml.rels';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const col = (i) => { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
/** número escrito do jeito brasileiro (1.234,5) ou do jeito do Excel (1234.5); o resto é texto */
export function numeroBr(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const t = String(v ?? '').trim();
  if (!t) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$|^-?\d+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  if (/^-?\d*\.\d+$/.test(t)) return Number(t);
  return null;
}

/** a tabelinha padrão (como a do Word ao inserir um gráfico) */
export const GRADE_PADRAO = [['', 'Série 1', 'Série 2', 'Série 3'], ['Categoria 1', '4,3', '2,4', '2'], ['Categoria 2', '2,5', '4,4', '2'], ['Categoria 3', '3,5', '1,8', '3'], ['Categoria 4', '4,5', '2,8', '5']];

/** a grade vira os dados do gráfico (a 1ª linha são os nomes das séries; a 1ª coluna, as categorias) */
export function dadosDaGrade(grade) {
  const g = grade.filter((l) => l.some((x) => String(x ?? '').trim() !== ''));
  const nC = Math.max(1, ...g.map((l) => l.length));
  const ler = (l, c) => { const x = (g[l] || [])[c]; const n = numeroBr(x); return n != null ? n : String(x ?? '').trim() || null; };
  const d = dadosDaFaixa({ l1: 0, l2: g.length - 1, c1: 0, c2: nC - 1 }, ler, (l, c) => String((g[l] || [])[c] ?? ''));
  return { d, nL: g.length, nC };
}
/** as referências do Excel de cada parte ('Planilha1'!$B$2:$B$5) */
function refsDe(d, nL) {
  const l0 = d.cab ? 2 : 1, l1 = nL;
  return { cat: d.temCat ? `${ABA}!$A$${l0}:$A$${l1}` : null, nome: d.series.map((s) => (d.cab ? `${ABA}!$${col(s.j)}$1` : null)), val: d.series.map((s) => `${ABA}!$${col(s.j)}$${l0}:$${col(s.j)}$${l1}`) };
}

/** g: { t, titulo, legenda ('baixo' | 'dir' | 'cima' | 'esq' | 'nao'), rotulos }; grade: a tabelinha. Devolve o XML c:chartSpace */
export function xmlDoGraficoDoc(g, grade) {
  const { d, nL } = dadosDaGrade(grade);
  const P = construir({ t: g.t || 'colunas', titulo: g.titulo || '', op: { legenda: g.legenda === 'nao' ? 'nao' : g.legenda === 'dir' ? 'dir' : 'baixo', rotulos: !!g.rotulos } }, d, refsDe(d, nL));
  if (!g.titulo) P.titulo = null;
  if (P.legenda && ['cima', 'esq'].includes(g.legenda)) P.legenda.pos = g.legenda === 'cima' ? 't' : 'l';
  let xml = xmlDoPlano(P, {});
  xml = xml.replace(/<c:extLst>[\s\S]*<\/c:extLst>(\s*<\/c:chartSpace>\s*)$/, '$1'); /* sem a extensão própria da Planilha: o gráfico é do Word */
  /* a pasta do Excel com os dados (o Word abre em "Editar Dados") */
  return xml.replace(/<\/c:chartSpace>\s*$/, '<c:externalData r:id="rId1"><c:autoUpdate val="0"/></c:externalData></c:chartSpace>');
}

/** a pasta do Excel (xlsx) com a tabelinha, em base64 */
export async function xlsxDaGrade(grade) {
  const linhas = grade.map((l, i) => `<row r="${i + 1}">${l.map((x, j) => {
    const r = `${col(j)}${i + 1}`, n = numeroBr(x);
    if (n != null) return `<c r="${r}"><v>${n}</v></c>`;
    return String(x ?? '') === '' ? '' : `<c r="${r}" t="inlineStr"><is><t xml:space="preserve">${esc(x)}</t></is></c>`;
  }).join('')}</row>`).join('');
  const arq = [
    { nome: '[Content_Types].xml', dados: CAB + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>' },
    { nome: '_rels/.rels', dados: CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS_R}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { nome: 'xl/workbook.xml', dados: CAB + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${NS_R}"><sheets><sheet name="${ABA}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { nome: 'xl/_rels/workbook.xml.rels', dados: CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS_R}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>` },
    { nome: 'xl/worksheets/sheet1.xml', dados: CAB + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${linhas}</sheetData></worksheet>` },
  ];
  const z = await criarZip(arq);
  let s = '';
  for (let i = 0; i < z.length; i += 0x8000) s += String.fromCharCode.apply(null, z.subarray(i, i + 0x8000));
  return btoa(s);
}

/** de volta: o XML do gráfico vira { g, grade } (os valores guardados no próprio gráfico, como o Word faz sem abrir o Excel) */
export function gradeDoXml(xml) {
  const r = planoDoXml(xml), P = r.plano;
  if (!P) return { g: { t: 'colunas' }, grade: GRADE_PADRAO.map((l) => [...l]) };
  const ser = P.grupos.flatMap((G) => G.series.map((S) => ({ G, S })));
  const cats = (ser[0] && (ser[0].S.cats.txt || (ser[0].S.cats.num || []).map(String))) || [];
  const n = Math.max(cats.length, ...ser.map(({ S }) => (S.vals.num || []).length));
  const grade = [['', ...ser.map(({ S }, i) => S.nome.txt || `Série ${i + 1}`)]];
  for (let i = 0; i < n; i++) grade.push([cats[i] ?? String(i + 1), ...ser.map(({ S }) => { const v = (S.vals.num || [])[i]; return v == null ? '' : String(v).replace('.', ','); })]);
  const G0 = P.grupos[0] || {};
  const t = P.grupos.length > 1 ? 'combinado' : { bar: G0.dir === 'bar' ? 'barras' : 'colunas', line: 'linha', area: 'area', pie: 'pizza', doughnut: 'rosca', scatter: 'dispersao' }[G0.tipo] || 'colunas';
  const leg = !P.legenda ? 'nao' : { r: 'dir', t: 'cima', l: 'esq' }[P.legenda.pos] || 'baixo';
  return { g: { t, titulo: (P.titulo && P.titulo.texto) || '', legenda: leg, rotulos: ser.some(({ S }) => S.rotulos && S.rotulos.val) }, grade };
}

const CACHE = new Map();
/** o desenho guardado (o mesmo gráfico no mesmo tamanho não é desenhado de novo a cada medida da folha) */
export function svgCache(xml, w, h) {
  let h1 = 5381, h2 = 52711; for (let i = 0; i < xml.length; i++) { const q = xml.charCodeAt(i); h1 = Math.imul(h1, 33) ^ q; h2 = Math.imul(h2, 31) + q | 0; } /* D-120 (v0.6.250): pelo tamanho e pelo fim, 120 virar 200 parecia o mesmo gráfico e a folha não mudava */
  const k = xml.length + ':' + h1 + ':' + h2 + ':' + Math.round(w) + 'x' + Math.round(h);
  if (!CACHE.has(k)) { if (CACHE.size > 60) CACHE.clear(); CACHE.set(k, svgDoXml(xml, w, h)); }
  return CACHE.get(k);
}
/** o desenho (SVG em texto) do XML do gráfico, no tamanho w × h (pt) */
export function svgDoXml(xml, w, h) {
  if (ehCxXml(xml)) { const r = lerCx(xml); return r.g ? svgDoCx(r.g, { w: w * 4 / 3, h: h * 4 / 3 }) : ''; } /* v0.6.255: Cascata, Funil... */
  const r = planoDoXml(xml);
  if (!r.plano) return '';
  return svgDoPlano(r.plano, { w: w * 4 / 3, h: h * 4 / 3, tema: TEMA_CLARO, rotulo: 'Gráfico' });
}

const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, v, campo = 'texto') => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, [campo]: v } : p)) : [...partes, { nome, [campo]: v }]);
/** o nome da parte do gráfico de um rId do documento */
export function parteDoGrafico(partes, rId) {
  const m = new RegExp(`<Relationship\\b[^>]*\\bId="${rId}"[^>]*\\bTarget="([^"]+)"`).exec(texto(partes, RELS)) || new RegExp(`<Relationship\\b[^>]*\\bTarget="([^"]+)"[^>]*\\bId="${rId}"`).exec(texto(partes, RELS));
  return m ? 'word/' + m[1].replace(/^\.\//, '').replace(/^\/word\//, '') : null;
}
/** grava (ou troca) o gráfico nas partes: chartN.xml, os rels dele, a pasta do Excel, o [Content_Types].xml e os rels do documento */
export function comGraficoPartes(partes, xml, xlsxB64, rIdAntigo = null) {
  let novas = partes, nomeGraf = rIdAntigo && parteDoGrafico(partes, rIdAntigo), rId = rIdAntigo;
  if (!nomeGraf) {
    const nomes = new Set(partes.map((p) => p.nome));
    let n = 1; while (nomes.has(`word/charts/chart${n}.xml`)) n++;
    nomeGraf = `word/charts/chart${n}.xml`;
    const rels = texto(novas, RELS) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
    const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
    let k = 1; while (ids.has('rIdGraf' + k)) k++;
    rId = 'rIdGraf' + k;
    novas = comParte(novas, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="${NS_R}/chart" Target="charts/chart${n}.xml"/></Relationships>`));
    let ct = texto(novas, '[Content_Types].xml');
    if (ct) {
      if (!ct.includes(`/word/charts/chart${n}.xml`)) ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/word/charts/chart${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>`);
      if (!/Extension="xlsx"/i.test(ct)) ct = ct.replace(/<\/Types>\s*$/, '<Default Extension="xlsx" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"/></Types>');
      novas = comParte(novas, '[Content_Types].xml', ct);
    }
  }
  if (rIdAntigo) { /* o gráfico mudou: a ligação ganha outro nome, para a tela desenhar de novo (a parte continua a mesma) */
    const rels = texto(novas, RELS), ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
    let k = 1; while (ids.has('rIdGraf' + k)) k++;
    novas = comParte(novas, RELS, rels.replace(new RegExp(`(<Relationship\\b[^>]*\\bId=")${rIdAntigo}"`), `$1rIdGraf${k}"`));
    rId = 'rIdGraf' + k;
  }
  const base = nomeGraf.replace(/^word\/charts\//, ''), relsGraf = `word/charts/_rels/${base}.rels`;
  const antigoXl = (/Target="\.\.\/embeddings\/([^"]+)"/.exec(texto(novas, relsGraf)) || [])[1];
  const nomeXl = antigoXl ? `word/embeddings/${antigoXl}` : `word/embeddings/Microsoft_Excel_Worksheet_${base.replace(/\.xml$/, '')}.xlsx`;
  novas = comParte(novas, nomeGraf, xml);
  novas = comParte(novas, nomeXl, xlsxB64, 'b64');
  novas = comParte(novas, relsGraf, CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS_R}/package" Target="../embeddings/${nomeXl.replace('word/embeddings/', '')}"/></Relationships>`);
  return { partes: novas, rId };
}
/** v0.6.255: o gráfico que vem da planilha: { partes, rId, novo, rImg }. novo: Cascata, Funil... (outra parte do Word e uma foto para quem não o conhece) */
export async function comGraficoDaPlanilha(partes, g, xlsxB64) {
  if (!ehCxXml(g.xml)) return comGraficoPartes(partes, g.xml, xlsxB64); const foto = await fotoDoSvg(svgDoXml(g.xml, g.w, g.h), g.w, g.h); return { ...comNovoPartes(partes, g.xml, xlsxB64, foto), novo: true };
}
/** o trecho do gráfico alinhado com o texto, como o Word grava */
export function trechoGrafico({ rId, cx, cy, id, novo, rImg }) {
  if (novo) return trechoNovo({ rId, rImg, cx, cy, id });
  return `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Gráfico ${id}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${NS_R}" r:id="${rId}"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
