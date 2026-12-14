/* Vértice Docs v0.6.200 (etapa 0.8.10, R51): Exibir › Layout da Página na tela, como no Excel 365: as folhas uma embaixo da
   outra, com as margens, o cabeçalho e o rodapé. Um clique numa célula volta ao modo Normal com ela escolhida; um clique na
   faixa do cabeçalho ou do rodapé abre Cabeçalho e Rodapé. As folhas vêm de gerarImpressao (as mesmas da impressão e do PDF). */
import { useMemo } from 'react';
import { svgDaPagina } from './paginaDesenho.js';

const PT_PX = 4 / 3;
export function celulaNoPonto(pag, x, y) {
  const g = pag && pag.grade;
  if (!g) return null;
  const c = g.cols.find(([, x0, w]) => x >= x0 && x < x0 + w), l = g.lins.find(([, y0, h]) => y >= y0 && y < y0 + h);
  return c && l ? { l: l[0], c: c[0] } : null;
}

/* as linhas de grade (clarinhas, como no Excel) e a célula escolhida, por cima da folha */
function LinhasDaFolha({ pag, ativa, comGrade }) {
  const g = pag.grade;
  if (!g || !g.cols.length || !g.lins.length) return null;
  const x0 = g.cols[0][1], x1 = g.cols[g.cols.length - 1][1] + g.cols[g.cols.length - 1][2], y0 = g.lins[0][1], y1 = g.lins[g.lins.length - 1][1] + g.lins[g.lins.length - 1][2];
  const c = ativa && g.cols.find(([k]) => k === ativa.c), l = ativa && g.lins.find(([k]) => k === ativa.l);
  return (
    <svg className="pl-lp-linhas" viewBox={`0 0 ${pag.W} ${pag.H}`} preserveAspectRatio="none" aria-hidden="true">
      {comGrade && <g stroke="#dadada" strokeWidth="0.5">
        {g.cols.map(([k, x]) => <line key={'c' + k} x1={x} y1={y0} x2={x} y2={y1} />)}<line x1={x1} y1={y0} x2={x1} y2={y1} />
        {g.lins.map(([k, y]) => <line key={'l' + k} x1={x0} y1={y} x2={x1} y2={y} />)}<line x1={x0} y1={y1} x2={x1} y2={y1} />
      </g>}
      {c && l && <rect className="pl-lp-ativa" x={c[1]} y={l[1]} width={c[2]} height={l[2]} fill="none" strokeWidth="1.5" />}
    </svg>
  );
}

export function VistaLayoutPagina({ paginas, aviso, z = 1, ativa, comGrade = true, aoCelula, aoCabecalho }) {
  const esc = PT_PX * z;
  const svgs = useMemo(() => paginas.map((p, i) => svgDaPagina(p, { id: 'lp' + i })), [paginas]);
  const clique = (pag) => (ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const x = (ev.clientX - r.left) / esc, y = (ev.clientY - r.top) / esc;
    if (pag.grade && (y < pag.grade.topo || y > pag.grade.pe)) { aoCabecalho(y < pag.grade.topo ? 'cab' : 'rod'); return; }
    const q = celulaNoPonto(pag, x, y);
    if (q) aoCelula(q.l, q.c);
  };
  return (
    <div className="pl-layout" data-layout-pagina role="region" aria-label="Layout da Página">
      {!paginas.length && <p className="pl-layout-vazio">{aviso || 'Não há nada para mostrar: a aba está vazia.'}</p>}
      {paginas.map((p, i) => (
        <div key={i} className="pl-lp-folha" data-lp-folha={i + 1} style={{ width: p.W * esc, height: p.H * esc }} onClick={clique(p)}
          title="Clique numa célula para voltar ao modo Normal nela; no alto ou embaixo da folha, para o cabeçalho e o rodapé">
          <div className="pl-lp-svg" dangerouslySetInnerHTML={{ __html: svgs[i] }} />
          <LinhasDaFolha pag={p} ativa={ativa} comGrade={comGrade} />
          {p.grade && <div className="pl-lp-cab" style={{ height: p.grade.topo * esc }} data-lp-cab><span>Cabeçalho</span></div>}
          {p.grade && <div className="pl-lp-rod" style={{ height: (p.H - p.grade.pe) * esc }} data-lp-rod><span>Rodapé</span></div>}
          <span className="pl-lp-num">Página {i + 1} de {paginas.length}</span>
        </div>
      ))}
    </div>
  );
}
