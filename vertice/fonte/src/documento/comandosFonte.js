/* Vértice Docs · Documento (v0.6.154, 0.7.7a): a janela Fonte (abas Fonte e Avançado), Definir como Padrão, os Efeitos de Texto
   (Contorno, Sombra, Relevo, Baixo-relevo), o Sombreamento e a Borda do Caractere, Colar Especial, Mesclar Formatação e o painel da
   Área de Transferência, como no Word. Carrega no primeiro uso. */
import { idNormal } from './partesDoc.js';
import { PARAGRAFO } from './formatar.js';
import { lerFonte, mudancas, FONTE_JANELA, EFEITO, SUBLINHADOS, ENFASES } from './fonteDoc.js';
import { itensCopiados } from './transferenciaDoc.js';
import { FONTES_DOC } from './listasDoc.js';

export function acoesFonte({ ctx, trechos, estado }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
  let aberta = null; /* o que a janela mostrou ao abrir (para gravar só o que mudou) */

  function janela() {
    const e = estado(), s = v().state, { from, to, empty } = s.selection;
    aberta = lerFonte(e.trecho || {});
    const amostra = empty ? '' : s.doc.textBetween(from, to, ' ', '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (ctx.aoJanela) ctx.aoJanela('fonteDoc', { ...aberta, fontes: FONTES_DOC, sublinhados: SUBLINHADOS, enfases: ENFASES, amostra: amostra || e.fonte || 'Calibri' });
    return true;
  }
  function aplicar(o) {
    if (!pode() || !o || !aberta) return true;
    const m = mudancas(aberta, o);
    if (!Object.keys(m).length) return true;
    trechos(FONTE_JANELA(m));
    return true;
  }
  /** Definir como Padrão: o estilo Normal deste documento fica com o que está na janela (como o Word, "Somente este documento") */
  function padrao(o) {
    if (!pode() || !o || !aberta) return true;
    const m = mudancas(lerFonte({}), o), est = ctx.parte('word/styles.xml');
    if (!est) return aviso('Este documento não tem estilos para mudar.');
    const id = idNormal(est), re = new RegExp(`(<w:style\\b[^>]*w:styleId="${id}"[^>]*>)([\\s\\S]*?)(</w:style>)`);
    const achou = re.exec(est); if (!achou) return aviso('O estilo Normal não foi achado neste documento.');
    const rPr0 = (/<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>/.exec(achou[2]) || [''])[0];
    const rPr = FONTE_JANELA(m)(rPr0, {});
    const corpo = rPr0 ? achou[2].replace(rPr0, rPr) : achou[2] + rPr;
    ctx.mudarParte('word/styles.xml', est.replace(re, `$1${corpo}$3`));
    aplicar(o);
    if (ctx.refazer) ctx.refazer();
    return aviso('O estilo Normal deste documento agora usa esta fonte.');
  }
  /* v0.6.211 (0.8.14b): Parágrafo › Definir como Padrão (o estilo Normal deste documento, como no Word "Somente este documento") */
  function padraoPar(m) {
    if (!pode() || !m) return true;
    const est = ctx.parte('word/styles.xml');
    if (!est) return aviso('Este documento não tem estilos para mudar.');
    const id = idNormal(est), re = new RegExp(`(<w:style\\b[^>]*w:styleId="${id}"[^>]*>)([\\s\\S]*?)(</w:style>)`);
    const achou = re.exec(est); if (!achou) return aviso('O estilo Normal não foi achado neste documento.');
    const pPr0 = (/<w:pPr>[\s\S]*?<\/w:pPr>|<w:pPr\/>/.exec(achou[2]) || [''])[0];
    const pPr = PARAGRAFO(ctx.E(), m)(pPr0 === '<w:pPr/>' ? '' : pPr0);
    const corpo = pPr0 ? achou[2].replace(pPr0, pPr) : achou[2].replace(/(<w:rPr>|<w:rPr\/>|$)/, pPr + '$1');
    ctx.mudarParte('word/styles.xml', est.replace(re, `$1${corpo}$3`));
    if (ctx.refazer) ctx.refazer();
    return aviso('O estilo Normal deste documento agora usa este parágrafo.');
  }
  const efeito = (chave) => { if (!pode()) return true; const e = estado(); trechos(EFEITO(chave, !e[chave])); return true; };

  /* ---------- colar ---------- */
  async function lerArea() {
    const out = { html: '', texto: '', imagem: null, daqui: false };
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        for (const it of await navigator.clipboard.read()) {
          if (it.types.includes('text/html') && !out.html) out.html = await (await it.getType('text/html')).text();
          if (it.types.includes('text/plain') && !out.texto) out.texto = await (await it.getType('text/plain')).text();
          const im = it.types.find((t) => t.startsWith('image/')); if (im && !out.imagem) out.imagem = await it.getType(im);
        }
      } else out.texto = await navigator.clipboard.readText();
    } catch { const u = itensCopiados()[0]; if (u) { out.html = u.html; out.texto = u.texto; out.daqui = true; } }
    return out;
  }
  let ultimaLeitura = null;
  async function janelaEspecial() {
    const a = await lerArea(); ultimaLeitura = a;
    const formatos = [a.html && ['html', 'Formato HTML (com a formatação)'], a.texto && ['texto', 'Texto não formatado'], a.html && ['mesclar', 'Mesclar formatação (negrito, itálico e sublinhado com a letra daqui)'], a.imagem && ['imagem', 'Imagem']].filter(Boolean);
    if (!formatos.length) return aviso('Não há nada copiado para colar (ou o navegador não deixou ler).');
    if (ctx.aoJanela) ctx.aoJanela('colarEspecial', { formatos, origem: a.daqui ? 'O navegador não deixou ler a área de transferência: estes são os dados da última cópia feita no Vértice.' : '', previa: (a.texto || '').slice(0, 160) });
    return true;
  }
  /** Mesclar: o texto entra com a letra, o tamanho e a cor de onde está o cursor; do original ficam negrito, itálico, sublinhado e as listas */
  function mesclarHtml(html) {
    const d = new DOMParser().parseFromString(html, 'text/html');
    const manter = (el) => { const st = el.getAttribute && el.getAttribute('style'); if (!st) return; const fica = st.split(';').filter((x) => /^\s*(font-weight|font-style|text-decoration)/i.test(x)).join(';'); if (fica) el.setAttribute('style', fica); else el.removeAttribute('style'); };
    d.body.querySelectorAll('*').forEach((el) => { manter(el); el.removeAttribute('class'); el.removeAttribute('color'); el.removeAttribute('face'); el.removeAttribute('size'); });
    return d.body.innerHTML;
  }
  async function colarComo(tipo) {
    if (!pode()) return true;
    const a = ultimaLeitura && tipo !== 'mesclarDireto' ? ultimaLeitura : await lerArea(); ultimaLeitura = null;
    v().focus();
    if (tipo === 'imagem' && a.imagem) { const f = new File([a.imagem], 'imagem-colada.' + ((a.imagem.type || 'image/png').split('/')[1] || 'png'), { type: a.imagem.type || 'image/png' }); return ctx.imagemDoc ? (ctx.imagemDoc.inserir(f), true) : true; }
    if ((tipo === 'mesclar' || tipo === 'mesclarDireto') && a.html) { v().pasteHTML(mesclarHtml(a.html)); return true; }
    if (tipo === 'html' && a.html) { v().pasteHTML(a.html); return true; }
    if (a.texto) { v().pasteText(a.texto); return true; }
    return aviso('Não há nada copiado para colar.');
  }
  function colarItem(id) {
    if (!pode()) return true;
    const it = itensCopiados().find((x) => String(x.id) === String(id)); if (!it) return true;
    v().focus(); if (it.html) v().pasteHTML(it.html); else v().pasteText(it.texto);
    return true;
  }
  function colarTodos() {
    if (!pode()) return true;
    const l = itensCopiados().slice().reverse(); if (!l.length) return aviso('A Área de Transferência está vazia.');
    v().focus(); v().pasteText(l.map((x) => x.texto).join('\n'));
    return true;
  }

  return {
    'formatar.janelaFonte': () => janela(),
    'fonte.aplicar': (a) => aplicar(json(a)),
    'fonte.padrao': (a) => padrao(json(a)),
    'paragrafo.padrao': (a) => padraoPar(json(a)), /* v0.6.211 */
    'formatar.contorno': () => efeito('contorno'),
    'formatar.sombra': () => efeito('sombra'),
    'formatar.relevo': () => efeito('relevo'),
    'formatar.baixoRelevo': () => efeito('baixoRelevo'),
    'formatar.bordaCaractere': () => efeito('bordaCaractere'),
    'formatar.sombreamentoCaractere': () => efeito('sombreamentoCaractere'),
    'editar.colarEspecial': () => { janelaEspecial(); return true; },
    'colar.como': (t) => { colarComo(t || 'html'); return true; },
    'editar.colarMesclar': () => { colarComo('mesclarDireto'); return true; },
    'transferencia.colar': (id) => colarItem(id),
    'transferencia.colarTodos': () => colarTodos(),
    'editar.painelTransferencia': () => { if (ctx.aoJanela) ctx.aoJanela('painelTransferencia'); return true; },
  };
}
