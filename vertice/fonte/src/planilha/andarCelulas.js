/* Vértice Docs · Planilha (v0.6.241): as células de uma aba depois de inserir ou excluir linhas ou colunas, numa passada só.
   Quase todo endereço novo já existia (B51 vira o que B52 era), então o texto dele é reaproveitado: montar 360 mil textos novos
   era boa parte da espera. A fórmula simples anda direto no texto (molde.js); as outras, pela árvore. */
import { GRANDES, chavesDe, guardarChaves } from '../nucleo/diario.js';
import { chave, lerChave, MAX_COL, MAX_LIN } from './ref.js';
import { andarNoTexto } from './molde.js';

/** cel = células de antes; i, n como em estrutura; alvo = nome da aba; pelaArvore(f) = a fórmula reescrita pelo caminho completo */
export function* andarCelulas(cel, eixo, i, n, alvo, pelaArvore, guardar = false) { /* v0.6.249: em pedaços; guardar = ninguém mais mexe no resultado antes de ele entrar na planilha */
  const ks = chavesDe(cel), nks = [], q = ks.length, L = new Int32Array(q), C = new Int32Array(q), out = {}, linha = eixo === 'l', k = -n, nome = alvo.toLowerCase();
  yield; for (let x = 0; x < q; x++) { if (x % 40000 === 39999) yield; const p = lerChave(ks[x]); if (!p) L[x] = -1; else { L[x] = p.l; C[x] = p.c; } }
  /* as células costumam estar em ordem: o endereço novo fica sempre à mesma distância na lista (a largura da tabela). pulo guarda essa distância */
  let pulo = 0; const achar = (x, l, c) => { let y = x + pulo; if (y >= 0 && y < q && L[y] === l && C[y] === c) return ks[y]; const s = n > 0 ? 1 : -1; for (let d = 1; d <= 80; d++) { y = x + d * s; if (y < 0 || y >= q) break; if (L[y] === l && C[y] === c) { pulo = d * s; return ks[y]; } } return chave(l, c); };
  for (let x = 0; x < q; x++) {
    if (x % 8000 === 7999) yield;
    let l = L[x], c = C[x]; if (l < 0) continue; const o = linha ? l : c; let ch = ks[x];
    if (o >= i) { if (n < 0 && o < i + k) continue; if (linha) l += n; else c += n; if (l >= MAX_LIN || c >= MAX_COL) continue; ch = achar(x, l, c); }
    nks.push(ch); const v = cel[ks[x]]; if (v.f == null) { out[ch] = v; continue; }
    const f = (linha && andarNoTexto(v.f, i, n, nome, true)) || pelaArvore(v.f); out[ch] = f === v.f ? v : { ...v, f };
  }
  if (q > 41000) { GRANDES.add(out); if (guardar) guardarChaves(out, nks); } return out;
}
/** a fórmula de outra aba (só muda se cita a aba alvo) */
export const andarDeFora = (f, eixo, i, n, alvo, pelaArvore) => (eixo === 'l' && andarNoTexto(f, i, n, alvo.toLowerCase(), false)) || pelaArvore(f);
