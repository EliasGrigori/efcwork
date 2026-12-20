/* Vértice Docs (v0.6.209, etapa 0.8.13c): Personalizar a Faixa de Opções do Documento, como no Word.
   A pessoa esconde abas e grupos, muda a ordem e o nome das abas e cria abas e grupos seus com os comandos que escolher.
   Fica neste aparelho (localStorage). O Arquivo não some (como no Word). Só regras: a janela fica em documento/janelaFaixa.jsx. */

export const CHAVE_FAIXA = 'vertice-faixa-docx';
const VAZIA = () => ({ escondidas: {}, gruposEscondidos: {}, nomes: {}, ordem: [], novas: [] });

/** { escondidas: { abaId: true }, gruposEscondidos: { 'abaId|Grupo': true }, nomes: { abaId: 'Nome' }, ordem: [abaId...],
    novas: [{ id: 'minha1', nome, depoisDe: abaId, grupos: [{ nome, cmds: [id...] }] }] } */
export function lerFaixa() {
  try { const c = JSON.parse(localStorage.getItem(CHAVE_FAIXA) || 'null'); return c && typeof c === 'object' ? { ...VAZIA(), ...c } : VAZIA(); } catch { return VAZIA(); }
}
export function gravarFaixa(c) { try { localStorage.setItem(CHAVE_FAIXA, JSON.stringify(c)); return true; } catch { return false; } }
export const faixaVazia = VAZIA;
export const ehPadrao = (c) => !Object.keys(c.escondidas).length && !Object.keys(c.gruposEscondidos).length && !Object.keys(c.nomes).length && !c.ordem.length && !c.novas.length;

/** os comandos de um grupo da pessoa: até 2 grandes; mais que isso, em colunas de 3 pequenos (com o nome) */
export function itensDoGrupo(cmds) {
  if (cmds.length <= 2) return cmds.map((id) => ['g', id]);
  const out = [];
  for (let i = 0; i < cmds.length; i += 3) out.push(['col', cmds.slice(i, i + 3)]);
  return out;
}
/** a aba da pessoa no formato da faixa */
export const abaDaPessoa = (n) => ({ id: n.id, nome: n.nome, pessoal: true, grupos: n.grupos.map((g) => ({ nome: g.nome, itens: itensDoGrupo(g.cmds) })) });

/** todas as abas (as do Word e as da pessoa) na ordem da pessoa, com o nome que ela deu; sem esconder nada (para a janela) */
export function abasNaOrdem(base, c) {
  const lista = [];
  for (const a of base) {
    lista.push(c.nomes[a.id] ? { ...a, nome: c.nomes[a.id] } : a);
    for (const n of c.novas.filter((x) => x.depoisDe === a.id)) lista.push(abaDaPessoa(n));
  }
  for (const n of c.novas.filter((x) => !base.some((a) => a.id === x.depoisDe))) lista.push(abaDaPessoa(n));
  if (!c.ordem.length) return lista;
  const pos = (id) => { const k = c.ordem.indexOf(id); return k < 0 ? 1e6 : k; };
  const [primeira, ...resto] = lista;
  return primeira && primeira.id === 'arquivo' ? [primeira, ...resto.map((a, i) => [a, i]).sort((x, y) => pos(x[0].id) - pos(y[0].id) || x[1] - y[1]).map((x) => x[0])] : lista;
}

/** a faixa do Documento com o que a pessoa personalizou (outros módulos: como veio) */
export function aplicarFaixa(mod, base, c = lerFaixa()) {
  if (mod !== 'docx' || ehPadrao(c)) return base;
  return abasNaOrdem(base, c)
    .filter((a) => a.id === 'arquivo' || !c.escondidas[a.id])
    .map((a) => ({ ...a, grupos: a.grupos.filter((g) => !c.gruposEscondidos[a.id + '|' + g.nome]) }))
    .filter((a) => a.grupos.length);
}
/** um id novo para a aba da pessoa */
export const novoId = (c) => { let i = 1; while (c.novas.some((n) => n.id === 'minha' + i)) i++; return 'minha' + i; };
