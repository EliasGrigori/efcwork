/* Vértice Docs v0.6.221 (0.8.18b, V219-S1 e L-02): as fórmulas com referência de tabela (Tabela[Coluna], Tabela[@Coluna],
   Tabela[[#Cabeçalhos],[Coluna]]...) continuam assim no Excel salvo. O motor calcula com endereços (como sempre); a fórmula
   como veio do Excel, ou como foi digitada, fica guardada em cel.fo = [original em inglês, fórmula do motor] e vai para o
   arquivo SÓ se, convertida de novo com as tabelas de agora e na linha de agora, der exatamente a fórmula do motor (tabela
   ou coluna renomeada, apagada, fórmula mudada: vai com endereços, como antes). */
import { trocarTabelas, tirarPrefixos, porPrefixos } from './xlsx/formulas.js';
import { paraGuardar } from './formula.js';

/** As tabelas do livro no formato que trocarTabelas usa (a aba pelo nome). */
export function mapaTabelas(c) {
  const mapa = new Map();
  for (const [k, tb] of Object.entries((c && c.tabelas) || {})) { const a = c.abas[tb.aba]; if (a) mapa.set(k, { ...tb, aba: a.nome }); }
  return mapa;
}

/** A fórmula original (com as referências de tabela) se ainda vale; senão null. Para o gravar. */
export function formulaOriginal(cel, mapa, nomeAba, l) {
  if (!cel || !Array.isArray(cel.fo) || typeof cel.fo[0] !== 'string' || cel.f == null) return null;
  const o = cel.fo[0];
  if (o.indexOf('[') < 0) return cel.fo[1] === cel.f ? o : null;
  try { return trocarTabelas(tirarPrefixos(o), mapa, { aba: nomeAba, l }) === cel.f ? o : null; } catch { return null; }
}

/* os pedaços Tabela[...] (com os colchetes de dentro) de uma fórmula, só de tabelas que existem, fora de textos entre aspas */
function pedacos(t, mapa) {
  const out = [];
  let aspas = false;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '"') { aspas = !aspas; continue; }
    if (aspas) continue;
    const m = /^[A-Za-z_\\À-ÿ][\wÀ-ÿ.]*\[/.exec(t.slice(i));
    if (!m || (i > 0 && /[\w.$!À-ÿ]/.test(t[i - 1]))) continue;
    const nome = m[0].slice(0, -1);
    if (!mapa.has(nome.toLowerCase())) { i += nome.length - 1; continue; }
    let prof = 0, k = i + nome.length;
    for (; k < t.length; k++) { if (t[k] === "'") { k++; continue; } if (t[k] === '[') prof++; else if (t[k] === ']' && --prof === 0) break; }
    if (prof !== 0) return null;
    out.push([i, k + 1]); i = k;
  }
  return out;
}
/* o pedaço digitado em português, do jeito que o Excel grava no arquivo */
function pedacoParaArquivo(p) {
  let x = p.replace(/#cabeçalhos?/gi, '#Headers').replace(/#cabecalhos?/gi, '#Headers').replace(/#tudo/gi, '#All').replace(/#dados/gi, '#Data')
    .replace(/#totais/gi, '#Totals').replace(/#esta linha/gi, '#This Row').replace(/\]\s*;\s*\[/g, '],[');
  const n = x.indexOf('[');
  const dentro = x.slice(n + 1, -1);
  if (dentro.startsWith('@')) { const col = dentro.slice(1); x = x.slice(0, n) + '[[#This Row],' + (col.startsWith('[') ? col : '[' + col + ']') + ']'; }
  return x;
}

/** Fórmula digitada (texto em português, com "=") e a fórmula do motor: a original em inglês com as referências de tabela, ou null. */
export function originalComTabelas(c, texto, f, abaId, l) {
  if (typeof texto !== 'string' || texto[0] !== '=' || texto.indexOf('[') < 0 || f == null || !c || !c.tabelas || !c.abas[abaId]) return null;
  const mapa = mapaTabelas(c); if (!mapa.size) return null;
  const ps = pedacos(texto, mapa); if (!ps || !ps.length) return null;
  let modelo = '', ult = 0; const trocas = [];
  ps.forEach(([a, b], i) => { modelo += texto.slice(ult, a) + 'QQTABVERTICE' + i + 'QQ'; trocas.push(pedacoParaArquivo(texto.slice(a, b))); ult = b; });
  modelo += texto.slice(ult);
  let en;
  try { en = paraGuardar(modelo.slice(1)); } catch { return null; }
  en = en.replace(/QQTABVERTICE(\d+)QQ/gi, (_, i) => trocas[+i]);
  const orig = porPrefixos(en);
  return formulaOriginal({ fo: [orig, f], f }, mapa, c.abas[abaId].nome, l) ? orig : null;
}
