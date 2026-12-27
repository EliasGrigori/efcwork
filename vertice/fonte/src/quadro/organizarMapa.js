/* Vértice Docs · Quadro (v0.6.181, 0.8.4c): Organizar em árvore ou grade com um clique (F515) e Recolher e abrir ramos do mapa (F517).
   - Árvore: a partir do cartão escolhido (ou do cartão de cima de todos, seguindo as setas até a raiz), os filhos vão à direita, um
     embaixo do outro, cada ramo com a altura que precisa; o cartão de cima fica parado.
   - Grade: os escolhidos (dois ou mais) em linhas e colunas iguais, na ordem de leitura, a partir do canto de cima à esquerda.
   - Recolher: o cartão guarda rec: true e todo o ramo dele some da tela, do PNG e do PDF (as setas também); o cartão mostra
     "+N" com quantos estão escondidos; Abrir mostra de novo. Nada é apagado.
   Sem tela (testado no node). */
import { listaItens, listaSetas, ehFundo } from './modelo.js';

const ESP_X = 80, ESP_Y = 24, ESP_GRADE = 30;
const ligavel = (c, id) => { const it = c.itens[id]; return !!it && !ehFundo(it) && it.tipo !== 'legenda'; };
/** Os filhos de um cartão: para onde saem as setas dele (na ordem de cima para baixo). */
export function filhosDe(c, id) {
  const ids = [];
  for (const s of listaSetas(c)) if (s.de.id === id && s.para.id !== id && ligavel(c, s.para.id) && !ids.includes(s.para.id)) ids.push(s.para.id);
  return ids.sort((a, b) => c.itens[a].y - c.itens[b].y || c.itens[a].x - c.itens[b].x);
}
const paiDe = (c, id) => { const s = listaSetas(c).find((x) => x.para.id === id && x.de.id !== id && ligavel(c, x.de.id)); return s ? s.de.id : null; };
/** A raiz do mapa: sobe pelas setas até o cartão que não tem pai (sem andar em círculo). */
export function raizDe(c, id) {
  const vistos = new Set([id]); let r = id;
  for (let p = paiDe(c, r); p && !vistos.has(p); p = paiDe(c, r)) { vistos.add(p); r = p; }
  return r;
}
/** v0.6.285 (Grok 181.O5): com uma seta que volta para o começo não há "cartão sem pai": vale o do círculo que está mais à esquerda (e mais alto) */
export function comecoDoMapa(c, id) {
  const r = raizDe(c, id); if (!paiDe(c, r)) return { raiz: r, volta: false };
  const caminho = [r]; for (let p = paiDe(c, r); p && !caminho.includes(p); p = paiDe(c, p)) caminho.push(p);
  return { raiz: caminho.sort((a, b) => c.itens[a].x - c.itens[b].x || c.itens[a].y - c.itens[b].y)[0], volta: true };
}
/** Todos os de baixo de um cartão (o ramo inteiro), sem ele. */
export function ramoDe(c, id) {
  const out = [], vistos = new Set([id]), fila = [id];
  while (fila.length) for (const f of filhosDe(c, fila.shift())) if (!vistos.has(f)) { vistos.add(f); out.push(f); fila.push(f); }
  return out;
}

/** Organizar em árvore: { mud, n } ou { erro }. */
export function mudancasArvore(c, ids) {
  const esc = ids.filter((i) => ligavel(c, i));
  if (esc.length !== 1) return { erro: 'Escolha um cartão do mapa (o de cima ou qualquer um dele) para organizar em árvore.' };
  const { raiz, volta } = comecoDoMapa(c, esc[0]);
  if (!filhosDe(c, raiz).length) return { erro: 'Este cartão não tem cartões ligados por seta saindo dele. Use Tab para criar o próximo, já ligado.' };
  const vistos = new Set([raiz]), filhos = new Map(), altura = new Map();
  const montar = (id) => { const fs = c.itens[id].rec ? [] : filhosDe(c, id).filter((f) => !vistos.has(f)); fs.forEach((f) => vistos.add(f)); filhos.set(id, fs); fs.forEach(montar); };
  montar(raiz);
  const alt = (id) => { if (altura.has(id)) return altura.get(id); const fs = filhos.get(id); const it = c.itens[id]; const h = fs.length ? Math.max(it.h, fs.reduce((s, f) => s + alt(f), 0) + ESP_Y * (fs.length - 1)) : it.h; altura.set(id, h); return h; };
  alt(raiz);
  /* largura de cada coluna (nível) pelo maior cartão dela */
  const nivel = new Map([[raiz, 0]]), larg = [];
  const nivelar = (id) => { const n = nivel.get(id); larg[n] = Math.max(larg[n] || 0, c.itens[id].w); for (const f of filhos.get(id)) { nivel.set(f, n + 1); nivelar(f); } };
  nivelar(raiz);
  const xDoNivel = (n) => c.itens[raiz].x + larg.slice(0, n).reduce((s, w) => s + w + ESP_X, 0);
  const mud = {};
  const pos = (id, topo) => {
    const it = c.itens[id], h = altura.get(id), fs = filhos.get(id);
    const novoY = id === raiz ? it.y : Math.round(topo + (h - it.h) / 2), novoX = id === raiz ? it.x : Math.round(xDoNivel(nivel.get(id)));
    if ((novoX !== it.x || novoY !== it.y) && !it.trava) mud['itens.' + id] = { ...it, x: novoX, y: novoY };
    const meio = id === raiz ? it.y + it.h / 2 : novoY + it.h / 2, total = fs.reduce((s, f) => s + altura.get(f), 0) + ESP_Y * Math.max(0, fs.length - 1);
    let y = meio - total / 2;
    for (const f of fs) { pos(f, y); y += altura.get(f) + ESP_Y; }
  };
  pos(raiz, c.itens[raiz].y);
  return { mud, n: vistos.size, ...(volta ? { volta: String(c.itens[raiz].texto || '').trim().slice(0, 40) || 'o cartão da esquerda' } : {}) };
}

/** Organizar em grade: { mud, n } ou { erro }. */
export function mudancasGrade(c, ids) {
  const its = ids.map((i) => c.itens[i]).filter((it) => it && !ehFundo(it) && !it.trava);
  if (its.length < 2) return { erro: 'Escolha dois ou mais itens soltos (não travados) para organizar em grade.' };
  const linhaDe = (it) => Math.round(it.y / 40);
  its.sort((a, b) => linhaDe(a) - linhaDe(b) || a.x - b.x);
  const cols = Math.ceil(Math.sqrt(its.length)), w = Math.max(...its.map((i) => i.w)) + ESP_GRADE, h = Math.max(...its.map((i) => i.h)) + ESP_GRADE;
  const x0 = Math.min(...its.map((i) => i.x)), y0 = Math.min(...its.map((i) => i.y));
  const mud = {};
  its.forEach((it, k) => { const x = Math.round(x0 + (k % cols) * w), y = Math.round(y0 + Math.floor(k / cols) * h); if (x !== it.x || y !== it.y) mud['itens.' + it.id] = { ...it, x, y }; });
  return { mud, n: its.length, cols };
}

/** Recolher (true) ou abrir (false) os ramos dos escolhidos: { mud, n } ou { erro }. */
export function mudancasRecolher(c, ids, recolher) {
  const its = ids.map((i) => c.itens[i]).filter((it) => it && ligavel(c, it.id) && (recolher ? filhosDe(c, it.id).length : it.rec));
  if (!its.length) return { erro: recolher ? 'Escolha um cartão do mapa que tenha cartões ligados saindo dele (o ramo que vai ser recolhido).' : 'O cartão escolhido não está recolhido.' };
  const mud = {};
  for (const it of its) { const novo = { ...it }; if (recolher) novo.rec = true; else delete novo.rec; mud['itens.' + it.id] = novo; }
  return { mud, n: its.length };
}
/** Os que estão escondidos por um ramo recolhido (Set de ids) e quantos cada cartão recolhido esconde (Map). */
export function escondidos(c) {
  const fora = new Set(), conta = new Map();
  for (const it of listaItens(c)) if (it.rec) { const r = ramoDe(c, it.id).filter((x) => x !== it.id); conta.set(it.id, r.length); r.forEach((x) => fora.add(x)); }
  return { fora, conta };
}
/** O quadro só com o que aparece (sem os ramos recolhidos e as setas deles), para a tela, o PNG e o PDF. */
export function semRecolhidos(c) {
  const { fora } = escondidos(c);
  if (!fora.size) return c;
  const itens = {}, setas = {};
  for (const [id, it] of Object.entries(c.itens)) if (!fora.has(id)) itens[id] = it;
  for (const [id, s] of Object.entries(c.setas)) if (!fora.has(s.de.id) && !fora.has(s.para.id)) setas[id] = s;
  return { ...c, itens, setas };
}
