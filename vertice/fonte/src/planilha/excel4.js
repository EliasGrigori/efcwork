/* Vértice Docs v0.6.331 — Planilha: os comandos da "Excel, parte 4": Filtro Avançado, Análise de Dados e os que vierem no lote.
   Fica fora de Planilha.jsx (arquivo grande não cresce): aqui a decisão; as janelas estão em excel4Ui.jsx (carregadas só quando abrem).
   x = { c, abaId, aba, motor, ativa, faixa, faixas, mudar, cx, ed, regiao(l, c), area(), trocarAba, trata, somenteLeitura } */
import { createElement, lazy, Suspense } from 'react';
import { limparAvancado } from './filtroAvancado.js';
import { lerEndereco, normalFaixa, textoFaixa } from './ref.js';

const preguica = (nome) => { const L = lazy(() => import('./excel4Ui.jsx').then((m) => ({ default: m[nome] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaFiltroAvancado = preguica('JanelaFiltroAvancado'), JanelaAnalise = preguica('JanelaAnalise');

/** A lista que o Filtro Avançado sugere: a seleção, a que já está filtrada ou a região em volta; os critérios: o bloco de cima ou do lado com um título igual. */
function sugerir(x) {
  const { aba, abaId, motor, ativa } = x, feita = aba.filA && lerEndereco(aba.filA), f = feita && ativa.l >= feita.l1 && ativa.l <= feita.l2 ? feita : x.area(), nome = (l, c) => { const v = motor.valor(abaId, l, c); return typeof v === 'string' ? v.trim().toLowerCase() : ''; };
  const tits = new Set(); for (let c = f.c1; c <= f.c2; c++) { const t = nome(f.l1, c); if (t) tits.add(t); }
  let crit = null; const olha = (l, c) => { if (crit || l < 0 || c < 0 || !tits.has(nome(l, c))) return; const r = x.regiao(l, c); if (r.l2 > r.l1 && (r.l2 < f.l1 || r.l1 > f.l2 || r.c2 < f.c1 || r.c1 > f.c2)) crit = r; };
  for (let l = Math.max(0, f.l1 - 30); l < f.l1 && !crit; l++) for (let c = 0; c <= f.c2 + 2 && c < 60; c++) olha(l, c);
  for (let c = f.c2 + 2; c < f.c2 + 30 && !crit; c++) for (let l = Math.max(0, f.l1 - 2); l < f.l1 + 12; l++) olha(l, c);
  return { lista: textoFaixa(f), crit: crit ? textoFaixa(crit) : '' };
}

/** Trata o comando se for daqui (undefined = não é). */
export function tratarExcel4(id, x) {
  const abrir = (Componente, props) => x.ed(() => x.cx.perguntar({ Componente, props: { x, ...props } }));
  switch (id) {
    case 'dados.avancado': return abrir(JanelaFiltroAvancado, sugerir(x));
    case 'dados.analise': { const f = normalFaixa(x.area()); return abrir(JanelaAnalise, { area: f.l1 === f.l2 && f.c1 === f.c2 ? '' : textoFaixa(f), f }); }
    default: return undefined;
  }
}
/** Dados › Limpar, quando quem escondeu as linhas foi o Filtro Avançado. */
export function limparFiltroAvancado({ aba, abaId, mudar, cx }) { if (!aba.filA || !aba.ocF) return false; mudar(limparAvancado(aba, abaId), 'Limpar filtro'); cx.avisar('Todas as linhas voltaram.', { ic: 'filtro' }); return true; }
