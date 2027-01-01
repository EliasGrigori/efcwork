/* Vértice Docs · Documento (v0.6.138, 0.7.2e): reparte o texto em folhas COM seções e colunas, como o Word.
   É o mesmo paginar() de paginar.js (as mesmas regras de espaço, "manter com o próximo", linhas órfãs e viúvas), só que o lugar
   onde o texto cai deixou de ser "a folha" e passou a ser "a coluna da folha":
   - a seção começa numa folha nova (Próxima Página), na mesma folha (Contínua) ou na próxima folha par ou ímpar (com uma folha
     em branco no meio, quando precisa, como o Word);
   - antes de uma seção Contínua, as colunas da seção de cima ficam do mesmo tamanho (o Word "equilibra" as colunas);
   - a quebra de coluna leva o que vem depois para o alto da coluna seguinte (da última coluna, para a folha seguinte);
   - na tela (editor), cada bloco é posto na coluna dele por um deslocamento: o texto continua um só, em sequência.
   Documento de uma seção e uma coluna continua no paginar() de sempre (o editor só usa este quando precisa). */
import { ladosDe } from './espacos.js'; import { dividirLinha, fimDoTrecho, semPartirJuntas } from './paginar.js';

/** cada pedaço: { bloco, de, ate, y, vao, col, x, w, sec, reg }. info: { secaoDe: [], secoes: [{ tipo, cols: { num, x, w, linha } }] } */
export function paginarSecoes(medidas, alturaCorpo, opcoes = {}, info) {
  const { somar = false, modo = 15, viuvasPadrao = true, inicio = 1 } = opcoes;
  const { secaoDe, secoes } = info;
  const folhas = [[]], regioes = [], secDaFolha = [secaoDe[medidas[0]?.i] ?? 0];
  let y = 0, ant = null, quebrou = false, c = 0, topoReg = 0, sAt = -1, reg = -1;
  /* v0.6.139: a altura do corpo é a da seção que começou a folha */
  /* v0.6.230 (Grok 148.15): as notas de rodapé reservam o pé da folha também no documento com seções */
  const nota = opcoes.alturaNota || null, SEP = opcoes.alturaSeparador || 0; let reserva = 0;
  const notasEm = (m, de, ate) => (nota && m.refs ? m.refs.filter((r) => r.t === 'f' && r.linha >= de && r.linha < ate).reduce((s, r) => s + (nota(r.id, secDaFolha[folhas.length - 1]) || 0), 0) : 0);
  const reservaCom = (extra) => (reserva + extra > 0 ? reserva + extra + SEP : 0);
  const altura = () => { const sc = secoes[secDaFolha[folhas.length - 1]]; return (sc && sc.altura != null ? sc.altura : alturaCorpo) - reservaCom(0); };
  const folha = () => folhas[folhas.length - 1];
  const cols = () => (secoes[sAt] || secoes[0]).cols;
  const abrirRegiao = () => { reg = regioes.length; regioes.push({ k: folhas.length - 1, sec: sAt, topo: topoReg, idx: folha().length }); };
  const novaPagina = () => { reserva = 0; folhas.push([]); secDaFolha.push(sAt); y = 0; c = 0; topoReg = 0; abrirRegiao(); };
  const nova = () => { if (c < cols().num - 1) { c++; y = topoReg; } else novaPagina(); };
  const noTopo = () => y <= topoReg + 0.001;
  const vao = (m, a) => {
    if (!a) return m.f && m.f.antesAuto ? 0 : m.antes;
    const { antes, depois } = ladosDe(a, m); /* v0.6.325: contextual e automático (espacos.js) */
    if (noTopo()) return quebrou && modo >= 15 ? 0 : Math.max(0, antes - (somar ? 0 : depois));
    return somar ? antes + depois : Math.max(antes, depois);
  };
  const total = (m) => m.linhas.slice(0, fimDoTrecho(m.linhas, 0, cols().num > 1)).reduce((s, l) => s + l.altura, 0);
  const fundoDaRegiao = (r) => folha().slice(regioes[r].idx).reduce((mx, p) => Math.max(mx, p.y + alturaPedaco(medidas, p)), regioes[r].topo);
  const iniciarSecao = (s) => {
    if (sAt < 0) { sAt = s; abrirRegiao(); return; }
    const tipo = secoes[s].tipo, vazia = !folha().length;
    if (tipo === 'continuous' && (secoes[s].papel || '') === (secoes[secDaFolha[folhas.length - 1]].papel || '')) { /* papel ou orientação diferente: folha nova, como no Word */
      if (cols().num > 1) equilibrar(folha(), regioes[reg], reg, medidas, cols(), altura());
      topoReg = fundoDaRegiao(reg); y = topoReg; c = 0; sAt = s;
      if (topoReg >= altura() - 0.01) novaPagina(); else abrirRegiao();
      return;
    }
    sAt = s;
    if (tipo === 'nextColumn') { nova(); quebrou = true; return; }
    if (!vazia) novaPagina(); else { c = 0; y = 0; topoReg = 0; regioes[reg].sec = s; secDaFolha[folhas.length - 1] = s; }
    quebrou = true;
    const n = folhas.length - 1 + inicio; /* o número desta folha */
    if ((tipo === 'evenPage' && n % 2 === 1) || (tipo === 'oddPage' && n % 2 === 0)) novaPagina(); /* a folha que fica em branco */
  };
  let soltas = []; const porSoltas = (g = 0) => { const cc = cols(); for (const t of soltas) folha().push({ bloco: t.i, de: 0, ate: 1, y: y + (t.capitular ? t.solta.y : 0), vao: t.capitular ? g : 0, solta: true, col: c, x: cc.x[c], w: cc.w[c], sec: sAt, reg }); soltas = []; }; /* v0.6.322: a tabela com texto em volta */
  for (let k = 0; k < medidas.length; k++) {
    let m = medidas[k]; const f = m.f || {};
    quebrou = false; if (m.tipo === 'p' && !m.linhas.length && !m.quebraDepois && !m.quebraCol) continue; if (m.solta) { soltas.push(m); continue; }
    const s = secaoDe[m.i] ?? 0;
    if (s !== sAt) iniciarSecao(s);
    if (ant && ant.quebraDepois) { if (!noTopo() || folha().length) novaPagina(); quebrou = true; }
    if (ant && ant.quebraCol) { nova(); quebrou = true; }
    if (f.quebraAntes && !noTopo()) { novaPagina(); quebrou = true; }
    if (soltas.length && !noTopo() && y + soltas.reduce((h, t) => Math.max(h, t.solta.y + t.solta.alto), 0) > altura()) nova();
    let g = vao(m, ant) + (!noTopo() && m.desce || 0);
    const tudo = g + total(m);
    if (f.manterProx && medidas[k + 1] && !noTopo() && fimDoTrecho(m.linhas, 0, cols().num > 1) === m.linhas.length) {
      const p2 = medidas[k + 1], L = ladosDe(m, p2), g2 = somar ? L.depois + L.antes : Math.max(L.depois, L.antes);
      const L2 = p2.linhas.length, min = p2.tipo === 'p' && (p2.f?.viuvas ?? viuvasPadrao) ? (L2 <= 3 ? L2 : 2) : 1;
      const precisa = p2.linhas.slice(0, min).reduce((s2, l) => s2 + l.altura, 0);
      if (y + tudo + g2 + precisa > altura() && tudo <= altura() - topoReg) { nova(); g = vao(m, ant); }
    }
    /* na coluna, a tabela não se divide se couber inteira na coluna seguinte (L-50) */
    const tabelaInteira = m.tipo === 'tabela' && cols().num > 1 && total(m) <= altura() - topoReg;
    if ((f.manterLinhas || tabelaInteira) && !noTopo() && y + g + total(m) > altura()) { nova(); g = vao(m, ant); }
    let i = 0, movido = false; porSoltas(g);
    y += g;
    let L = m.linhas.length;
    const nCab = m.tipo === 'tabela' && m.cab && m.cab < L ? m.cab : 0, altCab = nCab ? m.linhas.slice(0, nCab).reduce((s2, l) => s2 + l.altura, 0) : 0;
    while (i < L) {
      let cabAqui = 0;
      if (nCab && i >= nCab && y === 0 && altCab < altura() / 2) { cabAqui = altCab; y = altCab; }
      let h = y, j = i, ex = 0, F = fimDoTrecho(m.linhas, i, cols().num > 1);
      while (j < F && h + m.linhas[j].altura + reservaCom(ex + notasEm(m, j, j + 1)) - reservaCom(0) <= altura() + 0.01) { h += m.linhas[j].altura; ex += notasEm(m, j, j + 1); j++; }
      let n = j - i;
      const resto = F - i;
      if ((f.viuvas ?? viuvasPadrao) && m.tipo === 'p' && n < resto) {
        if (n === 1 && i === 0 && resto > 1) n = 0;
        else if (resto - n === 1 && n > 1) n -= 1;
      }
      if (m.tipo !== 'p' && i + n < L) n = semPartirJuntas(m.linhas, i, n);
      if (i + n < L && m.tipo === 'tabela' && cols().num === 1 && !m.linhas[i + n].presa) { const m2 = dividirLinha(medidas, k, i + n, altura() - h - (reservaCom(ex) - reservaCom(0)), nCab); if (m2) { m = m2; L = F = m.linhas.length; n += 1; } } /* v0.6.320 */
      if (n === 0 && y <= topoReg + cabAqui + 0.001) n = Math.max(1, j - i);
      if (n > 0) {
        const cc = cols();
        folha().push({ bloco: m.i, de: i, ate: i + n, y, vao: i === 0 ? (movido ? 0 : g) : 0, col: c, x: cc.x[c], w: cc.w[c], sec: sAt, reg, ...(cabAqui ? { cab: nCab, altCab: cabAqui } : {}) });
        y += m.linhas.slice(i, i + n).reduce((s2, l) => s2 + l.altura, 0); reserva += notasEm(m, i, i + n);
        i += n;
      }
      if (i < L) { if (i === F && m.linhas[F].quebra === 'page') novaPagina(); else nova(); if (i === 0) movido = true; } /* v0.6.319 (D-248): a quebra no meio do parágrafo */
    }
    ant = m;
  }
  if (sAt < 0 && soltas.length) iniciarSecao(0); porSoltas();
  /* as linhas entre as colunas (w:sep): uma por vão, da altura da coluna mais comprida da região */
  const linhas = folhas.map(() => []);
  regioes.forEach((r, id) => {
    const cc = (secoes[r.sec] || secoes[0]).cols;
    if (!cc.linha || cc.num < 2) return;
    const ps = folhas[r.k].filter((p) => p.reg === id);
    if (!ps.length) return;
    const fundo = ps.reduce((mx, p) => Math.max(mx, p.y + alturaPedaco(medidas, p)), r.topo);
    for (let q = 1; q < cc.num; q++) linhas[r.k].push({ x: cc.rtl ? (cc.x[q] + cc.w[q] + cc.x[q - 1]) / 2 : cc.x[q] - (cc.x[q] - cc.x[q - 1] - cc.w[q - 1]) / 2, y0: r.topo, y1: fundo }); /* v0.6.169: na seção da direita para a esquerda, a linha fica entre as colunas espelhadas */
  });
  folhas.linhas = linhas; folhas.secoes = secDaFolha;
  return folhas;
}

const porI = new WeakMap();
function medidaDe(medidas, i) {
  let mp = porI.get(medidas);
  if (!mp) { mp = new Map(medidas.map((m, k) => [m.i, k])); porI.set(medidas, mp); }
  return medidas[mp.get(i)]; /* v0.6.326 (D-302): pelo lugar, não pelo objeto: a tabela com linha dividida troca de medida no meio da conta, e com mais de uma seção o resto da linha caía fora do lugar na tela */
}
export const alturaPedaco = (medidas, p) => { const m = medidaDe(medidas, p.bloco); return m ? m.linhas.slice(p.de, p.ate).reduce((s, l) => s + l.altura, 0) : 0; };

/** as colunas da região ficam do mesmo tamanho (antes de uma seção Contínua): a menor altura em que tudo cabe nas colunas */
function equilibrar(fl, regiao, id, medidas, cc, alturaCorpo) {
  const ps = fl.slice(regiao.idx).filter((p) => p.reg === id);
  if (!ps.length || cc.num < 2) return;
  /* as linhas, em ordem, com o espaço de antes de cada bloco */
  const itens = [];
  for (const p of ps) { const m = medidaDe(medidas, p.bloco); for (let l = p.de; l < p.ate; l++) itens.push({ p, l, h: m.linhas[l].altura, g: l === p.de ? p.vao : 0 }); }
  const soma = itens.reduce((s, it) => s + it.h + it.g, 0), max = alturaCorpo - regiao.topo;
  const tenta = (H) => {
    let col = 0, yy = 0; const lugar = [];
    for (const [k, it] of itens.entries()) {
      let g = yy === 0 && k > 0 ? 0 : it.g; /* o espaço antes some no alto de cada coluna (a 1ª linha da região fica como estava) */
      if (yy + g + it.h > H + 0.01 && yy > 0) { col++; yy = 0; g = 0; if (col >= cc.num) return null; }
      lugar.push({ col, y: yy + g }); yy += g + it.h;
    }
    return lugar;
  };
  let H = Math.max(1, Math.ceil(soma / cc.num)), lugar = null;
  for (; H <= max + 1 && !(lugar = tenta(H)); H += 1);
  if (!lugar) return;
  /* refaz os pedaços: linhas seguidas do mesmo bloco na mesma coluna viram um pedaço */
  const novos = [];
  itens.forEach((it, k) => {
    const L = lugar[k], ult = novos[novos.length - 1];
    if (ult && ult.bloco === it.p.bloco && ult.col === L.col && ult.ate === it.l) { ult.ate++; return; }
    const g = it.l !== it.p.de ? 0 : k === 0 ? it.g : L.y > 0 ? it.g : 0;
    novos.push({ ...it.p, de: it.l, ate: it.l + 1, y: regiao.topo + L.y, vao: g, col: L.col, x: cc.x[L.col], w: cc.w[L.col] });
  });
  fl.splice(regiao.idx, fl.length - regiao.idx, ...novos);
}

/** a tela (editor): onde cada pedaço está no texto corrido e quanto ele tem de andar para cair no lugar da folha.
    O texto do editor é um só; a folha k começa em k * (alturaPag + vaoFolhas) (o alto do corpo da folha 0 é o zero).
    Devolve, por pedaço (chave "k:j"): mt (a margem de cima do bloco), x e w (a coluna), dx e dy (o resto do parágrafo que passou
    para outra coluna) e, por folha, o vão do fim (altura que leva o texto para a folha seguinte). */
export function planoDoFluxo(folhas, medidas, { alturaPag, vaoFolhas, inicioFolha = null }) {
  const passo = alturaPag + vaoFolhas, ini = inicioFolha || ((k) => k * passo), /* v0.6.139: folhas de tamanhos diferentes */ plano = new Map(), vaoFim = new Map(), xBloco = new Map();
  let fluxo = 0;
  const proxima = (k) => { for (let q = k + 1; q < folhas.length; q++) if (folhas[q].length) return { q, p: folhas[q][0] }; return null; };
  folhas.forEach((fl, k) => {
    fl.forEach((p, j) => {
      const alvo = ini(k) + p.y, alto = alturaPedaco(medidas, p);
      if (p.de === 0) { plano.set(k + ':' + j, { mt: alvo - fluxo, x: p.x || 0, w: p.w }); xBloco.set(p.bloco, p.x || 0); fluxo = alvo + alto; }
      else {
        const dx = (p.x || 0) - (xBloco.get(p.bloco) || 0), dy = alvo - fluxo;
        plano.set(k + ':' + j, { dx, dy, cauda: Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05 });
        fluxo += alto;
      }
      if (j === fl.length - 1) {
        const px = proxima(k);
        if (!px) return;
        const m = medidaDe(medidas, px.p.bloco);
        /* o vão leva ao alto do corpo da folha seguinte (com folha em branco no meio, à próxima folha com texto) */
        const ate = ini(px.q) + (px.p.de === 0 || (m && m.tipo === 'tabela') ? 0 : px.p.y);
        const h = Math.max(0, ate - fluxo);
        vaoFim.set(k, h);
        fluxo += h + (px.p.de > 0 && px.p.cab ? px.p.altCab || 0 : 0); /* v0.6.324 (D-273): o cabeçalho repetido da tabela também ocupa lugar: o que vinha depois dela descia */
      }
    });
  });
  return { plano, vaoFim, de: (k, j) => plano.get(k + ':' + j) || null };
}

/** precisa do motor de seções? (mais de uma seção, alguma com colunas, ou quebra de coluna) */
export function precisaSecoes(secoesInfo, medidas) {
  return secoesInfo.secoes.length > 1 || secoesInfo.secoes.some((s) => s.cols.num > 1) || medidas.some((m) => m.quebraCol);
}

/** as seções do corpo para o motor: { secoes: [{ tipo, cols, sect }], secaoDe: [], multi } (colunas medidas na largura do texto) */
export function infoSecoes(blocos, largura, ler, geos = null) { /* v0.6.139: geos = a geometria de cada seção (largura do texto, altura do corpo, papel) */
  const ss = ler.secoesDoCorpo(blocos), secaoDe = new Array(blocos.length);
  const secoes = ss.map((s, k) => { for (let i = s.ini; i <= s.fim; i++) secaoDe[i] = k; const g = geos && geos[k]; return { tipo: ler.tipoDaSecao(s.sect), cols: ler.lerColunas(s.sect, g ? g.largura : largura), sect: s.sect, altura: g ? g.alturaCorpo : null, papel: g ? g.papel : '' }; });
  const temCol = blocos.some((b) => b.tipo === 'p' && b.itens.some((it) => it.tipo === 'ilha' && /<w:br\b[^>]*w:type="column"/.test(it.bruto)));
  return { secoes, secaoDe, multi: secoes.length > 1 || secoes.some((s) => s.cols.num > 1) || temCol };
}
