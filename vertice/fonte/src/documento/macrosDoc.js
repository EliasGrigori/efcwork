/* Vértice Docs · Documento (v0.6.208, etapa 0.8.13b): Macros e Personalizar Teclado, como no Word.
   - Gravar Macro: guarda os comandos (faixa, menus, atalhos do app) e o texto digitado, com Enter, Backspace, Delete, Tab e os atalhos
     do editor (Ctrl+B...). Como no Word, os cliques do mouse no texto não entram.
   - As macros e os atalhos da pessoa ficam neste aparelho (localStorage), como os Modelos pessoais.
   Só regras e o guardar: a tela fica em janelasMacros.jsx. */

export const CHAVE_MACROS = 'vertice-macros-docx';
export const CHAVE_ATALHOS = 'vertice-atalhos-docx';
/** comandos que não entram na gravação (os da própria macro e os que só olham) */
export const FORA_DA_GRAVACAO = /^(exibir\.(macros|gravarMacro|pausarMacro)|ferramentas\.(personalizarTeclado|personalizarFaixa)|app\.|valor\.)/;

const ler = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? padrao : v; } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

/** [{ nome, desc, passos: [{ t: 'cmd', id } | { t: 'txt', s } | { t: 'tecla', k }], quando }] */
export const lerMacros = () => { const l = ler(CHAVE_MACROS, []); return Array.isArray(l) ? l.filter((m) => m && m.nome && Array.isArray(m.passos)) : []; };
export const gravarMacros = (l) => gravar(CHAVE_MACROS, l);
/** { 'Ctrl+Shift+K': 'cmd:formatar.negrito' | 'macro:Nome' | '-' (o atalho de fábrica tirado) } */
export const lerAtalhos = () => { const m = ler(CHAVE_ATALHOS, {}); return m && typeof m === 'object' && !Array.isArray(m) ? m : {}; };
export const gravarAtalhos = (m) => gravar(CHAVE_ATALHOS, m);

/** nome de macro como o Word aceita: letra no começo, só letras, números e _ (sem espaço) */
export const nomeValido = (n) => /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9_]{0,79}$/.test(String(n || ''));
export const proximoNome = (l = lerMacros()) => { let i = 1; while (l.some((m) => m.nome === 'Macro' + i)) i++; return 'Macro' + i; };

const NOMES_TECLA = { ' ': 'Espaço', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc' };
/** a combinação da tecla, do jeito que o Vértice escreve: 'Ctrl+Shift+K', 'Alt+F5', 'F9'. null = só um modificador */
export function comboDe(ev) {
  const k = ev.key || '';
  if (/^(Control|Shift|Alt|Meta|AltGraph|CapsLock|Dead|Unidentified)$/.test(k)) return null;
  const m = /^(Key([A-Z])|Digit(\d)|Numpad(\d))$/.exec(ev.code || '');
  const base = m ? (m[2] || m[3] || m[4]) : NOMES_TECLA[k] || (k.length === 1 ? k.toUpperCase() : k);
  return [(ev.ctrlKey || ev.metaKey) && 'Ctrl', ev.altKey && 'Alt', ev.shiftKey && 'Shift', base].filter(Boolean).join('+');
}
/** atalho que a pessoa pode usar: com Ctrl ou Alt, ou uma tecla F (sem tirar as teclas de escrever) */
export const comboValido = (c) => !!c && (/^(Ctrl|Alt)\+/.test(c) || /(^|\+)F([1-9]|1[0-2])$/.test(c));
/** escreve o atalho de fábrica do jeito de comboDe ('Shift+Ctrl+K' e 'Ctrl+Shift+K' são iguais) */
export function normalizar(a) {
  const p = String(a || '').split('+').filter(Boolean), mods = ['Ctrl', 'Alt', 'Shift'].filter((x) => p.includes(x));
  const resto = p.filter((x) => !mods.includes(x)).join('+');
  return [...mods, resto.length === 1 ? resto.toUpperCase() : resto].join('+');
}

/** para onde vai a combinação: o atalho da pessoa vence o de fábrica. padroes: { idDoComando: 'Ctrl+B' } */
export function quemTem(combo, atalhos = lerAtalhos(), padroes = {}) {
  const meu = atalhos[combo];
  if (meu && meu !== '-') return meu;
  if (meu === '-') return null;
  const id = Object.keys(padroes).find((i) => normalizar(padroes[i]) === combo);
  return id ? 'cmd:' + id : null;
}
/** as teclas do comando (ou da macro): as de fábrica que continuam e as da pessoa */
export function teclasDe(alvo, atalhos = lerAtalhos(), padroes = {}) {
  const out = Object.keys(atalhos).filter((c) => atalhos[c] === alvo);
  const id = alvo.startsWith('cmd:') ? alvo.slice(4) : null;
  if (id && padroes[id]) { const c = normalizar(padroes[id]); if (!(c in atalhos) && !out.includes(c)) out.unshift(c); }
  return out;
}
export function atribuir(combo, alvo, atalhos = lerAtalhos()) { const n = { ...atalhos, [combo]: alvo }; gravarAtalhos(n); return n; }
/** tirar uma tecla: a da pessoa some; a de fábrica fica marcada como tirada ('-') */
export function remover(combo, padroes = {}, atalhos = lerAtalhos()) {
  const n = { ...atalhos }; delete n[combo];
  if (Object.keys(padroes).some((i) => normalizar(padroes[i]) === combo)) n[combo] = '-';
  gravarAtalhos(n); return n;
}

/** a gravação: cmd(id), tecla(ev) e fim() (os passos, com os textos seguidos juntos num passo só) */
export function novoGravador() {
  const passos = [];
  let pausado = false;
  const txt = (s) => { const u = passos[passos.length - 1]; if (u && u.t === 'txt') u.s += s; else passos.push({ t: 'txt', s }); };
  return {
    get pausado() { return pausado; },
    pausar(v = !pausado) { pausado = v; },
    cmd(id) { if (!pausado && !FORA_DA_GRAVACAO.test(id)) passos.push({ t: 'cmd', id }); },
    /** a tecla no texto, depois do editor (prevenida = o editor fez algo com ela) */
    tecla(ev) {
      if (pausado || ev.isComposing) return;
      const ctrl = ev.ctrlKey || ev.metaKey;
      if (!ctrl && !ev.altKey && ev.key && (ev.key.length === 1 || ev.key === 'Dead' || ev.key === 'Process')) return; /* o texto vem pelo beforeinput (acentos e teclado do celular também) */
      if (['Enter', 'Backspace', 'Delete', 'Tab'].includes(ev.key) || (ev.defaultPrevented && (ctrl || ev.altKey))) { const k = comboDe(ev); if (k) passos.push({ t: 'tecla', k, key: ev.key, code: ev.code, ctrl, alt: ev.altKey, shift: ev.shiftKey }); }
    },
    /** o texto que o navegador vai pôr (beforeinput insertText, ou o fim de uma composição com acento) */
    texto(s) { if (!pausado && s) txt(s); },
    passos: () => passos.slice(),
  };
}

/** roda a macro: executar(id) para os comandos; escrever(s) para o texto; tecla(passo) para as teclas. Um passo por vez, na ordem */
export async function rodarMacro(m, { executar, escrever, tecla }) {
  for (const p of m.passos) {
    if (p.t === 'cmd') executar(p.id);
    else if (p.t === 'txt') escrever(p.s);
    else if (p.t === 'tecla') tecla(p);
    await new Promise((r) => setTimeout(r, 0));
  }
}
/** o resumo da macro para a janela: "3 comandos, 42 letras e 2 teclas" */
export function resumo(m) {
  const n = (t) => m.passos.filter((p) => p.t === t).length, letras = m.passos.filter((p) => p.t === 'txt').reduce((a, p) => a + p.s.length, 0);
  return [`${n('cmd')} comando${n('cmd') === 1 ? '' : 's'}`, `${letras} letra${letras === 1 ? '' : 's'}`, `${n('tecla')} tecla${n('tecla') === 1 ? '' : 's'}`].join(', ');
}
