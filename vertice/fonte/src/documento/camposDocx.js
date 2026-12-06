/* Vértice Docs · Documento (v0.6.149): os Campos do Cwork no Word, como já existem na planilha (pedido do Cwork de 05/12, seção 0).
   - Marcar: cada campo é um Controle de Conteúdo do Word (w:sdt de texto) com a marca (w:tag) igual ao nome da planilha:
     coleta.os ↔ efc_coleta_os; coluna da lista amostras[].data ↔ efc_amostras_data. O título (w:alias) é o rótulo em português.
     O Word do computador mostra e guarda o campo do mesmo jeito.
   - Lista (amostras, participantes): a linha da tabela (ou o parágrafo) que tem um campo da lista vira a linha que se repete:
     sai uma linha por amostra. No Word a tabela cresce; não há "capacidade" como na planilha.
   - Preencher nunca mexe no documento-modelo: devolve um conteúdo novo, em memória. Vale no corpo, no cabeçalho e no rodapé.
   - Uma folha por análise: as folhas preenchidas vão uma depois da outra, cada uma começando numa página nova.
   Parte sem tela (testada no node). */
import { EFD, ROTULOS, ROTULOS_COLUNA } from '../ponte/ponte.js';
import { corpoXml } from './docx/gravarDocx.js';
import { lerCorpo } from './docx/lerDocx.js';
import { escapar } from './docx/xmlBruto.js';

const RX_COLUNA = /^([a-z]+)\[\]\.([a-z]+)$/;
const TIPO_COLUNA = { n: 'numero', qtd: 'numero', data: 'data', hora: 'hora' };
export const nomeDoCampo = (ch) => EFD.nomeExcel(ch);
export const tipoDoCampo = (ch) => EFD.CAMPOS[ch] || TIPO_COLUNA[(RX_COLUNA.exec(ch) || [])[2]] || 'texto';
export function rotuloDoCampo(ch) {
  const m = RX_COLUNA.exec(ch);
  return (m ? `${ROTULOS[m[1] + '[]'] || m[1]} · ${ROTULOS_COLUNA[m[2]] || m[2]}` : ROTULOS[ch] || ch).slice(0, 60);
}
const des = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const at = (s) => escapar(String(s)).replace(/"/g, '&quot;');

/** as partes que podem ter campos além do corpo: cabeçalhos e rodapés */
const ehCabRod = (nome) => /^word\/(header|footer)\d*\.xml$/.test(nome);

/* ---------- achar ---------- */
const RX_SDT_TAG = /<w:sdtPr>(?:(?!<\/w:sdtPr>)[\s\S])*?<w:tag w:val="(efc_[^"]*)"\/>/g;
/** as marcas efc_ de um pedaço de XML (sem as da etiqueta, efc_et_) */
const marcasDe = (xml) => [...String(xml || '').matchAll(RX_SDT_TAG)].map((m) => des(m[1])).filter((n) => !/^efc_et_/i.test(n));

/** o XML inteiro que tem campos: o corpo e os cabeçalhos e rodapés. [{ nome, xml }] */
export function xmlsDoConteudo(c) {
  return [{ nome: 'word/document.xml', xml: corpoXml(c.corpo) }, ...c.partes.filter((p) => ehCabRod(p.nome) && p.texto != null).map((p) => ({ nome: p.nome, xml: p.texto }))];
}

/** Os campos marcados no Word: { campos: [{ chave, nome, rotulo, tipo, lista?, col?, n }], fora: [nomes efc_ que não são campo] }.
    Na ordem do dicionário; o mesmo campo pode estar em vários lugares (n = quantos). */
export function camposDoDocx(c) {
  const conta = new Map(), fora = new Set();
  for (const { xml } of xmlsDoConteudo(c)) for (const nome of marcasDe(xml)) {
    const ch = EFD.chaveDe(nome);
    if (!ch) { fora.add(nome); continue; }
    conta.set(ch, (conta.get(ch) || 0) + 1);
  }
  const ordem = [];
  for (const ch of Object.keys(EFD.CAMPOS)) {
    if (EFD.CAMPOS[ch] !== 'lista') { if (conta.has(ch)) ordem.push(ch); } else for (const col of EFD.COLUNAS[ch]) if (conta.has(ch + '.' + col)) ordem.push(ch + '.' + col);
  }
  const campos = [...new Set(ordem)].map((ch) => { const m = RX_COLUNA.exec(ch); return { chave: ch, nome: nomeDoCampo(ch), rotulo: rotuloDoCampo(ch), tipo: tipoDoCampo(ch), n: conta.get(ch), ...(m ? { lista: m[1] + '[]', col: m[2] } : {}) }; });
  return { campos: campos.slice(0, EFD.CAMPOS_MAX), fora: [...fora].sort(), excesso: Math.max(0, campos.length - EFD.CAMPOS_MAX) };
}
/** O que vai em ficha.pub.campos (o Cwork lê isto para saber o que mandar), igual ao da planilha. */
export const camposParaPub = (campos) => campos.map((x) => ({ chave: x.chave, rotulo: x.rotulo, tipo: x.tipo }));

/* ---------- marcar ---------- */
let seq = 0;
const novoId = () => String(1000000 + Math.floor(Math.random() * 800000000) + (seq++ % 997));
/** o rPr sem a cor cinza do "clique aqui" e sem o estilo de espaço reservado */
const rPrLimpo = (rPr) => String(rPr || '').replace(/<w:color w:val="808080"\/>/g, '').replace(/<w:rStyle w:val="(?:PlaceholderText|TextodoEspaoReservado)"\/>/g, '').replace(/<w:rPr><\/w:rPr>/g, '');
const comCinza = (rPr) => { const r = rPrLimpo(rPr); return r ? r.replace('</w:rPr>', '<w:color w:val="808080"/></w:rPr>') : '<w:rPr><w:color w:val="808080"/></w:rPr>'; };
/** o texto que aparece no campo vazio (como o espaço reservado do Word): [Rótulo] */
export const textoVazio = (ch) => '[' + rotuloDoCampo(ch) + ']';
/** O Controle de Conteúdo de um campo, para pôr dentro do parágrafo. rPr: a letra do texto em volta (o campo preenchido fica igual). */
export function campoXml(ch, rPr = '') {
  const r = rPrLimpo(rPr);
  return `<w:sdt><w:sdtPr>${r}<w:alias w:val="${at(rotuloDoCampo(ch))}"/><w:tag w:val="${at(nomeDoCampo(ch))}"/><w:id w:val="${novoId()}"/><w:showingPlcHdr/><w:text/></w:sdtPr>` +
    `<w:sdtContent><w:r>${comCinza(r)}<w:t xml:space="preserve">${escapar(textoVazio(ch))}</w:t></w:r></w:sdtContent></w:sdt>`;
}
/** a marca (chave) de um controle: '' quando não é campo do Cwork */
export function chaveDoControle(bruto) {
  const m = /^<w:sdt>\s*<w:sdtPr>(?:(?!<\/w:sdtPr>)[\s\S])*?<w:tag w:val="(efc_[^"]*)"\/>/.exec(String(bruto || ''));
  return m && !/^efc_et_/i.test(m[1]) ? EFD.chaveDe(des(m[1])) : '';
}

/* ---------- preencher ---------- */
const dataBr = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v)); return m ? `${m[3]}/${m[2]}/${m[1]}` : String(v); };
/** o texto que entra no Word: data no jeito do Brasil, número com vírgula */
export function textoDoValor(tipo, v) {
  if (v == null || v === '') return '';
  if (tipo === 'numero') return typeof v === 'number' ? v.toLocaleString('pt-BR') : String(v);
  if (tipo === 'data') return dataBr(v);
  return String(v);
}
/** os runs de um texto (as quebras de linha viram <w:br/>, a tabulação <w:tab/>) */
function runsDe(texto, rPr) {
  const partes = String(texto).split('\n');
  return '<w:r>' + rPr + partes.map((p, i) => (i ? '<w:br/>' : '') + p.split('\t').map((q, j) => (j ? '<w:tab/>' : '') + (q ? `<w:t xml:space="preserve">${escapar(q)}</w:t>` : '')).join('')).join('') + '</w:r>';
}
/** troca o que está dentro de um controle pelo valor (ou pelo vazio de verdade, quando não veio valor) */
function sdtComValor(sdt, texto) {
  const pr = /<w:sdtPr>[\s\S]*?<\/w:sdtPr>/.exec(sdt)[0];
  const dentro = (/<w:sdtContent>([\s\S]*)<\/w:sdtContent>/.exec(sdt) || [])[1] || '';
  const rPr0 = (/<w:r\b[^>]*>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(dentro) || [])[1] || (/<w:sdtPr>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(pr) || [])[1] || '';
  const rPr = rPrLimpo(rPr0);
  const pr2 = pr.replace(/<w:showingPlcHdr\/>/, '');
  let novo;
  if (/^\s*<w:tc\b/.test(dentro) || /^\s*<w:tr\b/.test(dentro)) novo = dentro; /* campo em volta da célula ou da linha inteira (raro): fica como está */
  else if (/<w:p\b/.test(dentro)) { /* campo em volta de parágrafos: o valor vai no 1º parágrafo, com o formato dele */
    const p = /<w:p\b[^>]*>(?:\s*<w:pPr>[\s\S]*?<\/w:pPr>)?/.exec(dentro);
    novo = (p ? p[0] : '<w:p>') + (texto ? runsDe(texto, rPr) : '') + '</w:p>';
  } else novo = texto ? runsDe(texto, rPr) : `<w:r>${rPr}</w:r>`;
  return `<w:sdt>${pr2}<w:sdtContent>${novo}</w:sdtContent></w:sdt>`;
}
/* acha cada <w:sdt> de campo (do de dentro para fora não é preciso: campo não leva campo) e troca pelo que f devolver */
function trocarCampos(xml, f) {
  const out = [], abre = /<w:sdt>/g;
  let i = 0, m;
  while ((m = abre.exec(xml))) {
    const ini = m.index, r2 = /<w:sdt>|<\/w:sdt>/g;
    let fundo = 0, fim = -1, k;
    r2.lastIndex = ini;
    while ((k = r2.exec(xml))) { if (k[0] === '<w:sdt>') fundo++; else if (!--fundo) { fim = k.index + 8; break; } }
    if (fim < 0) break;
    const sdt = xml.slice(ini, fim), ch = chaveDoControle(sdt), novo = ch ? f(ch, sdt) : null;
    if (novo != null) { out.push(xml.slice(i, ini), novo); i = fim; abre.lastIndex = fim; }
  }
  out.push(xml.slice(i));
  return out.join('');
}
/* a unidade que se repete numa lista: a linha da tabela (w:tr) que tem o campo; fora de tabela, o parágrafo */
const RX_TR = /<w:tr\b(?:(?!<w:tr\b)[\s\S])*?<\/w:tr>/g;
const listasDe = (pedaco) => [...new Set(marcasDe(pedaco).map((n) => (RX_COLUNA.exec(EFD.chaveDe(n)) || [])[1]).filter(Boolean).map((l) => l + '[]'))];
/* repete o bloco uma vez por linha da lista (no mínimo uma, vazia) */
function repetir(bloco, dados) {
  const ls = listasDe(bloco).filter((l) => l in dados);
  if (!ls.length) return bloco;
  const lista = ls[0], linhas = Array.isArray(dados[lista]) ? dados[lista] : [];
  let saida = '';
  for (let i = 0; i < Math.max(1, linhas.length); i++) saida += trocarCampos(bloco, (ch, sdt) => { const m = RX_COLUNA.exec(ch); return m && m[1] + '[]' === lista ? sdtComValor(sdt, textoDoValor(tipoDoCampo(ch), linhas[i] ? linhas[i][m[2]] : '')) : null; });
  return saida;
}
/** preenche um pedaço de XML (corpo, cabeçalho ou rodapé) com os dados de uma folha */
export function preencherXml(xml, dados) {
  /* 1º as listas (a linha da tabela, ou o parágrafo fora de tabela, se repete); depois os campos simples */
  const comLinhas = xml.replace(RX_TR, (tr) => repetir(tr, dados));
  const comParagrafos = comLinhas.replace(/<w:tbl>[\s\S]*?<\/w:tbl>|(<w:p\b(?:(?!<w:p\b)[\s\S])*?<\/w:p>)/g, (bloco, p) => (p ? repetir(p, dados) : bloco));
  return trocarCampos(comParagrafos, (ch, sdt) => (RX_COLUNA.test(ch) || !(ch in dados) ? null : sdtComValor(sdt, textoDoValor(tipoDoCampo(ch), dados[ch]))));
}

/** Uma cópia do documento com os dados de uma folha. O original não muda. */
export function preencherDocx(c, dados) {
  const corpo = lerCorpo(preencherXml(corpoXml(c.corpo), dados));
  const partes = c.partes.map((p) => (ehCabRod(p.nome) && p.texto != null && /<w:tag w:val="efc_/.test(p.texto) ? { nome: p.nome, texto: preencherXml(p.texto, dados) } : p));
  return { ...c, corpo, partes, versoes: undefined };
}

/* ---------- juntar as folhas ---------- */
const QUEBRA = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
/** ids novos nos controles e nos indicadores de uma folha (o Word não gosta de id repetido) */
function idsNovos(xml, k) {
  if (!k) return xml;
  return xml.replace(/(<w:sdtPr>(?:(?!<\/w:sdtPr>)[\s\S])*?<w:id w:val=")(-?\d+)(")/g, (m, a, n, b) => a + novoId() + b)
    .replace(/(<w:bookmark(?:Start|End)\b[^>]*?w:id=")(\d+)(")/g, (m, a, n, b) => a + (Number(n) + k * 100000) + b);
}
/** Junta as cópias preenchidas num documento só: uma folha depois da outra, cada uma numa página nova (a seção do fim fica a da última). */
export function juntarFolhas(lista) {
  if (lista.length <= 1) return lista[0];
  const base = lista[0], blocos = [];
  lista.forEach((c, k) => {
    const corpo = k ? lerCorpo(idsNovos(corpoXml(c.corpo), k)) : c.corpo;
    let bs = corpo.blocos;
    const ultimo = k === lista.length - 1;
    if (!ultimo) bs = bs.filter((b) => !(b.tipo !== 'p' && b.nome === 'w:sectPr'));
    blocos.push(...bs);
    if (!ultimo) blocos.push(lerCorpo('<w:document><w:body>' + QUEBRA + '</w:body></w:document>').blocos[0]);
  });
  return { ...base, corpo: { ...base.corpo, blocos } };
}

/* ---------- o pedido do Cwork ---------- */
/**
 * Confere um pedido do Cwork contra o documento do Word e devolve as folhas (dados de cada uma, já com as cópias).
 * Igual ao da planilha (campos.js, conferirPedido), menos a capacidade: no Word a linha da lista se repete quantas vezes precisar.
 * Erros do contrato: sem-documento, revisao-mudou, campo-desconhecido, nao-cabe.
 */
export const FOLHAS_MAX = 50;
export function conferirPedidoDocx(item, { c, revAtual } = {}) {
  if (!c) return { erro: 'sem-documento', detalhe: 'Este documento não está neste aparelho.' };
  const forma = EFD.pedido({ v: 1, pid: item.pid, docId: item.docId, de: item.de, copias: item.copias, criadoEm: String(item.criadoEm || '').replace(/\.\d+Z$/, '.000Z'), dados: item.dados, ...(item.folhas != null ? { folhas: item.folhas } : {}) });
  if (forma.length) return { erro: 'campo-desconhecido', detalhe: 'O pedido não segue o combinado: ' + forma.join('; ') };
  if (typeof item.rev === 'number' && revAtual != null && item.rev !== revAtual) return { erro: 'revisao-mudou', detalhe: `O Cwork pediu a versão ${item.rev}, mas a versão compartilhada daqui é a ${revAtual}. Compartilhe de novo.` };
  const { campos } = camposDoDocx(c), marcados = new Set(campos.map((x) => x.lista || x.chave));
  let bases = item.folhas && item.folhas.length ? item.folhas.map((f) => ({ ...item.dados, ...f })) : [item.dados];
  if (item.soMarcados) bases = bases.map((d) => Object.fromEntries(Object.entries(d).filter(([k]) => marcados.has(k))));
  const faltam = [...new Set(bases.flatMap((d) => Object.keys(d)))].filter((k) => !marcados.has(k));
  if (faltam.length) return { erro: 'campo-desconhecido', detalhe: 'O documento não tem campo marcado para: ' + faltam.map((k) => ROTULOS[k] || k).join(', ') + '.' };
  const total = bases.length * item.copias;
  if (total > FOLHAS_MAX) return { erro: 'nao-cabe', detalhe: `Daria ${total} folhas; o limite é ${FOLHAS_MAX} por pedido.` };
  const todas = [];
  for (let k = 0; k < item.copias; k++) todas.push(...bases);
  return { folhas: todas };
}
/** O documento preenchido inteiro (todas as folhas) e o título de cada folha. Devolve { erro, detalhe } ou { conteudo, folhas, titulos, campos }. */
export function documentoDoPedido(item, c, revAtual) {
  const r = conferirPedidoDocx(item, { c, revAtual });
  if (r.erro) return r;
  const copias = r.folhas.map((d) => preencherDocx(c, d));
  return { conteudo: juntarFolhas(copias), folhas: r.folhas.length, titulos: r.folhas.map((d) => [d['grupo.material'], d['grupo.analise']].filter(Boolean).join(' · ')), campos: camposDoDocx(c).campos.length };
}
/** "Preencher e imprimir" a partir do resumo do envio: vale só o que o documento tem marcado. */
export function pedidoDoResumoDocx(resumo, c) {
  const marcados = new Set(camposDoDocx(c).campos.map((x) => x.lista || x.chave)), dados = {};
  for (const [k, v] of Object.entries(resumo.dados || {})) if (marcados.has(k) && k in EFD.CAMPOS) dados[k] = v;
  return { local: true, pid: 'plocal00', docId: resumo.docId, de: 'efcwork', copias: 1, criadoEm: new Date().toISOString(), dados, titulo: resumo.titulo || '' };
}
