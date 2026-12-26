/* Vértice Docs v0.6.103 (item 10 do pacote de 01/12): qual tela vai no meio do app, pela rota. Tirado do App.jsx sem mudar o código.
   q: o que o App passa a cada desenho. */
import { DocsExternos } from './externos.jsx';
import { DocsInternos } from './internos.jsx';
import { EditorEmBreve, Inicio, ListaDoTipo, Lixeira } from './paginas.jsx';
import { TIPOS } from '../nucleo/modelo.js';
import { irPara } from './comum.jsx';
import { Protecao } from './protecao.jsx'; /* v0.6.257 */
import { PaginaPastas } from '../pastas/PaginaPastas.jsx'; /* v0.6.182 (0.8.5a) */
import { sobDemanda } from './sobDemanda.jsx';

/* v0.6.279: cada editor só entra quando alguém abre um arquivo dele (e chega antes, com o app parado) */
export const Planilha = sobDemanda(() => import('../planilha/Planilha.jsx'), 'Planilha', { antes: true }), Documento = sobDemanda(() => import('../documento/Documento.jsx'), 'Documento', { antes: true }), Quadro = sobDemanda(() => import('../quadro/Quadro.jsx'), 'Quadro', { antes: true });
const TelaPedido = sobDemanda(() => import('../ponte/camposUi.jsx'), 'TelaPedido'), TelaEtiquetas = sobDemanda(() => import('../ponte/camposUi.jsx'), 'TelaEtiquetas'), TelaRevisao = sobDemanda(() => import('./telaRevisao.jsx'), 'TelaRevisao');

export function conteudoDaRota(q) {
  const { abrindo, aberto, avisar, banco, cx, demo, fichas, idRota, lendo, nuvem, pidPedido, pidRota, ponte, rota } = q;
  let conteudo;
  if (aberto) {
    const t = aberto.arquivo.ficha.tipo;
    conteudo = t === 'postits'
      ? <Quadro key={aberto.arquivo.ficha.id} arquivo={aberto.arquivo} cx={cx} />
      : t === 'planilha'
        ? <Planilha key={aberto.arquivo.ficha.id} arquivo={aberto.arquivo} cx={cx} />
        : t === 'docx'
          ? <Documento key={aberto.arquivo.ficha.id} arquivo={aberto.arquivo} cx={cx} /> /* v0.6.104 */
          : <EditorEmBreve tipo={t} />;
    conteudo = <Protecao key={aberto.arquivo.ficha.id} nome={aberto.arquivo.ficha.nome}>{conteudo}</Protecao>;
  } else if (idRota || pidRota) conteudo = <div className="pagina" aria-busy="true">{abrindo && <p className="abrindo-arq" role="status">Abrindo o arquivo…</p>}</div>; /* v0.6.261: planilha gigante leva um ou dois segundos */
  else if (pidPedido && /^et/.test(pidPedido)) conteudo = <TelaEtiquetas key={pidPedido} pid={pidPedido.slice(2)} banco={banco} fichas={fichas} avisar={avisar} />; /* v0.6.78 (etapa 3): etiquetas das amostras */
  else if (pidPedido) conteudo = pidPedido === 'local' && !ponte.pedidoLocal ? <div className="pagina" aria-busy="true" /> : <TelaPedido key={pidPedido} pid={pidPedido} local={pidPedido === 'local' ? ponte.pedidoLocal : null} banco={banco} avisar={avisar} aoSair={(doc) => irPara(pidPedido === 'local' ? (ponte.pedidoLocal.semMenus ? 'documento/' : 'arq/') + ponte.pedidoLocal.docId : doc ? 'documento/' + doc : '')} />;
  else if (rota.startsWith('revisao/')) conteudo = <TelaRevisao key={rota} id={decodeURIComponent(rota.slice(8))} banco={banco} fichas={fichas} lendo={lendo} cx={cx} nuvem={nuvem} />; /* v0.6.270 */
  else if (rota === 'internos') conteudo = <DocsInternos fichas={fichas} lendo={lendo} nuvem={nuvem} estado={ponte.estado} cx={cx} acrescentar={() => ponte.setJanela({})} editar={(f) => ponte.setJanela({ ficha: f })} />;
  else if (Object.hasOwn(TIPOS, rota)) conteudo = <ListaDoTipo tipo={rota} fichas={fichas} lendo={lendo} cx={cx} demo={demo} />;
  else if (rota === 'lixeira') conteudo = <Lixeira fichas={fichas} lendo={lendo} cx={cx} />;
  else if (rota === 'externos') conteudo = <DocsExternos fichas={fichas} lendo={lendo} nuvem={nuvem} cx={cx} editar={(f) => ponte.setJanela({ ficha: f })} />; else if (rota === 'pastas' || rota.startsWith('pastas/')) conteudo = <PaginaPastas rota={rota} fichas={fichas} lendo={lendo} cx={cx} demo={demo} nuvem={nuvem} />; /* v0.6.182: a tela de verdade */
  else conteudo = <Inicio fichas={fichas} lendo={lendo} cx={cx} demo={demo} />;
  return conteudo;
}
