/* Vértice Docs · Documento (v0.6.154, 0.7.7a): a janela Fonte do Word (abas Fonte e Avançado) e os efeitos de texto, gravados no
   <w:rPr> como o Word grava. Cada mudança só toca o que a pessoa mexeu; o que é igual ao estilo do parágrafo sai do trecho (fica herdado). */
import { porRPr } from './docx/propsXml.js';

/** os estilos de sublinhado da janela (nome do Word no arquivo, nome em português) */
export const SUBLINHADOS = [['', '(nenhum)'], ['single', 'Simples'], ['words', 'Somente palavras'], ['double', 'Duplo'], ['thick', 'Grosso'], ['dotted', 'Pontilhado'], ['dash', 'Tracejado'], ['dotDash', 'Traço e ponto'], ['wave', 'Ondulado']];
export const ENFASES = [['', '(nenhum)'], ['dot', 'Ponto'], ['comma', 'Vírgula'], ['circle', 'Círculo'], ['underDot', 'Ponto embaixo']];
/** as chaves que a janela entende (o resto do rPr nunca é tocado) */
export const CHAVES = ['fonte', 'pt', 'negrito', 'italico', 'cor', 'uEstilo', 'uCor', 'tachado', 'tachadoDuplo', 'posicao', 'versalete', 'caps', 'oculto', 'contorno', 'sombra', 'relevo', 'baixoRelevo', 'enfase', 'escala', 'espaco', 'elevar', 'kern', 'lig', 'numEsp', 'numForma', 'conjEst', 'altCtx'];
/* v0.6.210 (0.8.14a): os Recursos OpenType da aba Avançado do Word (w14:ligatures, w14:numSpacing, w14:numForm, w14:stylisticSets, w14:cntxtAlts) */
export const LIGADURAS = [['', 'Nenhuma'], ['standard', 'Somente Padrão'], ['standardContextual', 'Padrão e Contextuais'], ['historicalDiscretional', 'Históricas e Discricionárias'], ['all', 'Todas']];
export const ESP_NUMEROS = [['', 'Padrão'], ['proportional', 'Proporcional'], ['tabular', 'Tabular']];
export const FORMAS_NUMERO = [['', 'Padrão'], ['lining', 'Alinhadas'], ['oldStyle', 'Estilo Antigo']];
const W14 = 'http://schemas.microsoft.com/office/word/2010/wordml';
const OT = ['ligatures', 'numForm', 'numSpacing', 'stylisticSets', 'cntxtAlts'];
/** troca os cinco do OpenType no fim do rPr, na ordem do Word (o resto fica como está) */
export function comOpenType(rPr, { lig = '', numForma = '', numEsp = '', conjEst = 0, altCtx = false }) {
  let x = rPr || '';
  for (const n of OT) x = x.replace(new RegExp(`<w14:${n}\\b[^>]*?(?:/>|>[\\s\\S]*?</w14:${n}>)`, 'g'), '');
  const novo = (lig ? `<w14:ligatures xmlns:w14="${W14}" w14:val="${lig}"/>` : '') + (numForma ? `<w14:numForm xmlns:w14="${W14}" w14:val="${numForma}"/>` : '')
    + (numEsp ? `<w14:numSpacing xmlns:w14="${W14}" w14:val="${numEsp}"/>` : '') + (Number(conjEst) > 0 ? `<w14:stylisticSets xmlns:w14="${W14}"><w14:styleSet w14:id="${Number(conjEst)}"/></w14:stylisticSets>` : '')
    + (altCtx ? `<w14:cntxtAlts xmlns:w14="${W14}"/>` : '');
  if (!novo) return x === '<w:rPr></w:rPr>' ? '' : x;
  if (!x) return `<w:rPr>${novo}</w:rPr>`;
  return /<\/w:rPr>\s*$/.test(x) ? x.replace(/<\/w:rPr>\s*$/, novo + '</w:rPr>') : x + novo;
}

/** o que a janela mostra, a partir do formato calculado do trecho (E.trecho) */
export function lerFonte(r = {}) {
  return {
    fonte: r.fonte || '', pt: r.pt || 11, negrito: !!r.negrito, italico: !!r.italico, cor: r.cor || '',
    uEstilo: r.sublinhado ? (r.uEstilo || 'single') : '', uCor: r.uCor || '', tachado: !!r.tachado && !r.tachadoDuplo, tachadoDuplo: !!r.tachadoDuplo,
    posicao: r.posicao || '', versalete: !!r.versalete, caps: !!r.caps, oculto: !!r.oculto,
    contorno: !!r.contorno, sombra: !!r.sombra, relevo: !!r.relevo, baixoRelevo: !!r.baixoRelevo, enfase: r.enfase || '',
    escala: r.escala || 100, espaco: Math.round((r.espaco || 0) * 10) / 10, elevar: r.elevar || 0, kern: r.kern || 0,
    lig: r.lig || '', numEsp: r.numEsp || '', numForma: r.numForma || '', conjEst: r.conjEst || 0, altCtx: !!r.altCtx,
  };
}

const hex = (c) => String(c || '').replace('#', '').toUpperCase();
const twips = (pt) => String(Math.round(pt * 20));
/** liga ou desliga uma propriedade de ligar: igual à base sai do trecho; diferente grava (desligar o que o estilo liga grava val="0") */
const liga = (rPr, tag, quer, naBase) => porRPr(rPr, tag, quer === !!naBase ? null : quer ? `<${tag}/>` : `<${tag} w:val="0"/>`);

/** muda(rPr, base) com só as chaves de o (as que a pessoa mudou na janela) */
export function FONTE_JANELA(o) {
  return (rPr0, rp = {}) => {
    let x = rPr0 || '';
    const tem = (k) => Object.prototype.hasOwnProperty.call(o, k);
    if (tem('fonte') && o.fonte) x = porRPr(x, 'w:rFonts', o.fonte === rp.fonte ? null : `<w:rFonts w:ascii="${o.fonte}" w:hAnsi="${o.fonte}" w:cs="${o.fonte}"/>`);
    if (tem('pt') && Number(o.pt) > 0) { const v = String(Math.round(Number(o.pt) * 2)); x = porRPr(x, 'w:sz', Number(o.pt) === rp.pt ? null : `<w:sz w:val="${v}"/>`); x = porRPr(x, 'w:szCs', Number(o.pt) === rp.pt ? null : `<w:szCs w:val="${v}"/>`); }
    if (tem('negrito')) { x = liga(x, 'w:b', !!o.negrito, rp.negrito); x = porRPr(x, 'w:bCs', null); }
    if (tem('italico')) { x = liga(x, 'w:i', !!o.italico, rp.italico); x = porRPr(x, 'w:iCs', null); }
    if (tem('cor')) x = porRPr(x, 'w:color', o.cor ? `<w:color w:val="${hex(o.cor)}"/>` : rp.cor ? '<w:color w:val="auto"/>' : null);
    if (tem('uEstilo') || tem('uCor')) {
      const est = tem('uEstilo') ? o.uEstilo : ((/<w:u\b[^>]*w:val="(\w+)"/.exec(x) || [])[1] || (rp.sublinhado ? rp.uEstilo || 'single' : ''));
      const cor = tem('uCor') ? o.uCor : ((/<w:u\b[^>]*w:color="(\w+)"/.exec(x) || [])[1] || '');
      x = porRPr(x, 'w:u', est && est !== 'none' ? `<w:u w:val="${est}"${cor && cor !== 'auto' ? ` w:color="${hex(cor)}"` : ''}/>` : rp.sublinhado ? '<w:u w:val="none"/>' : null);
    }
    if (tem('tachado')) x = liga(x, 'w:strike', !!o.tachado, rp.tachado);
    if (tem('tachadoDuplo')) x = liga(x, 'w:dstrike', !!o.tachadoDuplo, rp.tachadoDuplo);
    if (tem('posicao')) x = porRPr(x, 'w:vertAlign', o.posicao ? `<w:vertAlign w:val="${o.posicao === 'sub' ? 'subscript' : 'superscript'}"/>` : rp.posicao ? '<w:vertAlign w:val="baseline"/>' : null);
    if (tem('versalete')) x = liga(x, 'w:smallCaps', !!o.versalete, rp.versalete);
    if (tem('caps')) x = liga(x, 'w:caps', !!o.caps, rp.caps);
    if (tem('oculto')) x = liga(x, 'w:vanish', !!o.oculto, rp.oculto);
    if (tem('contorno')) x = liga(x, 'w:outline', !!o.contorno, rp.contorno);
    if (tem('sombra')) x = liga(x, 'w:shadow', !!o.sombra, rp.sombra);
    if (tem('relevo')) x = liga(x, 'w:emboss', !!o.relevo, rp.relevo);
    if (tem('baixoRelevo')) x = liga(x, 'w:imprint', !!o.baixoRelevo, rp.baixoRelevo);
    if (tem('enfase')) x = porRPr(x, 'w:em', o.enfase ? `<w:em w:val="${o.enfase}"/>` : rp.enfase ? '<w:em w:val="none"/>' : null);
    if (tem('escala')) { const v = Math.max(1, Math.min(600, Math.round(Number(o.escala) || 100))); x = porRPr(x, 'w:w', v === (rp.escala || 100) ? null : `<w:w w:val="${v}"/>`); }
    if (tem('espaco')) { const v = Math.max(-31.5, Math.min(1584, Number(o.espaco) || 0)); x = porRPr(x, 'w:spacing', v === (rp.espaco || 0) ? null : `<w:spacing w:val="${twips(v)}"/>`); }
    if (tem('elevar')) { const v = Math.max(-1584, Math.min(1584, Number(o.elevar) || 0)); x = porRPr(x, 'w:position', v === (rp.elevar || 0) ? null : `<w:position w:val="${Math.round(v * 2)}"/>`); }
    if (['lig', 'numEsp', 'numForma', 'conjEst', 'altCtx'].some(tem)) { const k = (c, padrao) => (tem(c) ? o[c] : rp[c] ?? padrao); x = comOpenType(x, { lig: k('lig', ''), numForma: k('numForma', ''), numEsp: k('numEsp', ''), conjEst: k('conjEst', 0), altCtx: !!k('altCtx', false) }); }
    if (tem('kern')) { const v = Math.max(0, Math.min(1638, Number(o.kern) || 0)); x = porRPr(x, 'w:kern', v === (rp.kern || 0) ? null : `<w:kern w:val="${Math.round(v * 2)}"/>`); }
    return x;
  };
}
/** só o que mudou entre o que a janela abriu e o que voltou */
export function mudancas(antes, depois) {
  const o = {};
  for (const k of CHAVES) if (k in depois && String(depois[k] ?? '') !== String(antes[k] ?? '')) o[k] = depois[k];
  return exclusoes(o);
}
/** os pares que se excluem, como no Word */
export function exclusoes(o) {
  if (o.tachadoDuplo) o.tachado = false; if (o.tachado) o.tachadoDuplo = false;
  if (o.caps) o.versalete = false; if (o.versalete) o.caps = false;
  if (o.relevo) { o.baixoRelevo = false; o.contorno = false; } if (o.baixoRelevo) { o.relevo = false; o.contorno = false; }
  return o;
}

/** os botões de ligar e desligar do menu Efeitos de Texto (e o sombreamento e a borda do caractere) */
export const EFEITO = (chave, ligar) => (rPr, rp = {}) => {
  if (chave === 'sombreamentoCaractere') return porRPr(rPr, 'w:shd', ligar ? '<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>' : rp.sombreamento ? '<w:shd w:val="clear" w:color="auto" w:fill="auto"/>' : null);
  if (chave === 'bordaCaractere') return porRPr(rPr, 'w:bdr', ligar ? '<w:bdr w:val="single" w:sz="4" w:space="0" w:color="auto"/>' : rp.borda ? '<w:bdr w:val="nil"/>' : null);
  return FONTE_JANELA(exclusoes({ [chave]: !!ligar }))(rPr, rp);
};
