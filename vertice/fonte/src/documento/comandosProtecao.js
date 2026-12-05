/* Vértice Docs · Documento (v0.6.141, 0.7.4b): Restringir Edição (Desenvolvedor › Proteger) e Proteger Documento (Arquivo),
   como no Word: só leitura, só comentários ou só preencher os campos, com senha opcional. */
import { lerProtecao, comProtecao, protecaoNova, senhaConfere, EDICOES } from './protecaoDoc.js';

const SETTINGS = 'word/settings.xml';
export function acoesProtecao({ ctx }) {
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const prot = () => lerProtecao(ctx.parte(SETTINGS));
  const abrir = () => { if (ctx.aoJanela) ctx.aoJanela('restringir', { ...prot(), opcoes: EDICOES }); return true; };
  const json = (v) => { try { return JSON.parse(v); } catch { return null; } };
  const gravar = (xml, rotulo) => { ctx.gravarPartes((partes) => (partes.some((p) => p.nome === SETTINGS) ? partes.map((p) => (p.nome === SETTINGS ? { nome: SETTINGS, texto: xml } : p)) : [...partes, { nome: SETTINGS, texto: xml }]), rotulo); ctx.view.dispatch(ctx.view.state.tr); };
  return {
    'dev.restringir': abrir, 'arquivo.proteger': abrir,
    /** { edit, senha } (a senha some depois de embaralhada) */
    'protecao.aplicar': (v) => {
      const o = json(v); if (!o || !EDICOES[o.edit]) return false;
      protecaoNova(o.edit, o.senha || '').then((p) => {
        gravar(comProtecao(ctx.parte(SETTINGS), p), 'Restringir Edição');
        aviso(o.edit === 'forms' ? 'Documento protegido: só dá para preencher os campos.' : o.edit === 'comments' ? 'Documento protegido: só leitura (os comentários chegam com a aba Revisão).' : 'Documento protegido: só leitura.');
      }).catch((e) => aviso(e.message));
      return true;
    },
    /** a senha (vazia se não tiver) */
    'protecao.parar': (v) => {
      const p = prot(); if (!p.ligada) return aviso('Este documento não está protegido.');
      senhaConfere(p, v || '').then((ok) => {
        if (!ok) { if (!ctx.aoJanela) aviso('A senha não confere. A proteção continua.'); if (ctx.aoJanela) ctx.aoJanela('restringir', { ...prot(), opcoes: EDICOES, erro: 'A senha não confere.' }); return; }
        gravar(comProtecao(ctx.parte(SETTINGS), null), 'Parar Proteção');
        aviso('Proteção parada: o documento pode ser editado de novo.');
      }).catch((e) => aviso(e.message));
      return true;
    },
  };
}
export { PROTEGIDO_PODE, CAMPOS_PODE, modoProtecao } from './protecaoLer.js';
