/* Vértice Docs · Documento (prova 1, 02/12/2026): monta as folhas para ver (cabeçalho, corpo repartido e rodapé). */
import { desenharParagrafo, desenharTabela, comNumeroDaFolha, PX } from './paginar.js';
import { blocosDe } from './docx/xmlBruto.js'; import { lerParagrafo } from './docx/lerDocx.js';
import { porEspacos } from './espacos.js'; import { ajustarPendentes } from './tabsDoc.js'; /* v0.6.257 */
import { molduraDaFolha } from './estilos.js'; /* v0.6.156: a borda da página sai na impressão */

export function desenharBlocosFolha(doc, blocos, E, largura, numero, imagem = null) {
  const d = doc.createElement('div'), fila = [], por = (x) => { d.appendChild(x.el); fila.push(x); };
  comNumeroDaFolha(numero, () => { for (const b of blocos) {
    if (b.tipo === 'p') por(desenharParagrafo(doc, b, E, numero, imagem));
    else if (b.nome === 'w:tbl') por({ el: desenharTabela(doc, b.bruto, E, largura, { imagem }) }); /* v0.6.120 (D-93): o logotipo dentro da tabela do cabeçalho */
    else if (b.nome === 'w:sdt' || b.nome === 'w:customXml') { /* v0.6.263: o número de página que o Word põe pela galeria vem dentro de um controle e não aparecia */
      const x = b.bruto; for (const f of blocosDe(x)) por(f.nome === 'w:p' ? desenharParagrafo(doc, lerParagrafo(x, f), E, numero, imagem) : { el: desenharTabela(doc, x.slice(f.ini, f.fim), E, largura, { imagem }) });
    }
  } });
  porEspacos(fila, E.somaEspaco); /* v0.6.325 (D-285) */
  return d;
}

/** altura (pt) que os blocos ocupam desenhados na largura dada */
export function alturaDe(doc, blocos, E, largura) {
  const d = desenharBlocosFolha(doc, blocos, E, largura, () => '1');
  d.style.cssText = `position:absolute;left:-10000px;width:${largura}pt`;
  doc.body.appendChild(d); ajustarPendentes(d);
  const h = d.getBoundingClientRect().height / PX;
  d.remove();
  return h;
}

export function montarFolhas(doc, { folhas, medidas, pag, E, cab = [], rod = [], topo, base }) {
  const largura = pag.largura - pag.esq - pag.dir;
  const porBloco = new Map(medidas.map((m) => [m.i, m]));
  const lista = doc.createElement('div');
  lista.className = 'dc-folhas';
  folhas.forEach((fl, n) => {
    const f = doc.createElement('div');
    f.className = 'dc-folha';
    f.style.cssText = `position:relative;width:${pag.largura}pt;height:${pag.altura}pt;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);margin:0 auto 18px;overflow:hidden;color:#000`;
    const c = desenharBlocosFolha(doc, cab, E, largura, () => String(n + 1));
    c.style.cssText = `position:absolute;left:${pag.esq}pt;top:${pag.cab}pt;width:${largura}pt`;
    f.appendChild(c);
    const r = desenharBlocosFolha(doc, rod, E, largura, () => String(n + 1));
    r.style.cssText = `position:absolute;left:${pag.esq}pt;bottom:${pag.rod}pt;width:${largura}pt`;
    f.appendChild(r);
    { const mold = molduraDaFolha(doc, pag); if (mold) f.appendChild(mold); }
    for (const pedaco of fl) {
      const m = porBloco.get(pedaco.bloco);
      const alto = m.linhas.slice(pedaco.de, pedaco.ate).reduce((s, l) => s + l.altura, 0);
      const janela = doc.createElement('div');
      janela.style.cssText = `position:absolute;left:${pag.esq}pt;top:${topo + pedaco.y}pt;width:${largura}pt;height:${alto + 0.5}pt;overflow:hidden`;
      const copia = m.el.cloneNode(true);
      copia.style.marginTop = -m.linhas[pedaco.de].topo + 'pt';
      if (m.tipo === 'tabela') copia.style.width = largura + 'pt';
      janela.appendChild(copia);
      f.appendChild(janela);
    }
    lista.appendChild(f);
  });
  return lista;
}
