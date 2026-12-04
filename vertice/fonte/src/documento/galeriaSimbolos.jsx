/* Vértice Docs · Documento (v0.6.132, 0.7.3b): a galeria do Inserir › Símbolo (os 20 mais usados, como a do Word) */
import { SIMBOLOS_COMUNS } from './simbolos.js';

export function GaleriaSimbolos({ executar, fechar, bloq }) {
  return (
    <div className="dc-simbolos" role="group" aria-label="Símbolos">
      {SIMBOLOS_COMUNS.map((s) => (
        <button key={s} type="button" disabled={!!bloq} data-simbolo={s} title={'Inserir ' + s} aria-label={'Inserir ' + s} onClick={() => { fechar(); executar('inserir.simbolo|' + s); }}>{s}</button>
      ))}
    </div>
  );
}
