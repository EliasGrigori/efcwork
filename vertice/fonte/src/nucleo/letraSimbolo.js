/* Vértice Docs (v0.6.259): as letras da fonte Symbol (e as mais comuns da Wingdings e da MT Extra) no caractere comum mais parecido. O navegador não tem
   essas fontes em todo aparelho; a conta da equação antiga (α, ∑, ∫, √) sai certa em qualquer um. */
const SYM = ' !∀#∃%&∋()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_‾αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼';
const SYM2 = '€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…│─↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈®©™∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪\u00a0〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭';
const WING = { 0x4a: '☺', 0x6c: '●', 0x6e: '■', 0x6f: '□', 0x71: '❑', 0x75: '◆', 0x76: '❖', 0x9f: '•', 0xa7: '▪', 0xa8: '◻', 0xd8: '➢', 0xe0: '→', 0xe8: '➔', 0xf0: '⇨', 0xfb: '✗', 0xfc: '✓', 0xfd: '☒', 0xfe: '☑' };
const MT = { 0x4b: '…', 0x4c: '⋯', 0x4d: '⋮', 0x4e: '⋰', 0x4f: '⋱', 0x68: 'ℏ', 0x6c: 'ℓ', 0x46: '⌢' };
export function deSimbolo(t, fonte = 'Symbol') {
  const w = /wingdings|webdings/i.test(fonte), mt = /mt extra/i.test(fonte), sy = /symbol/i.test(fonte); let o = '';
  for (const ch of String(t)) { let c = ch.codePointAt(0); if (c >= 0xf000 && c <= 0xf0ff) c -= 0xf000; if (c > 0xff) { o += ch; continue; } o += w ? WING[c] || '•' : mt ? MT[c] || String.fromCharCode(c) : !sy ? String.fromCharCode(c) : c >= 0x20 && c < 0x7f ? [...SYM][c - 0x20] : c >= 0xa0 ? [...SYM2][c - 0xa0] || ' ' : ' '; }
  return o;
}
