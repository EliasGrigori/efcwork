/* entrada do teste da prova 1 (paginação): roda numa página em branco do navegador */
import { lerDocx } from '../../src/documento/docx/lerDocx.js';
import { lerEstilos, lerPagina } from '../../src/documento/estilos.js';
import { medir, paginar, lerCabecalho } from '../../src/documento/paginar.js';
import { montarFolhas, alturaDe } from '../../src/documento/folhas.js';

window.provaPaginas = async (b64, opcoes = {}) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const m = await lerDocx(bytes);
  const parte = (n) => { const p = m.partes.find((x) => x.nome === n); return p ? new TextDecoder().decode(p.dados) : ''; };
  const E = lerEstilos({ estilos: parte('word/styles.xml'), numeracao: parte('word/numbering.xml'), tema: parte('word/theme/theme1.xml') });
  const sect = m.corpo.blocos.find((b) => b.nome === 'w:sectPr');
  const pag = lerPagina(sect ? sect.bruto : '');
  const largura = pag.largura - pag.esq - pag.dir;
  const cab = lerCabecalho(parte('word/header1.xml')), rod = lerCabecalho(parte('word/footer1.xml'));
  const hCab = alturaDe(document, cab, E, largura), hRod = alturaDe(document, rod, E, largura);
  const topo = Math.max(pag.cima, pag.cab + hCab), base = Math.max(pag.baixo, pag.rod + hRod);
  const medidas = medir(document, m.corpo, E, pag, { textos: true });
  const ajustes = parte('word/settings.xml');
  const folhas = paginar(medidas, pag.altura - topo - base, { somar: /doNotUseHTMLParagraphAutoSpacing/.test(ajustes), modo: Number((/compatibilityMode" w:uri="[^"]*" w:val="(\d+)/.exec(ajustes) || [])[1] || 15), ...opcoes });
  const porBloco = new Map(medidas.map((x) => [x.i, x]));
  const linhas = [];
  medidas.forEach((x) => x.linhas.forEach((l, j) => linhas.push({ bloco: x.i, j, texto: l.texto })));
  const inicio = folhas.map((fl) => { const p = fl[0]; return linhas.findIndex((l) => l.bloco === p.bloco && l.j === p.de); });
  document.body.innerHTML = '';
  document.body.appendChild(montarFolhas(document, { folhas, medidas, pag, E, cab, rod, topo, base }));
  const mapa = folhas.map((fl) => fl.map((x) => ({ b: x.bloco, de: x.de, ate: x.ate, y: Math.round((topo + x.y) * 10) / 10, alt: Math.round(porBloco.get(x.bloco).linhas.slice(x.de, x.ate).reduce((s, l) => s + l.altura, 0) * 10) / 10, t: porBloco.get(x.bloco).linhas[x.de].texto.slice(0, 24) })));
  return { paginas: folhas.length, inicio, linhas: linhas.map((l) => l.texto), pag, topo, base, hCab, hRod, mapa };
};
