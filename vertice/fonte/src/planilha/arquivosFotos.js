/* Vértice Docs v0.6.232 — Planilha: os comandos de Arquivos e fotos (Salvar como CSV e Foto na célula). As janelas estão em
   arquivosFotosUi.jsx. x = { c, abaId, aba, motor, ativa, mudar, cx, ed, nome } */
import { createElement, lazy, Suspense, useEffect } from 'react';
import { lerImagem } from './imagem.js';
import { temFoto } from './fotoCelula.js';
import { altLin, largCol } from './modelo.js';
import { chave } from './ref.js';
import { baixarOds } from './xlsx/abrir.js';

const preguica = (n) => { const L = lazy(() => import('./arquivosFotosUi.jsx').then((m) => ({ default: m[n] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaSalvarCsv = preguica('JanelaSalvarCsv'), JanelaFoto = preguica('JanelaFoto');
const FOTO = { lado: 1000, max: 260000, semWebp: true }; /* cerca de 190 KB por foto */

/** Escolhe a foto (no celular, também a câmera) e põe na célula. */
function escolherFoto({ c, abaId, aba, ativa, mudar, cx }) {
  const e = document.createElement('input'); e.type = 'file'; e.accept = 'image/png,image/jpeg,image/webp,image/gif'; e.style.display = 'none'; e.setAttribute('data-foto-arquivo', ''); document.body.appendChild(e);
  const k = chave(ativa.l, ativa.c); void c;
  e.onchange = async () => {
    const arq = e.files && e.files[0]; e.remove(); if (!arq) return;
    try {
      const im = await lerImagem(arq, FOTO), x = aba.cel[k] || {}, mud = { [`conteudo.abas.${abaId}.cel.${k}`]: { ...(x.s ? { s: x.s } : {}), im: { src: im.src, w: im.w, h: im.h, ...(x.im && x.im.a ? { a: x.im.a } : im.nome && !/^(img|image|foto|dsc|pxl)?[\d_ -]*$/i.test(im.nome) ? { a: im.nome } : {}) } } };
      /* linha e coluna do tamanho padrão crescem para a foto aparecer (só aumenta) */
      if (altLin(aba, ativa.l) < 60 && !(aba.ocL && aba.ocL[ativa.l])) mud[`conteudo.abas.${abaId}.alt.${ativa.l}`] = 84;
      if (largCol(aba, ativa.c) < 90 && !(aba.ocC && aba.ocC[ativa.c])) mud[`conteudo.abas.${abaId}.larg.${ativa.c}`] = 110;
      if (mudar(mud, x.im ? 'Trocar a foto da célula' : 'Foto na célula')) cx.avisar(`Foto em ${k}. Dois cliques na célula abrem ela grande.`, { ic: 'n:foto' });
    } catch (err) { cx.avisar(err && err.message ? err.message : 'Não consegui usar essa imagem.', { ic: 'aviso' }); }
  };
  e.addEventListener('cancel', () => e.remove()); e.click();
}
/** Abre a foto da célula grande. */
export function abrirFoto(x, somenteLeitura) {
  const { abaId, aba, ativa, mudar, cx } = x, k = chave(ativa.l, ativa.c), cel = aba.cel[k]; if (!temFoto(cel)) return false;
  const cam = `conteudo.abas.${abaId}.cel.${k}`;
  cx.perguntar({ Componente: JanelaFoto, props: { im: cel.im, celula: k, somenteLeitura, aoTrocar: () => escolherFoto(x), aoDescrever: (a) => mudar({ [cam]: { ...cel, im: { ...cel.im, a: a || undefined } } }, 'Descrição da foto'), aoExcluir: () => mudar({ [cam]: cel.s ? { s: cel.s } : undefined }, 'Excluir a foto da célula') } });
  return true;
}
export function tratarArquivosFotos(id, x) {
  if (id === 'arquivo.exportarCsv') { x.cx.perguntar({ Componente: JanelaSalvarCsv, props: { c: x.c, abaId: x.abaId, motor: x.motor, nome: x.nome || 'Planilha', avisar: x.cx.avisar } }); return true; }
  if (id === 'arquivo.exportarOds') {
    x.cx.avisar('Montando o arquivo .ods…', { ic: 'n:salvarOds' });
    baixarOds(x.c, x.motor, x.nome || 'Planilha', x.vistaDaTela && x.vistaDaTela()).then((r) => x.cx.avisar(`Pronto: ${r.arq}${r.avisos.length ? '. ' + r.avisos.join(' ') : ''}`, { ic: 'n:salvarOds', longo: true }), (er) => x.cx.avisar('Não deu para montar o .ods: ' + ((er && er.message) || er), { ic: 'aviso', longo: true })); return true;
  }
  if (id === 'inserir.foto') return x.ed(() => { if (temFoto(x.aba.cel[chave(x.ativa.l, x.ativa.c)])) abrirFoto(x); else escolherFoto(x); });
  return undefined;
}
/** Quando uma foto acaba de abrir, a grade desenha de novo. */
export function usarFotos(redesenhar) { useEffect(() => { let t = 0; const f = () => { cancelAnimationFrame(t); t = requestAnimationFrame(redesenhar); }; addEventListener('vt-foto-pronta', f); return () => { removeEventListener('vt-foto-pronta', f); cancelAnimationFrame(t); }; }, []); } // eslint-disable-line react-hooks/exhaustive-deps
