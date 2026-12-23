/* Vértice Docs v0.6.232 — Planilha: as janelas de Salvar como CSV e da foto na célula. */
import { useMemo, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { areaDoCsv, montarCsv } from './csvSaida.js';
import { SEPARADORES_CSV } from './csv.js';
import { textoCelula } from './grade.js';
import { estiloDe } from './modelo.js';
import { ehFormatoData } from './formato.js';
import { chave } from './ref.js';
import './excel3.css';

export function baixarTexto(texto, nome, tipo = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob(['\ufeff' + texto], { type: tipo })), a = document.createElement('a');
  a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function JanelaSalvarCsv({ c, abaId, motor, nome, avisar, aoFechar }) {
  const visiveis = c.ordem.filter((id) => !c.abas[id].painel);
  const [aba, setAba] = useState(visiveis.includes(abaId) ? abaId : visiveis[0]), [sep, setSep] = useState(';'), [puro, setPuro] = useState(false);
  const A = c.abas[aba], valor = (l, k) => { const v = motor.valor(aba, l, k); return v && typeof v === 'object' ? v.cod || '' : v; }, texto = (l, k) => textoCelula(motor, c, aba, l, k).t, ehData = (l, k) => ehFormatoData(estiloDe(c, A.cel[chave(l, k)]).nf || '');
  const area = useMemo(() => areaDoCsv(A, valor), [c, aba]); // eslint-disable-line react-hooks/exhaustive-deps
  const previa = useMemo(() => montarCsv({ nl: Math.min(area.nl, 6), nc: area.nc }, { sep, puro }, texto, valor, ehData), [area, sep, puro]); // eslint-disable-line react-hooks/exhaustive-deps
  const salvar = () => {
    const arq = `${nome}${visiveis.length > 1 ? ' - ' + A.nome : ''}`.replace(/[\\/:*?"<>|]/g, '_') + '.csv';
    baixarTexto(montarCsv(area, { sep, puro }, texto, valor, ehData), arq); avisar(`CSV pronto: ${arq} (${area.nl.toLocaleString('pt-BR')} linha${area.nl === 1 ? '' : 's'}). Cores, fórmulas e as outras abas não vão no CSV.`, { ic: 'baixar', longo: true }); aoFechar();
  };
  return (
    <Janela titulo="Salvar como CSV" icone="n:salvarCsv" aoFechar={aoFechar} classe="rg-jan pl-jcsv" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-foco data-csvs-ok disabled={!area.nl} onClick={salvar}><Icone n="baixar" />Baixar CSV</button></>}>
      <div className="janela-c rg-corpo">
        <div className="mn-dois">
          <label className="campo-t">Aba<select value={aba} data-csvs-aba onChange={(e) => setAba(e.target.value)}>{visiveis.map((id) => <option key={id} value={id}>{c.abas[id].nome}</option>)}</select></label>
          <label className="campo-t">Separador<select value={sep} data-csvs-sep onChange={(e) => setSep(e.target.value)}>{SEPARADORES_CSV.map(([s, n]) => <option key={s} value={s}>{n}</option>)}</select></label>
        </div>
        <label className="dd-col"><input type="checkbox" data-csvs-puro checked={puro} onChange={(e) => setPuro(e.target.checked)} /><span>Números sem formatação (1234{sep === ',' ? '.' : ','}5 no lugar de R$ 1.234,50)</span></label>
        <section className="rg-cartao"><span className="rg-cab">{area.nl ? `Como vai ficar (${area.nl.toLocaleString('pt-BR')} linha${area.nl === 1 ? '' : 's'}, ${area.nc} coluna${area.nc === 1 ? '' : 's'})` : 'Esta aba está vazia'}</span>{area.nl > 0 && <pre className="cs-previa" data-csvs-previa>{previa.replace(/\r\n$/, '')}{area.nl > 6 ? '\n…' : ''}</pre>}</section>
      </div>
    </Janela>
  );
}

/** A foto grande, com a descrição, Trocar e a lixeira no canto. */
export function JanelaFoto({ im, celula, somenteLeitura, aoTrocar, aoDescrever, aoExcluir, aoFechar }) {
  const [a, setA] = useState(im.a || ''), inicial = useRef(im.a || '');
  const fechar = () => { if (!somenteLeitura && a.trim() !== inicial.current) aoDescrever(a.trim()); aoFechar(); };
  return (
    <Janela titulo="Foto na célula" icone="n:foto" subtitulo={celula} aoFechar={fechar} classe="rg-jan pl-jfoto"
      acoes={somenteLeitura ? null : <button type="button" className="iconbtn rg-lixeira" data-foto-excluir aria-label="Excluir a foto" title="Excluir a foto" onClick={() => { aoFechar(); aoExcluir(); }}><Icone n="lixeira" /></button>}
      rodape={<>{!somenteLeitura && <button type="button" className="btn sm" data-foto-trocar onClick={() => { aoFechar(); aoTrocar(); }}>Trocar a foto</button>}<span className="sp" /><button type="button" className="btn sm primary" data-foco data-foto-ok onClick={fechar}>OK</button></>}>
      <div className="janela-c rg-corpo">
        <div className="ft-quadro"><img src={im.src} alt={a || 'Foto da célula ' + celula} /></div>
        <label className="campo-t">Descrição (para quem usa leitor de tela)<input value={a} maxLength={200} disabled={somenteLeitura} data-foto-desc onChange={(e) => setA(e.target.value)} /></label>
      </div>
    </Janela>
  );
}
