/* Vértice Docs · Documento (v0.6.139, 0.7.2f): cada seção com a página dela, como no Word.
   - papel, orientação, margens, colunas, cabeçalho e rodapé podem mudar de uma seção para outra;
   - o cabeçalho (e o rodapé) de uma seção sem referência própria é o da seção de cima ("Vincular ao Anterior", o padrão do Word);
   - a folha k tem a geometria da seção que começa nela; a numeração recomeça na seção que tem w:pgNumType w:start;
   - as folhas de tamanhos diferentes ficam uma embaixo da outra, centralizadas na largura da maior. */
import { lerPagina } from './estilos.js';
import { parteDe as parteCR, temPrimeira, lerNumeracao, formatarNumero } from './cabecalhoRefs.js';
import { lerCabecalho } from './paginar.js';
import { alturaDe } from './folhas.js';
import { lerMarca, semMarca } from './marcaDagua.js';

export const KINDS = ['default', 'first', 'even'];
const RELS = 'word/_rels/document.xml.rels';

/** a parte que vale na seção s (tipo 'header' ou 'footer', kind 'default' | 'first' | 'even'), seguindo o Vincular ao Anterior:
    { nome ('' se nenhuma), de (a seção dona da referência, -1 se nenhuma) } */
export function parteEfetiva(sects, s, rels, tipo, kind) {
  for (let i = s; i >= 0; i--) { const n = parteCR(sects[i], rels, tipo, kind); if (n) return { nome: n, de: i }; }
  return { nome: '', de: -1 };
}
/** a seção s está ligada à anterior para esse cabeçalho (não tem referência própria)? */
export const vinculada = (sects, s, rels, tipo, kind) => s > 0 && !parteCR(sects[s], rels, tipo, kind);

const porE = new WeakMap();
/** a geometria de cada seção: { pag, largura, topo, base, alturaCorpo, primeira, numeracao, blocos, imagens, marcas, donos } (guardada por conteúdo) */
export function geoSecoes({ doc, E, parte, resolver, sects, pares }) {
  const rels = parte(RELS);
  let cache = porE.get(E);
  if (!cache) { cache = new Map(); porE.set(E, cache); }
  return sects.map((sect, s) => {
    const efs = {};
    for (const tipo of ['header', 'footer']) for (const kind of KINDS) efs[tipo + '|' + kind] = parteEfetiva(sects, s, rels, tipo, kind);
    const chave = JSON.stringify([sect, pares, Object.values(efs).map((e) => e.nome + '\u0001' + (e.nome ? parte(e.nome) : ''))]);
    if (cache.has(chave)) return { ...cache.get(chave), s };
    const g = geoDaSecao({ doc, E, parte, resolver, sect, pares, efs });
    if (cache.size > 200) cache.clear();
    cache.set(chave, g);
    return { ...g, s };
  });
}

/** a geometria de uma seção (efs: a parte de cada cabeçalho e rodapé) */
export function geoDaSecao({ doc, E, parte, resolver, sect, pares, efs }) {
  const pag = lerPagina(sect || ''), largura = pag.largura - pag.esq - pag.dir;
  const primeira = temPrimeira(sect), numeracao = lerNumeracao(sect);
  const blocos = {}, imagens = {}, marcas = {};
  for (const tipo of ['header', 'footer']) for (const kind of KINDS) {
    const k = tipo + '|' + kind, ef = efs[k], x = ef.nome ? parte(ef.nome) : '';
    const vale = kind === 'default' || (kind === 'first' && primeira) || (kind === 'even' && pares);
    if (tipo === 'header') marcas[kind] = vale ? lerMarca(x) : null;
    blocos[k] = vale ? lerCabecalho(tipo === 'header' ? semMarca(x) : x) : [];
    imagens[k] = resolver(ef.nome ? `word/_rels/${ef.nome.replace(/^word\//, '')}.rels` : null);
  }
  const alt = (bs) => (bs.length ? alturaDe(doc, bs, E, largura) : 0);
  const tem = (tipo) => KINDS.some((kd) => blocos[tipo + '|' + kd].length);
  const hCab = Math.max(...KINDS.map((kd) => alt(blocos['header|' + kd]))), hRod = Math.max(...KINDS.map((kd) => alt(blocos['footer|' + kd])));
  const topo = tem('header') ? Math.max(pag.cima, pag.cab + hCab) : pag.cima, base = tem('footer') ? Math.max(pag.baixo, pag.rod + hRod) : pag.baixo;
  return { sect, pag, largura, topo, base, alturaCorpo: pag.altura - topo - base, hCab, hRod, primeira, numeracao, blocos, imagens, marcas, donos: efs, papel: Math.round(pag.largura) + 'x' + Math.round(pag.altura) };
}

/** as folhas na tela: [{ k, sec, g, top, left, numero, kind }] e o tamanho do papel (largura da maior folha, altura de todas) */
export function folhasDasSecoes(secDaFolha, geos, vaoFolhas, pares) {
  const maxW = Math.max(...geos.map((g) => g.pag.largura));
  const primeiraDe = new Map();
  let top = 0, n = 0;
  const lista = secDaFolha.map((sec, k) => {
    const g = geos[sec] || geos[geos.length - 1];
    const comeca = !primeiraDe.has(sec);
    if (comeca) primeiraDe.set(sec, k);
    n = comeca && g.numeracao.inicio != null ? g.numeracao.inicio : n + 1;
    const kind = comeca && g.primeira ? 'first' : pares && n % 2 === 0 ? 'even' : 'default';
    const f = { k, sec, g, top, left: Math.round(((maxW - g.pag.largura) / 2) * 100) / 100, numero: n, kind, texto: formatarNumero(n, g.numeracao.fmt) };
    top += g.pag.altura + vaoFolhas;
    return f;
  });
  return { lista, largura: maxW, altura: Math.max(0, top - vaoFolhas), primeiraDe };
}
