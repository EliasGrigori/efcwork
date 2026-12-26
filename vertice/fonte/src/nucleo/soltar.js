/* Vértice Docs — arquivo solto em cima do app (v0.6.22, D-62; v0.6.225: Word, PDF, foto, CSV e vários de uma vez).
   O que fazer com cada tipo. Regra pura, sem tela. */

import { ehOutroDoc } from './formatosDoc.js';
const EXCEL = /\.(xlsx|xlsm|xltx|xltm)$/i;
export const MAX_SOLTOS = 20;

/** 'excel', 'csv' (viram planilha nova), 'word' (documento novo), 'pdf' e 'foto' (Importar PDF); 'excelAntigo', 'wordAntigo' e 'outro' não abrem. */
export function tipoDoArquivo(nome = '', mime = '') {
  const n = String(nome).toLowerCase(), m = String(mime).toLowerCase();
  if (EXCEL.test(n) || m.includes('spreadsheetml') || m.includes('ms-excel.sheet.macroenabled')) return 'excel';
  if (/\.(csv|tsv)$/.test(n) || m === 'text/csv') return 'csv'; /* antes do .xls: o Windows com Excel dá ao .csv o tipo application/vnd.ms-excel */
  if (/\.xls$/.test(n) || m === 'application/vnd.ms-excel') return 'excelAntigo';
  if (/\.docx$/.test(n) || m.includes('wordprocessingml.document')) return 'word';
  if (/\.(docm|doc|dotx|dotm)$/.test(n) || m === 'application/msword' || m.includes('wordprocessingml')) return 'wordAntigo';
  if (/\.pdf$/.test(n) || m === 'application/pdf') return 'pdf';
  if (/\.(jpe?g|png|webp)$/.test(n) || /^image\/(jpeg|png|webp)$/.test(m)) return 'foto';
  return 'outro';
}

/** O aviso para o que não abre (null quando abre). */
export function avisoDoArquivo(tipo, nome = '') {
  const q = nome ? `"${nome}"` : 'Este arquivo';
  switch (tipo) {
    case 'excel': case 'csv': case 'word': case 'pdf': case 'foto': return null;
    case 'excelAntigo': return `${q} é do Excel antigo (.xls). Abra no Excel, use Salvar como › Pasta de Trabalho do Excel (.xlsx) e solte o arquivo novo aqui.`;
    case 'wordAntigo': return `${q} não é um .docx. Abra no Word, use Salvar como › Documento do Word (.docx) e solte o arquivo novo aqui.`;
    default: return `${q} não é um arquivo que o Vértice abre. Solte Excel (.xlsx ou .xls), LibreOffice (.ods ou .odt), CSV, Word (.docx, .doc ou .rtf), página da web, texto (.txt), PDF ou foto (JPG, PNG).`;
  }
}

/** v0.6.232: o .xls e o .ods abrem na mesma janela do Excel */
const comoAbre = (arq) => { const t = tipoDoArquivo(arq.name, arq.type); return t === 'excelAntigo' || /\.(ods|ots)$/i.test(arq.name || '') || /opendocument\.spreadsheet/.test(arq.type || '') ? 'excel' : ehOutroDoc(arq.name) ? 'word' : t; }; /* v0.6.252: e o Word antigo (.doc) abre como documento */
/** Vários de uma vez: { abrir: [{ tipo, arq }], aviso } na ordem em que vieram; até MAX_SOLTOS. */
export function separarSoltos(lista) {
  const l = Array.from(lista || []).map((arq) => ({ tipo: comoAbre(arq), arq }));
  const bons = l.filter((x) => avisoDoArquivo(x.tipo) === null), fora = l.filter((x) => avisoDoArquivo(x.tipo) !== null);
  const partes = [];
  if (fora.length === 1) partes.push(avisoDoArquivo(fora[0].tipo, fora[0].arq.name));
  else if (fora.length > 1) partes.push(`${fora.length} arquivos não abrem aqui: ${fora.slice(0, 3).map((x) => x.arq.name).join(', ')}${fora.length > 3 ? '…' : ''}.`);
  if (bons.length > MAX_SOLTOS) partes.push(`Abro até ${MAX_SOLTOS} por vez: ${bons.length - MAX_SOLTOS} ${bons.length - MAX_SOLTOS === 1 ? 'ficou' : 'ficaram'} de fora.`);
  return { abrir: bons.slice(0, MAX_SOLTOS), aviso: partes.join(' ') };
}

/** O arrasto traz arquivos? (texto ou imagem de outra janela não contam) */
export const trazArquivo = (dt) => !!dt && Array.from(dt.types || []).includes('Files');
