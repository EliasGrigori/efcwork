/* Vértice Docs · Documento (v0.6.152, 0.7.6d): Campos do Word (Inserir › Partes Rápidas › Campo), Fórmula na tabela (Layout › Dados › Fórmula)
   e o Índice remissivo (Referências › Índice: Marcar Entrada, Inserir Índice, Atualizar Índice), como no Word.
   Os campos vão como w:fldSimple com o código do Word; o resultado se refaz em Atualizar Campos (F9). Parte sem tela (testada no node). */
import { escapar, desescapar } from './docx/xmlBruto.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
/** os campos que a janela oferece: [código, nome, grupo, descrição] (os mais usados do Word) */
export const CAMPOS = [
  ['DATE', 'Data de hoje', 'Data e hora', 'A data de hoje (muda sozinha ao atualizar).'],
  ['TIME', 'Hora de agora', 'Data e hora', 'A hora de agora.'],
  ['CREATEDATE', 'Data de criação', 'Data e hora', 'Quando o documento foi criado.'],
  ['SAVEDATE', 'Data em que foi salvo', 'Data e hora', 'A última vez que o documento foi salvo.'],
  ['PAGE', 'Número da página', 'Numeração', 'O número da página onde o campo está.'],
  ['NUMPAGES', 'Total de páginas', 'Numeração', 'Quantas páginas o documento tem.'],
  ['NUMWORDS', 'Total de palavras', 'Informações do documento', 'Quantas palavras o documento tem.'],
  ['AUTHOR', 'Autor', 'Informações do documento', 'O autor (Arquivo › Informações).'],
  ['TITLE', 'Título', 'Informações do documento', 'O título (Arquivo › Informações).'],
  ['SUBJECT', 'Assunto', 'Informações do documento', 'O assunto (Arquivo › Informações).'],
  ['FILENAME', 'Nome do arquivo', 'Informações do documento', 'O nome do documento.'],
  ['USERNAME', 'Nome do usuário', 'Informações do usuário', 'Quem está usando o Vértice neste aparelho.'],
];
export const FORMATOS_DATA = ['dd/MM/yyyy', "d 'de' MMMM 'de' yyyy", 'dddd, d \'de\' MMMM \'de\' yyyy', 'dd/MM/yy', 'MMMM \'de\' yyyy', 'HH:mm', 'dd/MM/yyyy HH:mm'];
/** a data no formato do Word (d, dd, ddd, dddd, M, MM, MMM, MMMM, yy, yyyy, H, HH, m, mm; o que vai entre aspas simples fica como está) */
export function formatarData(d, fmt = 'dd/MM/yyyy') {
  const p2 = (n) => String(n).padStart(2, '0');
  return String(fmt).replace(/'([^']*)'|dddd|ddd|dd|d|MMMM|MMM|MM|M|yyyy|yy|HH|H|mm|m/g, (t, lit) => {
    if (lit !== undefined) return lit;
    return { dddd: SEMANA[d.getDay()], ddd: SEMANA[d.getDay()].slice(0, 3), dd: p2(d.getDate()), d: d.getDate(), MMMM: MESES[d.getMonth()], MMM: MESES[d.getMonth()].slice(0, 3), MM: p2(d.getMonth() + 1), M: d.getMonth() + 1, yyyy: d.getFullYear(), yy: p2(d.getFullYear() % 100), HH: p2(d.getHours()), H: d.getHours(), mm: p2(d.getMinutes()), m: d.getMinutes() }[t];
  });
}
/** o código do campo com o formato: DATE \@ "dd/MM/yyyy" */
export const codigoDoCampo = (cod, fmt = '') => (fmt && /DATE|TIME/.test(cod) ? `${cod} \\@ "${fmt}"` : cod);
export const campoXml = (codigo, resultado) => `<w:fldSimple w:instr=" ${escapar(codigo).replace(/"/g, '&quot;')} "><w:r><w:t xml:space="preserve">${escapar(String(resultado))}</w:t></w:r></w:fldSimple>`;
/** o resultado de um campo; info = { agora, pagina, total, palavras, autor, titulo, assunto, arquivo, criado, salvo, usuario } ; null = este campo não é daqui */
export function resultadoDoCampo(instr, info) {
  const t = desescapar(String(instr || '')).trim(), cod = (t.split(/\s+/)[0] || '').toUpperCase(), fmt = (/\\@\s*"([^"]*)"/.exec(t) || [])[1];
  const data = (x, f0) => { const d = x ? new Date(x) : null; return d && !isNaN(d) ? formatarData(d, fmt || f0) : ''; };
  switch (cod) {
    case 'DATE': return data(info.agora, 'dd/MM/yyyy');
    case 'TIME': return data(info.agora, 'HH:mm');
    case 'CREATEDATE': return data(info.criado, 'dd/MM/yyyy HH:mm');
    case 'SAVEDATE': return data(info.salvo, 'dd/MM/yyyy HH:mm');
    case 'NUMPAGES': return String(info.total || 1);
    case 'NUMWORDS': return String(info.palavras || 0);
    case 'AUTHOR': return info.autor || '';
    case 'TITLE': return info.titulo || '';
    case 'SUBJECT': return info.assunto || '';
    case 'FILENAME': return info.arquivo || '';
    case 'USERNAME': return info.usuario || '';
    default: return null;
  }
}
/** as propriedades do docProps/core.xml: { autor, titulo, assunto, criado, salvo } */
export function propriedades(coreXml) {
  const g = (n) => { const m = new RegExp(`<${n}\\b[^>]*>([^<]*)</${n}>`).exec(coreXml || ''); return m ? desescapar(m[1]) : ''; };
  return { autor: g('dc:creator'), titulo: g('dc:title'), assunto: g('dc:subject'), criado: g('dcterms:created'), salvo: g('dcterms:modified') };
}

/* ---------- Fórmula na tabela ---------- */
const num = (s) => { const t = String(s || '').replace(/[R$%\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null; };
const col = (s) => s.split('').reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
/** os valores de um argumento: ABOVE, BELOW, LEFT, RIGHT, A1, A1:B3 (grade = linhas de textos; l, c = a célula da fórmula) */
function valores(arg, grade, l, c) {
  const a = arg.trim().toUpperCase(), out = [];
  const pega = (i, j) => { const v = num((grade[i] || [])[j]); if (v != null) out.push(v); };
  if (a === 'ABOVE') { for (let i = l - 1; i >= 0; i--) pega(i, c); }
  else if (a === 'BELOW') { for (let i = l + 1; i < grade.length; i++) pega(i, c); }
  else if (a === 'LEFT') { for (let j = c - 1; j >= 0; j--) pega(l, j); }
  else if (a === 'RIGHT') { for (let j = c + 1; j < (grade[l] || []).length; j++) pega(l, j); }
  else {
    const r = /^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/.exec(a);
    if (r) { const c1 = col(r[1]), l1 = Number(r[2]) - 1, c2 = r[3] ? col(r[3]) : c1, l2 = r[4] ? Number(r[4]) - 1 : l1; for (let i = Math.min(l1, l2); i <= Math.max(l1, l2); i++) for (let j = Math.min(c1, c2); j <= Math.max(c1, c2); j++) pega(i, j); }
    else { const v = num(a); if (v != null) out.push(v); }
  }
  return out;
}
const FUNCOES = { SUM: (v) => v.reduce((s, x) => s + x, 0), AVERAGE: (v) => (v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0), COUNT: (v) => v.length, MAX: (v) => (v.length ? Math.max(...v) : 0), MIN: (v) => (v.length ? Math.min(...v) : 0), PRODUCT: (v) => v.reduce((s, x) => s * x, 1) };
export const FUNCOES_FORMULA = [['SUM', 'Soma'], ['AVERAGE', 'Média'], ['COUNT', 'Contar'], ['MAX', 'Máximo'], ['MIN', 'Mínimo'], ['PRODUCT', 'Produto']];
export const FORMATOS_NUMERO = [['', 'Como sair'], ['0', '0'], ['0,00', '0,00'], ['#.##0', '#.##0'], ['#.##0,00', '#.##0,00'], ['0%', '0%'], ['R$ #.##0,00', 'R$ #.##0,00']];
/** a conta da fórmula: =SUM(ABOVE), =AVERAGE(B2:B5), =A1*2… Devolve o número ou um texto de erro (como o Word: "!Erro de sintaxe") */
export function avaliarFormula(formula, grade, l, c) {
  let f = String(formula || '').trim().replace(/^=/, '');
  if (!f) return '!Erro de sintaxe';
  f = f.replace(/\b(SUM|AVERAGE|COUNT|MAX|MIN|PRODUCT)\s*\(([^()]*)\)/gi, (m, fn, args) => String(FUNCOES[fn.toUpperCase()](args.split(/[;,]/).filter((x) => x.trim()).flatMap((x) => valores(x, grade, l, c)))));
  f = f.replace(/\b([A-Z]+\d+)\b/gi, (m) => { const v = valores(m, grade, l, c); return v.length ? String(v[0]) : '0'; });
  if (!/^[\d\s.+\-*/()]+$/.test(f)) return '!Erro de sintaxe';
  const v = conta(f); return v === null ? '!Erro de sintaxe' : Number.isFinite(v) ? v : '!Divisão por zero';
}
/** a conta com + - * / e parênteses, sem eval (a regra de segurança da página não deixa); null = conta errada */
function conta(txt) {
  const t = txt.replace(/\s+/g, ''); let i = 0;
  const num = () => { const m = /^\d+(\.\d+)?/.exec(t.slice(i)); if (!m) return null; i += m[0].length; return Number(m[0]); };
  const fator = () => { if (t[i] === '-') { i++; const v = fator(); return v === null ? null : -v; } if (t[i] === '+') { i++; return fator(); } if (t[i] === '(') { i++; const v = soma(); if (v === null || t[i] !== ')') return null; i++; return v; } return num(); };
  const produto = () => { let v = fator(); while (v !== null && (t[i] === '*' || t[i] === '/')) { const op = t[i++], w = fator(); if (w === null) return null; v = op === '*' ? v * w : v / w; } return v; };
  const soma = () => { let v = produto(); while (v !== null && (t[i] === '+' || t[i] === '-')) { const op = t[i++], w = produto(); if (w === null) return null; v = op === '+' ? v + w : v - w; } return v; };
  const v = soma(); return v !== null && i === t.length ? v : null;
}
/** o número no formato escolhido, do jeito do Brasil */
export function formatarNumero(v, fmt = '') {
  if (typeof v !== 'number') return String(v);
  const casas = (/[,.](0+)/.exec(fmt) || [])[1], n = casas ? casas.length : fmt ? 0 : (Number.isInteger(v) ? 0 : 2);
  if (/%/.test(fmt)) return (v * 100).toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n }) + '%';
  const s = v.toLocaleString('pt-BR', { minimumFractionDigits: n, maximumFractionDigits: n, useGrouping: !fmt || /#/.test(fmt) });
  return (/R\$/.test(fmt) ? 'R$ ' : '') + s;
}
export const codigoDaFormula = (f, fmt) => `${String(f).trim().startsWith('=') ? f.trim() : '=' + f.trim()}${fmt ? ` \\# "${fmt.replace(/,/g, '§').replace(/\./g, ',').replace(/§/g, '.')}"` : ''}`;
/** fórmula de um campo simples: { formula, fmt } ou null */
export function lerFormula(instr) {
  const t = desescapar(String(instr || '')).trim(); if (!t.startsWith('=')) return null;
  const m = /\\#\s*"([^"]*)"/.exec(t);
  return { formula: t.replace(/\\#\s*"[^"]*"/, '').trim(), fmt: m ? m[1].replace(/,/g, '§').replace(/\./g, ',').replace(/§/g, '.') : '' };
}

/* ---------- Índice remissivo ---------- */
/** a marca de entrada (campo XE, escondido no texto): "pH" ou "Solo:pH" (subentrada) */
export const entradaXml = (entrada, sub = '') => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> XE "${escapar(String(entrada).replace(/"/g, '').trim())}${sub ? ':' + escapar(String(sub).replace(/"/g, '').trim()) : ''}" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
/** a entrada de um pedaço de XML: { entrada, sub } ou null */
export function lerEntrada(xml) { const m = /<w:instrText[^>]*>\s*XE\s+"([^"]*)"/.exec(String(xml || '')); if (!m) return null; const [e, s] = desescapar(m[1]).split(':'); return { entrada: (e || '').trim(), sub: (s || '').trim() }; }
export const GALERIA_REM = 'Index';
export const ehIndiceRemissivo = (b) => !!b && b.includes(`<w:docPartGallery w:val="${GALERIA_REM}"/>`);
/** as linhas do índice: entradas = [{ entrada, sub, pagina }] → [{ letra? , entrada, sub, paginas: '2, 5' }] em ordem alfabética */
export function linhasDoIndice(entradas) {
  const chave = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const mapa = new Map();
  for (const x of entradas) { if (!x.entrada) continue; const k = chave(x.entrada) + '\u0000' + chave(x.sub || ''); const o = mapa.get(k) || { entrada: x.entrada, sub: x.sub || '', paginas: [] }; if (!o.paginas.includes(String(x.pagina))) o.paginas.push(String(x.pagina)); mapa.set(k, o); }
  const l = [...mapa.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR')).map(([, o]) => ({ ...o, paginas: o.paginas.sort((a, b) => Number(a) - Number(b)).join(', ') }));
  const out = []; let letra = '', pai = null;
  for (const o of l) {
    const L = chave(o.entrada)[0].toUpperCase();
    if (L !== letra) { letra = L; out.push({ letra: L }); pai = null; }
    if (o.sub && pai !== chave(o.entrada)) out.push({ entrada: o.entrada, sub: '', paginas: '' }); /* subentrada sem a entrada principal: a principal aparece sem página */
    pai = chave(o.entrada);
    out.push(o);
  }
  return out;
}
/** o índice inteiro (w:sdt com o campo INDEX): letra em negrito, entrada e subentrada recuadas */
export function indiceRemissivoXml(linhas, { letras = true } = {}, semente = 1) {
  const campo = (f) => `<w:r><w:fldChar w:fldCharType="${f}"/></w:r>`, ini = campo('begin') + '<w:r><w:instrText xml:space="preserve"> INDEX \\h "A" \\c "1" \\z "1046" </w:instrText></w:r>' + campo('separate');
  const vis = linhas.filter((x) => letras || !x.letra), ps = [];
  if (!vis.length) ps.push(`<w:p>${ini}<w:r><w:t xml:space="preserve">Nenhuma entrada de índice foi encontrada. Marque as palavras com Marcar Entrada.</w:t></w:r>${campo('end')}</w:p>`);
  vis.forEach((x, i) => {
    const a = i === 0 ? ini : '', z = i === vis.length - 1 ? campo('end') : '';
    if (x.letra) ps.push(`<w:p><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/></w:pPr>${a}<w:r><w:rPr><w:b/><w:bCs/></w:rPr><w:t>${escapar(x.letra)}</w:t></w:r>${z}</w:p>`);
    else ps.push(`<w:p><w:pPr><w:spacing w:after="0"/><w:ind w:left="${x.sub ? 440 : 220}" w:hanging="220"/></w:pPr>${a}<w:r><w:t xml:space="preserve">${escapar(x.sub || x.entrada)}${x.paginas ? ', ' + escapar(x.paginas) : ''}</w:t></w:r>${z}</w:p>`);
  });
  return `<w:sdt><w:sdtPr><w:id w:val="${500000 + (semente % 400000)}"/><w:docPartObj><w:docPartGallery w:val="${GALERIA_REM}"/></w:docPartObj></w:sdtPr><w:sdtContent>${ps.join('')}</w:sdtContent></w:sdt>`;
}
