/* EFCdocs — abrir um arquivo do Excel (.xlsx / .xlsm) como planilha do EFCdocs.
   - Lê as abas aos pedaços (uma aba de 200 MB não precisa caber inteira na memória).
   - Valores, fórmulas (com o último valor que o Excel calculou), estilos, larguras, alturas, ocultas,
     mescladas, congelar painéis, cor e abas ocultas, nomes definidos, tabelas (as fórmulas viram endereços).
   - Não vêm (e o relatório diz): macros, gráficos, tabelas dinâmicas (vêm os valores), imagens, controles,
     filtros, proteção. (v0.5.1: validação de dados, formatação condicional e comentários passam a vir.)
   - Linhas no fim que não mostram nada (fórmula copiada até a linha 1.048.576, só formatação ou ocultas com sobra)
     são cortadas, e o relatório diz onde. */
import { ehNomeDeModo, modosDoArquivo, retratosDaAba } from './modosXlsx.js'; /* v0.6.340 */
import { zipDoExcel } from './zipDoExcel.js';
import { lerExternos, lerIter } from './externosXlsx.js'; import { caixasDaPeca } from './caixaXlsx.js'; import { solverDosNomes } from './solverXlsx.js';
import { lerMinis } from '../minigraficos.js'; import { lerFotos, lerFundo } from '../fotoCelula.js'; import { figuraParaTexto } from './imagensXlsx.js'; /* v0.6.232 */
import { lerDinamicas } from './dinamicaXlsx.js'; import { lerCenarios, porTabelasDeDados } from './hipotesesXlsx.js'; /* v0.6.239 */ import { lerIntervalos, lerPasta } from '../protecao.js'; /* v0.6.240 */ import { descerNoTexto, moldeDe } from '../molde.js'; /* v0.6.241 */
import { lerZip } from './zip.js'; import { lerVista } from '../vistaXl.js'; /* v0.6.177 */
import { atributos, tags, tag, desescapar, textoRico } from './xml.js';
import { lerTema, lerEstilos, corDe, comEstiloProprio } from './estilos.js'; import { lerRico, rtNoTrecho } from '../ricoCelula.js';
import { RX_SO_DINAMICA, tirarPrefixos, trocarTabelas, porPrefixos } from './formulas.js';
import { chave, letraCol, lerChave, numCol, MAX_LIN, MAX_COL } from '../ref.js';
import { larguraDoDigito, pxDaLargura } from './larguraDigito.js';
import { lerColunas, lerGrupoDaLinha, lerResumoDosGrupos } from './colunasXlsx.js';
import { lerGuardada, deslocar, escrever, dependencias } from '../formula.js';
import { nomesLocais } from '../lambda.js';
import { IMPL } from '../funcoes.js';
import { lerValidacoes, lerCondicionais, lerComentarios, lerPessoas } from './extras.js';
import { lerGraficosAba, ligarRefsAoLivro } from './graficosXlsx.js'; import { colunaDoXlsx } from '../filtroCriterios.js'; import { extrasDaTabela } from './tabelasXlsx.js'; /* v0.6.39 (T0) */ import { lerSegmentacoes } from './segmentacaoXlsx.js'; /* v0.6.41 (S1) */
import { ligarCx, dimsDoCx } from './cxXlsx.js'; import { religarAoResumo } from '../cxLer.js'; import { faixaDoResumo } from '../graficos.js';
import { noCantoDaAbaDeGrafico } from './abaGraficoXlsx.js';
import { ligarFormaAoLivro } from './formasXlsx.js';
import { lerImpressaoAba, lerNomesImpressao, lerFigurasDoCR } from './impressaoXlsx.js';
import { idObjeto } from '../objetos.js';
import { urlSegura, linkDeArquivo } from '../inserir.js';
import { indiceEstilo, LARG_PADRAO, ALT_PADRAO, NOME_ABA_PADRAO } from '../modelo.js';
import { painelDoXml } from './painelXlsx.js';
const MOTIVO_NAO_LE = 'o Vértice Docs ainda não entende esta fórmula';
const RX_CEL = /^\s+r="([A-Z]{1,3})(\d+)"(?:\s+s="(\d+)")?(?:\s+t="(s|n|str|b|e)")?\s*$/;
const RX_SEMPRE_MATRIZ = /(^|[^\w])(FILTER|UNIQUE|SORT|SORTBY|SEQUENCE|RANDARRAY|TEXTSPLIT|VSTACK|HSTACK|TOCOL|TOROW|CHOOSECOLS|CHOOSEROWS|TAKE|DROP|EXPAND|WRAPCOLS|WRAPROWS)\(/i;

export const LIMITES = {
  tetoFormatadas: 20000, // v0.6.9.2: células vazias só com borda/cor de fundo, longe do último dado, que ainda ficam por aba
  folga: 1000, // linhas vazias (ou de fórmula que dá vazio) que ficam depois do último dado
  ocultas: 20000, // linhas ocultas com valores no fim: acima disso, cortadas
  guardaPendentes: 30000, // linhas "sem nada à vista" guardadas esperando para ver se vem dado depois
  celulasAba: 1500000, /* v0.6.261: eram 300 mil por aba e 800 mil na pasta */
  celulasTotal: 2500000,
};
/** Aparelho com pouca memória (menos de 4 GB) lê menos: planilha grande demais fecharia a página. */
export const limitesDoAparelho = () => (typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory < 4 ? { ...LIMITES, celulasAba: 500000, celulasTotal: 1000000 } : LIMITES);

const NS_REL = /^https?:\/\/[^ ]*\/relationships\//;

function caminho(base, alvo) {
  if (!alvo) return null;
  if (/^[a-z]+:\/\//i.test(alvo)) return null;
  if (alvo.startsWith('/')) return alvo.slice(1);
  const partes = base.split('/'); partes.pop();
  for (const p of alvo.split('/')) { if (p === '..') partes.pop(); else if (p !== '.') partes.push(p); }
  return partes.join('/');
}
const relsDe = (parte) => { const p = parte.split('/'); const n = p.pop(); return [...p, '_rels', n + '.rels'].join('/'); };
function lerRels(xml, parte) {
  const out = new Map();
  for (const r of tags(xml || '', 'Relationship')) out.set(r.a.Id, { tipo: (r.a.Type || '').replace(NS_REL, ''), alvo: r.a.TargetMode === 'External' ? null : caminho(parte, r.a.Target), externo: r.a.TargetMode === 'External', url: r.a.Target || '' });
  return out;
}

/** Formato de número é de data/hora? (para o sistema de datas 1904) */
const ehFormatoData = (nf) => !!nf && /[dmyhs]/i.test(nf.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '')) && !/^[#0.,%E+\-\s]*$/.test(nf);

const fmtN = (n) => n.toLocaleString('pt-BR');

/**
 * bytes do .xlsx → { conteudo, relatorio }.
 * aoProgresso({ fase, aba, i, n, linha }) é chamado de vez em quando.
 */
/** v0.6.6: o estilo da tabela do Excel (nome e listras), para voltar igual ao salvar. */
function estiloDaTabela(ts) {
  if (!ts || !ts.a) return null;
  const nome = String(ts.a.name || '');
  if (nome && !/^[\p{L}\p{N} _.-]{1,60}$/u.test(nome)) return null; /* v0.6.58: nome com acento (estilo próprio) também vale */
  const b = (k) => (ts.a[k] === '1' || ts.a[k] === 'true' ? 1 : 0);
  return { nome, pc: b('showFirstColumn'), uc: b('showLastColumn'), ll: b('showRowStripes'), lc: b('showColumnStripes') };
}
/** v0.6.6: <sheetFormatPr> → largura padrão das colunas em px (como o Excel: defaultColWidth em caracteres,
    ou baseColWidth + 5 px de margem, arredondado para múltiplo de 8; sem nada = 8 caracteres = 64 px). */
export function larguraPadraoDoExcel(a, d = 7) {
  const dw = a && a.defaultColWidth != null ? parseFloat(a.defaultColWidth) : NaN;
  if (Number.isFinite(dw) && dw > 0) return Math.max(8, Math.min(600, pxDaLargura(dw, d)));
  const bw = a && a.baseColWidth != null ? parseFloat(a.baseColWidth) : 8;
  const b = Number.isFinite(bw) && bw >= 0 ? bw : 8;
  return Math.max(8, Math.min(600, Math.ceil((b * d + 2 * Math.ceil(d / 4) + 1) / 8) * 8));
}
export async function lerXlsx(bytes, { nomeArquivo = 'planilha.xlsx', aoProgresso = () => {}, limites = limitesDoAparelho(), agora = new Date() } = {}) {
  const zip = zipDoExcel(lerZip(bytes)); /* v0.6.265: também o de outros programas (<x:c>, strict, aspas simples) */
  const rel = {
    arquivo: nomeArquivo, em: agora.toISOString(), bytes: bytes.length || bytes.byteLength || 0,
    abas: [], fora: [], avisos: [], semCalculo: 0, exemplosSemCalculo: [], comRef: 0, exemploRef: '', celulas: 0, formulas: 0,
    /* v0.5.1: o que veio de validação de dados, formatação condicional e comentários */
    extras: { validacoes: 0, listas: 0, condicionais: 0, notas: 0, conversas: 0, respostas: 0, abasComRegras: [], graficos: 0 },
  };
  const fora = new Map();
  const juntarFora = (item, qtd = 1, detalhe = '', volta = false) => { const x = fora.get(item) || { item, qtd: 0, detalhe }; x.qtd += qtd; if (detalhe && !x.detalhe) x.detalhe = detalhe; if (volta) x.volta = true; fora.set(item, x); };

  /* ---------- livro ---------- */
  const relsRaiz = lerRels(await zip.texto('_rels/.rels'), '');
  let pWb = 'xl/workbook.xml';
  for (const r of relsRaiz.values()) if (/officeDocument$/.test(r.tipo) && r.alvo) pWb = r.alvo;
  const wb = await zip.texto(pWb);
  const doApp = /<Application>\s*(?:Vértice Docs|EFC)/i.test((await zip.texto('docProps/app.xml').catch(() => '')) || ''); /* v0.6.328: escrito pelo próprio app */
  if (!wb) throw new Error('Este arquivo não parece ser do Excel (falta o workbook.xml).');
  const relsWb = lerRels(await zip.texto(relsDe(pWb)), pWb);
  let pSst = null, pEst = null, pTema = null;
  for (const r of relsWb.values()) {
    if (/sharedStrings$/.test(r.tipo)) pSst = r.alvo;
    else if (/styles$/.test(r.tipo)) pEst = r.alvo;
    else if (/theme$/.test(r.tipo)) pTema = r.alvo;
  }
  const ext = await lerExternos(zip, wb, relsWb, lerRels, relsDe), iter = lerIter(wb); /* v0.6.258 */
  const date1904 = /<workbookPr\b[^>]*date1904="(1|true)"/.test(wb);
  if (date1904) rel.avisos.push('O arquivo usa o sistema de datas de 1904 (Mac antigo): as datas foram convertidas para o sistema de 1900.');

  aoProgresso({ fase: 'textos' });
  const textos = [], ricos = new Map(); /* v0.6.310: os textos com pedaços de outra letra (o XML; a letra é lida depois do tema) */
  if (pSst) {
    const sx = await zip.texto(pSst);
    const rx = /<si>([\s\S]*?)<\/si>|<si\/>/g;
    let m;
    while ((m = rx.exec(sx))) { if (m[1] && m[1].indexOf('<r') >= 0 && /<r[\s>]/.test(m[1])) ricos.set(textos.length, m[1]); textos.push(m[1] ? textoRico(m[1]) : ''); }
  }
  const xmlTema = pTema ? await zip.texto(pTema) : null;
  const tema = lerTema(xmlTema);
  /* v0.6.5: fontes do tema (o texto das formas usa "+mn-lt" = a fonte do corpo) */
  const fontesTema = { menor: ((/<a:minorFont>\s*<a:latin typeface="([^"]*)"/.exec(xmlTema || '') || [])[1]) || 'Calibri', maior: ((/<a:majorFont>\s*<a:latin typeface="([^"]*)"/.exec(xmlTema || '') || [])[1]) || 'Calibri Light' };
  const xmlEst = pEst ? await zip.texto(pEst) : null; let pecaCx = null; if (xmlEst && xmlEst.includes('xfComplement')) { const r = [...relsWb.values()].find((q) => /FeaturePropertyBag$/.test(q.tipo || '')); pecaCx = r && r.alvo ? await zip.texto(r.alvo).catch(() => null) : null; } /* v0.6.333 */
  const est = lerEstilos(xmlEst, tema, caixasDaPeca(pecaCx));
  const digito = larguraDoDigito(est.fonteBase && est.fonteBase.nome, est.fonteBase && est.fonteBase.tam); /* v0.6.328 (D-317) */
  const corDaLetra = (a) => corDe(a, tema); for (const [k, x] of ricos) { const rt = lerRico(x, corDaLetra); if (rt) ricos.set(k, rt); else ricos.delete(k); }
  const pessoas = await lerPessoas(zip, relsWb);

  /* estilos do EFCdocs (sem repetição) e a ponte xf do Excel → índice do EFCdocs */
  let estilos = [{}];
  const ponte = est.xfs.map((e) => { const r = indiceEstilo(estilos, e); estilos = r.estilos; return r.s; });
  /* v0.6.14 (D-46): célula sem s="" usa o estilo 0 do arquivo (o "Normal"), que pode ter letra 10 ou "centralizado no meio" */
  const rtVa = (v, xf) => (est.va && est.va[+xf] && typeof v === 'string' && v ? rtNoTrecho(v, null, 0, v.length, est.xfs[+xf] || {}, (e) => ({ ...e, va: est.va[+xf] }), (est.fonteBase && est.fonteBase.nome) || 'Calibri') || undefined : undefined); /* v0.6.341 (L-210 d): a célula inteira em sobrescrito */
  const sDe = (xf) => (xf == null ? ponte[0] || 0 : ponte[+xf] || 0);
  const nfDe = (s) => (s ? estilos[s].nf : null);

  /* ---------- abas ---------- */
  const folhas = [];
  let idxFolha = -1;
  for (const s of tags(tag(wb, 'sheets')?.dentro || '', 'sheet')) {
    idxFolha++;
    const r = relsWb.get(s.a['r:id'] || s.a.id);
    if (!r || !r.alvo) continue;
    /* v0.6.18 (D-43): aba de gráfico (chartsheet) vem como aba com o gráfico e sem linhas de grade; volta como aba de gráfico */
    if (/chartsheet$/.test(r.tipo)) { folhas.push({ nome: s.a.name, parte: r.alvo, oculta: s.a.state === 'veryHidden' ? 'muito' : s.a.state === 'hidden', idx: idxFolha, grafico: true }); continue; }
    if (!/worksheet$/.test(r.tipo)) { juntarFora('Abas de outro tipo (macro antiga ou diálogo)', 1, s.a.name); continue; }
    folhas.push({ nome: s.a.name, parte: r.alvo, oculta: s.a.state === 'veryHidden' ? 'muito' : s.a.state === 'hidden', idx: idxFolha, sid: s.a.sheetId });
  }
  if (!folhas.length) throw new Error('O arquivo não tem nenhuma aba de planilha.');

  /* tabelas de todas as abas (as fórmulas de uma aba podem usar a tabela de outra) */
  const tabelas = new Map();
  for (const f of folhas) {
    f.rels = lerRels(await zip.texto(relsDe(f.parte)), f.parte);
    for (const r of f.rels.values()) {
      if (!/table$/.test(r.tipo) || !r.alvo) continue;
      const tx = await zip.texto(r.alvo);
      const t = tag(tx || '', 'table');
      if (!t || !t.a.ref) continue;
      const [a, b] = t.a.ref.split(':');
      const p1 = lerChave(a), p2 = lerChave(b || a);
      if (!p1 || !p2) continue;
      const cols = tags(t.dentro, 'tableColumn').map((c) => desescapar(c.a.name || ''));
      const nome = t.a.displayName || t.a.name;
      if (/<filterColumn\b/.test(t.dentro)) (f.filtros || (f.filtros = [])).push({ l1: p1.l + 1, l2: p2.l });
      /* v0.6.11 (D-24): critérios do filtro da tabela (data, cor, lista...) ficam guardados como vieram e voltam ao salvar */
      const fcx = {};
      for (const fc of tags((tag(t.dentro, 'autoFilter') || {}).dentro || '', 'filterColumn')) fcx[+fc.a.colId || 0] = fc.bruto.replace(/\scolId="[^"]*"/, '');
      tabelas.set(nome.toLowerCase(), {
        nome, aba: f.nome, l1: p1.l, c1: p1.c, l2: p2.l, c2: p2.c, cols, ...extrasDaTabela(t, est.dxfs),
        ...(Object.keys(fcx).length ? { fcx } : {}),
        cab: t.a.headerRowCount === '0' ? 0 : 1, tot: +(t.a.totalsRowCount || 0) > 0 || t.a.totalsRowShown === '1' && +(t.a.totalsRowCount || 0) > 0 ? 1 : 0,
        est: comEstiloProprio(estiloDaTabela(tag(t.dentro, 'tableStyleInfo')), est.tabProprias) || { sem: 1 }, // v0.6.8 (Grok): sem estilo no arquivo, volta sem estilo; v0.6.58 (D-17): estilo próprio leva as peças
      });
    }
  }
  let exemploTabela = null;
  const conv = (txt, aba, l) => {
    const sem = tirarPrefixos(txt);
    if (!tabelas.size || sem.indexOf('[') < 0 && !exemploTabela) return trocarTabelas(sem, tabelas, { aba, l });
    const r = trocarTabelas(sem, tabelas, { aba, l });
    if (!exemploTabela && r !== sem) {
      /* exemplo para o relatório: o primeiro Tabela[...] (com os colchetes de dentro) */
      for (const m of sem.matchAll(/[A-Za-z_\\À-ÿ][\wÀ-ÿ.]*\[/g)) {
        let prof = 0, k = m.index + m[0].length - 1;
        for (; k < sem.length; k++) { if (sem[k] === "'") { k++; continue; } if (sem[k] === '[') prof++; else if (sem[k] === ']' && --prof === 0) break; }
        const pedaco = sem.slice(m.index, k + 1);
        if (prof !== 0 || pedaco.length > 60 || /[\r\n]/.test(pedaco)) continue;
        const d = trocarTabelas(pedaco, tabelas, { aba, l });
        if (d !== pedaco && !/#REF!/.test(d)) { exemploTabela = `${pedaco} virou ${d}`; break; }
      }
    }
    return r;
  };

  /* partes que o EFCdocs não traz */
  const nomes = zip.nomes;
  const conta = (rx) => nomes.filter((n) => rx.test(n)).length;
  if (conta(/vbaProject\.bin$/i)) juntarFora('Macros (VBA)', 1, 'não rodam aqui; voltam iguais ao salvar como Excel (o arquivo sai como .xlsm)', true);
  const graficosDoResumo = []; /* v0.6.228: { aba, obj, alt, nomes } dos ligados a uma tabela dinâmica */
  const graficosLidos = []; // v0.6.0: { aba, o } para ligar os dados à aba certa no fim
  const paineisLidos = []; // v0.6.7: { aba, resto } das abas que eram Painel
  const formasLidas = []; // v0.6.5: formas (links e textos ligados apontam para o nome da aba até o fim)
  let grFora = 0;
  const nPartesGrafico = conta(/^xl\/charts\/chart\d+\.xml$/i);
  const nMidias = conta(/^xl\/media\/[^/]+$/i); /* v0.6.292: a pasta vazia não conta */
  let imgLidas = 0; const fundosLidos = new Set();
  const fotosCel = await lerFotos(zip, figuraParaTexto); imgLidas += new Set([...fotosCel.values()].map((f) => f.src)).size; /* v0.6.232: Map vm → foto */
  const minisFora = []; const linksLocais = []; // links de uma aba para outra, ligados no fim
  if (conta(/^xl\/(slicers|slicerCaches|timelines|timelineCaches)\//i)) {
    /* v0.6.13: conta cada segmentação e linha do tempo (uma parte pode ter várias) */
    let nSeg = 0; for (const n of nomes.filter((x) => /^xl\/(slicers|timelines)\/[^/]+\.xml$/i.test(x))) nSeg += (((await zip.texto(n)) || '').match(/<(?:\w+:)?(?:slicer|timeline)\s/g) || []).length;
    juntarFora('Segmentações de dados e linhas do tempo', nSeg || 1, 'não aparecem aqui; voltam iguais ao salvar como Excel', true);
  }
  /* v0.6.8: o nome dos botões de macro (para avisar também ao salvar) */
  const botoesMacro = [];
  for (const nv of nomes.filter((n) => /^xl\/drawings\/vmlDrawing\d*\.vml$/i.test(n))) {
    const x = (await zip.texto(nv)) || '';
    for (const m of x.matchAll(/<v:shape\b[\s\S]*?<\/v:shape>/g)) {
      if (!/ObjectType="Button"/i.test(m[0])) continue;
      const t = desescapar(((/<v:textbox[^>]*>([\s\S]*?)<\/v:textbox>/.exec(m[0]) || [])[1] || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      if (t && botoesMacro.length < 20 && !botoesMacro.includes(t)) botoesMacro.push(t.slice(0, 60));
    }
  }
  if (conta(/^xl\/ctrlProps\//i)) juntarFora('Botões e caixas de controle', conta(/^xl\/ctrlProps\//i), `${botoesMacro.length ? `(${botoesMacro.map((b) => '"' + b + '"').join(', ')}) ` : ''}não aparecem aqui; voltam iguais ao salvar como Excel`, true);
  if (botoesMacro.length) rel.botoesMacro = botoesMacro;
  if (conta(/vbaProject\.bin$/i)) rel.temMacros = true;
  if (conta(/^xl\/webextensions\//i)) juntarFora('Suplementos do Office', conta(/^xl\/webextensions\/webextension\d*\.xml$/i) || 1, 'voltam iguais ao salvar como Excel', true);
  if (conta(/^xl\/externalLinks\//i)) juntarFora('Vínculos com outros arquivos', conta(/^xl\/externalLinks\/externalLink\d*\.xml$/i), ext ? 'as contas usam os valores que o Excel guardou do outro arquivo; os vínculos voltam iguais ao salvar como Excel' : 'as fórmulas que usam outro arquivo mostram o último valor', !!ext);
  if (conta(/^xl\/(connections\.xml|queryTables\/)/i)) juntarFora('Consultas e conexões de dados (Power Query)', 1);

  /* nomes definidos */
  const nomesDef = {};
  let areasImpressao = 0;
  const defsSolver = {}; const defsFil = {}; const defsImp = {}; // v0.6.0: área e títulos de impressão por aba (índice da aba no livro)
  const defs = tags(tag(wb, 'definedNames')?.dentro || '', 'definedName');
  /* v0.6.14 (D-49): quantas vezes cada nome aparece (o mesmo nome em várias abas e no livro todo) */
  const vezes = new Map();
  for (const d of defs) { const k = (d.a.name || '').toLowerCase(); vezes.set(k, (vezes.get(k) || 0) + 1); }
  const defsModos = {}, modosLivro = modosDoArquivo(wb); /* v0.6.340 */
  for (const d of defs) {
    const n = d.a.name || '';
    if (/^_xlnm\./i.test(n)) {
      if (/_FilterDatabase$/i.test(n) && d.a.localSheetId != null) { const q = /!\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/.exec(desescapar(d.dentro).trim()); if (q) defsFil[+d.a.localSheetId] = `${q[1]}${q[2]}:${q[3]}${q[4]}`; } /* v0.6.331 */
      if (/Print_(Area|Titles)/i.test(n) && d.a.localSheetId != null) {
        const x = lerNomesImpressao(n, d.dentro);
        const k = +d.a.localSheetId;
        defsImp[k] = { ...(defsImp[k] || {}), ...x };
        if (x.varias) areasImpressao++;
      }
      continue;
    }
    if (/^_xlchart\./i.test(n)) { (zip.nomesCx || (zip.nomesCx = new Map())).set(n.toLowerCase(), d.dentro.trim()); continue; } /* v0.6.247 (D-117) */
    if (/^_xl/i.test(n)) continue;
    if (ehNomeDeModo(n)) { const m = /^Z_(.{36})_\.wvu\.(Rows|Cols)$/i.exec(n); if (m && d.a.localSheetId != null) { const k = +d.a.localSheetId, g = '{' + m[1].toUpperCase().replace(/_/g, '-') + '}', o = defsModos[k] || (defsModos[k] = {}); (o[g] || (o[g] = {}))[m[2].toLowerCase()] = desescapar(d.dentro).trim(); } continue; } /* v0.6.340: antes apareciam no Gerenciador de Nomes */
    if (/^solver_/i.test(n) && d.a.localSheetId != null) { const k = +d.a.localSheetId; (defsSolver[k] || (defsSolver[k] = {}))[n.slice(7).toLowerCase()] = desescapar(d.dentro).trim(); continue; } /* v0.6.335: o pedido do Solver guardado na aba */
    let ref = desescapar(d.dentro).trim();
    if (/\[\d+\]/.test(ref = ref.replace(/\[0\]!/g, '')) && !(ext && /\[\d+\][^!'\]]*'?!/.test(ref))) { juntarFora('Nomes que apontam para outro arquivo', 1); continue; }
    ref = conv(ref, null, 0);
    const k = n.toLowerCase();
    /* repetido: fica o do livro todo (sem localSheetId), que as outras abas usam; os de uma aba só vão para "Ficou de fora" */
    if (d.a.localSheetId != null && Number.isInteger(+d.a.localSheetId) && vezes.get(k) > 1) { nomesDef[k + '@#' + d.a.localSheetId] = { n, ref, locIdx: +d.a.localSheetId }; continue; } /* v0.6.292: repetido em várias abas: cada aba usa o dela */
    if (nomesDef[k]) {
      if (d.a.localSheetId == null && nomesDef[k].local) nomesDef[k] = { n, ref };
      else juntarFora('Nomes repetidos', 1, n);
      continue;
    }
    nomesDef[k] = { n, ref };
    if (d.a.localSheetId != null) nomesDef[k].local = true;
    /* v0.6.14 (D-49): nome que só vale numa aba (e só aparece uma vez) continua só daquela aba ao salvar
       (a conta não muda: o EFCdocs procura em todas) */
    if (d.a.localSheetId != null && Number.isInteger(+d.a.localSheetId) && vezes.get(k) === 1) nomesDef[k].locIdx = +d.a.localSheetId;
  }
  if (areasImpressao) juntarFora('Áreas de impressão com várias partes', areasImpressao, 'uma das partes não é uma faixa de células e ficou de fora');

  /* ---------- cada aba ---------- */
  const conteudo = { v: 1, ordem: [], abas: {}, estilos: null, nomes: nomesDef, seq: folhas.length + 1 };
  let totalCel = 0;
  const abasZero = [];
  const avisoFormula = (f, motivo) => { rel.semCalculo++; if (rel.exemplosSemCalculo.length < 5) rel.exemplosSemCalculo.push({ f: f.slice(0, 120), motivo }); };
  const funcaoOk = new Map();
  const checarFormula = (f) => {
    if (moldeDe(f)) return ''; /* v0.6.241: o molde só existe para fórmula que o app lê e calcula */
    if (funcaoOk.has(f)) return funcaoOk.get(f);
    let r = '';
    try {
      const arv = lerGuardada(f);
      const d = dependencias(arv);
      const locais = d.desconhecidas.length ? nomesLocais(arv) : null, desc = d.desconhecidas.filter((n) => !IMPL[n] && !nomesDef[n.toLowerCase()] && !vezes.has(n.toLowerCase()) && !locais.has(n.toLowerCase())); /* v0.6.238: nome com LAMBDA */
      if (desc.length) r = 'função ' + [...new Set(desc)].join(', ');
    } catch { r = MOTIVO_NAO_LE; }
    funcaoOk.set(f, r);
    if (funcaoOk.size > 50000) funcaoOk.clear();
    return r;
  };

  for (let fi = 0; fi < folhas.length; fi++) {
    const F = folhas[fi];
    const id = 'a' + (fi + 1);
    aoProgresso({ fase: 'aba', aba: F.nome, i: fi + 1, n: folhas.length, linha: 0 });
    const aba = { id, nome: F.nome, cel: {} }, tabelasTd = [];
    aba.org = F.parte; /* v0.6.13 (D-29): de que parte do original veio (para devolver ao salvar o que o app não edita) */
    if (F.oculta) aba.oculta = F.oculta; /* v0.6.49 (D-79): 'muito' = veryHidden do Excel (não aparece em Reexibir) */ if (F.grafico) { aba.grafico = 1; aba.semGrade = 1; rel.extras.abasGrafico = (rel.extras.abasGrafico || 0) + 1; }
    const ra = { nome: F.nome, celulas: 0, formulas: 0, linhas: 0, cortes: [] };
    let cab = '', resto = '', estado = 0, buf = '';
    let ultimaReal = -1;
    const pendentes = []; // linhas sem nada à vista (ou ocultas) esperando
    let contando = null; // { de, ate, comValor } linhas puladas por serem muitas
    let pararEm = null; // passou do limite de células
    const linhasDef = new Set(); // v0.6.4: linhas que o arquivo lista e não esconde (para zeroHeight)
    const masters = new Map(); // fórmula compartilhada: si → { f, l, c }
    const cobertos = new Map(); // linha → [[c1, c2]] área de matriz (os valores vêm da fórmula)
    let nCel = 0, nForm = 0, lMax = -1, cMax = -1;
    let zeroAltura = false;
    let ultimoAviso = 0;

    const gravarLinha = (L) => {
      if (pararEm != null) return;
      if (nCel + L.cells.length > limites.celulasAba || totalCel + L.cells.length > limites.celulasTotal) { pararEm = L.r; return; }
      for (const x of L.cells) {
        const k = x.k || chave(L.r, x.c);
        if (x.k && x.f == null) { /* v0.6.261: célula simples (valor e formato), o caso de quase todas */
          const v = x.v; if (v === undefined && !x.s) continue; aba.cel[k] = v === undefined ? { s: x.s } : x.s ? { v, s: x.s } : { v }; if (x.rt) aba.cel[k].rt = x.rt; nCel++; totalCel++; if (v !== undefined) { if (L.r > lMax) lMax = L.r; if (x.c > cMax) cMax = x.c; } continue;
        }
        const cel = {};
        if (x.v !== undefined) cel.v = x.v;
        if (x.f != null) {
          cel.f = x.f; if (x.fo && porPrefixos(x.f) !== x.fo) cel.fo = [x.fo, x.f]; if (x.da || (RX_SO_DINAMICA.test(x.f) && !x.excelNovo)) cel.da = 1; else cel.lg = 1; nForm++; // FILTRO, ÚNICO, CLASSIFICAR... só existem no Excel novo: sempre matriz dinâmica, mesmo se o arquivo (LibreOffice, etc.) não marcou
          const motivo = checarFormula(x.f);
          /* v0.6.9.1 (Elias): fórmula que já veio quebrada do Excel (#REF!: a referência foi apagada lá) não é "falta de cálculo" nossa */
          /* v0.6.9.2 (Grok, L-03): conta toda fórmula com #REF!, também as que o EFCdocs consegue ler (=SOMA(#REF!), =#REF!+1) */
          if (x.f.includes('#REF!')) { rel.comRef++; if (!rel.exemploRef) rel.exemploRef = x.f.slice(0, 120); }
          else if (motivo) avisoFormula(x.f, motivo);
          if (motivo === MOTIVO_NAO_LE && !cel.fo) cel.fo = [x.fo || x.f, x.f]; // v0.6.8: o EFCdocs não lê, mas veio do Excel: volta igual
        }
        if (x.rt && x.f == null) cel.rt = x.rt; if (x.s) cel.s = x.s; if (x.im) cel.im = x.im;
        if (cel.v === undefined && cel.f == null && !cel.s && !cel.im) continue;
        aba.cel[k] = cel;
        nCel++; totalCel++;
        if (cel.v !== undefined || cel.f != null) { if (L.r > lMax) lMax = L.r; if (x.c > cMax) cMax = x.c; }
      }
      /* v0.6.8 (Grok): altura escolhida à mão no Excel fica guardada mesmo igual à padrão (o Alt+Enter não pode mudar) */
      if (L.ht != null && (L.ht !== altDaAba() || L.mao)) { (aba.alt || (aba.alt = {}))[L.r] = L.ht; }
      if (L.semHt && !L.oculta && !altFixa()) { const cs = []; for (const x of L.cells) { const e = x.s ? estilos[x.s] : null, q = x.v !== undefined || x.f != null; if (q && ((e && (e.qb || e.rot || e.tam > 11)) || (typeof x.v === 'string' && x.v.includes('\n')))) cs.push(x.c); } if (cs.length) ((rel.semAlt ||= {})[aba.id] ||= []).push([L.r, cs]); } /* v0.6.302 (L-117): linha sem altura no arquivo: o Excel mede ao abrir; aqui, alturaTexto.js, depois de ler */
      if (L.oculta) { (aba.ocL || (aba.ocL = {}))[L.r] = 1; } lerGrupoDaLinha(aba, L); /* v0.6.37: grupo de linhas (Agrupar) */
      /* v0.6.14 (D-47): estilo da linha inteira (customFormat) */
      if (L.s) (aba.estL || (aba.estL = {}))[L.r] = L.s;
    };
    const soltarPendentes = () => {
      for (const L of pendentes) gravarLinha(L);
      pendentes.length = 0;
      if (contando) {
        ra.cortes.push(`linhas ${fmtN(contando.de + 1)} a ${fmtN(contando.ate + 1)}: eram ${fmtN(contando.ate - contando.de + 1)} linhas sem nada à vista (ocultas, vazias ou com fórmula que dá vazio) e não vieram`);
        contando = null;
      }
    };

    /* v0.6.6: altura padrão das linhas do arquivo (defaultRowHeight em pontos; sem ela, 15 pt = 20 px) */
    let altP = null, fixa = null; const altFixa = () => { if (fixa == null) { const sf = tag(cab, 'sheetFormatPr'); fixa = !!sf && (/^(1|true)$/.test(sf.a.customHeight || '') || /^(1|true)$/.test(sf.a.zeroHeight || '')); } return fixa; }; /* a padrão escolhida à mão: o Excel não mexe nas linhas; com o resto da aba escondido (zeroHeight), também não medimos: um teste antigo pede */
    const altDaAba = () => {
      if (altP == null) {
        const sf = tag(cab, 'sheetFormatPr');
        const dh = sf && sf.a.defaultRowHeight != null ? parseFloat(sf.a.defaultRowHeight) : 15;
        altP = Math.max(4, Math.min(545, Math.round((Number.isFinite(dh) && dh > 0 ? dh : 15) * 4 / 3)));
        aba.altP = altP;
      }
      return altP;
    };
    const linha = (atr, corpo) => {
      const a = atributos(atr);
      const r = (a.r ? +a.r : (linha.ult ?? -1) + 2) - 1;
      linha.ult = r;
      if (r >= MAX_LIN) return;
      const L = { r, cells: [], oculta: a.hidden === '1' || a.hidden === 'true', ht: null, s: a.customFormat === '1' ? sDe(a.s) : 0, niv: Math.min(7, +(a.outlineLevel || 0) || 0), fech: a.collapsed === '1' || a.collapsed === 'true', semHt: !a.ht };
      if (!L.oculta) linhasDef.add(r);
      /* v0.6.6: a linha guarda a altura dela quando é diferente da padrão do arquivo (aba.altP), como o Excel mostra */
      if (a.ht && (a.customHeight === '1' || a.customHeight === 'true')) { L.ht = Math.max(0, Math.round(parseFloat(a.ht) * 4 / 3)); L.mao = true; }
      else if (a.ht && Number.isFinite(parseFloat(a.ht)) && Math.abs(Math.round(parseFloat(a.ht) * 4 / 3) - altDaAba()) >= 1) L.ht = Math.round(parseFloat(a.ht) * 4 / 3);
      let temValor = false, temVisivel = false;
      if (corpo) {
        let cAuto = -1, ph = 0;
        for (;;) {
          /* v0.6.261: sem expressão regular na célula comum (r, s, t e <v>): é o laço que roda uma vez por célula */
          let i = corpo.indexOf('<c', ph); if (i < 0) break; const dep = corpo.charCodeAt(i + 2); if (dep !== 32 && dep !== 62 && dep !== 47 && dep !== 10 && dep !== 13 && dep !== 9) { ph = i + 2; continue; }
          const j = corpo.indexOf('>', i + 2); if (j < 0) break; const so = corpo.charCodeAt(j - 1) === 47, bruto = corpo.slice(i + 2, so ? j - 1 : j); let dentro = '';
          if (so) ph = j + 1; else { const k = corpo.indexOf('</c>', j); if (k < 0) break; dentro = corpo.slice(j + 1, k); ph = k + 4; }
          const mr = RX_CEL.exec(bruto); /* só r, s e t, nessa ordem */
          if (mr && !(cobertos.size && cobertos.has(r)) && (so || (dentro.startsWith('<v>') && dentro.endsWith('</v>')))) {
            const c = numCol(mr[1]), tv = mr[4]; cAuto = c; let v;
            let rt; if (!so && dentro.length > 7) { const t = dentro.slice(3, -4); if (tv === 's') { v = textos[+t] ?? ''; if (ricos.size) rt = ricos.get(+t); } else if (tv === undefined || tv === 'n') { const n = Number(t); v = Number.isFinite(n) ? n : desescapar(t); } else if (tv === 'str') v = desescapar(t); else if (tv === 'b') v = t === '1' || t === 'true'; else v = { e: desescapar(t).trim() }; } else if (!so) { if (tv === 's') v = textos[0] ?? ''; else if (tv === 'str') v = ''; else if (tv === 'b') v = false; else if (tv === 'e') v = { e: '' }; }
            const s = sDe(mr[3]); if (typeof v === 'number' && date1904 && ehFormatoData(nfDe(s))) v += 1462;
            if (v !== undefined && v !== '') { temValor = true; if (!L.oculta) temVisivel = true; }
            if (v !== undefined || s) L.cells.push({ k: +mr[2] === r + 1 ? mr[1] + mr[2] : undefined, c, s, v, rt: rt || (est.va ? rtVa(v, mr[3]) : undefined) }); continue;
          }
          const ca = atributos(bruto);
          let c;
          if (ca.r) { const p = /^([A-Z]+)/.exec(ca.r); c = p ? numCol(p[1]) : cAuto + 1; } else c = cAuto + 1;
          cAuto = c;
          if (c < 0) continue;
          const x = { c, s: sDe(ca.s) };
          /* valor */
          const vm = dentro.indexOf('<v') >= 0 ? /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(dentro) : null;
          const tv = ca.t || 'n';
          let v;
          if (tv === 'inlineStr') { const is = /<is>([\s\S]*?)<\/is>/.exec(dentro); v = is ? textoRico(is[1]) : undefined; if (is) x.rt = lerRico(is[1], corDaLetra) || undefined; /* v0.6.219: sem <is> a célula é vazia (antes virava texto "" e contava no CONT.VALORES) */ } else if (vm) {
            const t = vm[1];
            if (tv === 's') { v = textos[+t] ?? ''; if (ricos.size) x.rt = ricos.get(+t); }
            else if (tv === 'str') v = desescapar(t);
            else if (tv === 'b') v = t === '1' || t === 'true';
            else if (tv === 'e') v = { e: desescapar(t).trim() };
            else if (tv === 'd') { const d = Date.parse(/T/.test(t) && !/(?:Z|[+-]\d\d:?\d\d)$/i.test(t.trim()) ? t.trim() + 'Z' : t); /* v0.6.261 (D-144): sem fuso no arquivo é a hora escrita; antes saía com 3 horas a mais */ v = Number.isFinite(d) ? d / 86400000 + 25569 : desescapar(t); } else if (t !== '') { const n = Number(t); v = Number.isFinite(n) ? n : desescapar(t); }
          }
          if (typeof v === 'number' && date1904 && ehFormatoData(nfDe(x.s))) v += 1462;
          if (est.va && !x.rt) x.rt = rtVa(v, ca.s); /* v0.6.341 */
          /* fórmula */
          const fm = dentro.indexOf('<f') >= 0 ? /<f\b([^>]*?)(?:\/>|>([\s\S]*?)<\/f>)/.exec(dentro) : null;
          let f = null;
          if (fm) {
            const fa = atributos(fm[1]);
            const txt = fm[2] != null ? desescapar(fm[2]) : '';
            /* v0.6.8: a fórmula como veio (se o EFCdocs a escreveria diferente): volta igual ao salvar enquanto ninguém mexer nela */
            /* XLOOKUP, XMATCH, LET e LAMBDA podem dar um valor só: sem a marca de matriz no arquivo, ficam como fórmula comum */
            if (fa.t !== 'array' && !RX_SEMPRE_MATRIZ.test(txt)) x.excelNovo = 1;
            const guardaOriginal = (fc) => { if (fc !== txt) x.fo = txt; }; /* v0.6.221: também com Tabela[Coluna] (o gravar confere se ainda vale) */
            if (fa.t === 'shared') {
              if (txt) {
                f = conv(txt, F.nome, r);
                guardaOriginal(f);
                if (fa.si != null) masters.set(fa.si, { f, l: r, c, txt });
              } else {
                const ms = masters.get(fa.si);
                if (ms) {
                  try { if (c === ms.c) { if (ms.n === undefined) ms.n = escrever(lerGuardada(ms.f), 'en'); f = descerNoTexto(ms.n, r - ms.l); } if (f == null) f = escrever(deslocar(lerGuardada(ms.f), r - ms.l, c - ms.c), 'en'); } catch { f = ms.f; } /* v0.6.241: na mesma coluna, direto no texto */
                  if (ms.txt.indexOf('[') >= 0) x.fo = ms.txt; /* v0.6.221: a coluna calculada com Tabela[@Coluna]: o gravar confere linha a linha */
                }
              }
            } else if (fa.t === 'dataTable') {
              if (fa.ref) tabelasTd.push(fa); /* v0.6.239 */
            } else if (txt) {
              f = conv(txt, F.nome, r);
              guardaOriginal(f);
              if (fa.t === 'array') {
                x.da = 1;
                const [a1, b1] = (fa.ref || '').split(':');
                const p1 = lerChave(a1 || ''), p2 = lerChave(b1 || a1 || '');
                if (p1 && p2 && (p2.l > p1.l || p2.c > p1.c)) {
                  for (let ll = p1.l; ll <= Math.min(p2.l, p1.l + 100000); ll++) {
                    const lst = cobertos.get(ll) || [];
                    lst.push([p1.c, p2.c, ll === p1.l ? p1.c : -1]);
                    cobertos.set(ll, lst);
                  }
                }
              }
            }
          }
          /* célula dentro da área de uma matriz: o valor vem da fórmula */
          if (f == null) {
            const cob = cobertos.get(r);
            if (cob && cob.some(([c1, c2, ancora]) => c >= c1 && c <= c2 && c !== ancora)) {
              if (v !== undefined && v !== '') { temValor = true; temVisivel = temVisivel || !L.oculta; }
              v = undefined;
            }
          }
          if (ca.vm && f == null && fotosCel.has(+ca.vm)) { x.im = fotosCel.get(+ca.vm); v = undefined; temValor = true; if (!L.oculta) temVisivel = true; rel.extras.fotos = (rel.extras.fotos || 0) + 1; }
          if (f != null) x.f = f;
          if (v !== undefined) x.v = v;
          const mostra = v !== undefined && v !== '' && !(typeof v === 'string' && !v.trim() && f != null);
          if (mostra) { temValor = true; if (!L.oculta) temVisivel = true; }
          if (x.v !== undefined || x.f != null || x.s || x.im) L.cells.push(x);
        }
      }
      ra.linhas = r + 1;
      if (r - ultimoAviso > 20000) { ultimoAviso = r; aoProgresso({ fase: 'aba', aba: F.nome, i: fi + 1, n: folhas.length, linha: r + 1 }); }
      /* linha "de verdade": mostra algo */
      if (temVisivel) {
        soltarPendentes();
        gravarLinha(L);
        ultimaReal = r;
        return;
      }
      /* sem nada à vista: espera para ver se vem dado depois */
      L.temValor = temValor;
      if (!L.cells.length && L.ht == null && !L.oculta) return;
      if (contando) { contando.ate = r; if (temValor) contando.comValor++; return; }
      if (pendentes.length >= limites.guardaPendentes) { contando = { de: r, ate: r, comValor: temValor ? 1 : 0 }; return; }
      pendentes.push(L);
    };

    /* lê a aba aos pedaços */
    const processar = (fimArquivo) => {
      let p = 0;
      if (estado === 0) {
        const i = buf.indexOf('<sheetData');
        if (i < 0) { if (fimArquivo) { cab = buf; buf = ''; } return; }
        const j = buf.indexOf('>', i);
        if (j < 0) return;
        cab = buf.slice(0, i);
        if (buf[j - 1] === '/') { estado = 2; buf = buf.slice(j + 1); resto += buf; buf = ''; return; }
        estado = 1; p = j + 1;
      }
      if (estado === 1) {
        for (;;) {
          const i = buf.indexOf('<', p);
          if (i < 0) { p = buf.length; break; }
          if (buf.startsWith('<row', i)) {
            const j = buf.indexOf('>', i);
            if (j < 0) { p = i; break; }
            if (buf[j - 1] === '/') { linha(buf.slice(i + 4, j - 1), ''); p = j + 1; continue; }
            const k = buf.indexOf('</row>', j);
            if (k < 0) { p = i; break; }
            linha(buf.slice(i + 4, j), buf.slice(j + 1, k));
            p = k + 6;
            continue;
          }
          if (buf.startsWith('</sheetData', i)) { estado = 2; const j = buf.indexOf('>', i); p = j < 0 ? buf.length : j + 1; break; }
          const j = buf.indexOf('>', i);
          if (j < 0) { p = i; break; }
          p = j + 1;
        }
        buf = buf.slice(p);
        if (estado === 2) { resto += buf; buf = ''; }
        return;
      }
      resto += buf; buf = '';
    };
    const ok = await zip.pedacos(F.parte, (pedaco) => { buf += pedaco; processar(false); });
    if (!ok) { rel.avisos.push(`A aba "${F.nome}" está faltando dentro do arquivo.`); continue; }
    processar(true);
    altDaAba();

    /* ---------- cabeçalho: congelar, cor, colunas ---------- */
    const sp = tag(cab, 'sheetPr');
    if (sp) { const tc = tag(sp.dentro, 'tabColor'); if (tc) { const cor = corDe(tc.a, tema); if (cor) aba.cor = cor; } lerResumoDosGrupos(aba, tag(sp.dentro, 'outlinePr')); } /* v0.6.37 */
    const pane = tag(cab, 'pane');
    if (pane && /frozen/i.test(pane.a.state || '')) {
      const l = Math.round(+(pane.a.ySplit || 0)), c = Math.round(+(pane.a.xSplit || 0));
      if (l > 0 || c > 0) aba.cong = { l, c };
    } { const vx = lerVista(tag(cab, 'sheetView'), aba.cong); if (vx) aba.vistaXl = vx; const sv = tag(cab, 'sheetView'), sa = (sv && sv.a) || {}; if (/^(0|false)$/.test(sa.showGridLines || '')) aba.semGrade = 1; if (/^(0|false)$/.test(sa.showRowColHeaders || '')) aba.semCab = 1; if (/^(1|true)$/.test(sa.showFormulas || '')) aba.verF = 1; } /* v0.6.195 (R51): linhas de grade e títulos escondidos vão e voltam do Excel */ /* v0.6.177: onde a aba estava, a célula escolhida e o zoom */
    const sfp = tag(cab, 'sheetFormatPr');
    if (sfp && (sfp.a.zeroHeight === '1' || sfp.a.zeroHeight === 'true')) { zeroAltura = true; aba.zeroH = 1; }
    /* v0.6.6: largura padrão das colunas do arquivo (as colunas sem largura própria ficam como no Excel, ex.: 64 px) */
    aba.largP = larguraPadraoDoExcel(sfp && sfp.a, digito);
    const colsDef = tags(tag(cab, 'cols')?.dentro || '', 'col');

    /* ---------- fim da aba: o que fica das linhas pendentes ---------- */
    if (pendentes.length || contando) {
      const ocultasComValor = pendentes.filter((L) => L.temValor).length + (contando ? contando.comValor : 0);
      let ateLinha = ultimaReal + limites.folga;
      const ultPend = pendentes.length ? pendentes[pendentes.length - 1].r : ultimaReal;
      const ultOcultaValor = [...pendentes].reverse().find((L) => L.temValor);
      if (ocultasComValor && ocultasComValor <= limites.ocultas && !contando && ultOcultaValor) ateLinha = Math.max(ateLinha, ultOcultaValor.r);
      const ficam = pendentes.filter((L) => L.r <= ateLinha);
      for (const L of ficam) gravarLinha(L);
      const ultima = contando ? contando.ate : ultPend;
      if (ultima > ateLinha) {
        const ini = Math.max(ateLinha + 1, ficam.length ? ficam[ficam.length - 1].r + 1 : ateLinha + 1);
        ra.cortes.push(ocultasComValor > limites.ocultas
          ? `linhas ${fmtN(ini + 1)} a ${fmtN(ultima + 1)}: eram ${fmtN(ocultasComValor)} linhas ocultas com valores no fim da aba (sobra de cópia); não vieram`
          : `linhas ${fmtN(ini + 1)} a ${fmtN(ultima + 1)}: não mostravam nada (vazias, só com formatação ou com fórmula que dá vazio). Ficaram ${fmtN(limites.folga)} linhas de folga depois do último dado; se precisar de mais, copie a fórmula para baixo`);
      }
      pendentes.length = 0; contando = null;
    }
    if (pararEm != null) ra.cortes.push(`a aba passou de ${fmtN(limites.celulasAba)} células: parou na linha ${fmtN(pararEm + 1)}`);
    if (zeroAltura) {
      /* v0.6.4: com zeroHeight o Excel esconde toda linha que o arquivo não lista; todas as de baixo ficam escondidas */
      abasZero.push(F.nome);
      const fim = MAX_LIN - 1; /* v0.6.45 (D-70): até o fim, como o Excel (era até 1.000 depois da última; a grade agora não pesa) */
      let n = 0;
      for (let r = 0; r <= fim; r++) if (!linhasDef.has(r)) { (aba.ocL || (aba.ocL = {}))[r] = 1; n++; }
      void n;
    }

    /* células só com formatação muito à direita do último dado saem.
       v0.6.9.2 (Grok, D-08): a que tem borda ou cor de fundo VISÍVEL fica (até um teto por aba), senão a linha/cor some ao salvar. */
    { let vis = 0;
      for (const k of Object.keys(aba.cel)) {
        const x = aba.cel[k];
        if (x.v !== undefined || x.f != null || x.im) continue;
        const p = lerChave(k);
        if (!p || !(p.c > cMax + 2 || p.l > lMax + limites.folga)) continue;
        const e = x.s ? estilos[x.s] : null;
        const visivel = e && (e.fundo || (e.bd && Object.keys(e.bd).length));
        if (visivel && p.l <= lMax + limites.folga && vis < limites.tetoFormatadas) { vis++; continue; }
        delete aba.cel[k]; nCel--; totalCel--;
      }
    }

    /* colunas: largura, ocultas */
    const ultCol = Math.max(cMax + 50, 25);
    lerColunas(aba, colsDef, ultCol, sDe, digito);
    /* v0.6.0: configurar página (margens, papel, escala, títulos e área de impressão, cabeçalho e rodapé, quebras) */
    { const m = /<customSheetViews\b[\s\S]*?<\/customSheetViews>/.exec(resto); if (m) { resto = resto.replace(m[0], ''); /* D-333: o filtro e a página de um modo personalizado eram lidos como os da aba */ if (modosLivro.length) { const r = retratosDaAba(m[0], modosLivro, defsModos[F.idx] || {}, (x) => { const af = /<autoFilter\b([^>]*?)(?:\/>|>([\s\S]*?)<\/autoFilter>)/.exec(x), [a1, b1] = String(af && atributos(af[1]).ref || '').split(':'), p1 = a1 && lerChave(a1), p2 = b1 && lerChave(b1); if (!p1 || !p2) return null; const cr = {}, cx = {}; for (const fc of tags(af[2] || '', 'filterColumn')) { const col = p1.c + (+fc.a.colId || 0), k = colunaDoXlsx(fc.dentro, est.dxfs); if (k) cr[col] = k; else cx[col] = fc.bruto.replace(/\scolId="[^"]*"/, ''); } return { fil: { fx: `${a1}:${b1}`, cr, ...(Object.keys(cx).length ? { cx } : {}) } }; }); if (r) aba.modos = r; } } } /* v0.6.340 */
    if (defsSolver[F.idx]) { const q = solverDosNomes(defsSolver[F.idx]); if (q) aba.solver = q; } /* v0.6.335 */
    { const imp = lerImpressaoAba(cab, resto, defsImp[F.idx] || {}, doApp && !F.grafico); if (imp) { imgLidas += await lerFigurasDoCR(zip, F.rels, resto, imp, async (z, parte) => lerRels(await z.texto(relsDe(parte)), parte)); aba.imp = imp; } }
    { const pf = /<picture\b[^>]*r:id="([^"]+)"/.exec(resto), rf = pf && F.rels && F.rels.get(pf[1]); if (rf && rf.alvo) { const f = await lerFundo(zip, rf.alvo, figuraParaTexto); if (f) { aba.fig = f; fundosLidos.add(rf.alvo); } } } /* v0.6.292: plano de fundo da aba */
    /* v0.6.7: aba que era um Painel do EFCdocs (o JSON vai no extLst): volta como Painel depois de ler todas as abas */
    if (resto.indexOf('urn:efcdocs:painel') >= 0) paineisLidos.push({ aba, resto: resto.slice(resto.indexOf('<efc:painel>')) });
    /* v0.6.0: gráficos da aba */
    if (F.rels && [...F.rels.values()].some((r) => /drawing$/.test(r.tipo))) {
      const gr = await lerGraficosAba(zip, F.rels, aba, async (parte) => lerRels(await zip.texto(relsDe(parte)), parte), tema, fontesTema);
      if (F.grafico) gr.objs.forEach(noCantoDaAbaDeGrafico);
      for (const o of gr.objs) {
        if (o.tipo === 'imagem') { (aba.objs || (aba.objs = [])).push({ id: idObjeto(), ...o }); imgLidas++; continue; }
        /* v0.6.5: formas e grupos (painéis, setas, botões com link, caixas de texto) */
        if (o.tipo === 'forma') {
          const f = { ...o, id: idObjeto() };
          (aba.objs || (aba.objs = [])).push(f); formasLidas.push(f); if (!aba.sas) aba.sas = gr.fora.filter((x) => x.sa).map((x) => x.sa + '!'); if (f.sa) aba.sas.push(f.sa); /* v0.6.318: os SmartArts que aparecem (apagado aqui, não volta) e, com !, os que não aparecem (voltam sempre) */
          rel.extras.formas = (rel.extras.formas || 0) + 1;
          imgLidas += f.partes.filter((p) => p.g === 'img').length;
          continue;
        }
        graficosLidos.push({ aba, o }); rel.extras.graficos++;
      }
      for (const x of gr.fora) {
        if (x.gif) juntarFora('Imagens GIF animadas', 1, x.motivo);
        else if (x.imagem) juntarFora('Imagens', 1, x.motivo);
        else if (x.item) juntarFora(x.item, x.qtd || 1, x.motivo);
        else { juntarFora('Gráficos', 1, x.motivo); grFora += 1; }
      }
    }

    /* mescladas, e o que a aba tem que não vem */
    const mesc = [];
    for (const m of resto.matchAll(/<mergeCell ref="([^"]+)"/g)) {
      const [a1, b1] = m[1].split(':');
      const p1 = lerChave(a1), p2 = lerChave(b1 || a1);
      if (!p1 || !p2 || (p1.l === p2.l && p1.c === p2.c)) continue;
      if (p1.l > lMax + limites.folga) continue;
      mesc.push(m[1].toUpperCase());
    }
    if (mesc.length) aba.mesc = mesc;
    /* v0.5.1: validação de dados (listas suspensas), formatação condicional e comentários */
    if (resto.indexOf('dataValidation') >= 0) {
      const v = lerValidacoes(resto, conv, F.nome);
      if (v.val.length) { aba.val = v.val; rel.extras.validacoes += v.val.length; rel.extras.listas += v.val.filter((x) => x.t === 'list').length; }
      if (v.ignoradas) juntarFora('Validação de dados de tipo desconhecido', v.ignoradas);
    }
    if (resto.indexOf('onditionalFormatting') >= 0) {
      const cf = lerCondicionais(resto, est.dxfs || [], conv, F.nome, est.corFn);
      if (cf.regras.length) { aba.cf = cf.regras; const nb = cf.regras.filter((r) => r.t === 'dataBar').length; rel.extras.condicionais += cf.regras.length - nb; if (nb) rel.extras.barras = (rel.extras.barras || 0) + nb; }
      if (cf.fora.escalas) juntarFora('Escalas de cor (formatação condicional)', cf.fora.escalas, 'chegam numa versão próxima; as outras regras da aba vieram');
      if (cf.fora.barras) juntarFora('Barras de dados (formatação condicional)', cf.fora.barras, 'chegam numa versão próxima');
      if (cf.fora.icones) juntarFora('Conjuntos de ícones (formatação condicional)', cf.fora.icones, 'chegam numa versão próxima');
      if (cf.fora.periodo) juntarFora('Regras de datas (hoje, ontem, esta semana...)', cf.fora.periodo);
      if (cf.fora.outras) juntarFora('Regras de formatação condicional que o Vértice Docs não entende', cf.fora.outras);
    }
    if (aba.val || aba.cf) rel.extras.abasComRegras.push(F.nome);
    if (resto.indexOf('sparklineGroup') >= 0) { const mn = lerMinis(resto, F.nome, est.corFn); if (mn.n) { aba.mini = mn.mapa; rel.extras.minis = (rel.extras.minis || 0) + mn.n; for (const [k, nome] of mn.outras) minisFora.push({ aba, k, nome }); } } /* v0.6.231 */
    if (tabelasTd.length) { const n = porTabelasDeDados(aba, tabelasTd); if (n) rel.extras.tabelasDados = (rel.extras.tabelasDados || 0) + n; if (n < tabelasTd.length) juntarFora('Tabelas de dados (teste de hipóteses)', tabelasTd.length - n, 'vêm só os valores'); } if (resto.indexOf('<scenarios') >= 0) { const l = lerCenarios(resto); if (l.length) { aba.cen = l; rel.extras.cenarios = (rel.extras.cenarios || 0) + l.length; } } /* v0.6.239 */
    if (resto.indexOf('<protectedRanges') >= 0) { const l = lerIntervalos(resto); if (l.length) { aba.inter = l; rel.extras.intervalos = (rel.extras.intervalos || 0) + l.length; } } /* v0.6.240 */
    if (resto.indexOf('<cellWatch ') >= 0) { const l = tags(resto, 'cellWatch').map((q) => String(q.a.r || '').toUpperCase()).filter((k) => lerChave(k)).slice(0, 100); if (l.length) aba.insp = l; }
    if (F.rels) {
      const co = await lerComentarios(zip, F.rels, pessoas);
      if (Object.keys(co.com).length) { aba.com = co.com; rel.extras.notas += co.notas; rel.extras.conversas += co.conversas; rel.extras.respostas += co.respostas; }
    }
    /* v0.6.3: links das células (internet e e-mail já; os de dentro da planilha são ligados no fim, quando todas as abas existem) */
    { let perdidos = 0;
      for (const h of tags(resto, 'hyperlink')) {
        const ref = String(h.a.ref || '').toUpperCase().split(':');
        const p1 = lerChave(ref[0]), p2 = lerChave(ref[1] || ref[0]);
        if (!p1 || !p2) { perdidos++; continue; }
        const dica = h.a.tooltip ? String(h.a.tooltip).slice(0, 255) : undefined;
        let lk = null;
        if (h.a['r:id']) {
          const rr = F.rels && F.rels.get(h.a['r:id']);
          const u = rr && rr.externo ? urlSegura(rr.url) : '', l = h.a.location ? String(h.a.location).slice(0, 255) : '';
          if (rr && rr.externo && linkDeArquivo(rr.url)) lk = { t: 'f', u: rr.url, ...(l ? { l } : {}), ...(dica ? { d: dica } : {}) }; /* v0.6.292: o arquivo não abre daqui, mas o link fica e volta ao salvar */
          else if (u) lk = { t: 'u', u: l && !u.includes('#') ? u + '#' + l : u, ...(dica ? { d: dica } : {}) };
        } else if (h.a.location) {
          const loc = String(h.a.location).trim().replace(/^#/, ''), m = /^(?:'((?:[^']|'')+)'|([^'!]+))!\$?([A-Za-z]+)\$?(\d+)(?::.*)?$/.exec(loc) || /^()()\$?([A-Za-z]{1,3})\$?(\d+)(?::.*)?$/.exec(loc);
          if (m) linksLocais.push({ aba, p1, p2, nomeAba: (m[1] ? m[1].replace(/''/g, "'") : m[2] || F.nome).toLowerCase(), r: `${m[3].toUpperCase()}${m[4]}`, d: dica });
          else if (nomesDef[loc.toLowerCase()]) lk = { t: 'n', n: nomesDef[loc.toLowerCase()].n, ...(dica ? { d: dica } : {}) };
          else perdidos++;
          if (!lk) continue;
        }
        if (!lk) { perdidos++; continue; }
        for (let l = p1.l; l <= Math.min(p2.l, p1.l + 200); l++) for (let cc = p1.c; cc <= Math.min(p2.c, p1.c + 50); cc++) {
          const x = aba.cel[chave(l, cc)]; if (x) x.lk = { ...lk };
        }
        rel.extras.links = (rel.extras.links || 0) + 1;
      }
      if (perdidos) juntarFora('Links nas células', perdidos, 'o endereço não é seguro ou não existe; o texto vem');
    }
    /* v0.6.3: filtro automático (setas + critérios de lista) e aba protegida */
    const filtros = [...(F.filtros || [])];
    const af = /<autoFilter\b([^>]*?)(?:\/>|>([\s\S]*?)<\/autoFilter>)/.exec(resto);
    if (af) {
      const at = atributos(af[1]);
      const [a1, b1] = String(at.ref || '').split(':');
      const p1 = lerChave(a1), p2 = lerChave(b1 || a1);
      const colunas = tags(af[2] || '', 'filterColumn');
      if (p1 && p2 && p2.l > p1.l) {
        const cr = {}, cx = {};
        let naoEntram = 0;
        for (const fc of colunas) {
          const col = p1.c + (+fc.a.colId || 0);
          if (col >= p1.c && col <= p2.c) { const k = colunaDoXlsx(fc.dentro, est.dxfs); /* v0.6.24.3 e v0.6.292: lista, datas, cor, texto, número, 10 primeiros e média valem no app; o resto fica como veio */ if (k) { cr[col] = k; if (k.dg) cx[col] = fc.bruto.replace(/\scolId="[^"]*"/, ''); } else { naoEntram++; cx[col] = fc.bruto.replace(/\scolId="[^"]*"/, ''); } }
        }
        /* v0.6.11 (D-24): critério que o app não entende (data, cor, "maiores que") fica guardado em cx e volta ao salvar */
        aba.fil = { fx: `${chave(p1.l, p1.c)}:${chave(p2.l, p2.c)}`, cr, ...(Object.keys(cx).length ? { cx } : {}) };
        if (naoEntram) juntarFora('Filtros', naoEntram, 'critérios que o app não conhece (como o de ícone) ficam como vieram (as linhas continuam escondidas e o critério volta ao salvar); para mudar, use o filtro aqui');
      } else if (colunas.length) juntarFora('Filtros', 1, 'as linhas escondidas pelo filtro continuam escondidas; os botões de filtro não vêm');
      if (colunas.length && p1 && p2) filtros.push({ l1: p1.l + 1, l2: p2.l });
    }
    if (!filtros.length && !aba.fil && aba.ocL && defsFil[F.idx] && /<sheetPr\b[^>]*\bfilterMode="(1|true)"/.test(cab) && !/<autoFilter\b/.test(resto)) { const [p1, p2] = defsFil[F.idx].split(':').map(lerChave); if (p1 && p2) { aba.filA = defsFil[F.idx]; filtros.push({ l1: p1.l + 1, l2: p2.l }); } } /* v0.6.331: Filtro Avançado feito no Excel */
    if (filtros.length && aba.ocL) {
      for (const k of Object.keys(aba.ocL)) { const l = +k; if (filtros.some((x) => l >= x.l1 && l <= x.l2)) (aba.ocF || (aba.ocF = {}))[l] = 1; }
    }
    const protTag = /<sheetProtection\b([^>]*?)\/?>/.exec(resto);
    if (protTag) {
      const at = atributos(protTag[1]);
      if (at.sheet === '1' || at.sheet === 'true') {
        /* v0.6.4: guarda a senha e também as permissões finas (formatar células, inserir linhas...) para voltarem iguais */
        const guardados = {};
        for (const [k, v] of Object.entries(at)) if (k !== 'sheet' && /^[A-Za-z]+$/.test(k) && v !== '') guardados[k] = String(v);
        aba.prot = { a: guardados }; /* v0.6.14 (D-37): mesmo sem atributos, guarda que veio do Excel (assim não ganha objects/scenarios ao salvar) */
        rel.extras.protegidas = (rel.extras.protegidas || 0) + 1;
        (rel.extras.nomesProtegidas || (rel.extras.nomesProtegidas = [])).push(F.nome);
      }
    }

    if (nCel < 0) nCel = 0;
    ra.celulas = nCel; ra.formulas = nForm;
    rel.celulas += nCel; rel.formulas += nForm;
    rel.abas.push(ra);
    conteudo.ordem.push(id);
    conteudo.abas[id] = aba;
    for (const nm of Object.values(nomesDef)) if (nm.locIdx === F.idx) { nm.loc = id; delete nm.locIdx; }
  }
  for (const [k, nm] of Object.entries(nomesDef)) { if (k.includes('@#')) { delete nomesDef[k]; if (nm.loc) nomesDef[k.replace(/@#.*$/, '@' + nm.loc)] = nm; } delete nm.locIdx; delete nm.local; }

  if (abasZero.length) rel.avisos.push(`${abasZero.length === 1 ? `Na aba "${abasZero[0]}"` : `Nas abas ${abasZero.map((n) => `"${n}"`).join(', ')}`}, as linhas que o arquivo não lista ficavam escondidas no Excel; aqui continuam escondidas (Layout › Reexibir mostra de novo).`);
  if (tabelas.size) rel.avisos.push(`${tabelas.size === 1 ? 'A tabela' : `As ${tabelas.size} tabelas`} do Excel ${tabelas.size === 1 ? 'vem e volta' : 'vêm e voltam'} ao salvar como Excel; aqui, nas fórmulas, o nome da coluna virou o endereço${exemploTabela ? ` (por exemplo, ${exemploTabela})` : ''}. A conta é a mesma.`);

  /* tabelas: guarda onde ficavam (para INDIRECT("Tabela[Coluna]") nas listas suspensas) */
  if (tabelas.size) {
    const porNome = new Map(conteudo.ordem.map((id) => [conteudo.abas[id].nome.toLowerCase(), id]));
    const tb = {};
    for (const [k, t] of tabelas) { const id = porNome.get(String(t.aba).toLowerCase()); if (id) tb[k] = { nome: t.nome, aba: id, l1: t.l1, c1: t.c1, l2: t.l2, c2: t.c2, cols: t.cols, cab: t.cab, tot: t.tot, ...(t.est ? { est: t.est } : {}), ...(t.fcx ? { fcx: t.fcx } : {}), ...(t.fxc ? { fxc: t.fxc } : {}), ...(t.ord ? { ord: t.ord, ordRef: t.ordRef } : {}), ...(t.fil ? { fil: t.fil } : {}), ...(t.sf ? { sf: 1 } : {}) }; } /* v0.6.39 (T0); v0.6.40 (T2): fil e sf */
    if (Object.keys(tb).length) { conteudo.tabelas = tb; }
  }

  /* abas com nome repetido ou vazio (não deveria acontecer) */
  const vistos = new Set();
  conteudo.ordem.forEach((id, i) => {
    const a = conteudo.abas[id];
    /* v0.6.11 (D-22): o nome da aba fica EXATO como veio (o Excel aceita espaço no começo e no fim, e as fórmulas usam o nome exato) */
    let n = String(a.nome || ''); n = (n.trim() ? n : NOME_ABA_PADRAO(i + 1)).slice(0, 31);
    while (vistos.has(n.toLowerCase())) n = n.slice(0, 28) + ' ' + (i + 1);
    vistos.add(n.toLowerCase());
    a.nome = n;
  });
  if (conteudo.ordem.every((id) => conteudo.abas[id].oculta)) delete conteudo.abas[conteudo.ordem[0]].oculta;
  /* v0.6.292: a figura que é só a cara de um botão, controle ou objeto incorporado já foi contada com ele */
  let deControle = 0; for (const n of nomes.filter((x) => /^xl\/drawings\/_rels\/vmlDrawing[^/]*\.vml\.rels$/i.test(x))) { const s = new Set(); for (const r of lerRels(await zip.texto(n), n.replace('/_rels/', '/').replace(/\.rels$/, '')).values()) if (/\.(emf|wmf)$/i.test(r.alvo || '')) s.add(r.alvo); deControle += s.size; }
  imgLidas += fundosLidos.size + deControle;
  if (nMidias > imgLidas && !fora.has('Imagens')) juntarFora('Imagens', nMidias - imgLidas, 'figuras dentro de formas ou de gráficos não vêm');
  if (nPartesGrafico > graficosLidos.length + grFora) juntarFora('Gráficos', nPartesGrafico - graficosLidos.length - grFora, 'não estão presos a nenhuma aba');
  /* links de dentro da planilha: o nome da aba vira o id */
  {
    const porNomeL = new Map(conteudo.ordem.map((id) => [conteudo.abas[id].nome.toLowerCase(), id]));
    let sem = 0;
    for (const L of linksLocais) {
      const alvo = porNomeL.get(L.nomeAba);
      if (!alvo) { sem++; continue; }
      for (let l = L.p1.l; l <= Math.min(L.p2.l, L.p1.l + 200); l++) for (let cc = L.p1.c; cc <= Math.min(L.p2.c, L.p1.c + 50); cc++) {
        const x = L.aba.cel[chave(l, cc)]; if (x) x.lk = { t: 'a', a: alvo, r: L.r, ...(L.d ? { d: L.d } : {}) };
      }
      rel.extras.links = (rel.extras.links || 0) + 1;
    }
    if (sem) juntarFora('Links nas células', sem, 'levam a uma aba que não veio; o texto vem');
  }
  /* v0.6.231: minigráficos com os dados em outra aba */
  for (const { aba, k, nome } of minisFora) { const id = conteudo.ordem.find((q) => conteudo.abas[q].nome.toLowerCase() === nome.toLowerCase()); if (id) aba.mini[k].a = id; else { delete aba.mini[k]; juntarFora('Minigráficos', 1, 'usam uma aba que não veio'); } }
  /* gráficos: o nome da aba dos dados vira o id da aba */
  {
    const porNome = new Map(conteudo.ordem.map((id) => [conteudo.abas[id].nome.toLowerCase(), id]));
    const avisosG = new Set();
    let soGuardado = 0;
    for (const { aba, o } of graficosLidos) {
      const { nomeAbaDados, avisos, alt, ...resto } = o; void nomeAbaDados;
      for (const a of avisos || []) avisosG.add(a);
      if (o.g.t === 'cx') {
        /* v0.6.18 (D-44): gráfico novo do Excel: as fórmulas passam a apontar para o id da aba */
        const g = { ...o.g, cx: { ...o.g.cx } };
        soGuardado += ligarCx(g, (nome) => porNome.get(String(nome).toLowerCase()) || null, aba.id);
        (aba.objs || (aba.objs = [])).push({ id: idObjeto(), ...resto, g }); rel.extras.graficosCx = (rel.extras.graficosCx || 0) + 1;
        continue;
      }
      if (o.g.t === 'excel') {
        /* v0.6.1: gráfico do Excel com a formatação toda; as referências passam a apontar para o id da aba */
        const g = { ...o.g };
        soGuardado += ligarRefsAoLivro(g, (nome) => porNome.get(String(nome).toLowerCase()) || null, aba.id, (n) => { const k = String(n).toLowerCase(); return Object.keys(conteudo.nomes || {}).some((q) => q === k || q.startsWith(k + '@#')); });
        (aba.objs || (aba.objs = [])).push({ id: idObjeto(), ...resto, g });
        continue;
      }
      const idAba = o.g.dados.aba ? (conteudo.abas[o.g.dados.aba] ? o.g.dados.aba : porNome.get(String(o.g.dados.aba).toLowerCase())) : null;
      if (o.g.dados.aba && !idAba) { juntarFora('Gráficos', 1, 'os dados estão numa aba que não veio'); rel.extras.graficos--; continue; }
      const obj = { id: idObjeto(), ...resto, g: { ...o.g, dados: { ...o.g.dados, aba: idAba && idAba !== aba.id ? idAba : '' } } };
      (aba.objs || (aba.objs = [])).push(obj); if (alt) graficosDoResumo.push({ aba, obj, alt, idDe: (nome) => porNome.get(String(nome).toLowerCase()) || null });
    }
    if (soGuardado) rel.avisos.push(`Em ${soGuardado === 1 ? 'uma série de gráfico' : `${soGuardado} séries de gráfico`}, os dados vêm de outro arquivo ou de uma aba que não veio: o gráfico mostra os números que o Excel guardou.`);
    for (const a of avisosG) rel.avisos.push(`Gráficos: ${a}.`);
    /* v0.6.5: formas: o nome da aba dos links vira o id; e tudo do desenho na ordem do Excel (o de cima por último) */
    let linksSemAba = 0;
    for (const f of formasLidas) {
      ligarFormaAoLivro(f, (nome) => porNome.get(String(nome).toLowerCase()) || null);
      linksSemAba += f.partes.filter((p) => p.link && p.link.abaNome).length;
    }
    if (linksSemAba) juntarFora('Links de formas', linksSemAba, 'levam a uma aba que não veio');
    for (const id of conteudo.ordem) {
      const A = conteudo.abas[id];
      if (!A.objs || !A.objs.some((o) => o.ordem != null)) continue;
      A.objs = A.objs.map((o, i) => ({ o, i })).sort((a, b) => (a.o.ordem ?? 1e9) - (b.o.ordem ?? 1e9) || a.i - b.i).map(({ o }) => { const { ordem, ...resto } = o; void ordem; return resto; });
    }
  }
  conteudo.estilos = estilos;
  if (est.fonteBase && est.fonteBase.nome) conteudo.fonteBase = est.fonteBase.nome;
  if (est.fonteBase && est.fonteBase.tam && est.fonteBase.tam !== 11) conteudo.tamBase = est.fonteBase.tam; /* v0.6.14 (D-48) */
  /* v0.6.5: o tema do arquivo volta igual ao salvar (cores e estilos das formas e dos gráficos do Excel dependem dele) */
  if (xmlTema && xmlTema.length < 120000 && /<(\w+:)?theme\b/.test(xmlTema)) conteudo.temaXml = xmlTema.replace(/^\s*<\?xml[^>]*\?>\s*/, '');
  { const pp = lerPasta(wb); if (pp) { conteudo.protPasta = pp; rel.extras.pastaProtegida = true; } } /* v0.6.240 */
  if (modosLivro.length) { const usados = modosLivro.filter((m) => conteudo.ordem.some((id) => conteudo.abas[id].modos && conteudo.abas[id].modos[m.id])).map(({ sid, ...m }) => { const k = folhas.findIndex((f) => String(f.sid) === String(sid)); return { ...m, aba: 'a' + (Math.max(0, k) + 1) }; }); if (usados.length) conteudo.modos = usados; }
  if (ext) { conteudo.vinc = ext.vinc; if (Object.keys(ext.fora).length) conteudo.fora = ext.fora; } if (iter) conteudo.iter = iter; if (/<calcPr\b[^>]*calcMode="manual"/.test(wb)) conteudo.calcMan = true; if (est.estCel && est.estCel.length) conteudo.estCel = est.estCel; /* v0.6.333 */
  conteudo.calcExcel = true; // até a primeira mudança, as fórmulas começam com o último valor do Excel (abre rápido)
  /* v0.6.7: abas que eram Painel do EFCdocs voltam como Painel (as formas, gráficos e células feitos para o Excel saem) */
  if (paineisLidos.length) {
    const porNomeP = new Map(conteudo.ordem.map((id) => [conteudo.abas[id].nome.toLowerCase(), id]));
    let n = 0;
    for (const { aba, resto } of paineisLidos) {
      const pn = painelDoXml(resto, (nome) => porNomeP.get(String(nome).toLowerCase()) || null);
      if (!pn) continue;
      aba.painel = pn; aba.cel = {}; delete aba.objs; n++;
    }
    if (n) rel.avisos.push(n === 1 ? 'A aba de Painel feita no Vértice Docs voltou como Painel.' : `${n} abas de Painel feitas no Vértice Docs voltaram como Painel.`);
  }
  /* v0.6.227 (PD-05): a tabela dinâmica do Excel aparece no painel de campos; a que não dá para mudar aqui continua guardada */
  let segsDin = new Map(), temposDin = new Map();
  if (conta(/^xl\/pivotTables\//i)) {
    let d; try { d = await lerDinamicas(zip, folhas, relsWb, conteudo, lerRels, relsDe, pEst ? await zip.texto(pEst) : ''); } catch { d = { total: conta(/^xl\/pivotTables\/pivotTable\d+\.xml$/i), editaveis: 0, motivos: new Map() }; }
    segsDin = d.segs || segsDin; temposDin = d.tempos || temposDin;
    if (d.editaveis) rel.avisos.push(d.editaveis === 1 ? 'A tabela dinâmica do Excel aparece com o painel de campos. Enquanto você não mexer nela, volta igual ao salvar.' : `${d.editaveis} tabelas dinâmicas do Excel aparecem com o painel de campos. Enquanto você não mexer nelas, voltam iguais ao salvar.`);
    if (d.total > d.editaveis) juntarFora('Tabelas dinâmicas', d.total - d.editaveis, `aqui vêm só os valores${d.motivos.size ? ` (${[...d.motivos.keys()].join('; ')})` : ''}; ao salvar como Excel elas voltam e se atualizam ao abrir`, true);
  }
  /* a tabela dinâmica não abriu no painel (ou está com outro desenho): o gráfico dela vira o do arquivo, preso às células */
  for (const { aba, obj, alt, idDe } of graficosDoResumo) { const q = faixaDoResumo(conteudo.abas[obj.g.dados.aba] || aba, obj.g.dados.fx); if (!(q && q.f)) { ligarRefsAoLivro(alt, idDe, aba.id); aba.objs = (aba.objs || []).map((o) => (o.id === obj.id ? { ...o, g: alt } : o)); } }
  for (const A of Object.values(conteudo.abas)) for (const o of A.objs || []) if (o.g && o.g.t === 'cx' && o.g.cx) religarAoResumo(conteudo.abas, A, dimsDoCx(o.g.cx)); /* v0.6.285 */
  await lerSegmentacoes(zip, folhas, relsWb, conteudo, lerRels, relsDe, fora, segsDin, temposDin); /* v0.6.41 (S1): segmentações de tabela; v0.6.228: e de tabela dinâmica */
  rel.fora = [...fora.values()];
  conteudo.importado = rel; { const at = +((/<(?:\w+:)?workbookView\b[^>]*\sactiveTab="(\d+)"/.exec(wb) || [])[1] || 0), f = at && folhas.find((x) => x.idx === at || x.i === at), id = f && (f.id || conteudo.ordem[at]); if (id && conteudo.abas[id] && !conteudo.abas[id].oculta) { rel.ativa = id; if (/<Application>Vértice Docs</.test((await zip.texto('docProps/app.xml')) || '')) rel.daqui = 1; } } /* o arquivo salvo aqui e reaberto aqui continua abrindo na primeira aba (um teste antigo pede); no Excel ele abre na aba certa */ /* v0.6.302: abre na aba em que o Excel estava */
  aoProgresso({ fase: 'pronto' });
  void letraCol;
  return { conteudo, relatorio: rel };
}
