/* Testes da v0.6.171 (0.8.1c): Remover Plano de Fundo (as contas da máscara) e o acumulador do Word (Ctrl+F3 e Ctrl+Shift+F3).
   Falha na v0.6.170. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { mascaraFundo, aplicarMascara, parteQueSai, gradeDasMarcas } from '../../src/documento/fundoImagem.js';
import { acumular, inserirAcumulador, lerAcumulador } from '../../src/documento/acumuladorDoc.js';
import { PorId } from '../../src/nucleo/comandos.js';

/* figura de teste: fundo claro (com degradê) e um círculo vermelho com um "olho" claro dentro */
function figura(W = 200, H = 150) {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, dentro = Math.hypot(x - 100, y - 75) < 45, olho = Math.hypot(x - 100, y - 70) < 8;
    const c = dentro && !olho ? [200, 30, 40] : [245 - y * 0.2, 245, 240];
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  return { data: d, width: W, height: H };
}

test('v0.6.171: Remover Plano de Fundo acha o fundo pelas beiradas e deixa a figura (o claro de dentro fica)', () => {
  const px = figura(), m = mascaraFundo(px);
  assert.ok(Math.abs(parteQueSai(m) - (1 - (Math.PI * 45 * 45) / (200 * 150))) < 0.02, 'sai só o fundo');
  assert.equal(m[0], 1, 'o canto sai');
  assert.equal(m[75 * 200 + 100 - 30], 0, 'o vermelho fica');
  assert.equal(m[70 * 200 + 100], 0, 'o claro de dentro do círculo não encosta no fundo e fica');
});

test('v0.6.171: Marcar Áreas para Remover tira o que tem a cor marcada; Marcar Áreas para Manter traz de volta', () => {
  const px = figura();
  const rem = mascaraFundo(px, [{ tipo: 'remover', pontos: [[0.5, 0.466], [0.505, 0.466]] }]);
  assert.equal(rem[70 * 200 + 100], 1, 'o olho saiu');
  assert.equal(rem[40 * 200 + 100], 0, 'o vermelho continua');
  const man = mascaraFundo(px, [{ tipo: 'manter', pontos: [[0.03, 0.03], [0.2, 0.03]] }]);
  assert.equal(man[Math.round(0.03 * 149) * 200 + Math.round(0.1 * 199)], 0, 'o que foi marcado para manter fica');
  const g = gradeDasMarcas([{ tipo: 'manter', pontos: [[0, 0], [1, 1]] }, { tipo: 'remover', pontos: [[1, 0]] }], 50, 50);
  assert.equal(g[25 * 50 + 25], 1); assert.equal(g[49], 2);
});

test('v0.6.171: a máscara vai para a figura inteira (maior), com a borda suave', () => {
  const px = figura(), m = mascaraFundo(px);
  const alvo = { data: new Uint8ClampedArray(400 * 300 * 4).fill(255), width: 400, height: 300 };
  aplicarMascara(alvo, m, 200, 150);
  assert.equal(alvo.data[3], 0, 'o canto ficou transparente');
  assert.equal(alvo.data[(150 * 400 + 200) * 4 + 3], 255, 'o meio da figura ficou inteiro');
  let meio = 0; for (let x = 0; x < 400; x++) { const a = alvo.data[(150 * 400 + x) * 4 + 3]; if (a > 0 && a < 255) meio++; }
  assert.ok(meio >= 2, 'na borda há transparência pela metade (suave)');
});

/* acumulador */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (t, b) => `<w:p><w:r>${b ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const abrir = (corpo) => EditorState.create({ doc: paraPm(lerCorpo(`<w:document ${W}><w:body>${corpo}<w:sectPr/></w:body></w:document>`), esquema) });
const memoria = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const achar = (st, txt) => { let r = null; st.doc.descendants((n, pos) => { if (r == null && n.isText && n.text.includes(txt)) r = pos + n.text.indexOf(txt); }); return r; };
const textos = (st) => { const l = []; st.doc.descendants((n) => { if (n.isTextblock) { l.push(n.textContent); return false; } return true; }); return l; };

test('v0.6.171: Ctrl+F3 recorta para o acumulador e junta vários pedaços; Ctrl+Shift+F3 cola tudo, um por parágrafo, e esvazia', () => {
  const arm = memoria();
  let st = abrir(p('Primeiro trecho importante.') + p('Meio que fica.') + p('Segundo trecho', true) + p('Fim.'));
  const vazio = acumular(st, arm); assert.ok(!vazio.tr && /Escolha o texto/.test(vazio.aviso));
  let a = achar(st, 'Primeiro trecho'); st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, a, a + 'Primeiro trecho'.length)));
  let r = acumular(st, arm); st = st.apply(r.tr);
  assert.match(r.aviso, /Recortado para o acumulador/);
  a = achar(st, 'Segundo trecho'); st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, a, a + 'Segundo trecho'.length)));
  r = acumular(st, arm); st = st.apply(r.tr);
  assert.match(r.aviso, /2 pedaços/);
  assert.equal(lerAcumulador(arm).length, 2);
  assert.ok(!textos(st).join('|').includes('Primeiro trecho') && !textos(st).join('|').includes('Segundo trecho'), 'saíram do documento');
  a = achar(st, 'Fim.'); st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, a + 4)));
  r = inserirAcumulador(st, arm); st = st.apply(r.tr);
  const t = textos(st);
  const i = t.indexOf('Fim.Primeiro trecho');
  assert.ok(i >= 0 && t[i + 1] === 'Segundo trecho', JSON.stringify(t));
  let negrito = false; st.doc.descendants((n) => { if (n.isText && n.text === 'Segundo trecho' && n.marks.some((m) => m.type.name === 'formato' && /<w:b\b/.test(m.attrs.rPr || ''))) negrito = true; });
  assert.ok(negrito, 'a formatação vem junto');
  assert.equal(lerAcumulador(arm).length, 0, 'esvaziou');
  assert.match(inserirAcumulador(st, arm).aviso, /vazio/);
});

test('v0.6.171: os comandos estão no catálogo, com os atalhos do Word', () => {
  assert.equal(PorId['imagemDoc.removerFundo'].chega, 'v0.6.171');
  assert.equal(PorId['editar.acumulador'].atalho, 'Ctrl+F3');
  assert.equal(PorId['editar.inserirAcumulador'].atalho, 'Ctrl+Shift+F3');
});
