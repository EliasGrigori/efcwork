/* Vértice Docs · Documento (v0.6.149): o painel Campos do Cwork no Word, ao lado da folha (como o da planilha).
   Ponha o cursor no lugar (no texto ou numa célula) e toque em Marcar no dado certo; cada campo vira um Controle de Conteúdo do Word.
   Carrega só quando abre. */
import { useMemo, useState } from 'react';
import { Icone } from '../ui/comum.jsx';
import { dicionario } from '../ponte/campos.js';
import { EFD } from '../ponte/ponte.js';
import { camposDoDocx } from './camposDocx.js';

const pararTeclas = { onKeyDown: (e) => e.stopPropagation(), onKeyUp: (e) => e.stopPropagation(), onKeyPress: (e) => e.stopPropagation() };

export function PainelCamposWord({ ed, conteudo, podeEditar, aoFechar }) {
  const [q, setQ] = useState('');
  const atual = ed ? { ...conteudo, corpo: ed.corpo(), partes: ed.partes() } : conteudo;
  const { campos, fora, excesso } = camposDoDocx(atual);
  const dic = useMemo(() => dicionario(), []);
  const marcado = new Map(campos.map((x) => [x.chave, x]));
  const cheio = campos.length + excesso >= EFD.CAMPOS_MAX;
  const filtro = q.trim().toLowerCase();
  const fazer = (cmd, ch) => { ed.comando(cmd + '|' + ch); };
  let grupo = '';
  return (
    <aside className="dc-painel-rev dc-painel-dir dc-campos" data-campos-word aria-label="Campos do Cwork">
      <header><b>Campos do Cwork</b><span className="dc-cw-conta" data-campos-conta>{campos.length} de {EFD.CAMPOS_MAX}</span><span style={{ flex: 1 }} />
        <button type="button" className="btn sm ic" aria-label="Fechar os campos" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <p className="dc-pr-resumo">Ponha o cursor no lugar do dado (no texto ou numa célula) e toque em <b>Marcar</b>. Na lista de amostras, marque as colunas numa linha da tabela: ela se repete, uma por amostra.</p>
      <input className="dc-cw-busca" value={q} placeholder="Procurar campo" aria-label="Procurar campo" data-campos-busca onChange={(e) => setQ(e.target.value)} {...pararTeclas} />
      {fora.length > 0 && <p className="dc-pr-resumo dc-cw-aviso" data-campos-fora>{fora.length === 1 ? 'Esta marca começa' : 'Estas marcas começam'} com efc_ mas não {fora.length === 1 ? 'é campo' : 'são campos'} do Cwork: {fora.join(', ')}.</p>}
      <div className="dc-cw-lista">
        {dic.filter((d) => !filtro || d.rotulo.toLowerCase().includes(filtro) || d.grupo.toLowerCase().includes(filtro)).map((d) => {
          const x = marcado.get(d.chave), cab = d.grupo !== grupo ? (grupo = d.grupo) : null;
          return (
            <div key={d.chave}>
              {cab && <div className="dc-cw-grupo">{cab}</div>}
              <div className={'dc-cw-linha' + (x ? ' on' : '')} data-campo={d.chave}>
                <span className="dc-cw-rot">{d.rotulo}{x && x.n > 1 ? <small> · {x.n} lugares</small> : null}</span>
                {x ? (
                  <>
                    <button type="button" className="btn sm ic" aria-label={`Ir para o campo ${d.rotulo}`} title="Ir" data-campo-ir={d.chave} onMouseDown={(e) => e.preventDefault()} onClick={() => fazer('campos.ir', d.chave)}><Icone n="busca" /></button>
                    <button type="button" className="btn sm" disabled={!podeEditar || cheio} data-campo-marcar={d.chave} title="Marcar mais um lugar" onMouseDown={(e) => e.preventDefault()} onClick={() => fazer('campos.marcar', d.chave)}>+</button>
                    <button type="button" className="btn sm ic" disabled={!podeEditar} aria-label={`Tirar o campo ${d.rotulo}`} title="Tirar" data-campo-tirar={d.chave} onMouseDown={(e) => e.preventDefault()} onClick={() => fazer('campos.tirar', d.chave)}><Icone n="lixeira" /></button>
                  </>
                ) : (
                  <button type="button" className="btn sm" disabled={!podeEditar || cheio} data-campo-marcar={d.chave} onMouseDown={(e) => e.preventDefault()} onClick={() => fazer('campos.marcar', d.chave)}>Marcar</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
