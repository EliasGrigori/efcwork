/* Vértice Docs · Planilha (v0.6.249 e v0.6.251): inserir e excluir linhas e colunas, colar, ordenar e deslocar células. Na planilha gigante a conta é feita em pedaços de poucos
   milissegundos, e a tela continua rolando; quando fica pronta, entra de uma vez. Se a pessoa digita, clica ou sai da página no meio,
   o que falta termina na hora e a tecla dela segue o caminho normal, já com a linha no lugar. */
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { passosEstrutura, estrutura, LOTE_INTEIRO } from './operacoes.js';
import { preparar, prepararTroca } from './motorEstado.js';
import { tarefa, tudo } from '../nucleo/tarefa.js';
import { GRANDES } from '../nucleo/diario.js';
import { por } from '../nucleo/diff.js';

const GIGANTE = 40000, MUITAS = 15000, SO_MOD = new Set(['Control', 'Shift', 'Alt', 'Meta']);
const TERMINAM = ['keydown', 'beforeinput', 'mousedown', 'pointerdown', 'click', 'contextmenu', 'paste', 'cut', 'copy', 'drop', 'popstate', 'hashchange', 'pagehide', 'visibilitychange'];
/** o conteúdo com as mudanças de estrutura(), para o motor de depois */
export function comMudancas(c, mud) { let e = { conteudo: c }; const novas = new Set(); for (const [k, v] of Object.entries(mud)) e = por(e, k, v, novas); return e.conteudo; }
export function* passosDaMudanca(c, motor, abaId, eixo, i, n) {
  const mud = yield* passosEstrutura(c, abaId, eixo, i, n, true); yield;
  return { mud, pronto: yield* preparar(motor, comMudancas(c, mud), { de: c, abaId, eixo, i, n }) };
}

export function usarEstrutura({ c, abaId, motor, usado, somenteLeitura, mudar, avisar }) { /* avisar: só no celular, que não tem a barra de baixo */
  const [trabalhando, setTrabalhando] = useState(''), agora = useRef(null), viva = useRef(null); agora.current = c;
  useEffect(() => () => { if (viva.current) viva.current.cancelar(); }, []);
  /** passos(c): gerador -> { mud, pronto, fim? } (mud null = nada a fazer); direto(c) = de uma vez; textos: { fazendo, feito } */
  const aosPoucos = ({ passos, direto, rotulo, depois, textos, avisa = true }) => {
    let disse = false; const aviso = setTimeout(() => { setTrabalhando(textos.fazendo); if (avisar && avisa) { disse = true; avisar(textos.fazendo, { ic: 'info' }); } }, avisar ? 500 : 180);
    const t = tarefa(passos(c), (r, erro) => {
      viva.current = null; clearTimeout(aviso); for (const e of TERMINAM) removeEventListener(e, apressar, true); setTrabalhando('');
      if (erro || agora.current !== c || motor.c !== c) { direto(agora.current); return; } /* a planilha mudou por outro caminho: faz pela de agora */
      if (!r.mud) { if (depois) depois(r, false); return; }
      const rot = typeof rotulo === 'function' ? rotulo() : rotulo; motor.pronto = r.pronto; if (mudar.current(r.mud, rot)) { if (disse && textos.feito) avisar(textos.feito, { ic: 'check' }); if (depois) depois(r, true); } else motor.pronto = null;
    });
    const apressar = (ev) => { if ((ev.type === 'keydown' && SO_MOD.has(ev.key)) || (ev.type === 'pointerdown' && ev.pointerType === 'touch') || (ev.type === 'visibilitychange' && document.visibilityState !== 'hidden')) return; flushSync(() => t.terminar()); };
    viva.current = t; for (const e of TERMINAM) addEventListener(e, apressar, true);
  };
  const cabeAosPoucos = (cc) => !somenteLeitura && agora.current === cc && motor.c === cc;
  const gigante = () => GRANDES.has(c.abas[abaId].cel) || (usado.lMax + 1) * (usado.cMax + 1) > GIGANTE;
  const estruturar = (eixo, i, n, rotulo, depois) => {
    if (viva.current) viva.current.terminar();
    const direto = () => { const cc = agora.current; if (!cc.abas[abaId]) return; motor.avisarInsercao(cc, abaId, eixo, i, n); if (mudar.current(estrutura(cc, abaId, eixo, i, n), rotulo)) { if (depois) depois(); } else motor.avisarInsercao(null); };
    if (!gigante() || !cabeAosPoucos(c)) { direto(); return; }
    const nome = eixo === 'l' ? 'linha' : 'coluna';
    aosPoucos({ passos: (cc) => passosDaMudanca(cc, motor, abaId, eixo, i, n), direto, rotulo, depois, textos: { fazendo: n > 0 ? `Inserindo ${nome}…` : `Excluindo ${nome}…`, feito: Math.abs(n) === 1 ? `${nome[0].toUpperCase()}${nome.slice(1)} ${n > 0 ? 'inserida' : 'excluída'}.` : `${Math.abs(n)} ${nome}s ${n > 0 ? 'inseridas' : 'excluídas'}.` } });
  };
  /** v0.6.251: colar, ordenar e deslocar células. passos(c): gerador -> { lote } ou { mud, trocadas }, mais o que quiser, ou { erro }. n = quantas
      células mexe. Pouca coisa ou planilha comum: na hora, como sempre. depois(r, entrou) */
  const mexerEmMuitas = ({ passos, n, rotulo, depois = () => {}, fazendo, feito }) => {
    if (viva.current) viva.current.terminar();
    const rot = (r) => (typeof rotulo === 'function' ? rotulo(r) : rotulo);
    const direto = () => { const cc = agora.current; if (!cc.abas[abaId]) return; const r = tudo(passos(cc)); if (r.erro || (r.lote && r.lote.vazio)) { depois(r, false); return; } depois(r, !!mudar.current(r.lote ? r.lote.mudancas() : r.mud, rot(r))); };
    if (n <= (gigante() ? LOTE_INTEIRO : MUITAS) || !cabeAosPoucos(c)) { direto(); return; }
    const cx = { rotulo: '' };
    aosPoucos({ passos: function* (cc) {
      const r = yield* passos(cc); if (r.erro || (r.lote && r.lote.vazio)) return r; cx.rotulo = rot(r); yield;
      const { mud, trocadas } = r.lote ? yield* r.lote.passosMudancas() : r; yield; return { ...r, mud, pronto: yield* prepararTroca(motor, comMudancas(cc, mud), trocadas) };
    }, direto, rotulo: () => cx.rotulo, depois, textos: { fazendo, feito } });
  };
  /** v0.6.254: só ler (copiar): o mesmo passo a passo, sem mudar nada na planilha; vale também para quem só consulta */
  const lerAosPoucos = ({ passos, n, depois, fazendo }) => {
    if (viva.current) viva.current.terminar(); const direto = () => { const cc = agora.current; if (cc.abas[abaId]) depois(tudo(passos(cc)), false); };
    if (n <= MUITAS || agora.current !== c || motor.c !== c) { direto(); return; } aosPoucos({ passos, direto, depois, textos: { fazendo } });
  };
  return { estruturar, mexerEmMuitas, lerAosPoucos, trabalhando };
}
