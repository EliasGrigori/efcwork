/* Vértice Docs · Planilha (v0.6.303): tabela dinâmica, a janela Mostrar valores como (a conta está em dinamicaComo.js). */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { COMO, comoDe } from './dinamicaComo.js';
import { mesmoCampo, rotuloCampo } from './dinamica.js';

const GRUPOS = [['Porcentagem', ['tot', 'lin', 'col', 'de', 'pail', 'paic', 'pai']], ['Comparar', ['dif', 'pdif']], ['Acumular', ['acum', 'pacum']], ['Posição e índice', ['ordc', 'ordd', 'ind']]];
const DICA = {
  de: 'Cada número dividido pelo do item escolhido.', dif: 'Cada número menos o do item escolhido.', pdif: 'Quanto cada número subiu ou caiu em relação ao do item escolhido.', acum: 'Soma de item em item, na ordem da tabela.', pacum: 'A soma de item em item, como parte do total.',
  pail: 'Quanto cada linha é do grupo de cima dela.', paic: 'Quanto cada coluna é do grupo de cima dela.', pai: 'Quanto cada número é do item desse campo.', ordc: '1 é o menor número; números iguais ficam na mesma posição.', ordd: '1 é o maior número; números iguais ficam na mesma posição.', ind: 'O peso do número: (número × total geral) ÷ (total da linha × total da coluna).',
};
export function JanelaComo({ f, titulo, pode, campos, itensDe, aoAplicar, aoFechar }) {
  const chaveC = (x) => x.n + '|' + (x.g || ''), [p, setP] = useState(f.p || ''), ini = campos.find((x) => f.pb && mesmoCampo(x, f.pb)) || campos[0], [cb, setCb] = useState(ini ? chaveC(ini) : ''), [pi, setPi] = useState(f.pi || '<');
  const pede = (comoDe(p) || [])[3], campo = campos.find((x) => chaveC(x) === cb), itens = pede === 'item' && campo ? itensDe(campo) : [], item = pi === '<' || pi === '>' || itens.some((x) => x.k === pi) ? pi : '<';
  const falta = pede && !campo ? 'Ponha antes um campo em Linhas ou em Colunas.' : '';
  const ok = () => { if (falta) return; aoAplicar(p ? { p, ...(pede ? { pb: { n: campo.n, ...(campo.g ? { g: campo.g } : {}) } } : {}), ...(pede === 'item' ? { pi: item } : {}) } : {}); aoFechar(); };
  return (
    <Janela titulo="Mostrar valores como" icone="tabela" subtitulo={titulo} aoFechar={aoFechar} classe="pl-jdados din-jcomo" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-como-ok disabled={!!falta} onClick={ok}>OK</button></>
    )}>
      <div className="janela-c rg-corpo"><section className="rg-cartao">
        <label className="rg-campo"><span>Mostrar</span><select data-din-como value={p} data-foco onChange={(ev) => setP(ev.target.value)}>
          <option value="">O número mesmo</option>
          {GRUPOS.map(([nome, l]) => <optgroup key={nome} label={nome}>{COMO.filter((x) => l.includes(x[0])).map((x) => <option key={x[0]} value={x[0]} disabled={!pode && ['tot', 'lin', 'col'].includes(x[0])}>{x[1]}</option>)}</optgroup>)}
        </select></label>
        {pede && !falta && <label className="rg-campo"><span>Campo base</span><select data-din-como-campo value={cb} onChange={(ev) => { setCb(ev.target.value); setPi('<'); }}>{campos.map((x) => <option key={chaveC(x)} value={chaveC(x)}>{rotuloCampo(x)}</option>)}</select></label>}
        {pede === 'item' && !falta && <label className="rg-campo"><span>Item base</span><select data-din-como-item value={item} onChange={(ev) => setPi(ev.target.value)}><option value="<">(anterior)</option><option value=">">(próximo)</option>{itens.slice(0, 1000).map((x) => <option key={x.k} value={x.k}>{x.t}</option>)}</select></label>}
        <p className="dd-dica">{falta || DICA[p] || (p ? 'Cada número dividido pelo total escolhido.' : 'Sem mudar o que aparece.')}</p>
      </section></div>
    </Janela>
  );
}
