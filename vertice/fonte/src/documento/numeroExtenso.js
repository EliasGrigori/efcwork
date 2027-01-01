/* Vértice Docs · Documento (v0.6.326, D-297): os números da lista por extenso e ordinais do Word (Um, Dois; Primeiro, Segundo; 1º, 2º), em português e em inglês. Sem DOM. */
const PT = [' um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split(' '), '  vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' '), ' cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos'.split(' ')];
const EN = [' one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')];
const PT_ORD = [' primeiro segundo terceiro quarto quinto sexto sétimo oitavo nono'.split(' '), ' décimo vigésimo trigésimo quadragésimo quinquagésimo sexagésimo septuagésimo octogésimo nonagésimo'.split(' '), ' centésimo ducentésimo trecentésimo quadringentésimo quingentésimo sexcentésimo septingentésimo octingentésimo nongentésimo'.split(' ')];
const EN_ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const pt = (n) => { if (n === 100) return 'cem'; const c = Math.floor(n / 100), r = n % 100, d = Math.floor(r / 10), p = []; if (c) p.push(PT[2][c]); if (r && r < 20) p.push(PT[0][r]); else if (r) { p.push(PT[1][d]); if (r % 10) p.push(PT[0][r % 10]); } return p.join(' e '); };
const en = (n) => { const c = Math.floor(n / 100), r = n % 100, p = []; if (c) p.push(EN[0][c] + ' hundred'); if (r && r < 20) p.push(EN[0][r]); else if (r) p.push(EN[1][Math.floor(r / 10)] + (r % 10 ? '-' + EN[0][r % 10] : '')); return p.join(' '); };
const maiuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** fmt: 'ordinal' | 'cardinalText' | 'ordinalText'; lingua: 'pt-BR', 'en-US'... Fora de 1 a 999 fica o algarismo */
export function porExtenso(n, fmt, lingua = 'pt') {
  const ing = /^en/i.test(lingua); if (n < 1 || n > 999) return String(n);
  if (fmt === 'ordinal') return ing ? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th') : n + 'º';
  if (fmt === 'cardinalText') return maiuscula(ing ? en(n) : pt(n));
  if (!ing) return maiuscula([PT_ORD[2][Math.floor(n / 100)], PT_ORD[1][Math.floor(n / 10) % 10], PT_ORD[0][n % 10]].filter(Boolean).join(' '));
  const t = en(n), i = Math.max(t.lastIndexOf(' '), t.lastIndexOf('-')) + 1, u = t.slice(i); return maiuscula(t.slice(0, i) + (EN_ORD[u] || (u.endsWith('y') ? u.slice(0, -1) + 'ieth' : u + 'th')));
}
