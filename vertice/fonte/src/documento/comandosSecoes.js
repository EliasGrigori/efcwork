/* Vértice Docs · Documento (v0.6.138, 0.7.2e): os comandos de Layout › Quebras e Layout › Colunas, como no Word. */
import * as SEC from './secoes.js';
import { esquema } from './esquema.js';

export function acoesSecoes({ ctx, fazer, st }) {
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const larguraTw = () => Math.round(ctx.largura() * 20);
  const maisColunas = () => {
    const s = SEC.secaoDoCursor(st());
    if (ctx.aoJanela) ctx.aoJanela('colunas', { ...SEC.colunasEmTw(s ? s.sect : '', larguraTw()), larguraTw: larguraTw() });
    return true;
  };
  return {
    'pagina.quebraColuna': () => fazer(SEC.quebraDeColuna(st(), esquema)) || aviso('A quebra de coluna vai num parágrafo do texto (fora da tabela).'),
    'pagina.quebraTexto': () => fazer(SEC.quebraDeTexto(st(), esquema)),
    'pagina.quebraSecao': (v) => {
      const t = SEC.TIPOS_SECAO[v];
      if (!t) return false;
      return fazer(SEC.quebraDeSecao(st(), esquema, t)) || aviso('A quebra de seção vai num parágrafo do texto (fora da tabela), como no Word.');
    },
    /* Colunas: Uma, Duas, Três, Esquerda, Direita; a linha entre as colunas fica como estava */
    'pagina.colunas': (v) => {
      if (v === 'mais') return maisColunas();
      const o = SEC.colunasProntas(v, larguraTw());
      if (!o) return false;
      const s = SEC.secaoDoCursor(st());
      const antes = s ? SEC.colunasEmTw(s.sect, larguraTw()) : null;
      return fazer(SEC.colunasNaSecao(st(), { ...o, linha: !!(antes && antes.linha) }));
    },
    'pagina.maisColunas': () => maisColunas(),
  };
}

/** a janela Mais Colunas manda { num, espaco, linha, iguais, larguras, espacos } (twips) */
export function porColunas(ctx, fazer, st, o) {
  if (!ctx.view.editable || !o) return false;
  return fazer(SEC.colunasNaSecao(st(), o));
}

export { apagarSecao, qualColuna } from './secoes.js'; /* v0.6.142: moram em secoes.js (o Backspace precisa já ao abrir) */
