/* Vértice Docs v0.6.102 (item 9 do pacote de 01/12): painel lateral: o que está selecionado.
   Tirado do Quadro.jsx sem mudar o código (o Quadro passava do limite de 800 linhas). q: o que o Quadro passa a cada desenho. */
import { Icone } from '../ui/comum.jsx';
import { PainelLegenda, PainelTarefa } from './partes.jsx';
import * as Q from './modelo.js';
import { COM_COR, NOME_TIPO } from './comumQuadro.js';

export function painelDoQuadro(q) {
  const { aplicarQ, c, hoje, mudarCampo, mudarLegenda, mudarSeta, mudarTarefa, pedirComentario, pedirLink, pendencias, selValida, somenteLeitura, umItem } = q;
  /* ---------- painel lateral: o que está selecionado ---------- */
  const secaoPainel = (
    <div className="side-s qd-painel">
      {umItem ? (
        <>
          <h4>{NOME_TIPO(umItem)}{umItem.cod ? ' · ' + umItem.cod : ''}</h4>
          <dl>
            {umItem.cod && <><dt>Código</dt><dd>{umItem.cod}</dd></>}
            <dt>Tipo</dt><dd>{NOME_TIPO(umItem)}</dd>
            {umItem.texto && <><dt>Texto</dt><dd>{umItem.texto}</dd></>}
            <dt>Ligações</dt><dd>{Q.setasDoItem(c, umItem.id).length}</dd>
          </dl>
          {COM_COR(umItem) && (
            <div className="qd-cores-mini" role="group" aria-label="Cor">
              {Q.CORES.map(([id, hex, nome]) => (
                <button key={id} type="button" disabled={somenteLeitura} className={umItem.cor === id ? 'on' : ''} title={nome} aria-label={'Cor ' + nome} style={{ background: hex }} onClick={() => mudarCampo({ cor: id }, 'Cor', [umItem.id])} />
              ))}
            </div>
          )}
          {umItem.tipo === 'postit' && <PainelTarefa key={umItem.id} it={umItem} c={c} hoje={hoje} bloqueado={somenteLeitura} aoMudar={(campos) => aplicarQ(mudarTarefa(umItem.id, campos), 'Tarefa do post-it', 'editou tarefa')} />}
          {umItem.tipo === 'legenda' && <PainelLegenda key={umItem.id} it={umItem} c={c} bloqueado={somenteLeitura} aoMudar={(tipo, campo, valor) => aplicarQ(mudarLegenda(umItem.id, tipo, campo, valor), 'Texto da legenda', 'editou legenda')} />}
          {umItem.tipo === 'pagina' && <p className="qd-dica">Itens dentro desta página: {Q.itensDaPagina(c, umItem).length}. Arraste pelo título para levar tudo junto. No PDF, cada página vira uma folha.</p>}
          {(umItem.tipo === 'postit' || Q.noKanban(c, umItem)) && ( /* v0.6.68: a atividade ligada também muda de coluna pelo painel (teclado) */
            <label className="campo-t">Coluna do Kanban
              <select value={umItem.col} disabled={somenteLeitura || !!umItem.trava} onChange={(ev) => aplicarQ(Q.mudancasMoverKanban(c, umItem.id, ev.target.value), 'Mudar de coluna', 'moveu')}>
                {c.colunas.map((k) => <option key={k.id} value={k.id}>{k.nome}</option>)}
              </select>
            </label>
          )}
          <div className="chips">
            <button type="button" className="chipb" disabled={somenteLeitura} onClick={pedirComentario}><Icone n="comentario" />{umItem.nota ? 'Comentário' : 'Comentar'}</button>
            <button type="button" className="chipb" disabled={somenteLeitura} onClick={pedirLink}><Icone n="link" />{umItem.link ? 'Link' : 'Pôr link'}</button>
          </div>
          {umItem.nota && <p className="qd-nota">{umItem.nota}</p>}
        </>
      ) : selValida.seta ? (() => {
        const s = c.setas[selValida.seta];
        const a = c.itens[s.de.id], b = c.itens[s.para.id];
        return (
          <>
            <h4>Seta</h4>
            <dl>
              <dt>De</dt><dd>{a.cod || a.texto || NOME_TIPO(a)}</dd>
              <dt>Para</dt><dd>{b.cod || b.texto || NOME_TIPO(b)}</dd>
              <dt>Texto</dt><dd>{s.rotulo || '—'}</dd>
            </dl>
            <div className="chips">
              {[['cotovelo', 'Cotovelo'], ['reta', 'Reta'], ['curva', 'Curva']].map(([v, n]) => <button key={v} type="button" disabled={somenteLeitura} className={'chipb' + ((s.estilo || 'cotovelo') === v ? ' on' : '')} onClick={() => mudarSeta({ estilo: v }, 'Estilo da seta')}>{n}</button>)}
            </div>
            <div className="chips">
              {[['fim', 'Ponta no fim'], ['ambas', 'Duas pontas'], ['nenhuma', 'Sem ponta']].map(([v, n]) => <button key={v} type="button" disabled={somenteLeitura} className={'chipb' + ((s.pontas || 'fim') === v ? ' on' : '')} onClick={() => mudarSeta({ pontas: v }, 'Pontas da seta')}>{n}</button>)}
            </div>{s.rotulo && <div className="chips" aria-label="Texto da seta">{[['etiqueta', 'Texto em etiqueta'], ['linha', 'Texto na linha']].map(([v, n]) => <button key={v} type="button" disabled={somenteLeitura} data-rotulo-modo={v} className={'chipb' + ((s.rotuloModo === 'linha' ? 'linha' : 'etiqueta') === v ? ' on' : '')} onClick={() => mudarSeta({ rotuloModo: v }, 'Texto da seta')}>{n}</button>)}</div>}
          </>
        );
      })() : selValida.itens.length > 1 ? (
        <>
          <h4>{selValida.itens.length} itens</h4>
          <div className="qd-cores-mini" role="group" aria-label="Cor">
            {Q.CORES.map(([id, hex, nome]) => <button key={id} type="button" disabled={somenteLeitura} title={nome} aria-label={'Cor ' + nome} style={{ background: hex }} onClick={() => mudarCampo({ cor: id }, 'Cor', selValida.itens.filter((i) => COM_COR(c.itens[i])))} />)}
          </div>
        </>
      ) : (
        <>
          <h4>Quadro</h4>
          <dl>
            <dt>Post-its</dt><dd>{Q.contagem(c).postits}</dd>
            <dt>Formas</dt><dd>{Q.contagem(c).formas}</dd>
            <dt>Setas</dt><dd>{Q.contagem(c).setas}</dd>
            {Q.contagem(c).paginas > 0 && <><dt>Páginas</dt><dd>{Q.contagem(c).paginas}</dd></>}
            <dt>Pendências</dt><dd>{pendencias.length}</dd>
            <dt>Colunas</dt><dd>{c.colunas.map((k) => k.nome).join(' · ')}</dd>
            <dt>Próximo código</dt><dd>{Q.codigo(c.seq + 1)}</dd>
          </dl>
          <p className="qd-dica">Dois toques no vazio criam um post-it. Arraste as setinhas em volta de um item até outro para ligar. Tab cria o próximo passo; Delete apaga.</p>
        </>
      )}
    </div>
  );

  return secaoPainel;
}
