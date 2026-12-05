/* Vértice Docs · Documento (v0.6.146, 0.7.5c): Revisão › Revisão de Texto e Idioma, e o Editor da Página Inicial (W135, W281 a W283,
   W288, W518, W519). Ortografia e Gramática abre o painel Editor (o corretor do navegador + a revisão do Vértice); Dicionário de
   Sinônimos; Contar Palavras; Definir Idioma de Revisão (w:lang e w:noProof no trecho); Opções de AutoCorreção. Carrega no uso. */
import { TextSelection } from 'prosemirror-state';
import * as F from './formatar.js';
import { porRPr } from './docx/propsXml.js';
import { lerAuto, gravarAuto, naCaixaDe } from './revisaoTexto.js';
import { ortografiaLigada, definirOrtografia } from './ortografiaVista.js';

const PALAVRA = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
export const IDIOMAS = [['pt-BR', 'Português (Brasil)'], ['pt-PT', 'Português (Portugal)'], ['en-US', 'Inglês (Estados Unidos)'], ['en-GB', 'Inglês (Reino Unido)'], ['es-ES', 'Espanhol (Espanha)'], ['fr-FR', 'Francês (França)'], ['it-IT', 'Italiano (Itália)'], ['de-DE', 'Alemão (Alemanha)']];

export function acoesOrtografia({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const janela = (t, d) => { if (ctx.aoJanela) ctx.aoJanela(t, d); return true; };
  /* a palavra escolhida (ou a do cursor): { de, ate, texto } */
  function palavraAqui() {
    const st = v().state, { from, to, $from } = st.selection;
    if (from !== to) { const t = st.doc.textBetween(from, to, ' ', ' ').trim(); return { de: from, ate: to, texto: t }; }
    if (!$from.parent.inlineContent) return null;
    const base = from - $from.parentOffset, t = $from.parent.textBetween(0, $from.parent.content.size, null, '￼');
    for (const m of t.matchAll(PALAVRA)) if (m.index <= $from.parentOffset && $from.parentOffset <= m.index + m[0].length) return { de: base + m.index, ate: base + m.index + m[0].length, texto: m[0] };
    return null;
  }
  function contar() {
    const st = v().state, { from, to } = st.selection;
    const sel = from !== to ? (() => { const t = st.doc.textBetween(from, to, '\n', '').replace(/￼/g, ''); return { palavras: (t.match(PALAVRA) || []).length, caracteres: t.replace(/[\n\t]/g, '').length, semEspaco: t.replace(/\s/g, '').length, paragrafos: t.split('\n').filter((x) => x.trim()).length }; })() : null;
    return janela('contarPalavras', { doc: ctx.estatisticas ? ctx.estatisticas() : null, sel });
  }
  function idiomaAtual() {
    const m = v().state.selection.$from.marks().find((x) => x.type.name === 'formato'), r = m ? m.attrs.rPr : '';
    return { lang: (/<w:lang\b[^>]*\sw:val="([^"]+)"/.exec(r) || [])[1] || 'pt-BR', noProof: /<w:noProof(?:\s+w:val="(?:1|true|on)")?\s*\/>/.test(r) };
  }
  return {
    'revisao.ortografia': () => janela('painelEditor'), 'revisao.editor': () => janela('painelEditor'),
    'revisao.sinonimos': () => janela('painelSinonimos', { palavra: (palavraAqui() || {}).texto || '' }),
    'revisao.contarPalavras': contar,
    'revisao.idioma': () => janela('idioma', { ...idiomaAtual(), idiomas: IDIOMAS }),
    'revisao.autocorrecao': () => janela('autocorrecao', lerAuto()),
    'ortografia.aoDigitar': () => { definirOrtografia(!ortografiaLigada()); v().dispatch(v().state.tr.setMeta('addToHistory', false)); return aviso(ortografiaLigada() ? 'A ortografia é verificada enquanto você digita (sublinhado vermelho; botão direito para as sugestões).' : 'A verificação de ortografia ao digitar foi desligada neste aparelho.'); },
    /** { de, ate, troca }: o Editor troca o trecho (um passo no Desfazer) */
    'editor.corrigir': (s) => { const o = json(s); if (!o || !v().editable) return false; const st = v().state; v().dispatch((o.troca ? st.tr.replaceWith(o.de, o.ate, st.schema.text(o.troca, st.doc.resolve(Math.min(o.de + 1, o.ate)).marks())) : st.tr.delete(o.de, o.ate)).scrollIntoView()); return true; },
    'editor.ir': (s) => { const o = json(s); if (!o) return false; try { v().dispatch(v().state.tr.setSelection(TextSelection.create(v().state.doc, o.de, o.ate)).scrollIntoView().setMeta('addToHistory', false)); v().focus(); } catch { /* */ } return true; },
    /** a palavra escolhida no Dicionário de Sinônimos entra no lugar da palavra do cursor (ou do escolhido) */
    'sinonimos.inserir': (palavra) => {
      if (!palavra || !v().editable) return false;
      const aqui = palavraAqui(), st = v().state;
      if (!aqui) { v().dispatch(st.tr.insertText(palavra).scrollIntoView()); v().focus(); return true; }
      const nova = naCaixaDe(aqui.texto, palavra);
      v().dispatch(st.tr.replaceWith(aqui.de, aqui.ate, st.schema.text(nova, st.doc.resolve(Math.min(aqui.de + 1, aqui.ate)).marks())).scrollIntoView());
      v().focus();
      return true;
    },
    /** { lang, noProof }: o idioma do trecho escolhido (o corretor do navegador segue o lang) */
    'idioma.aplicar': (s) => {
      const o = json(s); if (!o || !v().editable) return false;
      const tr = F.mudarTrechos(v().state, ctx.E(), (rPr) => porRPr(porRPr(rPr, 'w:lang', o.lang ? `<w:lang w:val="${String(o.lang).replace(/[^A-Za-z0-9-]/g, '')}"/>` : null), 'w:noProof', o.noProof ? '<w:noProof/>' : null));
      if (tr) v().dispatch(tr);
      return true;
    },
    'autocorrecao.salvar': (s) => { const o = json(s); if (!o) return false; gravarAuto(o); if (ctx.ortografia) ctx.ortografia.recarregar(); return aviso('Opções de AutoCorreção salvas neste aparelho.'); },
  };
}
