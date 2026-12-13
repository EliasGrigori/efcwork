/* Vértice Docs v0.6.190 (etapa 0.8.7, F197): a regra da Validação de dados numa frase simples, para a pessoa conferir
   antes de aplicar (a prévia da janela). Recebe o que está escrito na janela (textos já no jeito de mostrar). */

const OP = {
  between: (a, b) => `entre ${a} e ${b}`, notBetween: (a, b) => `fora de ${a} até ${b}`, equal: (a) => `igual a ${a}`, notEqual: (a) => `diferente de ${a}`,
  greaterThan: (a) => `maior que ${a}`, lessThan: (a) => `menor que ${a}`, greaterThanOrEqual: (a) => `de ${a} para cima`, lessThanOrEqual: (a) => `até ${a}`,
};
const OP_DATA = {
  between: (a, b) => `entre ${a} e ${b}`, notBetween: (a, b) => `fora de ${a} até ${b}`, equal: (a) => `igual a ${a}`, notEqual: (a) => `diferente de ${a}`,
  greaterThan: (a) => `depois de ${a}`, lessThan: (a) => `antes de ${a}`, greaterThanOrEqual: (a) => `de ${a} em diante`, lessThanOrEqual: (a) => `até ${a}`,
};
const NOME = { whole: 'número inteiro', decimal: 'número', date: 'data', time: 'hora' };
const vazio = (s) => !String(s ?? '').trim();
const ou = (lista) => (lista.length < 2 ? lista.join('') : lista.slice(0, -1).join(', ') + ' ou ' + lista[lista.length - 1]);

/** Itens da lista escrita (um por linha, ou separados por ; e ,), sem repetir os vazios. */
export const itensDaLista = (txt) => String(txt || '').split(/[\n;,]/).map((x) => x.trim()).filter(Boolean);

/**
 * A frase da regra. { t, op, a, b, itens (texto), faixa, vz, me, ee, mi } → { regra, vazio, erro } (três frases curtas;
 * '' quando não se aplica). Exemplo: { t:'whole', op:'between', a:'1', b:'10' } → "Só aceita número inteiro entre 1 e 10."
 */
export function fraseDaValidacao({ t, op = 'between', a = '', b = '', itens = '', faixa = '', origem = 'itens', vz = true, me = true, ee = 'stop', mi = false }) {
  let regra = '';
  if (t === 'any') regra = mi ? 'Aceita qualquer valor; só mostra o aviso ao selecionar a célula.' : 'Aceita qualquer valor.';
  else if (t === 'list') {
    if (origem === 'faixa') regra = vazio(faixa) ? 'Só aceita um item da lista (falta dizer a faixa ou o nome dos itens).' : `Só aceita um item da lista que está em ${String(faixa).trim().replace(/^=/, '')}.`;
    else {
      const l = itensDaLista(itens);
      regra = !l.length ? 'Só aceita um item da lista (falta escrever os itens).'
        : l.length === 1 ? `Só aceita "${l[0]}".`
        : l.length <= 6 ? `Só aceita um destes itens: ${ou(l)}.`
        : `Só aceita um destes ${l.length} itens: ${l.slice(0, 5).join(', ')} e mais ${l.length - 5}.`;
    }
  } else if (t === 'custom') regra = vazio(a) ? 'Só aceita o que fizer a fórmula dar VERDADEIRO (falta escrever a fórmula).' : `Só aceita o que fizer a fórmula ${String(a).trim().startsWith('=') ? String(a).trim() : '=' + String(a).trim()} dar VERDADEIRO.`;
  else if (t === 'textLength') {
    const f = (OP[op] || OP.between)(vazio(a) ? '…' : a, vazio(b) ? '…' : b);
    regra = `Só aceita texto com tamanho ${f} letras.`;
  } else if (NOME[t]) {
    const f = (t === 'date' || t === 'time' ? OP_DATA : OP)[op] || OP.between;
    regra = `Só aceita ${NOME[t]} ${f(vazio(a) ? '…' : a, vazio(b) ? '…' : b)}.`;
  }
  const frVazio = t === 'any' ? '' : vz ? 'A célula vazia também vale.' : 'A célula vazia não vale.';
  const frErro = t === 'any' ? ''
    : !me ? 'Se digitarem outra coisa, fica, sem alerta (dá para marcar depois em Dados › Circular dados inválidos).'
    : ee === 'warning' ? 'Se digitarem outra coisa, aparece um aviso que pergunta se quer continuar.'
    : ee === 'information' ? 'Se digitarem outra coisa, aparece só um recado, e o valor fica.'
    : 'Se digitarem outra coisa, o valor não entra.';
  return { regra, vazio: frVazio, erro: frErro };
}
