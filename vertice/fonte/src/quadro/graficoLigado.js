/* Vértice Docs v0.6.187 (0.8.6b) · gráfico do quadro ligado a uma Planilha (aba e faixa).
   Decisão do Elias (12/12/2026): atualiza sozinho ao abrir o quadro e quando a Planilha é salva com o quadro aberto,
   e no botão Atualizar; se a Planilha sumir, o gráfico fica com os últimos dados e avisa.
   As contas são as da própria Planilha (o motor de fórmulas); a 1ª linha e a 1ª coluna vão como aparecem na folha
   (data formatada, por exemplo); o resto vai como número quando é número. Parte sem tela (testada no node). */
import { Motor } from '../planilha/motor.js';
import { textoCelula } from '../planilha/grade.js';
import { normalizarPlanilha } from '../planilha/modelo.js';
import { lerChave } from '../planilha/ref.js';
import { MAX_L, MAX_C, MAX_TXT } from './graficoQuadro.js';

/** "A1:C6" (ou "B2") → { l1, c1, l2, c2 } em ordem; null se não for faixa */
export function lerFaixaQ(t) {
  const [a, b = a] = String(t || '').toUpperCase().replace(/\$/g, '').trim().split(':');
  const p = lerChave(a), q = lerChave(b);
  if (!p || !q) return null;
  return { l1: Math.min(p.l, q.l), c1: Math.min(p.c, q.c), l2: Math.max(p.l, q.l), c2: Math.max(p.c, q.c) };
}

/** os nomes das abas da planilha (para a janela) */
export const abasDaPlanilha = (conteudo) => { const c = normalizarPlanilha(structuredClone(conteudo)); return c.ordem.map((id) => c.abas[id].nome); };

/** a faixa usada da aba (do A1 até a última célula com valor), para sugerir na janela */
export function faixaUsada(conteudo, nomeAba) {
  const c = normalizarPlanilha(structuredClone(conteudo));
  const id = c.ordem.find((k) => c.abas[k].nome === nomeAba) || c.ordem[0];
  let l2 = -1, c2 = -1;
  for (const k of Object.keys(c.abas[id].cel)) { const cel = c.abas[id].cel[k]; if (!cel || (cel.v === undefined && cel.f == null)) continue; const p = lerChave(k); if (p) { l2 = Math.max(l2, p.l); c2 = Math.max(c2, p.c); } }
  if (l2 < 0) return 'A1:B5';
  const letra = (n) => { let s = ''; for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  return `A1:${letra(Math.min(c2, MAX_C - 1))}${Math.min(l2, MAX_L - 1) + 1}`;
}

/**
 * Lê a faixa da planilha (conteúdo do arquivo) e devolve { grade, aba, faixa } ou { erro }.
 * nomeAba vazio = a primeira aba.
 */
export function gradeDaPlanilha(conteudo, nomeAba, faixaTxt, abaId, umaSo = false) {
  const f = lerFaixaQ(faixaTxt);
  if (!f) return { erro: 'Faixa inválida. Escreva como na Planilha, por exemplo A1:C6.' };
  if (f.l2 - f.l1 + 1 > MAX_L || f.c2 - f.c1 + 1 > MAX_C) return { erro: `A faixa é grande demais para um gráfico do quadro (até ${MAX_L} linhas e ${MAX_C} colunas).` };
  let c;
  try { c = normalizarPlanilha(structuredClone(conteudo)); } catch { return { erro: 'Não deu para ler essa planilha.' }; }
  /* v0.6.285 (Grok 187.O2): a ligação segue a aba mesmo com o nome trocado; ligação antiga (só o nome) numa planilha de uma aba só vale também */
  const id = (abaId && c.ordem.includes(abaId) ? abaId : null) || (nomeAba ? c.ordem.find((k) => c.abas[k].nome === nomeAba) || (umaSo && !abaId && c.ordem.length === 1 ? c.ordem[0] : null) : c.ordem[0]);
  if (!id) return { erro: `A aba "${nomeAba}" não existe mais nessa planilha.` };
  const motor = new Motor(c);
  const grade = [];
  for (let l = f.l1; l <= f.l2; l++) {
    const linha = [];
    for (let col = f.c1; col <= f.c2; col++) {
      const v = motor.valor(id, l, col);
      const t = String((textoCelula(motor, c, id, l, col) || {}).t ?? '').trim().slice(0, MAX_TXT);
      linha.push(l > f.l1 && col > f.c1 && typeof v === 'number' && Number.isFinite(v) ? v : t);
    }
    grade.push(linha);
  }
  const letra = (n) => { let s = ''; for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  return { grade, aba: c.abas[id].nome, abaId: id, faixa: `${letra(f.c1)}${f.l1 + 1}:${letra(f.c2)}${f.l2 + 1}` };
}

/**
 * As mudanças que atualizam os gráficos ligados, a partir das planilhas lidas: { mudancas, sumiram, atualizados }.
 * lidas: Map(id → { conteudo, nome } | null (não existe mais)). agora: o carimbo de leitura.
 */
export function mudancasDosLigados(itens, lidas, agora = new Date().toISOString()) {
  const mudancas = {}; let sumiram = 0, atualizados = 0, semAba = 0;
  for (const it of itens) {
    if (it.tipo !== 'grafico' || it.origem !== 'planilha' || !it.lig || !lidas.has(it.lig.id)) continue;
    const p = lidas.get(it.lig.id);
    if (!p) { if (!it.lig.sumiu) { mudancas['itens.' + it.id] = { ...it, lig: { ...it.lig, sumiu: true } }; sumiram++; } continue; }
    const r = gradeDaPlanilha(p.conteudo, it.lig.aba, it.lig.faixa, it.lig.abaId, true);
    if (r.erro) { if (!it.lig.sumiu) { mudancas['itens.' + it.id] = { ...it, lig: { ...it.lig, sumiu: 'aba' } }; semAba++; } continue; }
    const lig = { id: it.lig.id, nome: p.nome || it.lig.nome, aba: r.aba, abaId: r.abaId, faixa: r.faixa, em: agora };
    if (JSON.stringify(r.grade) === JSON.stringify(it.grade) && !it.lig.sumiu && lig.nome === it.lig.nome && lig.aba === it.lig.aba && lig.abaId === it.lig.abaId) continue; /* nada mudou: não mexe no arquivo */
    mudancas['itens.' + it.id] = { ...it, grade: r.grade, lig };
    if (JSON.stringify(r.grade) !== JSON.stringify(it.grade) || it.lig.sumiu) atualizados++;
  }
  return { mudancas, sumiram, atualizados, semAba };
}
