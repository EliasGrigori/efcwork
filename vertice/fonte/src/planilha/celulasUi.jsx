/* Vértice Docs v0.6.198 (etapa 0.8.10, R51): as janelas do Excel 365 para Inserir e Excluir células
   (deslocar para a direita, para baixo, para a esquerda ou para cima; linha inteira; coluna inteira) e o Colar Especial.
   As regras estão em deslocarCelulas.js e colarEspecial.js. Estilo Camadas. */
import { useEffect, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { OPCOES_COLAR, OPERACOES, servePara } from './colarEspecial.js';

const OPC_DESLOCAR = {
  inserir: [['direita', 'Deslocar células para a direita'], ['baixo', 'Deslocar células para baixo'], ['linha', 'Linha inteira'], ['coluna', 'Coluna inteira']],
  excluir: [['esquerda', 'Deslocar células para a esquerda'], ['cima', 'Deslocar células para cima'], ['linha', 'Linha inteira'], ['coluna', 'Coluna inteira']],
};

export function JanelaDeslocar({ tipo, inicial, aoEscolher, aoFechar }) {
  const [v, setV] = useState(inicial || (tipo === 'inserir' ? 'baixo' : 'cima'));
  const ok = () => { aoFechar(); aoEscolher(v); };
  return (
    <Janela titulo={tipo === 'inserir' ? 'Inserir' : 'Excluir'} icone={tipo === 'inserir' ? 'inserir' : 'lixeira'} subtitulo={tipo === 'inserir' ? 'Inserir células' : 'Excluir células'}
      aoFechar={aoFechar} classe="rg-jan pl-jdeslocar" rodape={(
        <>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
          <button type="button" className="btn sm primary" data-foco data-deslocar-ok onClick={ok}>OK</button>
        </>
      )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao" role="radiogroup" aria-label={tipo === 'inserir' ? 'Inserir' : 'Excluir'}>
          {OPC_DESLOCAR[tipo].map(([k, nome]) => (
            <label key={k} className="dd-col"><input type="radio" name="pl-deslocar" data-deslocar={k} checked={v === k} onChange={() => setV(k)} onDoubleClick={ok} /><span>{nome}</span></label>
          ))}
        </section>
      </div>
    </Janela>
  );
}

/* v0.6.317: também o que veio do Excel ou de outro programa; sem a permissão do navegador, a janela espera o Ctrl+V */
export function JanelaColarEspecial({ clip: clip0, lerClip, lerArea, aoColar, aoVinculo, aoFechar }) {
  const [clip, setClip] = useState(clip0), fora = clip && clip.fora ? clip : null, L = clip ? clip.linhas.length : 0, C = clip ? clip.linhas[0].length : 0;
  const [falha, setFalha] = useState(false), chegou = (x) => { setClip(x); setOp((o) => (servePara(o.colar, x.fora ? x : null) ? o : { ...o, colar: 'tudo' })); };
  useEffect(() => { const f = (ev) => { if (!ev.clipboardData) return; ev.preventDefault(); ev.stopPropagation(); lerClip({ html: ev.clipboardData.getData('text/html'), texto: ev.clipboardData.getData('text/plain') }, chegou); }; window.addEventListener('paste', f, true); return () => window.removeEventListener('paste', f, true); }, [lerClip]);
  const [op, setOp] = useState({ colar: 'tudo', operacao: 'nenhuma', ignorarBranco: false, transpor: false });
  const muda = (k, v) => setOp((o) => ({ ...o, [k]: v }));
  const soCelulas = op.colar === 'larguras' || op.colar === 'comentarios' || op.colar === 'validacao' || op.colar === 'formatos';
  return (
    <Janela titulo="Colar Especial" icone="colar" subtitulo={!clip ? 'Falta trazer o que foi copiado' : fora ? `Copiado de outro programa: ${L} ${L === 1 ? 'linha' : 'linhas'} e ${C} ${C === 1 ? 'coluna' : 'colunas'}${fora.soTexto ? ', só o texto' : ''}` : 'Escolha o que colar e se faz conta com o que já está aqui'} aoFechar={aoFechar} classe="rg-jan pl-jcolarEsp" rodape={(
      <>
        <button type="button" className="btn sm" data-colar-vinculo disabled={!clip || !!fora} onClick={() => { aoFechar(); aoVinculo(); }}>Colar Vínculo</button>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-foco data-colar-ok disabled={!clip} onClick={() => { aoFechar(); aoColar(op, clip); }}>OK</button>
      </>
    )}>
      <div className="janela-c rg-corpo pl-ce">
        {!clip && <div className="loc-msg pl-ce-falta" role="status" data-ce-falta><span>{falha ? 'O navegador não deixou ler. Aperte Ctrl+V nesta janela ou permita a leitura no cadeado do endereço.' : 'Copie as células no Excel ou aqui. Depois, aperte Ctrl+V nesta janela ou toque no botão.'}</span><button type="button" className="btn sm" onClick={() => { lerArea().then((d) => { if (d) lerClip(d, chegou); else setFalha(true); }); }}>Trazer o que foi copiado</button></div>}
        <section className="rg-cartao" role="radiogroup" aria-label="Colar"><span className="rg-cab">Colar</span>
          <div className="pl-ce-grade">
            {OPCOES_COLAR.map(([k, nome]) => <label key={k} className="dd-col"><input type="radio" name="pl-ce-colar" data-ce-colar={k} disabled={!servePara(k, fora)} checked={op.colar === k} onChange={() => muda('colar', k)} /><span>{nome}</span></label>)}
          </div>
        </section>
        <section className="rg-cartao" role="radiogroup" aria-label="Operação"><span className="rg-cab">Operação</span>
          <div className="pl-ce-grade">
            {OPERACOES.map(([k, nome]) => <label key={k} className="dd-col"><input type="radio" name="pl-ce-op" data-ce-op={k} disabled={soCelulas} checked={op.operacao === k} onChange={() => muda('operacao', k)} /><span>{nome}</span></label>)}
          </div>
        </section>
        <section className="rg-cartao pl-ce-marcas">
          <label className="dd-col"><input type="checkbox" data-ce-branco checked={op.ignorarBranco} onChange={(ev) => muda('ignorarBranco', ev.target.checked)} /><span>Ignorar em branco</span></label>
          <label className="dd-col"><input type="checkbox" data-ce-transpor checked={op.transpor} disabled={op.colar === 'larguras'} onChange={(ev) => muda('transpor', ev.target.checked)} /><span>Transpor</span></label>
        </section>
      </div>
    </Janela>
  );
}

/* v0.6.199 (R51): a janela Zoom do Excel 365 (200%, 100%, 75%, 50%, 25%, Ajustar à seleção, Personalizado de 10% a 400%) */
const ZOOMS = [200, 100, 75, 50, 25];
export function JanelaZoomExcel({ z, aoEscolher, aoAjustar, aoFechar }) {
  const atual = Math.round(z * 100);
  const [v, setV] = useState(ZOOMS.includes(atual) ? String(atual) : 'pers');
  const [pers, setPers] = useState(String(atual));
  const n = Number(String(pers).replace(',', '.'));
  const erro = v === 'pers' && !(n >= 10 && n <= 400) ? 'Use um número de 10 a 400.' : '';
  const ok = () => { if (erro) return; aoFechar(); if (v === 'sel') aoAjustar(); else aoEscolher((v === 'pers' ? Math.round(n) : Number(v)) / 100); };
  return (
    <Janela titulo="Zoom" icone="zoommais" subtitulo={'Agora: ' + atual + '%'} aoFechar={aoFechar} classe="rg-jan pl-jzoom" rodape={(
      <>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-foco data-zoom-ok disabled={!!erro} onClick={ok}>OK</button>
      </>
    )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao" role="radiogroup" aria-label="Ampliação"><span className="rg-cab">Ampliação</span>
          {ZOOMS.map((p) => <label key={p} className="dd-col"><input type="radio" name="pl-zoom" data-zoom-op={p} checked={v === String(p)} onChange={() => setV(String(p))} /><span>{p}%</span></label>)}
          <label className="dd-col"><input type="radio" name="pl-zoom" data-zoom-op="sel" checked={v === 'sel'} onChange={() => setV('sel')} /><span>Ajustar à seleção</span></label>
          <label className="dd-col pl-zoom-pers"><input type="radio" name="pl-zoom" data-zoom-op="pers" checked={v === 'pers'} onChange={() => setV('pers')} /><span>Personalizado:</span>
            <input type="text" inputMode="numeric" aria-label="Zoom personalizado em %" data-zoom-pers value={pers} onFocus={() => setV('pers')} onChange={(ev) => setPers(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') ok(); }} /><span>%</span></label>
          {erro && <p className="rg-erro" role="alert">{erro}</p>}
        </section>
      </div>
    </Janela>
  );
}
