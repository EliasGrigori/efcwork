/* Vértice Docs v0.6.194 (etapa 0.8.8, R51): a minibarra de formatação que aparece em cima do menu do botão direito,
   como no Excel 365 (Fonte, Tamanho, aumentar e diminuir, moeda, porcentagem, milhar, Pincel; Negrito, Itálico,
   Centralizar, Preenchimento, Cor da Fonte, Bordas, casas decimais). Cada botão chama o mesmo comando da faixa. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { FONTES, TAMANHOS_LETRA } from './fontes.js';

export function MiniBarra({ trata, estilo = {}, fechar }) {
  const b = (cmd, ic, nome) => <button type="button" title={nome} aria-label={nome} data-mini={cmd} onClick={() => { fechar(); trata(cmd); }}><Icone n={ic} /></button>;
  return (
    <div role="toolbar" aria-label="Minibarra de formatação">
      <div className="mb-l">
        <select className="mb-fonte" aria-label="Fonte" value={estilo.fonte || ''} onChange={(ev) => { fechar(); trata('formatar.fonte|f:' + ev.target.value); }}>
          {FONTES.map((f) => <option key={f} value={f}>{f || 'Padrão'}</option>)}
        </select>
        <select className="mb-tam" aria-label="Tamanho da fonte" value={String(estilo.tam || 11)} onChange={(ev) => { fechar(); trata('formatar.fonte|t:' + ev.target.value); }}>
          {TAMANHOS_LETRA.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {b('formatar.aumentarFonte', 'letraMais', 'Aumentar Tamanho da Fonte')}{b('formatar.diminuirFonte', 'letraMenos', 'Diminuir Tamanho da Fonte')}
        <span className="mb-sep" />
        {b('formatar.moeda', 'moeda', 'Formato de Número de Contabilização')}{b('formatar.porcentagem', 'pct', 'Estilo de Porcentagem')}{b('formatar.milhar', 'milhar', 'Separador de Milhares')}
        <span className="mb-sep" />
        {b('editar.pincel', 'pincel', 'Pincel de Formatação')}
      </div>
      <div className="mb-l">
        {b('formatar.negrito', 'negrito', 'Negrito')}{b('formatar.italico', 'italico', 'Itálico')}{b('formatar.centro', 'acen', 'Centralizar')}
        <span className="mb-sep" />
        {b('formatar.preenchimento', 'balde', 'Cor de Preenchimento')}{b('formatar.corFonte', 'corfonte', 'Cor da Fonte')}{b('formatar.bordas', 'borda', 'Bordas')}
        <span className="mb-sep" />
        {b('formatar.maisCasas', 'maisdec', 'Aumentar Casas Decimais')}{b('formatar.menosCasas', 'menosdec', 'Diminuir Casas Decimais')}
      </div>
    </div>
  );
}

/* Os Estilos de Célula do Excel 365 (as cores do tema Office): o que cada um põe na célula. */
export const ESTILOS_CELULA = {
  normal: { nome: 'Normal', e: {} },
  bom: { nome: 'Bom', e: { fundo: '#c6efce', cor: '#006100' } },
  ruim: { nome: 'Ruim', e: { fundo: '#ffc7ce', cor: '#9c0006' } },
  neutro: { nome: 'Neutro', e: { fundo: '#ffeb9c', cor: '#9c5700' } },
  calculo: { nome: 'Cálculo', e: { fundo: '#f2f2f2', cor: '#fa7d00', b: true, borda: '#7f7f7f' } },
  verificacao: { nome: 'Célula de Verificação', e: { fundo: '#a5a5a5', cor: '#ffffff', b: true, borda: '#3f3f3f' } },
  explicativo: { nome: 'Texto Explicativo', e: { cor: '#7f7f7f', i: true } },
  entrada: { nome: 'Entrada', e: { fundo: '#ffcc99', cor: '#3f3f76', borda: '#7f7f7f' } },
  vinculada: { nome: 'Célula Vinculada', e: { cor: '#fa7d00', baixo: '#ff8001' } },
  nota: { nome: 'Nota', e: { fundo: '#ffffcc', borda: '#b2b2b2' } },
  saida: { nome: 'Saída', e: { fundo: '#f2f2f2', cor: '#3f3f3f', b: true, borda: '#3f3f3f' } },
  aviso: { nome: 'Texto de Aviso', e: { cor: '#ff0000' } },
  titulo: { nome: 'Título', e: { cor: '#44546a', b: true, tam: 18 } },
  titulo1: { nome: 'Título 1', e: { cor: '#44546a', b: true, tam: 15, baixo: '#4472c4', baixoGrossa: true } },
  titulo2: { nome: 'Título 2', e: { cor: '#44546a', b: true, tam: 13, baixo: '#a2b8e1', baixoGrossa: true } },
  titulo3: { nome: 'Título 3', e: { cor: '#44546a', b: true, baixo: '#8ea9db' } },
  titulo4: { nome: 'Título 4', e: { cor: '#44546a', b: true } },
  total: { nome: 'Total', e: { b: true, cima: '#4472c4', baixo: '#4472c4', baixoDupla: true } },
};

/** Aplica o estilo de célula: troca letra, cor, preenchimento e bordas (como o Excel); mantém o formato do número e o alinhamento. */
export function comEstiloCelula(e0, pr) {
  const e = { ...e0 };
  for (const k of ['fundo', 'cor', 'b', 'i', 'tam', 'bd', 'bdc', 'bdcs']) delete e[k];
  const x = pr.e;
  if (x.fundo) e.fundo = x.fundo;
  if (x.cor) e.cor = x.cor;
  if (x.b) e.b = true;
  if (x.i) e.i = true;
  if (x.tam) e.tam = x.tam;
  if (x.borda) { e.bd = { t: 1, b: 1, l: 1, r: 1 }; e.bdc = x.borda; }
  if (x.baixo || x.cima) {
    e.bd = { ...(e.bd || {}) }; e.bdcs = {};
    if (x.baixo) { e.bd.b = x.baixoGrossa ? 3 : x.baixoDupla ? 2 : 1; e.bdcs.b = x.baixo; }
    if (x.cima) { e.bd.t = 1; e.bdcs.t = x.cima; }
    e.bdc = x.baixo || x.cima;
  }
  return e;
}

/* v0.6.196 (R51): Avaliar Fórmula (a troca dos endereços pelos valores fica em avaliarFormula.js) */
export { trocarRefsPorValores } from './avaliarFormula.js';
export function JanelaAvaliar({ endereco, formula, comValores, resultado, passos = [], aoFechar }) {
  /* v0.6.199 (R51): passo a passo, como no Excel 365: Avaliar calcula a parte sublinhada; no fim, Reiniciar */
  const [n, setN] = useState(0);
  const p = passos[n], fim = !p || p.fim;
  const mostra = p ? (p.marca ? <>={p.texto.slice(0, p.marca[0])}<u data-av-marca>{p.texto.slice(p.marca[0], p.marca[1])}</u>{p.texto.slice(p.marca[1])}</> : <>{p.texto}</>) : null;
  return (
    <Janela titulo="Avaliar Fórmula" icone="explicar" subtitulo={'Célula ' + endereco} aoFechar={aoFechar} classe="rg-jan pl-javaliar"
      rodape={<><span style={{ flex: 1 }} />
        {passos.length > 0 && (fim ? <button type="button" className="btn sm" data-av-reiniciar onClick={() => setN(0)}>Reiniciar</button> : <button type="button" className="btn sm" data-av-avaliar onClick={() => setN((x) => Math.min(passos.length - 1, x + 1))}>Avaliar</button>)}
        <button type="button" className="btn sm primary" data-foco onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c rg-corpo" data-avaliar>
        {passos.length > 0 && <section className="rg-cartao"><span className="rg-cab">Avaliação · passo {Math.min(n + 1, passos.length)} de {passos.length}</span><code className="pl-av-f pl-av-passo" data-av-passo aria-live="polite">{mostra}</code>
          <small className="pl-av-dica">{fim ? 'Esse é o resultado.' : 'Avaliar calcula a parte sublinhada.'}</small></section>}
        <section className="rg-cartao"><span className="rg-cab">Fórmula</span><code className="pl-av-f" data-av-formula>={formula}</code></section>
        <section className="rg-cartao"><span className="rg-cab">Com os valores das células</span><code className="pl-av-f" data-av-valores>={comValores}</code></section>
        <section className="rg-cartao"><span className="rg-cab">Resultado</span><b className="pl-av-r" data-av-resultado>{resultado}</b></section>
      </div>
    </Janela>
  );
}

/* v0.6.197 (R51): Revisão › Estatísticas da Pasta de Trabalho, como no Excel 365 (planilha atual e pasta inteira) */
export function JanelaEstatisticas({ nomeAba, est, linhasAtual, linhasPasta, aoFechar }) {
  const tabela = (titulo, linhas, dados, chave) => (
    <section className="rg-cartao"><span className="rg-cab">{titulo}</span>
      <dl className="pl-est-l" data-est={chave}>{linhas.map(([k, nome]) => <div key={k} data-est-item={k}><dt>{nome}</dt><dd>{dados[k]}</dd></div>)}</dl>
    </section>
  );
  return (
    <Janela titulo="Estatísticas da Pasta de Trabalho" icone="n:estatPasta" subtitulo={'Planilha atual: ' + nomeAba} aoFechar={aoFechar} classe="rg-jan pl-jestat"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-foco onClick={aoFechar}>OK</button></>}>
      <div className="janela-c rg-corpo pl-est">
        {tabela('Planilha atual', linhasAtual, est.atual, 'atual')}
        {tabela('Pasta de trabalho', linhasPasta, est.pasta, 'pasta')}
      </div>
    </Janela>
  );
}
