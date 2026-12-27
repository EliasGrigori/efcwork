/* Vértice Docs · Documento (v0.6.208, etapa 0.8.13b): o que os comandos de Macros e Personalizar Teclado fazem no Documento.
   O Documento.jsx só chama acaoMacro(id, api) e ouvirTeclado(api); a gravação fica em api.gravRef (a tela mostra "Gravando" na barra de baixo). */
import { lerMacros, gravarMacros, lerAtalhos, atribuir, proximoNome, novoGravador, rodarMacro, resumo, comboDe, comboValido, FORA_DA_GRAVACAO } from './macrosDoc.js';

/** o estado que a faixa lê (o menu Macros troca Gravar Macro por Parar Gravação) */
export const estadoGravacao = { gravando: null, pausado: false };

/** api: { gravRef, setGrav, setJanela, aviso(t), executar(id), view() } */
export function acaoMacro(id, api) {
  const g = api.gravRef.current;
  if (g && !FORA_DA_GRAVACAO.test(id) && !id.startsWith('macro.')) g.grav.cmd(id);
  if (id === 'exibir.macros') { api.setJanela({ tipo: 'macros', dados: { macros: lerMacros() }, k: Date.now() }); return true; }
  if (id === 'ferramentas.personalizarTeclado') { api.setJanela({ tipo: 'teclado', dados: { atalhos: lerAtalhos(), macros: lerMacros() }, k: Date.now() }); return true; }
  if (id === 'exibir.pausarMacro') {
    if (!g) { api.aviso('Nenhuma macro está sendo gravada.'); return true; }
    g.grav.pausar(); estadoGravacao.pausado = g.grav.pausado; api.setGrav({ nome: g.nome, pausado: g.grav.pausado });
    api.aviso(g.grav.pausado ? 'Gravação pausada: o que fizer agora não entra na macro.' : 'Gravação continuando.');
    return true;
  }
  if (id === 'exibir.gravarMacro') {
    if (g) { pararGravacao(api); return true; }
    const l = lerMacros();
    api.setJanela({ tipo: 'gravarMacro', dados: { nome: proximoNome(l), nomes: l.map((m) => m.nome), atalhos: lerAtalhos() }, k: Date.now() });
    return true;
  }
  if (id.startsWith('macro.rodar|')) { rodar(id.slice(12), api); return true; }
  return false;
}

export function comecarGravacao({ nome, desc, combo }, api) {
  api.gravRef.current = { nome, desc, combo, grav: novoGravador() };
  estadoGravacao.gravando = nome; estadoGravacao.pausado = false;
  api.setGrav({ nome, pausado: false });
  api.aviso(`Gravando a macro ${nome}. Para terminar: Exibir › Macros › Parar Gravação, ou o quadradinho na barra de baixo.`);
}
export function pararGravacao(api) {
  const g = api.gravRef.current; if (!g) return;
  api.gravRef.current = null; estadoGravacao.gravando = null; estadoGravacao.pausado = false; api.setGrav(null);
  const m = { nome: g.nome, desc: g.desc || '', passos: g.grav.passos(), atalho: g.combo || '', quando: Date.now() };
  if (!m.passos.length) { api.aviso('A gravação parou sem nenhum passo: a macro não foi guardada.'); return; }
  gravarMacros([...lerMacros().filter((x) => x.nome !== m.nome), m]);
  if (g.combo && comboValido(g.combo)) atribuir(g.combo, 'macro:' + m.nome);
  api.aviso(`Macro ${m.nome} guardada neste aparelho (${resumo(m)}).${g.combo ? ' Atalho: ' + g.combo + '.' : ''}`);
}
/** v0.6.285 (Grok V208-01): apagar uma letra comum é o navegador que faz; a tecla repetida pela macro não passa por ele, então apaga aqui
    (com Ctrl, a palavra). */
function apagarUm(w, tras, palavra) {
  const st = w.state, s = st.selection; if (!w.editable) return;
  if (!s.empty) { w.dispatch(st.tr.deleteSelection()); return; }
  const $p = s.$from, t = $p.parent.textBetween(0, $p.parent.content.size, null, '\ufffc'), i = $p.parentOffset; let n = 0;
  if (tras) { const a = t.slice(0, i); n = !a ? 0 : palavra ? (/(?:\s+|[^\s\ufffc]+\s*|\ufffc)$/.exec(a) || [''])[0].length || 1 : [...a].pop().length; if (n) w.dispatch(st.tr.delete(s.from - n, s.from)); }
  else { const b = t.slice(i); n = !b ? 0 : palavra ? (/^(?:\s+|[^\s\ufffc]+\s*|\ufffc)/.exec(b) || [''])[0].length || 1 : [...b][0].length; if (n) w.dispatch(st.tr.delete(s.from, s.from + n)); }
}
export function rodar(nome, api) {
  const m = lerMacros().find((x) => x.nome === nome);
  if (!m) { api.aviso(`A macro ${nome} não existe mais.`); return Promise.resolve(); }
  const v = api.view();
  return rodarMacro(m, {
    executar: (id) => api.executar(id),
    escrever: (s) => { const w = api.view(); if (w && w.editable) w.dispatch(w.state.tr.insertText(s)); },
    tecla: (p) => { const w = api.view(); if (!w) return; const ev = new KeyboardEvent('keydown', { key: p.key, code: p.code, ctrlKey: !!p.ctrl, altKey: !!p.alt, shiftKey: !!p.shift, bubbles: true, cancelable: true }); w.dom.dispatchEvent(ev); if (!ev.defaultPrevented && !p.alt && (p.key === 'Backspace' || p.key === 'Delete')) apagarUm(w, p.key === 'Backspace', !!p.ctrl); },
  }).then(() => { if (v) v.focus(); });
}
export function renomearMacro(de, para) {
  const l = lerMacros(); const m = l.find((x) => x.nome === de); if (!m) return;
  m.nome = para; gravarMacros(l);
  const a = lerAtalhos(); for (const k of Object.keys(a)) if (a[k] === 'macro:' + de) atribuir(k, 'macro:' + para, a);
}
export function excluirMacro(nome) {
  gravarMacros(lerMacros().filter((x) => x.nome !== nome));
  const a = lerAtalhos(); let mudou = false; for (const k of Object.keys(a)) if (a[k] === 'macro:' + nome) { delete a[k]; mudou = true; }
  if (mudou) try { localStorage.setItem('vertice-atalhos-docx', JSON.stringify(a)); } catch { /* sem guardar */ }
}

/** os atalhos da pessoa (e o que a gravação pega do teclado). Devolve a função que desliga. */
export function ouvirTeclado(api) {
  const atalho = (ev) => {
    const t = ev.target;
    if (t && t.closest && (t.closest('[data-captura]') || (/^(input|textarea|select)$/i.test(t.tagName) && !t.isContentEditable))) return;
    if (document.querySelector('.janela')) return;
    const c = comboDe(ev); if (!comboValido(c)) return;
    const a = lerAtalhos()[c]; if (!a) return;
    ev.preventDefault(); ev.stopPropagation();
    if (a === '-') return; /* o atalho de fábrica que a pessoa tirou */
    if (a.startsWith('cmd:')) api.executar(a.slice(4)); else if (a.startsWith('macro:')) rodar(a.slice(6), api);
  };
  addEventListener('keydown', atalho, true);
  return () => removeEventListener('keydown', atalho, true);
}
/** na gravação, a tecla depois que o editor tratou (para saber se ele usou) */
export function ouvirGravacao(dom, api) {
  const f = (ev) => { const g = api.gravRef.current; if (g) g.grav.tecla(ev); };
  const ent = (ev) => { const g = api.gravRef.current; if (g && ev.inputType === 'insertText' && ev.data) g.grav.texto(ev.data); };
  const comp = (ev) => { const g = api.gravRef.current; if (g && ev.data) g.grav.texto(ev.data); };
  dom.addEventListener('keydown', f); dom.addEventListener('beforeinput', ent); dom.addEventListener('compositionend', comp);
  return () => { dom.removeEventListener('keydown', f); dom.removeEventListener('beforeinput', ent); dom.removeEventListener('compositionend', comp); };
}
