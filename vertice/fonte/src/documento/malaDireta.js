/* Vértice Docs · Documento (v0.6.162 a v0.6.164, 0.7.9): Correspondências › Mala Direta, como no Word. Parte sem tela (testada no node).
   Os destinatários (lista nova, Planilha do Vértice, .xlsx ou .csv) ficam no documento (conteudo.mala); os campos vão no texto
   como os do Word (MERGEFIELD, ADDRESSBLOCK, GREETINGLINE e as Regras ASK, FILLIN, IF, MERGEREC, MERGESEQ, NEXT, NEXTIF, SET,
   SKIPIF). Visualizar troca só o resultado dos campos; Concluir e Mesclar monta um documento com uma carta por registro
   (cada uma numa seção que começa em folha nova, como o Word). */
import { filhos, escapar, desescapar } from './docx/xmlBruto.js';
import { formatarData, formatarNumero } from './camposWord.js';

/* ---------- destinatários ---------- */
export const COLUNAS_WORD = ['Tratamento', 'Nome', 'Sobrenome', 'Empresa', 'Endereço 1', 'Endereço 2', 'Cidade', 'Estado', 'CEP', 'País', 'Telefone', 'Email'];
export const malaVazia = () => ({ tipo: 'cartas', fonte: null, campos: [], linhas: [], fora: [], filtro: [], ordem: [], registro: 1, ver: false, realcar: false, mapa: {} });
const limpo = (v) => (v == null ? '' : String(v));
/** a lista de um CSV (separador ; , ou tab, aspas do Excel; a primeira linha são os nomes das colunas) */
export function lerCsv(texto, cabecalho = true) {
  const t = String(texto || '').replace(/^\uFEFF/, '');
  const primeira = t.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].map((s) => [s, primeira.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const linhas = []; let lin = [], cel = '', aspas = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (aspas) { if (ch === '"' && t[i + 1] === '"') { cel += '"'; i++; } else if (ch === '"') aspas = false; else cel += ch; continue; }
    if (ch === '"' && cel === '') aspas = true;
    else if (ch === sep) { lin.push(cel); cel = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; lin.push(cel); linhas.push(lin); lin = []; cel = ''; }
    else cel += ch;
  }
  if (cel !== '' || lin.length) { lin.push(cel); linhas.push(lin); }
  return tabelaDe(linhas.filter((l) => l.some((x) => x.trim() !== '')), cabecalho);
}
/** linhas (a primeira com os nomes, se cabecalho) => { campos, linhas } com nomes únicos e sem colunas vazias no fim */
export function tabelaDe(grade, cabecalho = true) {
  const largura = grade.reduce((m, l) => Math.max(m, l.length), 0);
  let nomes = cabecalho && grade.length ? grade[0].map((x) => limpo(x).trim()) : [];
  nomes = Array.from({ length: largura }, (_, i) => nomes[i] || (cabecalho ? 'Coluna ' + (i + 1) : 'Campo ' + (i + 1)));
  const vistos = new Map();
  nomes = nomes.map((n) => { const k = n.toLowerCase(), q = vistos.get(k) || 0; vistos.set(k, q + 1); return q ? `${n} ${q + 1}` : n; });
  const linhas = grade.slice(cabecalho ? 1 : 0).map((l) => Array.from({ length: largura }, (_, i) => limpo(l[i])));
  return { campos: nomes, linhas };
}
/** a aba de uma Planilha do Vértice (cel: { A1: { v } }) como tabela */
export function tabelaDaAba(aba, cabecalho = true) {
  const grade = [];
  for (const [k, c] of Object.entries((aba && aba.cel) || {})) {
    const m = /^([A-Z]+)(\d+)$/.exec(k); if (!m || !c) continue;
    const col = [...m[1]].reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0) - 1, lin = Number(m[2]) - 1;
    const v = c.v && typeof c.v === 'object' ? (c.v.e || '') : c.v;
    (grade[lin] = grade[lin] || [])[col] = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : typeof v === 'boolean' ? (v ? 'VERDADEIRO' : 'FALSO') : String(v);
  }
  const cheias = []; for (let i = 0; i < grade.length; i++) cheias.push(Array.from(grade[i] || [], (x) => x || ''));
  while (cheias.length && !cheias[cheias.length - 1].some((x) => x)) cheias.pop();
  return tabelaDe(cheias.filter((l, i) => i === 0 || l.some((x) => x)), cabecalho);
}
const norm = (s) => limpo(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s_]+/g, ' ').trim();
/** o nome do campo no código do Word (os espaços viram _) */
export const nomeNoCodigo = (n) => limpo(n).trim().replace(/\s+/g, '_').replace(/["\\]/g, '');
/** o registro (objeto campo => valor) da linha */
export const registroDe = (mala, i) => { const l = mala.linhas[i] || []; const r = {}; mala.campos.forEach((c, k) => { r[c] = l[k] == null ? '' : l[k]; }); return r; };
const valorDo = (rec, nome) => { if (!rec) return ''; if (nome in rec) return rec[nome]; const k = Object.keys(rec).find((c) => norm(c) === norm(nome)); return k ? rec[k] : null; };

const numero = (s) => { const t = limpo(s).trim(); if (!/^-?[\d.,]+$/.test(t)) return null; const n = Number(/,\d{1,}$/.test(t) || (t.includes(',') && t.includes('.')) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '')); return Number.isFinite(n) ? n : null; };
const coringa = (v, padrao) => new RegExp('^' + padrao.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 's').test(v);
/** a comparação do Word (= <> < > <= >=; números comparam como números; = e <> aceitam * e ?) */
export function comparar(a, op, b) {
  const na = numero(a), nb = numero(b), x = na != null && nb != null ? na : limpo(a), y = na != null && nb != null ? nb : limpo(b);
  if ((op === '=' || op === '<>') && typeof y === 'string' && /[*?]/.test(y)) { const r = coringa(String(x), y); return op === '=' ? r : !r; }
  switch (op) { case '=': return x === y; case '<>': return x !== y; case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y; default: return false; }
}
export const OPERADORES = [['=', 'Igual a'], ['<>', 'Diferente de'], ['<', 'Menor que'], ['>', 'Maior que'], ['<=', 'Menor ou igual'], ['>=', 'Maior ou igual'], ['vazio', 'Está em branco'], ['cheio', 'Não está em branco']];
export const OPERADORES_FILTRO = [...OPERADORES, ['contem', 'Contém'], ['naoContem', 'Não contém']];
const passa = (v, op, valor) => (op === 'vazio' ? !limpo(v).trim() : op === 'cheio' ? !!limpo(v).trim() : op === 'contem' ? norm(v).includes(norm(valor)) : op === 'naoContem' ? !norm(v).includes(norm(valor)) : comparar(v, op, valor));
/** os registros que entram (marcados, filtrados e na ordem escolhida): [{ i (linha da fonte), rec }] */
export function registrosAtivos(mala) {
  if (!mala || !mala.campos) return [];
  const fora = new Set(mala.fora || []);
  let l = mala.linhas.map((_, i) => ({ i, rec: registroDe(mala, i) })).filter((r) => !fora.has(r.i));
  const filtro = (mala.filtro || []).filter((f) => f && f.campo);
  if (filtro.length) l = l.filter((r) => filtro.reduce((acc, f, k) => { const ok = passa(r.rec[f.campo], f.op, f.valor); return k === 0 ? ok : f.liga === 'ou' ? acc || ok : acc && ok; }, true));
  const ordem = (mala.ordem || []).filter((o) => o && o.campo);
  if (ordem.length) l = [...l].sort((a, b) => { for (const o of ordem) { const x = a.rec[o.campo], y = b.rec[o.campo], nx = numero(x), ny = numero(y); const c = nx != null && ny != null ? nx - ny : limpo(x).localeCompare(limpo(y), 'pt-BR', { sensitivity: 'base' }); if (c) return o.desc ? -c : c; } return a.i - b.i; });
  return l;
}
/** as linhas repetidas (mesmos valores em todos os campos): grupos de índices */
export function duplicatas(mala) {
  const g = new Map();
  mala.linhas.forEach((l, i) => { const k = l.map((x) => norm(x)).join('\u0001'); if (!g.has(k)) g.set(k, []); g.get(k).push(i); });
  return [...g.values()].filter((x) => x.length > 1);
}

/* ---------- Bloco de Endereço, Linha de Saudação e Coincidir Campos ---------- */
export const CAMPOS_ENDERECO = [['_TITLE0_', 'Tratamento', ['tratamento', 'titulo', 'title']], ['_FIRST0_', 'Nome', ['nome', 'primeiro nome', 'first name', 'nome completo']], ['_LAST0_', 'Sobrenome', ['sobrenome', 'ultimo nome', 'last name']],
  ['_COMPANY_', 'Empresa', ['empresa', 'companhia', 'company', 'organizacao']], ['_STREET1_', 'Endereço 1', ['endereco 1', 'endereco', 'rua', 'logradouro', 'address']], ['_STREET2_', 'Endereço 2', ['endereco 2', 'complemento', 'bairro']],
  ['_CITY_', 'Cidade', ['cidade', 'municipio', 'city']], ['_STATE_', 'Estado', ['estado', 'uf', 'state']], ['_POSTAL_', 'CEP', ['cep', 'codigo postal', 'zip']], ['_COUNTRY_', 'País', ['pais', 'country']]];
/** o campo da lista que corresponde a cada parte do endereço (o escolhido em Coincidir Campos ou o de nome parecido) */
export function mapaDeCampos(campos, escolhido = {}) {
  const m = {};
  for (const [tok, , nomes] of CAMPOS_ENDERECO) {
    if (escolhido[tok] !== undefined) { m[tok] = escolhido[tok]; continue; }
    m[tok] = campos.find((c) => nomes.includes(norm(c))) || campos.find((c) => nomes.some((n) => norm(c).startsWith(n))) || '';
  }
  return m;
}
export const FORMATO_ENDERECO = '<<_TITLE0_ >><<_FIRST0_>><< _LAST0_>><<\r_COMPANY_>><<\r_STREET1_>><<\r_STREET2_>><<\r_CITY_>><< - _STATE_>><<  _POSTAL_>><<\r_COUNTRY_>>';
/** o texto de um formato do Word (<<antes _TOKEN_ depois>>: cada grupo sai só se o campo tiver valor) */
export function textoDoFormato(fmt, valor) {
  return limpo(fmt).replace(/<<([\s\S]*?)>>/g, (_, g) => { const m = /(_[A-Z0-9]+_)/.exec(g); if (!m) return g; const v = limpo(valor(m[1])).trim(); return v ? g.replace(m[1], v) : ''; }).replace(/\r/g, '\n').replace(/^\n+/, '').replace(/\n{2,}/g, '\n');
}
export const blocoEnderecoCodigo = ({ nomeEmpresa = true, pais = false } = {}) => `ADDRESSBLOCK \\f "${(nomeEmpresa ? FORMATO_ENDERECO : FORMATO_ENDERECO.replace('<<\r_COMPANY_>>', '')).replace(pais ? '' : '<<\r_COUNTRY_>>', '')}" \\l 1046 \\c ${nomeEmpresa ? 2 : 0}`;
export const SAUDACOES = ['Prezado(a)', 'Caro(a)', 'Olá', 'Ao(À)', '(nenhum)'];
export const FORMATOS_NOME = [['<<_TITLE0_ >><<_LAST0_>>', 'Sr. Silva'], ['<<_TITLE0_ >><<_FIRST0_>><< _LAST0_>>', 'Sr. João Silva'], ['<<_FIRST0_>>', 'João'], ['<<_FIRST0_>><< _LAST0_>>', 'João Silva'], ['<<_TITLE0_ >><<_FIRST0_>>', 'Sr. João']];
export const saudacaoCodigo = ({ saudacao = 'Prezado(a)', nome = FORMATOS_NOME[1][0], pontuacao = ',', padrao = 'Prezado(a) Senhor(a),' } = {}) =>
  `GREETINGLINE \\f "${saudacao === '(nenhum)' ? '' : `<<_BEFORE_ ${saudacao} >>`}${nome}${pontuacao ? `<<_AFTER_ ${pontuacao}>>` : ''}" \\l 1046 \\e "${padrao.replace(/"/g, '')}"`;

/* ---------- os códigos de campo ---------- */
/** os pedaços do código: [{ v (texto), q (estava entre aspas) }] */
export function pedacos(instr) { const out = []; const re = /"((?:[^"\\]|\\.)*)"|(\S+)/g; let m; while ((m = re.exec(instr))) out.push(m[1] != null ? { v: m[1].replace(/\\"/g, '"'), q: true } : { v: m[2], q: false }); return out; }
const opcao = (t, s) => { const i = t.findIndex((x) => !x.q && x.v.toLowerCase() === s); return i >= 0 && t[i + 1] ? t[i + 1].v : null; };
const TIPOS = /^\s*(MERGEFIELD|ADDRESSBLOCK|GREETINGLINE|IF|ASK|FILLIN|SET|NEXT|NEXTIF|SKIPIF|MERGEREC|MERGESEQ|REF)\b/i;
export const ehDaMala = (instr) => TIPOS.test(instr || '') && !/^\s*REF\b/i.test(instr || '');
const caixa = (v, s) => { if (!s) return v; const k = s.toLowerCase(); return k === 'upper' ? v.toUpperCase() : k === 'lower' ? v.toLowerCase() : k === 'caps' ? v.replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toUpperCase()) : k === 'firstcap' ? v.charAt(0).toUpperCase() + v.slice(1) : v; };
const dataDe = (v) => { const t = limpo(v).trim(); let m = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/.exec(t); if (m) return new Date(Number(m[3].length === 2 ? '20' + m[3] : m[3]), Number(m[2]) - 1, Number(m[1])); m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])); const n = numero(t); return n != null && n > 20000 && n < 80000 ? new Date(Date.UTC(1899, 11, 30) + n * 864e5 + new Date().getTimezoneOffset() * 6e4) : null; };
/** o que o campo mostra para o registro do contexto (null = não é da mala: o campo fica como está) */
export function resultado(instr, cx) {
  const t = pedacos(instr); if (!t.length) return null;
  const tipo = t[0].v.toUpperCase(), mk = cx.marcadores;
  const cond = (a, op, b) => (op === undefined ? !!limpo(a).trim() : comparar(a, op, b));
  switch (tipo) {
    case 'MERGEFIELD': {
      const nome = t[1] ? t[1].v : '';
      if (mk) return '«' + nome + '»';
      let v = valorDo(cx.rec, nome); if (v == null) v = cx.rec ? '' : '';
      v = limpo(v);
      const fmtN = opcao(t, '\\#'), fmtD = opcao(t, '\\@');
      if (v && fmtD) { const d = dataDe(v); if (d) v = formatarData(d, fmtD); }
      if (v && fmtN && numero(v) != null) v = formatarNumero(numero(v), fmtN.replace(/,/g, '§').replace(/\./g, ',').replace(/§/g, '.'));
      v = caixa(v, opcao(t, '\\*'));
      return v ? (opcao(t, '\\b') || '') + v + (opcao(t, '\\f') || '') : '';
    }
    case 'ADDRESSBLOCK': { if (mk) return '«BlocoDeEndereço»'; const mp = cx.mapa || {}; return textoDoFormato(opcao(t, '\\f') || FORMATO_ENDERECO, (tok) => (mp[tok] ? valorDo(cx.rec, mp[tok]) : '')); }
    case 'GREETINGLINE': {
      if (mk) return '«LinhaDeSaudação»';
      const mp = cx.mapa || {}, fmt = opcao(t, '\\f') || '';
      const temNome = /_(TITLE0|FIRST0|LAST0)_/.test(fmt) && ['_TITLE0_', '_FIRST0_', '_LAST0_'].some((k) => fmt.includes(k) && mp[k] && limpo(valorDo(cx.rec, mp[k])).trim());
      if (!temNome) return opcao(t, '\\e') || '';
      return textoDoFormato(fmt.replace(/<<_BEFORE_ ([^>]*)>>/, (_, x) => x).replace(/<<_AFTER_ ([^>]*)>>/, (_, x) => x), (tok) => (mp[tok] ? valorDo(cx.rec, mp[tok]) : '')).replace(/\s+([,:;!])/g, '$1').trim();
    }
    case 'MERGEREC': return mk ? '«Número do Registro»' : String(cx.indice || 1);
    case 'MERGESEQ': return mk ? '«Número da Sequência»' : String(cx.seq || 1);
    case 'NEXT': if (mk) return '«Próximo Registro»'; if (cx.avancar) cx.avancar(); return '';
    case 'NEXTIF': if (mk) return '«Próximo Registro Se...»'; if (cond(t[1] && t[1].v, t[2] && t[2].v, t[3] && t[3].v) && cx.avancar) cx.avancar(); return '';
    case 'SKIPIF': if (mk) return '«Ignorar Registro Se...»'; if (cond(t[1] && t[1].v, t[2] && t[2].v, t[3] && t[3].v)) cx.pular = true; return '';
    case 'SET': if (cx.vars && t[1]) cx.vars[t[1].v] = t[2] ? t[2].v : ''; return '';
    case 'ASK': { const p = t[2] ? t[2].v : '', d = opcao(t, '\\d') || ''; if (cx.vars && t[1]) cx.vars[t[1].v] = cx.respostas && p in cx.respostas ? cx.respostas[p] : d; return ''; }
    case 'FILLIN': { const p = t[1] && t[1].q ? t[1].v : '', d = opcao(t, '\\d') || ''; return cx.respostas && p in cx.respostas ? cx.respostas[p] : d; }
    case 'IF': { if (t.length < 4) return ''; const ok = comparar(t[1].v, t[2].v, t[3].v); const r = ok ? t[4] : t[5]; return r ? r.v : ''; }
    case 'REF': return cx.vars && t[1] && t[1].v in cx.vars ? cx.vars[t[1].v] : null;
    default: return null;
  }
}
/** as perguntas das Regras Perguntar e Preencher: [{ tipo, pergunta, padrao }] (cada pergunta uma vez) */
export function perguntasDo(xml) {
  const out = [], vistas = new Set();
  const re = /w:instr="([^"]*)"|<w:instrText\b[^>]*>([^<]*)<\/w:instrText>/g; let m, junto = '';
  while ((m = re.exec(xml))) junto += ' ' + desescapar(m[1] != null ? m[1] : m[2]) + (m[1] != null ? '\u0001' : '');
  for (const pedaco of junto.split(/\u0001|(?=\s(?:ASK|FILLIN)\s)/)) {
    const t = pedacos(pedaco), tipo = t[0] && t[0].v.toUpperCase();
    if (tipo !== 'ASK' && tipo !== 'FILLIN') continue;
    const p = tipo === 'ASK' ? (t[2] && t[2].v) : (t[1] && t[1].q ? t[1].v : '');
    if (p == null || vistas.has(p)) continue;
    vistas.add(p); out.push({ tipo, pergunta: p, padrao: opcao(t, '\\d') || '' });
  }
  return out;
}

/* ---------- avaliar os campos dentro do XML do Word ---------- */
const rPrDe = (xml) => { const m = /<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>/.exec(xml || ''); return m ? m[0].replace(/<w:vanish\b[^>]*\/>/g, '') : ''; };
/** o texto como runs do Word (as quebras de linha viram w:br) */
export const runsDe = (texto, rPr = '') => limpo(texto).split('\n').map((l, i) => `<w:r>${rPr}${i ? '<w:br/>' : ''}${l ? `<w:t xml:space="preserve">${escapar(l)}</w:t>` : ''}</w:r>`).join('') || `<w:r>${rPr}</w:r>`;
const PECA = /<w:fldChar\b[^>]*w:fldCharType="(begin|separate|end)"|<w:instrText\b[^>]*>([^<]*)<\/w:instrText>/g;
/**
 * Avalia os campos da mala dentro do conteúdo de um w:p (ou de uma ilha), em ordem.
 * modo 'mesclar': o campo vira texto comum; modo 'previa': o campo fica e só o resultado muda.
 */
export function avaliarPedaco(xml, cx, modo = 'mesclar') {
  let out = '';
  const pilha = []; /* campos compostos abertos: { instr, fase, orig, cabeca, rPr } */
  const emitir = (instr, orig, cabeca, fimXml, rPr) => {
    const r = resultado(instr, cx);
    if (r === null) return orig;
    if (modo === 'mesclar') return r === '' ? '' : runsDe(r, rPr);
    return cabeca + runsDe(r, rPr) + fimXml;
  };
  const somar = (txt) => { const c = pilha[pilha.length - 1]; if (!c) return false; c.orig += txt; return true; };
  for (const f of filhos(xml)) {
    const el = xml.slice(f.ini, f.fim);
    if (f.nome === 'w:fldSimple') {
      const m = /\sw:instr="([^"]*)"/.exec(f.abre), instr = m ? desescapar(m[1]).trim() : '';
      const c = pilha[pilha.length - 1];
      if (c && c.fase === 'instr') {
        const r = resultado(instr, cx), v = r == null ? '' : r, dentro = (c.instr.match(/"/g) || []).length % 2 === 1;
        c.instr += ' ' + (dentro ? v : '"' + v.replace(/"/g, '') + '"') + ' '; c.orig += el; continue;
      }
      if (c) { somar(el); continue; }
      const rPr = rPrDe(xml.slice(f.dentroIni, f.dentroFim));
      out += emitir(instr, el, f.abre, '</w:fldSimple>', rPr);
      continue;
    }
    PECA.lastIndex = 0; let m, tocou = false;
    if (f.nome === 'w:r' && /<w:fldChar\b|<w:instrText\b/.test(el)) {
      while ((m = PECA.exec(el))) {
        tocou = true;
        if (m[1] === 'begin') {
          const pai = pilha[pilha.length - 1];
          pilha.push({ instr: '', fase: 'instr', orig: el, cabeca: '', rPr: rPrDe(el), dentroDe: pai ? pai.fase : null });
        } else if (m[1] === 'separate') { const c = pilha[pilha.length - 1]; if (c) { c.fase = 'res'; c.orig += el; c.cabeca = c.orig; } }
        else if (m[1] === 'end') {
          const c = pilha.pop(); if (!c) { out += el; continue; }
          c.orig += el;
          const cab = c.cabeca || c.orig.slice(0, c.orig.length - el.length) + '<w:r><w:fldChar w:fldCharType="separate"/></w:r>';
          const pai = pilha[pilha.length - 1];
          if (pai && pai.fase === 'instr') {
            const r = resultado(c.instr.trim(), cx), v = r == null ? '' : r, dentro = (pai.instr.match(/"/g) || []).length % 2 === 1;
            pai.instr += ' ' + (dentro ? v : '"' + v.replace(/"/g, '') + '"') + ' '; pai.orig += c.orig;
          } else if (pai) pai.orig += c.orig;
          else out += emitir(c.instr.trim(), c.orig, cab, el, c.resRPr || c.rPr);
        } else if (m[2] != null) { const c = pilha[pilha.length - 1]; if (c && c.fase === 'instr') { c.instr += desescapar(m[2]); if (!/<w:fldChar\b/.test(el)) c.orig += el; } }
      }
      if (tocou) continue;
    }
    const c = pilha[pilha.length - 1];
    if (c) { if (c.fase === 'res' && !c.resRPr && f.nome === 'w:r') c.resRPr = rPrDe(el); c.orig += el; continue; }
    /* hyperlinks, controles e mudanças controladas podem ter campos dentro */
    if (!f.vazio && /<w:fldSimple\b|<w:fldChar\b/.test(el) && f.nome !== 'w:r') out += f.abre + avaliarPedaco(xml.slice(f.dentroIni, f.dentroFim), cx, modo) + `</${f.nome}>`;
    else out += el;
  }
  for (const c of pilha) out += c.orig; /* campo sem fim: fica como estava */
  return out;
}
/** avalia um bloco do corpo (w:p, w:tbl...) indo por dentro de tabelas e controles */
export function avaliarBloco(xml, cx, modo = 'mesclar') {
  const f = filhos(xml)[0]; if (!f || f.vazio) return xml;
  if (f.nome === 'w:p') return f.abre + avaliarPedaco(xml.slice(f.dentroIni, f.dentroFim), cx, modo) + '</w:p>';
  if (/^w:(tbl|tr|tc|sdt|sdtContent|customXml|txbxContent)$/.test(f.nome)) {
    const dentro = filhos(xml, f.dentroIni, f.dentroFim).map((g) => avaliarBloco(xml.slice(g.ini, g.fim), cx, modo)).join('');
    return f.abre + dentro + `</${f.nome}>`;
  }
  return xml;
}

/** o contexto de um registro (com o avançar das regras Próximo Registro) */
export function contexto(mala, regs, k, extra = {}) {
  const cx = { k, seq: k + 1, vars: {}, mapa: mapaDeCampos(mala.campos || [], mala.mapa || {}), ...extra };
  const por = (j) => { const r = regs[j]; cx.rec = r ? r.rec : null; cx.indice = r ? r.i + 1 : ''; cx.acabou = !r; };
  por(k);
  cx.avancar = () => { cx.k++; por(cx.k); };
  return cx;
}
/** os registros escolhidos para mesclar: 'todos', 'atual' ou { de, ate } (posições na lista ativa, de 1 em diante) */
export function faixaDe(regs, faixa, atual = 1) {
  if (faixa === 'atual') return regs.slice(Math.max(0, atual - 1), atual);
  if (faixa && typeof faixa === 'object') return regs.slice(Math.max(0, (faixa.de || 1) - 1), Math.max(0, faixa.ate || regs.length));
  return regs;
}
/**
 * Concluir e Mesclar: os blocos XML do corpo (sem o w:sectPr do fim) viram uma cópia por registro.
 * Devolve { xml (o miolo do w:body), n (cartas feitas), puladas }.
 */
export function mesclarXml(blocos, sectFinal, mala, { faixa = 'todos', respostas = {} } = {}) {
  const regs = faixaDe(registrosAtivos(mala), faixa, mala.registro || 1);
  const copias = []; let puladas = 0, k = 0;
  while (k < regs.length) {
    const cx = contexto(mala, regs, k, { respostas });
    const xml = blocos.map((b) => avaliarBloco(b, cx, 'mesclar')).join('');
    if (cx.pular) puladas++; else copias.push(xml);
    k = cx.k + 1;
  }
  const sect = /<w:sectPr\b[\s\S]*<\/w:sectPr>|<w:sectPr\b[^>]*\/>/.exec(sectFinal || '');
  const quebra = sect ? `<w:p><w:pPr>${sect[0].replace(/<w:type\b[^>]*\/>/, '')}</w:pPr></w:p>` : '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const sep = mala.tipo === 'diretorio' ? '' : quebra;
  return { xml: copias.join(sep), n: copias.length, puladas };
}
/** Visualizar Resultados: o XML de uma ilha com o resultado do registro (ou os «Nomes», se marcadores) */
export const previaDaIlha = (bruto, cx) => avaliarPedaco(bruto, cx, 'previa');
/** Verificar Erros: os campos que não existem na lista */
export function camposSemColuna(xml, campos) {
  const set = new Set(campos.map((c) => norm(c))), out = new Set();
  const re = /MERGEFIELD\s+(?:"([^"]+)"|(\S+))/g; let m; const txt = desescapar(String(xml || ''));
  while ((m = re.exec(txt))) { const n = m[1] || m[2]; if (!set.has(norm(n))) out.add(n); }
  return [...out];
}
/** o XML de um campo de mesclagem (como o Word põe) */
export const campoMalaXml = (nome, rPr = '') => `<w:fldSimple w:instr=" MERGEFIELD ${escapar(nomeNoCodigo(nome))} "><w:r>${rPr}<w:t>«${escapar(nomeNoCodigo(nome))}»</w:t></w:r></w:fldSimple>`;
/** um campo simples com o código dado (Bloco de Endereço, Saudação, MERGEREC...) */
export const campoCodigoXml = (codigo, mostra, rPr = '') => `<w:fldSimple w:instr=" ${escapar(codigo).replace(/"/g, '&quot;')} ">${runsDe(mostra, rPr)}</w:fldSimple>`;
/** uma Regra com campo de dentro (IF, NEXTIF, SKIPIF com { MERGEFIELD campo }): o campo composto do Word */
export function regraXml(antes, campo, depois, mostra = '', rPr = '') {
  const ins = (t) => `<w:r>${rPr}<w:instrText xml:space="preserve">${escapar(t)}</w:instrText></w:r>`;
  /* o campo de dentro vai sem resultado (só o código), como o Word aceita: assim nada dele aparece no texto */
  const dentro = campo ? `<w:r>${rPr}<w:fldChar w:fldCharType="begin"/></w:r>${ins(' MERGEFIELD ' + nomeNoCodigo(campo) + ' ')}<w:r>${rPr}<w:fldChar w:fldCharType="end"/></w:r>` : '';
  return `<w:r>${rPr}<w:fldChar w:fldCharType="begin"/></w:r>${ins(' ' + antes + ' ')}${dentro}${ins(' ' + depois + ' ')}<w:r>${rPr}<w:fldChar w:fldCharType="separate"/></w:r>${runsDe(mostra, rPr)}<w:r>${rPr}<w:fldChar w:fldCharType="end"/></w:r>`;
}
const q = (s) => '"' + limpo(s).replace(/"/g, '') + '"';
/** o código de cada Regra do Word, a partir do que a janela pediu */
export function codigoDaRegra(tipo, o = {}) {
  const cmp = () => (o.op === 'vazio' ? `= ""` : o.op === 'cheio' ? `<> ""` : `${o.op || '='} ${q(o.valor)}`);
  switch (tipo) {
    case 'perguntar': return { codigo: `ASK ${nomeNoCodigo(o.indicador || 'Resposta')} ${q(o.pergunta)}${o.padrao ? ' \\d ' + q(o.padrao) : ''}${o.umaVez ? ' \\o' : ''}`, mostra: '' };
    case 'preencher': return { codigo: `FILLIN ${q(o.pergunta)}${o.padrao ? ' \\d ' + q(o.padrao) : ''}${o.umaVez ? ' \\o' : ''}`, mostra: o.padrao || '' };
    case 'se': return { antes: 'IF', campo: o.campo, depois: `${cmp()} ${q(o.entao)} ${q(o.senao)}`, mostra: o.entao || '' };
    case 'registro': return { codigo: 'MERGEREC', mostra: '«Número do Registro»' };
    case 'sequencia': return { codigo: 'MERGESEQ', mostra: '«Número da Sequência»' };
    case 'proximo': return { codigo: 'NEXT', mostra: '«Próximo Registro»' };
    case 'proximoSe': return { antes: 'NEXTIF', campo: o.campo, depois: cmp(), mostra: '«Próximo Registro Se...»' };
    case 'indicador': return { codigo: `SET ${nomeNoCodigo(o.indicador || 'Indicador')} ${q(o.valor)}`, mostra: '' };
    case 'ignorarSe': return { antes: 'SKIPIF', campo: o.campo, depois: cmp(), mostra: '«Ignorar Registro Se...»' };
    default: return null;
  }
}
export const REGRAS = [['perguntar', 'Perguntar...'], ['preencher', 'Preencher...'], ['se', 'Se...Então...Senão...'], ['registro', 'Mesclar Número do Registro'], ['sequencia', 'Mesclar Número da Sequência'], ['proximo', 'Próximo Registro'], ['proximoSe', 'Próximo Registro Se...'], ['indicador', 'Definir Indicador...'], ['ignorarSe', 'Ignorar Registro Se...']];
