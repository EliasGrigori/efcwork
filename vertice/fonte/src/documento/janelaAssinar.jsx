/* Vértice Docs · Documento (v0.6.215, 0.8.15c): Assinar uma Linha de Assinatura, como no Word: as instruções de quem pôs a linha,
   o nome (digitado) e, se quiser, a rubrica desenhada com o mouse, o dedo ou a caneta (ou de uma foto), e o comentário quando
   a linha permite. Usa a janela de assinatura do Vértice (a mesma da Planilha e do Quadro). Não é a assinatura digital com
   certificado do Word. Carrega só quando abre. */
import { useState } from 'react';
import { JanelaAssinatura as JanelaRubrica } from '../ui/assinatura.jsx';
import { INSTRUCOES_PADRAO } from './janelaInserir.jsx';

export function JanelaAssinar({ dados, aoOk, aoFechar }) {
  const [com, setCom] = useState('');
  const antes = (
    <div className="dc-assinar-topo" data-janela-assinar>
      <p className="dc-assinar-instr" data-assinar-instrucoes>{dados.instrucoes || INSTRUCOES_PADRAO}</p>
      <p className="dc-dica">Linha de assinatura de <b>{dados.signatario}</b>{dados.cargo ? ', ' + dados.cargo : ''}.</p>
      {dados.comentarios && <label className="campo-t">Propósito ao assinar este documento<input value={com} maxLength={120} data-assinar-comentario onChange={(e) => setCom(e.target.value)} onKeyDown={(e) => e.stopPropagation()} /></label>}
    </div>
  );
  return <JanelaRubrica titulo="Assinar" confirmar="Assinar" inicial={{ nome: dados.signatario }} antes={antes} aoConfirmar={(o) => aoOk({ nome: o.nome, rub: o.rub || null, comentario: com })} aoFechar={aoFechar} />;
}
