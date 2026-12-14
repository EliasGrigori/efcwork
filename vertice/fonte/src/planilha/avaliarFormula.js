/* Vértice Docs v0.6.196 (etapa 0.8.9, R51): Avaliar Fórmula, como no Excel: a mesma fórmula com o valor de cada célula
   no lugar do endereço. formula: texto pt-BR sem "="; valorDe(ref) devolve o texto do valor (ou null para deixar como está).
   Faixas (A1:B3) ficam como estão; texto entre aspas não é mexido; endereço com aba ('Aba 1'!B2) e com $ também vira valor. */
const REF = /((?:'[^']+'|[A-Za-zÀ-ú_][\wÀ-ú.]*)!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?(?![\w(])/g;
export function trocarRefsPorValores(formula, valorDe) {
  return String(formula).split(/("(?:[^"]|"")*")/).map((parte, i) => (i % 2 ? parte : parte.replace(REF, (m) => {
    if (m.includes(':')) return m;
    const v = valorDe(m);
    return v == null ? m : v;
  }))).join('');
}

/* v0.6.199 (etapa 0.8.10, R51): Avaliar Fórmula passo a passo, como no Excel 365. Cada passo é o texto da conta com a parte que
   vai ser calculada marcada (sublinhada na janela): primeiro cada endereço vira o valor da célula, da esquerda para a direita;
   depois cada parêntese ou função de dentro para fora; no fim, a conta inteira. valorDe(ref) devolve o valor cru da célula;
   calcular(textoPt) devolve { valor } ou { erro } (o motor.previa). */
const ERRO_LIT = /^#(DIV\/0!|N\/A|N\/D|REF!|VALUE!|VALOR!|NAME\?|NOME\?|NUM!|NÚM!|NULL!|NULO!|SPILL!|DESPEJAR!|CALC!)$/i;
export function literalPt(v) {
  if (v == null || v === '') return '0';
  if (typeof v === 'number') return String(Math.round(v * 1e12) / 1e12).replace('.', ',');
  if (typeof v === 'boolean') return v ? 'VERDADEIRO' : 'FALSO';
  if (typeof v === 'object' && v.cod) return String(v);
  return '"' + String(v).replace(/"/g, '""') + '"';
}
/* trechos do texto fora das aspas: [{ ini, fim }] */
function foraDasAspas(t) { const out = []; let ini = 0, dentro = false; for (let i = 0; i < t.length; i++) { if (t[i] === '"') { if (!dentro) { if (i > ini) out.push({ ini, fim: i }); dentro = true; } else if (t[i + 1] === '"') i++; else { dentro = false; ini = i + 1; } } } if (!dentro && ini < t.length) out.push({ ini, fim: t.length }); return out; }
const REF1 = /((?:'[^']+'|[A-Za-zÀ-ú_][\wÀ-ú.]*)!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?(?![\w(!:])/g;
function proximoEndereco(t) {
  for (const p of foraDasAspas(t)) {
    REF1.lastIndex = 0; const s = t.slice(p.ini, p.fim); let m;
    while ((m = REF1.exec(s))) { const antes = s[m.index - 1]; if (antes && /[\wÀ-ú.$]/.test(antes)) continue; if (!m[0].includes(':')) return { ini: p.ini + m.index, fim: p.ini + m.index + m[0].length, ref: m[0] }; }
  }
  return null;
}
function grupoDeDentro(t) {
  const fora = foraDasAspas(t), conta = (i) => fora.some((p) => i >= p.ini && i < p.fim);
  const pilha = [];
  for (let i = 0; i < t.length; i++) {
    if (!conta(i)) continue;
    if (t[i] === '(') pilha.push(i);
    else if (t[i] === ')' && pilha.length) {
      const a = pilha.pop(); let ini = a;
      while (ini > 0 && /[A-Za-zÀ-ú0-9_.]/.test(t[ini - 1])) ini--;
      const fn = t.slice(ini, a);
      return fn ? { ini, fim: i + 1, texto: t.slice(ini, i + 1) } : { ini: a, fim: i + 1, texto: t.slice(a + 1, i) };
    }
  }
  return null;
}
const ehLiteral = (t) => /^-?\d+(,\d+)?(E[+-]?\d+)?$/i.test(t) || /^"(?:[^"]|"")*"$/.test(t) || /^(VERDADEIRO|FALSO)$/.test(t) || ERRO_LIT.test(t);
export function passosDaFormula(formulaPt, { valorDe, calcular }) {
  let t = String(formulaPt).replace(/^=/, '');
  const passos = [];
  for (let n = 0; n < 80; n++) {
    const r = proximoEndereco(t);
    if (r) { passos.push({ texto: t, marca: [r.ini, r.fim] }); t = t.slice(0, r.ini) + literalPt(valorDe(r.ref)) + t.slice(r.fim); continue; }
    const g = grupoDeDentro(t);
    const alvo = g || (ehLiteral(t.trim()) ? null : { ini: 0, fim: t.length, texto: t });
    if (!alvo) break;
    passos.push({ texto: t, marca: [alvo.ini, alvo.fim] });
    const res = calcular(alvo.texto);
    const lit = res && !res.erro ? literalPt(res.valor) : '#VALOR!';
    t = t.slice(0, alvo.ini) + lit + t.slice(alvo.fim);
    if (!g) break;
  }
  passos.push({ texto: t, fim: true });
  return passos;
}
