/* Vértice Docs v0.6.203 (etapa 0.8.11, R52): a barra de baixo do Documento como no Word 365. À esquerda, Página X de Y (abre Ir para),
   as palavras (abre Contar Palavras) e o idioma (abre Definir Idioma); à direita, Foco, Modo de Leitura, Layout de Impressão,
   Layout da Web e o zoom com menos, mais, o controle deslizante e a porcentagem (um clique volta a 100%). */
import { Icone } from './comum.jsx';
import { MAPA } from './iconesFaixa.js';
import { PorId } from '../nucleo/comandos.js';

const icDe = (id) => (MAPA[id] ? 'n:' + MAPA[id] : PorId[id] ? PorId[id].ic : 'pagina');
const MODOS = [['exibir.leitura', 'Modo de Leitura'], ['exibir.impressao', 'Layout de Impressão'], ['exibir.web', 'Layout da Web']];

export function InfoDocumento({ d, cx }) {
  const n = d.palavras || 0;
  return (
    <span data-dc-status className="dc-st">
      <button type="button" className="dc-st-bt" data-dc-ir title="Ir para (F5)" onClick={() => cx.executar('editar.irPara')}>Página <b>{d.pagina}</b> de <b>{d.paginas}</b></button>
      <span className="dc-st-sep" aria-hidden="true"> · </span>
      <button type="button" className="dc-st-bt" data-dc-palavras title="Contar Palavras" onClick={() => cx.executar('revisao.contarPalavras')}><b>{n.toLocaleString('pt-BR')}</b> {n === 1 ? 'palavra' : 'palavras'}</button>
      {d.gravando && <button type="button" className="dc-st-bt dc-st-grav" data-macro-parar title="Parar Gravação" onClick={() => cx.executar('exibir.gravarMacro')}><Icone n="n:macroParar" /><span>{d.pausado ? 'Pausada' : 'Gravando'}: {d.gravando}</span></button>} {/* v0.6.208: como o quadradinho do Word */}
      <button type="button" className="dc-st-bt some-cel" data-dc-idioma title="Definir Idioma de Revisão" onClick={() => cx.executar('revisao.idioma')}>Português (Brasil)</button>
    </span>
  );
}

export function VistasDocumento({ d, cx }) {
  const z = d.zoomPct || 100, lig = (id) => !!(cx.ligado && cx.ligado(id) === true);
  return (
    <span className="pl-st-fim some-cel dc-st-fim">
      <button type="button" className="dc-st-bt dc-st-foco" data-dc-foco aria-pressed={lig('exibir.foco')} title="Foco" onClick={() => cx.executar('exibir.foco')}><Icone n={icDe('exibir.foco')} /><span>Foco</span></button>
      <span className="pl-vistas" role="group" aria-label="Modos de exibição">
        {MODOS.map(([id, nome]) => <button key={id} type="button" className="pl-vista" data-dc-modo={id.split('.')[1]} aria-pressed={lig(id)} aria-label={nome} title={nome} onClick={() => cx.executar(id)}><Icone n={icDe(id)} /></button>)}
      </span>
      <span className="pl-zoom" role="group" aria-label="Zoom">
        <button type="button" className="rbi" aria-label="Diminuir o zoom" data-dc-zmenos onClick={() => cx.executar('exibir.zoom|menos')}><Icone n="menos" /></button>
        <input type="range" className="pl-zoom-barra" data-dc-zbarra min={10} max={500} step={10} value={z} aria-label="Zoom" onChange={(ev) => cx.executar('exibir.zoom|' + ev.target.value)} />
        <button type="button" className="rbi" aria-label="Aumentar o zoom" data-dc-zmais onClick={() => cx.executar('exibir.zoom|mais')}><Icone n="plus" /></button>
        <button type="button" className="pl-zpct" data-dc-zpct title="Voltar a 100%" onClick={() => cx.executar('exibir.zoom|100')}>{z}%</button>
      </span>
    </span>
  );
}
