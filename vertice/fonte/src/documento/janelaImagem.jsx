/* Vértice Docs · Documento (v0.6.131, 0.7.3a): a janela Texto Alternativo da imagem, como o painel do Word
   (a descrição para quem usa leitor de tela, ou "decorativa"). Carrega só quando abre. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';

/** dados: { descr, decorativa } */
export function JanelaTextoAlt({ dados, aoOk, aoFechar }) {
  const [descr, setDescr] = useState((dados && dados.descr) || '');
  const [decorativa, setDecorativa] = useState(!!(dados && dados.decorativa));
  const ok = () => aoOk(JSON.stringify({ descr: descr.trim(), decorativa }));
  return (
    <Janela titulo="Texto Alternativo" icone="n:textoAlt" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-alt>
        <section className="rg-cartao">
          <p className="dc-nota">Descreva a imagem para quem não pode vê-la, em uma ou duas frases.</p>
          <textarea rows={4} maxLength={1000} value={descr} disabled={decorativa} autoFocus aria-label="Texto alternativo" onChange={(e) => setDescr(e.target.value)} />
          <label className="dc-marcar"><input type="checkbox" checked={decorativa} data-campo="decorativa" onChange={(e) => setDecorativa(e.target.checked)} /><span>Marcar como decorativa</span></label>
        </section>
      </div>
    </Janela>
  );
}
