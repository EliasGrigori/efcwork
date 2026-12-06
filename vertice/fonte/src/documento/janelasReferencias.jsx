/* Vértice Docs · Documento (v0.6.148, 0.7.6a): as janelas de Referências: Notas de Rodapé e Notas de Fim (formato, começo, converter),
   Sumário Personalizado e Atualizar Sumário. Carregam só quando abrem. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { formatoDeNumero } from './notasXml.js';

const FORMATOS = [['decimal', '1, 2, 3, …'], ['lowerLetter', 'a, b, c, …'], ['upperLetter', 'A, B, C, …'], ['lowerRoman', 'i, ii, iii, …'], ['upperRoman', 'I, II, III, …'], ['chicago', '*, †, ‡, §, …']];
const LIDERES = [['dot', 'Pontinhos'], ['hyphen', 'Traços'], ['underscore', 'Linha'], ['none', 'Nenhum']];

export function JanelaOpcoesNotas({ dados, aoOk, aoFechar }) {
  const [f, setF] = useState({ ...dados.f }), [e, setE] = useState({ ...dados.e });
  const [conv, setConv] = useState('');
  const bloco = (nome, o, set, chave) => (
    <section className="rg-cartao" data-notas-bloco={chave}><h3>{nome}</h3>
      <label className="campo rg-campo"><span>Formato do número</span>
        <select value={o.fmt} data-campo={chave + 'Fmt'} onChange={(x) => set({ ...o, fmt: x.target.value })}>{FORMATOS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="campo rg-campo"><span>Começar em</span>
        <input type="number" min={1} max={999} value={o.ini} data-campo={chave + 'Ini'} onChange={(x) => set({ ...o, ini: Math.max(1, Math.min(999, Number(x.target.value) || 1)) })} /></label>
      <p className="dc-dica">Fica assim: {formatoDeNumero(o.fmt, o.ini)}, {formatoDeNumero(o.fmt, o.ini + 1)}, {formatoDeNumero(o.fmt, o.ini + 2)}</p>
    </section>
  );
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ f, e, converter: conv })}>Aplicar</button></>;
  return (
    <Janela titulo="Notas de Rodapé e Notas de Fim" icone="n:opcoesNotas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-opcoes-notas>
        {bloco('Notas de rodapé (no pé da página)', f, setF, 'f')}
        {bloco('Notas de fim (no fim do documento)', e, setE, 'e')}
        <section className="rg-cartao"><h3>Converter</h3>
          <label className="campo rg-campo"><span>Passar todas as notas de um tipo para o outro</span>
            <select value={conv} data-campo="converter" onChange={(x) => setConv(x.target.value)}>
              <option value="">Não converter</option>
              <option value="f" disabled={!dados.nf}>{`Notas de rodapé para notas de fim (${dados.nf})`}</option>
              <option value="e" disabled={!dados.ne}>{`Notas de fim para notas de rodapé (${dados.ne})`}</option>
            </select></label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaSumario({ dados, aoOk, aoFechar }) {
  const [o, setO] = useState({ titulo: dados.titulo ?? 'Sumário', niveis: dados.niveis || 3, hiperlinks: dados.hiperlinks !== false, numeros: dados.numeros !== false, alinhar: dados.alinhar !== false, lider: dados.lider || 'dot' });
  const marca = (k, nome, off) => <label className="dc-marca"><input type="checkbox" checked={!!o[k]} disabled={!!off} data-campo={k} onChange={(x) => setO({ ...o, [k]: x.target.checked })} /> {nome}</label>;
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ ...o, existe: !!dados.existe })}>{dados.existe ? 'Substituir o sumário' : 'Inserir'}</button></>;
  return (
    <Janela titulo="Sumário" icone="n:sumarioDoc" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-sumario>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="campo rg-campo"><span>Título do sumário (vazio: sem título)</span><input value={o.titulo} maxLength={60} data-campo="titulo" onChange={(x) => setO({ ...o, titulo: x.target.value })} /></label>
          <label className="campo rg-campo"><span>Níveis de título</span>
            <select value={o.niveis} data-campo="niveis" onChange={(x) => setO({ ...o, niveis: Number(x.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        </section>
        <section className="rg-cartao"><h3>Páginas e links</h3>
          {marca('numeros', 'Mostrar números de página')}
          {marca('alinhar', 'Alinhar os números à direita', !o.numeros)}
          <label className="campo rg-campo"><span>Preenchimento até o número</span>
            <select value={o.lider} disabled={!o.numeros || !o.alinhar} data-campo="lider" onChange={(x) => setO({ ...o, lider: x.target.value })}>{LIDERES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          {marca('hiperlinks', 'Usar links em vez de números de página (Ctrl+clique no computador, toque no celular)')}
        </section>
        <p className="dc-dica">Os níveis vêm dos estilos Título 1, 2, 3… Depois de mudar os títulos, use Atualizar Tabela.</p>
      </div>
    </Janela>
  );
}

export function JanelaAtualizarSumario({ aoOk, aoFechar }) {
  const [modo, setModo] = useState('numeros');
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(modo)}>OK</button></>;
  return (
    <Janela titulo="Atualizar Sumário" icone="n:atualizarSumario" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-atualizar-sumario>
        <p className="dc-dica">O que atualizar:</p>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'numeros'} data-campo="numeros" onChange={() => setModo('numeros')} /> Somente os números de página</label>
        <label className="dc-marca"><input type="radio" name="atsum" checked={modo === 'tudo'} data-campo="tudo" onChange={() => setModo('tudo')} /> Tabela inteira (títulos novos, mudados e apagados)</label>
      </div>
    </Janela>
  );
}
