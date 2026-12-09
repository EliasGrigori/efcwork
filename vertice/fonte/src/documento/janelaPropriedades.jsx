/* Vértice Docs · Documento (v0.6.122): as janelas Propriedades da Tabela e Excluir Células, como no Word. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';

const rodape = (aoFechar, ok) => <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>;
const seg = (rotulo, opcoes, v, set, dado) => (
  <div className="dc-seg" role="radiogroup" aria-label={rotulo}>
    {opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v === k} className={'btn sm' + (v === k ? ' on' : '')} data-campo={dado + '-' + k} onClick={() => set(k)}>{n}</button>)}
  </div>
);
const num = (t) => { const n = Number(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : null; };
const txt = (n) => String(n).replace('.', ',');

/** Excluir Células: deslocar para a esquerda, para cima, linha inteira ou coluna inteira */
export function JanelaExcluirCelulas({ aoOk, aoFechar }) {
  const [v, setV] = useState('esquerda');
  return (
    <Janela titulo="Excluir Células" icone="n:excluirTab" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape(aoFechar, () => aoOk(v))}>
      <div className="janela-c" data-janela-tabela data-janela-excluir-cel>
        <section className="rg-cartao">
          <div className="dc-opcoes" role="radiogroup" aria-label="Excluir células">
            {[['esquerda', 'Deslocar células para a esquerda'], ['cima', 'Deslocar células para cima'], ['linhas', 'Excluir linha inteira'], ['colunas', 'Excluir coluna inteira']].map(([k, n]) => (
              <button key={k} type="button" role="radio" aria-checked={v === k} className={'btn sm dc-opcao' + (v === k ? ' on' : '')} data-excluir={k} onClick={() => setV(k)}>{n}</button>
            ))}
          </div>
          <p className="dc-nota">Ao deslocar, a célula do fim fica vazia (a tabela continua reta).</p>
        </section>
      </div>
    </Janela>
  );
}

/** Propriedades da Tabela: as abas Tabela, Linha, Coluna, Célula e Texto Alt */
export function JanelaPropriedadesTabela({ dados, aoOk, aoFechar }) {
  const a = dados.antes;
  const [aba, setAba] = useState('tabela');
  const [v, setV0] = useState({ largura: txt(a.largura), jc: a.jc, recuo: txt(a.recuo), altura: txt(a.altura), quebra: a.quebra, cabecalho: a.cabecalho, coluna: txt(a.coluna), vAlign: a.vAlign, titulo: a.titulo, descricao: a.descricao, direcao: a.direcao || 'ltr' });
  const set = (o) => setV0({ ...v, ...o });
  const ok = () => {
    const [largura, recuo, altura, coluna] = [v.largura, v.recuo, v.altura, v.coluna].map(num);
    if ([largura, recuo, altura, coluna].some((x) => x == null)) return;
    aoOk(JSON.stringify({ largura, jc: v.jc, recuo, altura, quebra: v.quebra, cabecalho: v.cabecalho, coluna, vAlign: v.vAlign, titulo: v.titulo.trim(), descricao: v.descricao.trim(), direcao: v.direcao }));
  };
  const campo = (rot, k, dica) => (
    <label className="campo rg-campo dc-num"><span>{rot}</span>
      <span className="dc-num-c"><input type="text" inputMode="decimal" value={v[k]} data-campo={'prop-' + k} title={dica} onChange={(e) => { if (/^[\d,.]*$/.test(e.target.value)) set({ [k]: e.target.value }); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /><span className="dc-num-u">cm</span></span>
    </label>
  );
  const marca = (rot, k, desligado) => <label className="dc-marca"><input type="checkbox" checked={!!v[k]} disabled={desligado} data-campo={'prop-' + k} onChange={(e) => set({ [k]: e.target.checked })} /> {rot}</label>;
  return (
    <Janela titulo="Propriedades da Tabela" icone="n:propriedadesTab" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-prop" rodape={rodape(aoFechar, ok)}>
      <div className="janela-c" data-janela-tabela data-janela-propriedades>
        {seg('Parte da tabela', [['tabela', 'Tabela'], ['linha', 'Linha'], ['coluna', 'Coluna'], ['celula', 'Célula'], ['alt', 'Texto Alt']], aba, setAba, 'aba')}
        <section className="rg-cartao" data-parte={aba}>
          {aba === 'tabela' && <>
            {campo('Largura', 'largura')}
            <h3>Alinhamento</h3>
            {seg('Alinhamento da tabela', [['esquerda', 'Esquerda'], ['centro', 'Centro'], ['direita', 'Direita']], v.jc, (x) => set({ jc: x }), 'jc')}
            {v.jc === 'esquerda' && campo('Recuo à esquerda', 'recuo')}
            <h3>Direção da tabela</h3>
            {seg('Direção da tabela', [['rtl', 'Da direita para a esquerda'], ['ltr', 'Da esquerda para a direita']], v.direcao, (x) => set({ direcao: x }), 'direcao')}{/* v0.6.169 (0.8.1a): como no Word */}
          </>}
          {aba === 'linha' && <>
            {campo('Altura (0 = automática)', 'altura')}
            {marca('Permitir quebra de linha entre folhas', 'quebra')}
            {marca('Repetir como linha de cabeçalho no alto de cada folha', 'cabecalho', !a.podeCabecalho)}
          </>}
          {aba === 'coluna' && campo('Largura da coluna', 'coluna')}
          {aba === 'celula' && <>
            <h3>Alinhamento vertical</h3>
            {seg('Alinhamento vertical', [['t', 'Em cima'], ['c', 'No meio'], ['b', 'Embaixo']], v.vAlign, (x) => set({ vAlign: x }), 'va')}
          </>}
          {aba === 'alt' && <>
            <label className="campo dc-campo-txt"><span>Título</span><input type="text" value={v.titulo} maxLength={200} data-campo="prop-titulo" onChange={(e) => set({ titulo: e.target.value })} /></label>
            <label className="campo dc-campo-txt"><span>Descrição</span><textarea rows={3} value={v.descricao} maxLength={1000} data-campo="prop-descricao" onChange={(e) => set({ descricao: e.target.value })} /></label>
            <p className="dc-nota">Para quem usa leitor de tela: o que a tabela mostra.</p>
          </>}
        </section>
      </div>
    </Janela>
  );
}
