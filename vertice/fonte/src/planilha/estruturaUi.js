/* Vértice Docs · Planilha (v0.6.249): inserir e excluir linhas e colunas. Na planilha gigante a conta é feita em pedaços de poucos
   milissegundos, e a tela continua rolando; quando fica pronta, entra de uma vez. Se a pessoa digita, clica ou sai da página no meio,
   o que falta termina na hora e a tecla dela segue o caminho normal, já com a linha no lugar. */
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { passosEstrutura, estrutura } from './operacoes.js';
import { preparar } from './motorEstado.js';
import { tarefa } from '../nucleo/tarefa.js';
import { GRANDES } from '../nucleo/diario.js';
import { por } from '../nucleo/diff.js';

const GIGANTE = 40000, SO_MOD = new Set(['Control', 'Shift', 'Alt', 'Meta']);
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
  const direto = (eixo, i, n, rotulo, depois) => { const cc = agora.current; if (!cc.abas[abaId]) return; motor.avisarInsercao(cc, abaId, eixo, i, n); if (mudar.current(estrutura(cc, abaId, eixo, i, n), rotulo)) { if (depois) depois(); } else motor.avisarInsercao(null); };
  const estruturar = (eixo, i, n, rotulo, depois) => {
    if (viva.current) viva.current.terminar();
    const cel = c.abas[abaId].cel, grande = GRANDES.has(cel) || (usado.lMax + 1) * (usado.cMax + 1) > GIGANTE;
    if (!grande || somenteLeitura || agora.current !== c || motor.c !== c) { direto(eixo, i, n, rotulo, depois); return; }
    let disse = false; const nome = eixo === 'l' ? 'linha' : 'coluna', aviso = setTimeout(() => { setTrabalhando(n > 0 ? 'Inserindo…' : 'Excluindo…'); if (avisar) { disse = true; avisar(n > 0 ? `Inserindo ${nome}…` : `Excluindo ${nome}…`, { ic: 'info' }); } }, avisar ? 500 : 180);
    const t = tarefa(passosDaMudanca(c, motor, abaId, eixo, i, n), (r, erro) => {
      viva.current = null; clearTimeout(aviso); for (const e of TERMINAM) removeEventListener(e, apressar, true); setTrabalhando('');
      if (erro || agora.current !== c || motor.c !== c) { direto(eixo, i, n, rotulo, depois); return; } /* a planilha mudou por outro caminho: faz pela de agora */
      motor.pronto = r.pronto; if (mudar.current(r.mud, rotulo)) { if (disse) avisar(Math.abs(n) === 1 ? `${nome[0].toUpperCase()}${nome.slice(1)} ${n > 0 ? 'inserida' : 'excluída'}.` : `${Math.abs(n)} ${nome}s ${n > 0 ? 'inseridas' : 'excluídas'}.`, { ic: 'check' }); if (depois) depois(); } else motor.pronto = null;
    });
    const apressar = (ev) => { if ((ev.type === 'keydown' && SO_MOD.has(ev.key)) || (ev.type === 'pointerdown' && ev.pointerType === 'touch') || (ev.type === 'visibilitychange' && document.visibilityState !== 'hidden')) return; flushSync(() => t.terminar()); };
    viva.current = t; for (const e of TERMINAM) addEventListener(e, apressar, true);
  };
  return { estruturar, trabalhando };
}
