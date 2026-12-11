/* Vértice Docs · Planilha (v0.6.176, 0.8.3b): os cartões da janela de Formatação Condicional para Escala de cor e Conjunto de ícones,
   e as amostras (lista de regras e "Como fica"). Estilo Camadas: cartões com cabeçalho pequeno, seletor segmentado, sem emoji. */
import { useEffect, useRef } from 'react';
import { CONJUNTOS, NOMES_CONJUNTO, ESCALAS_PRONTAS, novaEscala, novosIcones, desenharIcone } from './escalasIcones.js';

/** amostra da escala: as cores em degradê */
export function AmostraEscala({ es }) {
  const cores = (es && es.pts ? es.pts : []).map((p) => p.cor);
  return <span className="rg-amostra rg-amostra-escala" data-amostra-escala style={{ background: cores.length ? `linear-gradient(90deg, ${cores.join(', ')})` : undefined }} />;
}

/** os ícones do conjunto, do de baixo para o de cima (como o Excel mostra na lista, do de cima para o de baixo, invertido) */
export function AmostraIcones({ nome, rev = false, tam = 16 }) {
  const ref = useRef(null);
  const figs = CONJUNTOS[nome] || [];
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(figs.length * (tam + 2) * dpr); cv.height = Math.round(tam * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    const ordem = rev ? figs : [...figs].reverse();
    ordem.forEach((f, i) => desenharIcone(ctx, f, i * (tam + 2), 0, tam));
  }, [nome, rev, tam, figs]);
  return <canvas ref={ref} className="rg-amostra-icones" data-amostra-icones={nome} style={{ width: figs.length * (tam + 2), height: tam }} aria-label={NOMES_CONJUNTO[nome] || nome} />;
}

const mesmasCores = (es, cores) => es && es.pts.length === cores.length && es.pts.every((p, i) => p.cor.toLowerCase() === cores[i].toLowerCase());

export function CartaoEscala({ es, aoMudar }) {
  const pronta = ESCALAS_PRONTAS.find(([, cores]) => mesmasCores(es, cores));
  return (
    <section className="rg-cartao" data-cond-escala>
      <span className="rg-cab">Escala de cor</span>
      <div className="rg-realces" role="group" aria-label="Escalas prontas">
        {ESCALAS_PRONTAS.map(([nome, cores]) => (
          <button key={nome} type="button" className={'rg-realce' + (pronta && pronta[0] === nome ? ' on' : '')} title={nome} data-escala={nome} onClick={() => aoMudar(novaEscala(cores))}>
            <AmostraEscala es={novaEscala(cores)} /><span>{nome}</span>
          </button>
        ))}
        {!pronta && <span className="rg-realce on" data-escala="arquivo"><AmostraEscala es={es} /><span>A do arquivo</span></span>}
      </div>
      <small className="rg-dica">O menor número fica com a primeira cor e o maior com a última; os do meio, com a mistura.</small>
    </section>
  );
}

export function CartaoIcones({ ic, aoMudar }) {
  return (
    <section className="rg-cartao" data-cond-icones>
      <span className="rg-cab">Conjunto de ícones</span>
      <label className="rg-campo"><span>Ícones</span>
        <select value={ic.nome} data-cond-conjunto onChange={(ev) => aoMudar({ ...novosIcones(ev.target.value), rev: ic.rev, semValor: ic.semValor })}>
          {Object.keys(CONJUNTOS).map((k) => <option key={k} value={k}>{NOMES_CONJUNTO[k]}</option>)}
        </select>
      </label>
      <div className="rg-linha"><AmostraIcones nome={ic.nome} rev={!!ic.rev} /></div>
      <div className="rg-linha rg-estilos">
        <label className="rg-chk"><input type="checkbox" data-cond-inverter checked={!!ic.rev} onChange={(ev) => aoMudar({ ...ic, rev: ev.target.checked ? 1 : undefined })} /> Inverter a ordem</label>
        <label className="rg-chk"><input type="checkbox" data-cond-soicone checked={!!ic.semValor} onChange={(ev) => aoMudar({ ...ic, semValor: ev.target.checked ? 1 : undefined })} /> Mostrar só o ícone</label>
      </div>
      <small className="rg-dica">Os números são divididos em partes iguais, do menor ao maior; o ícone de cima vai para a parte dos maiores.</small>
    </section>
  );
}
