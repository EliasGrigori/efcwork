/* Vértice Docs · Documento (v0.6.146, 0.7.5c): o que a revisão de texto precisa ao abrir.
   - Verificar ortografia ao digitar (o corretor do navegador: o sublinhado vermelho e as sugestões no botão direito), ligado
     por padrão, como no Word; desligar fica guardado neste aparelho;
   - AutoCorreção ao digitar (revisaoTexto.js): na hora do espaço ou da pontuação depois da palavra. */
import { Plugin } from 'prosemirror-state';
import { autoCorrigir, lerAuto } from './revisaoTexto.js';

const CHAVE = 'efcdocs-ortografia';
export const ortografiaLigada = () => { try { return localStorage.getItem(CHAVE) !== '0'; } catch { return true; } };
export const definirOrtografia = (v) => { try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch { /* sem guardar */ } };
const GATILHO = /^[ ,.;:!?)\]]$/;

export function criarOrtografia(ctx) {
  let auto = lerAuto();
  ctx.ortografia = { recarregar: () => { auto = lerAuto(); } };
  return [new Plugin({
    props: {
      handleTextInput(v, from, to, text) {
        if (!GATILHO.test(text) || !v.editable || !auto.ligada || from !== to) return false;
        const $f = v.state.doc.resolve(from);
        if (!$f.parent.inlineContent) return false;
        const antes = $f.parent.textBetween(0, $f.parentOffset, null, '￼');
        const m = /(\S+)$/.exec(antes);
        if (!m) return false;
        let palavra = m[1];
        if (text !== ' ' && /[^\p{L}\p{N}]$/u.test(palavra) && !(auto.trocas || []).some(([de]) => de === palavra)) return false;
        if (text === ' ' && /[.,;:!?]$/.test(palavra) && !(auto.trocas || []).some(([de]) => de === palavra)) palavra = palavra.replace(/[.,;:!?]+$/, '');
        if (!palavra) return false;
        const de = m.index, lugar = antes.slice(0, de);
        const nova = autoCorrigir(palavra, lugar, auto);
        if (!nova) return false;
        const a = from - $f.parentOffset + de, b = a + palavra.length;
        const marcas = $f.marks();
        const tr = v.state.tr.replaceWith(a, b, v.state.schema.text(nova, marcas));
        tr.insertText(text, tr.mapping.map(from));
        v.dispatch(tr.scrollIntoView());
        return true;
      },
    },
  })];
}
