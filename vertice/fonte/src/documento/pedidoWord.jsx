/* Vértice Docs · Documento (v0.6.149): a cópia preenchida de um Word que o Cwork pediu, na tela do pedido.
   É o Documento de sempre, com a cópia em memória: dá para escrever à mão no que faltou; nada é gravado (o modelo não muda).
   Imprimir e PDF saem pelas mesmas folhas da tela (o PDF pela janela de imprimir, "Salvar como PDF"); Baixar Word salva a cópia. */
import { useMemo, useRef, useState } from 'react';
import { Documento } from './Documento.jsx';
import { dataHora } from '../ui/comum.jsx';

const definir = (obj, caminho, valor) => { const [, ...k] = caminho.split('.'); return { ...obj, [k.join('.')]: valor }; };

/** ficha: a do modelo; conteudo: o preenchido; aoEditor(e): recebe quem trata imprimir e baixar; aoPaginas(n) */
export function PedidoWord({ ficha, conteudo, avisar, aoEditor, aoPaginas, cel }) {
  const [c, setC] = useState(conteudo);
  const quem = useRef(null);
  const arquivo = useMemo(() => ({ ficha: { ...ficha, id: ficha.id + '_pedido', nome: (ficha.nome || 'Documento') + ' - preenchido' }, conteudo: c }), [ficha, c]);
  const cx = {
    eu: () => ({ nome: '' }), cel: !!cel, travado: false, dataHora,
    avisar: (t, o) => avisar(t, o),
    pode: () => true,
    aplicar: (m) => setC((atual) => Object.entries(m).reduce((x, [k, v]) => (k.startsWith('conteudo.') ? definir(x, k, v) : x), atual)),
    criarCom: () => avisar('Na cópia preenchida não dá para criar outro documento. Abra o modelo no Vértice.', { ic: 'info' }),
    registrarEditor: (e) => { quem.current = e; aoEditor(e); },
    executar: (id) => { if (quem.current && quem.current.trata) quem.current.trata(id); },
    setStatus: (s) => { if (s && s.documento && s.documento.paginas) aoPaginas(s.documento.paginas); },
    setContexto: () => {},
  };
  return <div className="pd-word" data-pedido-word><Documento arquivo={arquivo} cx={cx} /></div>;
}
