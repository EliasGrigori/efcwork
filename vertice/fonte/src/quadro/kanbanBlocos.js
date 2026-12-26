/* Vértice Docs · Kanban com milhares de cartões (v0.6.271). Com muitos cartões, cada passo do rolar fazia o navegador conferir todos, um por um.
   Agora os cartões de cada coluna ficam em blocos: o navegador confere os blocos e só entra nos que estão perto da tela. Todos os cartões continuam
   na página (o Localizar do navegador acha). Ao abrir, os da tela vêm primeiro e os outros entram aos poucos, com a tela livre.
   Quadro com até 1.200 cartões: tudo como antes, sem blocos. */
export const EM_BLOCOS = 1200, BLOCO = 30, GAP = 10;

/** a lista da coluna em blocos: [{ i, itens }] */
export function emBlocos(lista) { const r = []; for (let i = 0; i < lista.length; i += BLOCO) r.push({ i: r.length, itens: lista.slice(i, i + BLOCO) }); return r; }

const blocosDe = (lista) => [...lista.children].filter((e) => e.classList.contains('kb-bloco'));
const visivel = (e) => e.style.display !== 'none', ehItem = (e) => e.classList.contains('kb-item');
const doBloco = (b) => [...b.children].filter((e) => ehItem(e) && visivel(e));

/** os cartões (e a vaga) que vale medir: sem blocos, todos; com blocos, só os dos blocos perto da tela (medir os outros obrigaria o navegador a montá-los) */
export function itensParaMedir(raiz, folga = 300) {
  const R = raiz.getBoundingClientRect(), out = [];
  for (const l of raiz.querySelectorAll('.kb-lista')) {
    const bs = blocosDe(l); if (!bs.length) { for (const e of l.children) if (ehItem(e) || e.classList.contains('kb-vaga-viva')) out.push(e); continue; }
    for (const b of bs) { const r = b.getBoundingClientRect(); if (r.bottom > R.top - folga && r.top < R.bottom + folga && r.right > R.left - folga && r.left < R.right + folga) for (const e of b.children) if (ehItem(e) || e.classList.contains('kb-vaga-viva')) out.push(e); }
  }
  return out;
}
/** o cartão que fica logo depois da vaga (atravessa o fim do bloco) */
export function proxNaColuna(e) {
  let n = e.nextElementSibling; while (n && !(ehItem(n) && visivel(n))) n = n.nextElementSibling; if (n || !e.parentNode.classList.contains('kb-bloco')) return n;
  for (let b = e.parentNode.nextElementSibling; b; b = b.nextElementSibling) { const d = b.classList.contains('kb-bloco') ? doBloco(b) : []; if (d.length) return d[0]; } return null;
}
/** o cartão antes do qual a vaga entra. passa(cartão): a mão está acima do meio dele; topo(e): onde ele fica na tela, sem o deslize; my: a mão */
export function antesDeQual(lista, my, topo, passa) {
  const bs = blocosDe(lista); if (!bs.length) return [...lista.children].find((k) => ehItem(k) && visivel(k) && passa(k)) || null;
  for (const b of bs) { if (my > topo(b) + b.offsetHeight + GAP) continue; const k = doBloco(b).find(passa); if (k) return k; } return null;
}
/** o último cartão da coluna já na página */
export const ultimoDe = (lista) => { const bs = blocosDe(lista); if (!bs.length) return [...lista.children].filter((k) => ehItem(k) && visivel(k)).pop() || null; for (const b of bs.reverse()) { const d = doBloco(b); if (d.length) return d.pop(); } return null; };
/** quantos cartões estão antes da vaga (o bloco que ainda não entrou conta pelo número dele) */
export function indiceDaVaga(lista, vaga) {
  let n = 0; const conta = (l) => { for (const e of l) { if (e === vaga) return true; if (e.classList.contains('kb-bloco')) { if (e.dataset.n) n += Number(e.dataset.n); else if (conta(e.children)) return true; } else if (ehItem(e) && visivel(e)) n++; } return false; }; conta(lista.children); return n;
}
