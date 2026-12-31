/* Vértice Docs v0.6.290: o que muda na tela de quem decide (telaRevisao.jsx) entre a planilha e o documento do Word. */
import { useMemo } from 'react';
import { FolhaRevisao, AbasRevisao, AntesDepois } from './folhaRevisao.jsx';
import { FolhasDocx, AntesDepoisTexto } from './folhasDocx.jsx';
import { comMarcas, conteudoDocx } from './docxLido.jsx';
import * as P from '../planilha/revisao.js';
import * as D from '../documento/propostaDoc.js';
import { comVersao, novaVersao } from '../documento/versoesDoc.js';
import { normalizarPlanilha } from '../planilha/modelo.js';

const entrada = (x) => D.entradaDe(x, x.alvo), paragrafos = (l) => new Set(l.map(entrada)).size; /* v0.6.307: o texto e a formatação do mesmo parágrafo contam uma vez */
export const TIPOS = {
  planilha: {
    abrir: normalizarPlanilha, avaliar: P.avaliar, aplicar: (c, l) => P.aplicarItens(c, l), lugar: (x) => `${x.aba} · ${x.cel}`, nomeDe: (x) => 'da célula ' + x.cel, Mudanca: AntesDepois, vazia: 'vazia',
    sit: { ja: 'O documento já está assim.', mudou: 'Alguém mudou esta célula depois da proposta.', conta: 'Esta célula virou uma conta: não dá para aplicar.', sem: 'Esta aba não existe mais no documento.' },
    feito: (n) => (n === 1 ? '1 célula mudou' : n + ' células mudaram'),
    Folhas: function Folhas({ previa, aba, nome, itens, vistos, foco, aoAba }) { return <><AbasRevisao conteudo={previa} abaId={aba} aoMudar={aoAba} conta={(i) => itens.filter((x) => x.abaId === i).length} /><FolhaRevisao conteudo={previa} abaId={aba} nome={nome} mudadas={new Set(vistos.filter((x) => x.abaId === aba).map((x) => x.cel))} foco={foco} /></>; },
  },
  docx: {
    abrir: conteudoDocx, avaliar: (c, l) => D.avaliar(c.corpo, l), lugar: D.lugarDe, nomeDe: (x) => 'do ' + D.lugarDe(x).toLowerCase(), Mudanca: AntesDepoisTexto, vazia: 'vazio',
    /* a versão de antes fica no Histórico de Versões do documento: dá para voltar */
    aplicar: (c, l, quem) => ({ ...c, corpo: D.aplicarItens(c.corpo, l), versoes: comVersao(c.versoes, novaVersao({ corpo: c.corpo, partes: c.partes }, { por: quem || '', motivo: 'Antes de aprovar uma proposta' })) }),
    sit: { ja: 'O documento já está assim.', mudou: 'Alguém mudou este parágrafo depois da proposta.', conta: 'Este parágrafo não pode mais sair sozinho.', sem: 'Este parágrafo não existe mais no documento.' },
    feito: (n, l) => { const k = l ? paragrafos(l) : n; return k === 1 ? '1 parágrafo mudou' : k + ' parágrafos mudaram'; },
    Folhas: function Folhas({ atual, vistos, foco, autor }) {
      const chave = vistos.map((x) => x.cel + (x.alvo || '')).join(), v = useMemo(() => comMarcas(atual, vistos, autor), [atual, chave, autor]), mudados = useMemo(() => new Set(vistos.map(entrada)), [chave]); // eslint-disable-line react-hooks/exhaustive-deps
      return <FolhasDocx conteudo={v.conteudo} chaves={v.chaves} marcadas mudados={mudados} foco={foco && { e: entrada(foco) }} />;
    },
  },
};
