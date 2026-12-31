/* Vértice Docs v0.6.226 (0.8.23) — Tabela dinâmica: o painel de campos e os botões em cima do resumo. As contas estão em dinamica.js.
   Carregado só quando a aba aberta tem uma tabela dinâmica (dinamicaVista.jsx). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { MenuFlutuante } from '../ui/menuFlutuante.jsx';
import * as T from './dinamica.js';
import { aplicarDin, semXl } from './dinamicaAcoes.js';
import { inserirBotoesDin } from './segmentacaoUi.jsx';
import { excluirAba, Lote } from './operacoes.js';
import { chave } from './ref.js';
import { pode } from './protecao.js'; /* v0.6.242 */
import { abaDaRef, cobreOutra, expandir, recolher, refAtiva, refDaCelula, refsDaAba, usarRef } from './dinamicasVarias.js'; /* v0.6.233 */
import { editarConta, itensDoMais } from './dinamicaExtrasUi.jsx';
import { JanelaComo } from './dinamicaComoUi.jsx'; /* v0.6.303 */
import { itensDeFiltroEGrupo, nomeDoValorNoFiltro } from './dinamicaFiltrosUi.jsx'; import { textoDoFiltro } from './dinamicaFiltros.js'; /* v0.6.234 */
import { aplicarMud } from './tabelaViva.js';
import './dinamica.css';

const NOME_GRUPO = { ano: 'Ano', tri: 'Trimestre', mes: 'Mês', '': 'Dia' };
const FORMATOS_VAL = [['', 'Automático'], ['General', 'Geral'], ['#,##0', '1.234'], ['#,##0.00', '1.234,56'], ['"R$" #,##0.00', 'R$ 1.234,56'], ['0.0%', '12,3%'], ['0.00%', '12,34%']];
const ROTULO_COMO = { dif: 'Diferença', acum: 'Acumulado', ordc: 'Posição', ordd: 'Posição', ind: 'Índice' }; /* v0.6.303 */
const NOME_ZONA = Object.fromEntries(T.ZONAS);

/** Todas as tabelas dinâmicas da aba (v0.6.233: pode ter mais de uma). O painel é o da que está em uso: a da célula escolhida ou a última. */
export default function Dinamicas({ c: c0, abaId, ativa, mudar, pedido, novoGrafico, ...p }) {
  const { somenteLeitura, cel, motor } = p, aba = c0.abas[abaId], refs = refsDaAba(aba, abaId), emUso = refAtiva(aba, abaId, ativa.l, ativa.c), c = expandir(c0);
  const [aberto, setAberto] = useState(!somenteLeitura && (!cel || !!pedido)), [avisos, setAvisos] = useState({}), primeira = useRef(true);
  useEffect(() => { if (primeira.current) { primeira.current = false; return; } setAberto(true); }, [pedido]);
  const gravar = (mud, ...r) => mudar(recolher(c0, mud), ...r);

  /* PD-03: ao abrir a aba, os resumos se atualizam sozinhos. Vai junto com a mudança que a pessoa fez na lista: um Ctrl+Z desfaz as duas */
  useEffect(() => {
    if (somenteLeitura || !pode(aba, 'pivotTables')) return;
    let at = c0, tudo = null; const av = {};
    for (const ref of refs) {
      const ex = expandir(at), a = ex.abas[ref], din = T.arrumarDin(a.din); let r; try { r = T.calcularDinamica(ex, motor, din); } catch { continue; }
      if (r.erro) continue;
      if (din.xl && (!din.xl.igual || T.mesmoCorpo(a, r))) continue; /* v0.6.227: nada mudou na lista: continua a do Excel, sem mexer no arquivo */
      if (cobreOutra(at, ref, r.area)) { av[ref] = 'O resumo cresceu e passaria por cima de outra tabela dinâmica. Mude uma delas de lugar.'; continue; }
      if (T.porCima(a, r.area, din.area).length) { av[ref] = 'O resumo cresceu e cobriria células preenchidas. Toque em Atualizar para escolher.'; continue; }
      const mud = recolher(at, T.mudancasDaDinamica(ex, ref, semXl(r))); if (!mud) continue;
      tudo = { ...(tudo || {}), ...mud }; at = aplicarMud(at, mud);
    }
    if (Object.keys(av).length) setAvisos(av);
    if (tudo) mudar(tudo, 'Atualizar a tabela dinâmica', 'editou', { din: true, juntarSempre: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return refs.map((ref) => <Dinamica key={ref} {...p} {...{ c, aberto, setAberto, ativa }} abaId={ref} emUso={ref === emUso} varias={refs.length > 1} mudar={gravar} aviso={avisos[ref] || ''} setAviso={(t) => setAvisos((x) => ({ ...x, [ref]: t }))} novoGrafico={() => { usarRef(abaId, ref); novoGrafico(ref); }} />);
}

function Dinamica({ c, abaId, G, tam, motor, mudar, cx, somenteLeitura, cel, trocarAba, voltarFoco, editando, detalhe, novoGrafico, aberto, setAberto, aviso, setAviso, emUso, varias, ativa, selecionar }) {
  const aba = c.abas[abaId], din = useMemo(() => T.arrumarDin(aba.din), [aba.din]);
  const [menu, setMenu] = useState(null);
  const r = useMemo(() => { try { return T.calcularDinamica(c, motor, din); } catch (e) { return { erro: 'Não deu para montar o resumo: ' + (e.message || e), din }; } }, [c, abaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const doExcel = din.xl && !din.xl.igual; /* veio do Excel com um desenho diferente do daqui: fica como está até a pessoa mexer */

  /** Refaz com os campos novos e grava (um Ctrl+Z desfaz). */
  const aplicar = (novo, rotulo, mais, depois) => aplicarDin({ c, abaId, motor, mudar, avisar: cx.avisar, perguntar: cx.perguntar, somenteLeitura, novo, rotulo, mais, depois: () => { setAviso(''); if (depois) depois(); } });
  const atualizar = () => { if (r.erro) { cx.avisar(r.erro, { ic: 'aviso' }); return; } aplicar(din, 'Atualizar a tabela dinâmica'); if (cobreOutra(c, abaId, r.area)) return; cx.avisar(`Resumo atualizado: ${r.fonte.total.toLocaleString('pt-BR')} linha${r.fonte.total === 1 ? '' : 's'} lida${r.fonte.total === 1 ? '' : 's'}.`, { ic: 'check' }); };
  const mudarOrigem = () => {
    let achada = null;
    cx.perguntar({ titulo: 'Mudar a origem dos dados', campo: 'Nome da tabela ou endereço da lista (com os títulos)', valor: T.textoDaOrigem(c, din.src), confirmar: 'Mudar',
      validar: (t) => { achada = T.origemDoTexto(c, motor, t, din.src.aba || abaDaRef(abaId)); return achada.erro || ''; },
      aoConfirmar: (t) => { const o = T.origemDoTexto(c, motor, t, din.src.aba || abaDaRef(abaId)); if (!o.erro) aplicar({ ...din, src: o.src, tit: undefined }, 'Mudar a origem da tabela dinâmica'); } });
  };
  const excluir = () => {
    const sobra = Object.keys(aba.cel).some((k) => { const x = aba.cel[k]; return x && (x.f != null || (x.v !== undefined && x.v !== '')); }) && T.porCima(aba, { l1: 0, c1: 0, l2: 1e7, c2: 1e6 }, din.area).length > 0;
    const inteira = !sobra && !varias && !(aba.objs && aba.objs.length) && c.ordem.filter((id) => !c.abas[id].oculta).length > 1;
    cx.perguntar({ titulo: 'Excluir a tabela dinâmica?', texto: inteira ? `A aba "${aba.nome}" sai junto. A lista de origem não muda. Dá para desfazer com Ctrl+Z.` : 'O resumo sai e o resto da aba fica. A lista de origem não muda. Dá para desfazer com Ctrl+Z.', confirmar: 'Excluir', perigo: true,
      aoConfirmar: () => {
        if (inteira) { const o = r.fonte && c.abas[r.fonte.id] && !c.abas[r.fonte.id].oculta ? r.fonte.id : c.ordem.find((x) => x !== abaId && !c.abas[x].oculta); trocarAba(o); mudar({ ...excluirAba(c, abaId), ...T.semSegsDaDinamica(c, abaId) }, 'Excluir a tabela dinâmica', 'editou', { din: true }); return; }
        const lote = new Lote(c), a = din.area; /* os botões ligados só a ela saem junto */
        if (a) for (let l = a.l1; l <= a.l2; l++) for (let cc = a.c1; cc <= a.c2; cc++) if (aba.cel[chave(l, cc)]) lote.por(abaId, chave(l, cc), undefined);
        mudar({ ...lote.mudancas(), ...T.semSegsDaDinamica(c, abaId, true), [`conteudo.abas.${abaId}.din`]: undefined, ...(din.xl ? { [`conteudo.abas.${abaId}.dinX`]: [...(aba.dinX || []), din.xl.p] } : {}) }, 'Excluir a tabela dinâmica', 'editou', { din: true });
      } });
  };

  const campos = r.fonte ? [...r.fonte.campos, ...din.calc.filter((x) => !r.fonte.campos.some((y) => y.n === x.n)).map((x) => ({ n: x.n, num: true, calc: x.f }))] : []; /* v0.6.233: os calculados no fim da lista */
  const campoDe = (n) => campos.find((x) => x.n === n);
  const filtrar = (z, i) => { const f = din[z][i]; if (!f || !campoDe(f.n)) return; cx.perguntar({ Componente: JanelaItens, props: { titulo: T.rotuloCampo(f), itens: T.itensDoCampo(c, motor, r.fonte, f, din), fora: f.fora || [], aoAplicar: (fora) => (fora.length || !f.filt) && aplicar(T.mudarItem(din, z, i, { fora }), `Filtrar ${T.rotuloCampo(f)}`) } }); };
  const grupos = (i, fechar) => { const ps = fechar ? todosOsGrupos(i) : []; aplicar(T.mudarItem(din, 'lin', i, { fech: ps }), fechar ? 'Fechar os grupos' : 'Abrir os grupos'); };
  const todosOsGrupos = (i) => { const x = T.calcularDinamica(c, motor, { ...din, lin: din.lin.map(({ fech: _f, ...y }) => y) }); return x.marcas.filter((m) => m.t === 'grupo' && m.i === i).map((m) => m.p); };
  /** O menu de um campo que está numa área. */
  const itensDoMenu = (z, i, el) => {
    const f = din[z][i], marca = (on) => (on ? 'check' : undefined), out = [];
    const calc = (campoDe(f.n) || {}).calc;
    if (z === 'val') {
      if (calc) out.push({ nome: 'Mudar a conta', ic: 'n:funcao', fazer: () => conta(f.n) });
      else for (const [id, nome] of T.FUNCOES_DIN) out.push({ nome, ic: marca((f.fn || 'soma') === id), desligado: id === 'media' && din.ic && Object.keys(din.ic).length ? 'Não vale junto com item calculado (regra do Excel)' : '', fazer: () => aplicar(T.mudarItem(din, z, i, { fn: id, r: undefined, ...(id === 'soma' || id === 'conta' || !['tot', 'lin', 'col'].includes(f.p) ? {} : { p: undefined }) }), `${nome} de ${f.n}`) });
      if (!calc) out.push({ nome: 'Mais contas', ic: T.FUNCOES_MAIS.some((x) => x[0] === f.fn) ? 'check' : 'chevron', fazer: () => abrirMenu(el, T.FUNCOES_MAIS.map(([id, nome]) => ({ nome, ic: marca(f.fn === id), desligado: T.semItemCalc(id) && din.ic && Object.keys(din.ic).length ? 'Não vale junto com item calculado (regra do Excel)' : '', fazer: () => aplicar(T.mudarItem(din, z, i, { fn: id, r: undefined, ...(['tot', 'lin', 'col'].includes(f.p) ? { p: undefined } : {}) }), `${nome} de ${f.n}`) }))) }); /* v0.6.303 */
      const pode = (f.fn || 'soma') === 'soma' || f.fn === 'conta';
      out.push('-', { nome: 'Mostrar em % do total', ic: f.p ? 'check' : 'chevron', desligado: pode ? '' : 'Só com Soma ou Contagem', fazer: () => abrirMenu(el, [['', 'Sem %'], ...T.PORCENTOS].map(([p, nome]) => ({ nome, ic: marca((f.p || '') === p), fazer: () => aplicar(T.mudarItem(din, z, i, { p: p || undefined, pb: undefined, pi: undefined, r: undefined, nf: undefined }), nome) }))) });
      out.push({ nome: 'Mostrar valores como', ic: 'n:funcao', fazer: () => cx.perguntar({ Componente: JanelaComo, props: { f, titulo: T.nomeDoValor({ ...f, p: undefined, r: undefined }), pode, campos: [...din.lin, ...din.col].filter((x) => campoDe(x.n)), itensDe: (x) => T.itensDoCampo(c, motor, r.fonte, x, din).filter((y) => !(x.fora || []).includes(y.k)), aoAplicar: (q) => aplicar(T.mudarItem(din, z, i, { p: undefined, pb: undefined, pi: undefined, ...q, r: undefined, nf: undefined }), 'Mostrar valores como') } }) }); /* v0.6.303 */
      out.push({ nome: 'Formato do número', ic: 'chevron', fazer: () => abrirMenu(el, FORMATOS_VAL.map(([nf, nome]) => ({ nome, ic: marca((f.nf || '') === nf), fazer: () => aplicar(T.mudarItem(din, z, i, { nf: nf || undefined }), 'Formato do número') }))) }); /* troca o menu de lugar: um submenu ao lado cobriria este na borda da tela */
    } else {
      out.push({ nome: 'Filtrar os itens', ic: 'filtro', fazer: () => filtrar(z, i) });
      out.push(...itensDeFiltroEGrupo({ c, din, z, i, f, campo: campoDe(f.n), r, motor, cx, aplicar, abrirMenu, el })); /* v0.6.234 */
      if ((campoDe(f.n) || {}).data) out.push({ nome: 'Agrupar a data', ic: 'chevron', fazer: () => cx.perguntar({ Componente: JanelaGrupos, props: { titulo: f.n, atuais: din[z].filter((x) => x.n === f.n).map((x) => x.g || ''), aoAplicar: (gs) => aplicar(T.agruparData(din, z, i, gs), `Agrupar ${f.n}`) } }) });
      if (z !== 'fil') { out.push('-'); for (const [id, nome] of T.ORDENS_DIN) if (din.val.length || id === 'az' || id === 'za') out.push({ nome, ic: marca((f.ord || 'az') === id), fazer: () => aplicar(T.mudarItem(din, z, i, { ord: id === 'az' ? undefined : id }), `Ordem de ${T.rotuloCampo(f)}`) }); }
      if (z === 'lin' && i < din.lin.length - 1) out.push('-', { nome: 'Abrir todos os grupos', fazer: () => grupos(i, false) }, { nome: 'Fechar todos os grupos', fazer: () => grupos(i, true) });
    }
    if (z !== 'val') { const tem = T.camposComBotoes(c, abaId).some((x) => T.mesmoCampo(x, f)); out.push({ nome: 'Pôr botões de filtro', ic: 'n:segmentacao', desligado: tem ? 'Este campo já tem botões' : '', fazer: () => inserirBotoesDin({ c, abaId, motor, mudar, cx, campos: [{ n: f.n, ...(f.g ? { g: f.g } : {}) }], depois: () => { if (cel) setAberto(false); } }) }); }
    out.push('-');
    if (i > 0) out.push({ nome: 'Subir', ic: 'setaCima', fazer: () => aplicar(T.moverItem(din, z, i, z, i - 1, campoDe(f.n)), 'Mudar a ordem dos campos') });
    if (i < din[z].length - 1) out.push({ nome: 'Descer', ic: 'setaBaixo', fazer: () => aplicar(T.moverItem(din, z, i, z, i + 2, campoDe(f.n)), 'Mudar a ordem dos campos') });
    if (!calc) for (const [d, nome] of T.ZONAS) if (d !== z) out.push({ nome: 'Passar para ' + nome, fazer: () => aplicar(T.moverItem(din, z, i, d, undefined, campoDe(f.n)), `${f.n} em ${nome}`) });
    out.push({ nome: 'Tirar do resumo', ic: 'x', fazer: () => aplicar(T.tirarItem(din, z, i), `Tirar ${f.n}`) });
    return out;
  };
  const extra = { ativa, selecionar, c, abaId, din, r, motor, mudar, cx, aplicar, fecharPainel: () => { if (cel) setAberto(false); } }, conta = (n) => editarConta(extra, n);
  const abrirMenu = (el, itens) => { const q = el.getBoundingClientRect(); setMenu({ x: q.left, y: q.bottom + 2, itens }); };
  const estilos = () => cx.perguntar({ Componente: JanelaEstilos, props: { atual: din.est || {}, aoAplicar: (est) => aplicar({ ...din, est: Object.keys(est).length ? est : undefined }, 'Estilo da tabela dinâmica') } });
  const grafico = () => { if (!T.faixaDoGrafico(r)) { cx.avisar('Ponha um campo em Linhas e outro em Valores para fazer o gráfico.', { ic: 'info' }); return; } if (doExcel || !din.graf) { cx.avisar('Toque em Atualizar antes: o gráfico acompanha o resumo feito aqui.', { ic: 'info' }); return; } if (cel) setAberto(false); novoGrafico(); };
  const menuTotais = (el) => { const op = din.op, it = (k, nome) => ({ nome, ic: op[k] !== false ? 'check' : undefined, fazer: () => aplicar({ ...din, op: { ...op, [k]: op[k] === false ? undefined : false } }, 'Totais da tabela dinâmica') }); abrirMenu(el, [it('gl', 'Total geral embaixo'), it('gc', 'Total geral ao lado'), it('sub', 'Subtotal dos grupos')]); };
  /* v0.6.303: com dois valores ou mais, eles ficam lado a lado (Colunas) ou um embaixo do outro (Linhas), como o Σ Valores do Excel */
  const porValores = (z) => { if ((z === 'lin') !== !!din.op.vl) aplicar({ ...din, op: { ...din.op, vl: z === 'lin' ? 1 : undefined } }, z === 'lin' ? 'Valores em Linhas' : 'Valores em Colunas'); };

  /* v0.6.227: ver as linhas que formaram um número (dois cliques, dois toques ou o menu da célula) */
  useEffect(() => {
    if (!detalhe || !detalhe.n || detalhe.n === vistoDetalhe || detalhe.abaId !== abaDaRef(abaId) || refDaCelula(c.abas[detalhe.abaId], detalhe.abaId, detalhe.l, detalhe.c) !== abaId) return;
    vistoDetalhe = detalhe.n;
    if (doExcel) { cx.avisar('Esta tabela dinâmica ainda está com o desenho do Excel. Toque em Atualizar para ver as linhas de um número.', { ic: 'info', longo: true }); return; }
    const ls = r.erro ? null : T.linhasDoNumero(motor, r, detalhe.l, detalhe.c);
    if (!ls) { cx.avisar('Escolha um número do resumo para ver as linhas dele.', { ic: 'info' }); return; }
    if (!ls.length && T.celulaDeItemCalc(r, detalhe.l, detalhe.c)) { cx.avisar('Este número vem de um item calculado: é uma conta, sem linhas da lista.', { ic: 'info' }); return; }
    if (!ls.length) { cx.avisar('Nenhuma linha da lista entra nesta célula.', { ic: 'info' }); return; }
    if (ls.length > T.MAX_DETALHE) { cx.avisar(`São ${ls.length.toLocaleString('pt-BR')} linhas; o limite é ${T.MAX_DETALHE.toLocaleString('pt-BR')}. Escolha um número menor.`, { ic: 'aviso' }); return; }
    if (somenteLeitura) { cx.avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; }
    const d = T.criarDetalhe(c, motor, abaDaRef(abaId), r, ls);
    if (mudar(d.mud, 'Ver as linhas do número')) { setTimeout(() => trocarAba(d.id), 0); cx.avisar(`${ls.length.toLocaleString('pt-BR')} linha${ls.length === 1 ? '' : 's'} na aba ${d.nome}. É uma cópia: mudar lá não muda a lista.`, { ic: 'check' }); }
  }, [detalhe && detalhe.n]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {!editando && !doExcel && r.marcas && sameArea(r.area, din.area) && <Marcas {...{ marcas: r.marcas, din, G, tam, somenteLeitura }} aoGrupo={(m) => aplicar(T.alternarGrupo(din, m.i, m.p), m.aberto ? 'Fechar o grupo' : 'Abrir o grupo')}
        aoFiltro={(m) => filtrar(m.z, m.i)} aoCampo={(m, el) => abrirMenu(el, din[m.z].length === 1 ? itensDoMenu(m.z, 0, el) : din[m.z].map((f, i) => ({ nome: T.rotuloCampo(f), ic: T.comFiltro(f) ? 'filtro' : 'chevron', fazer: () => abrirMenu(el, itensDoMenu(m.z, i, el)) })))} />}
      {!din.area && !r.erro && (emUso || varias) && <p className="din-vazia" style={din.em ? { left: G.xDe(din.em.c) + 4, top: G.yDe(din.em.l) + 2 } : { left: G.hw + 24, top: G.hh + 36 }}>Marque os campos no painel para montar o resumo.</p>}
      {emUso && !aberto && !editando && <button type="button" className="btn sm din-abrir" data-din-abrir onClick={() => setAberto(true)}><Icone n="tabela" />Campos</button>}
      {emUso && aberto && !editando && (
        <Painel key={abaId} {...{ porValores, menuValores: (el) => abrirMenu(el, [['col', 'Lado a lado (em Colunas)'], ['lin', 'Um embaixo do outro (em Linhas)']].map(([z, nome]) => ({ nome, ic: (z === 'lin') === !!din.op.vl ? 'check' : undefined, fazer: () => porValores(z) }))), conta, avisar: cx.avisar, aoMais: (el) => abrirMenu(el, itensDoMais(extra)), doExcel, motor, curto: !cel && tam.H < 452 + 38 * (aMais(din.fil, comSigma(din, 'col')) + aMais(comSigma(din, 'lin'), din.val) + (doExcel || r.erro || aviso ? 1 : 0)), din, r, campos, cel, somenteLeitura, aviso, excluir, atualizar, mudarOrigem, menuTotais, estilos, grafico, aplicar, campoDe }} aoFechar={() => { setAberto(false); setTimeout(voltarFoco, 0); }} aoMenu={(el, z, i) => abrirMenu(el, itensDoMenu(z, i, el))} />
      )}
      {menu && <MenuFlutuante x={menu.x} y={menu.y} itens={menu.itens} aoFechar={() => setMenu(null)} />}
    </>
  );
}
let vistoDetalhe = 0;
const comSigma = (din, z) => (din.val.length > 1 && z === (din.op.vl ? 'lin' : 'col') ? [...din[z], 0] : din[z]);
const aMais = (a, b) => Math.min(2, Math.max(0, a.length - 1, b.length - 1)); /* linhas de campos além da primeira (o painel fica mais junto para não rolar) */
const sameArea = (a, b) => (!a || !b ? !a && !b : a.l1 === b.l1 && a.c1 === b.c1 && a.l2 === b.l2 && a.c2 === b.c2);

/* ---------------- botões em cima da grade: abrir e fechar grupo, filtro ---------------- */
function Marcas({ marcas, din, G, tam, somenteLeitura, aoGrupo, aoFiltro, aoCampo }) {
  if (somenteLeitura) return null;
  const out = [];
  for (const m of marcas) {
    const y0 = G.yDe(m.l), y1 = G.yFim(m.l), x0 = G.xDe(m.c), x1 = G.xFim(m.c), h = y1 - y0;
    if (y0 > tam.H) { if (m.t === 'grupo') break; continue; }
    if (h < 12 || y1 < G.hh + 8 || (m.l >= G.cl && y1 < G.hh + G.fy + 8) || x0 > tam.W || x1 < G.hw + 16 || (m.c >= G.cc && x1 < G.hw + G.fx + 16)) continue;
    const parar = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    if (m.t === 'grupo') {
      const e = h / 22, x = x0 + (3 + m.d * 18) * e; if (x < G.hw || (m.c >= G.cc && x < G.hw + G.fx)) continue;
      out.push(<button key={'g' + m.l} type="button" tabIndex={-1} className="din-grupo" data-din-grupo={m.l} aria-expanded={m.aberto} aria-label={m.aberto ? 'Fechar o grupo' : 'Abrir o grupo'} title={m.aberto ? 'Fechar o grupo' : 'Abrir o grupo'} style={{ left: x, top: y0 + h / 2 - 7 }} onPointerDown={parar} onClick={() => aoGrupo(m)}>{m.aberto ? '−' : '+'}</button>);
    } else {
      const nomes = din[m.z].map((f) => f.n).join(' e ');
      out.push(<button key={m.t + m.z + m.l} type="button" tabIndex={-1} className={'pl-seta-filtro discreta din-seta' + (m.on ? ' on' : '')} data-din-seta={m.z + (m.t === 'filtro' ? m.i : '')} aria-label={(m.t === 'filtro' ? 'Filtrar ' + din[m.z][m.i].n : 'Ordem e filtro de ' + nomes)} title={m.t === 'filtro' ? 'Escolher os itens' : 'Ordem e filtro'} style={{ left: Math.min(x1, tam.W) - 16, top: y1 - 18 }} onPointerDown={parar} onClick={(ev) => (m.t === 'filtro' ? aoFiltro(m) : aoCampo(m, ev.currentTarget))}><Icone n={m.on ? 'filtro' : 'chevronBaixo'} /></button>);
    }
  }
  return <>{out}</>;
}

/* ---------------- o painel ---------------- */
function Painel({ porValores, menuValores, doExcel, motor, curto, din, r, campos, cel, somenteLeitura, aviso, excluir, atualizar, mudarOrigem, menuTotais, estilos, grafico, aplicar, campoDe, aoFechar, aoMenu, aoMais, conta, avisar }) {
  const raiz = useRef(null), [busca, setBusca] = useState(''), [arr, setArr] = useState(null), pulou = useRef(false);
  const vistos = busca ? campos.filter((x) => x.n.toLowerCase().includes(busca.toLowerCase())) : campos;
  /* arrastar: o campo da lista (mouse) ou o que já está numa área (mouse, caneta e dedo pela alça) */
  const alvoEm = (x, y) => {
    const z = document.elementsFromPoint(x, y).map((e) => e.closest && e.closest('[data-zona]')).find(Boolean); if (!z || !raiz.current.contains(z)) return null;
    let pos = 0; for (const q of z.querySelectorAll('.din-chip')) { const b = q.getBoundingClientRect(); if (y > b.top + b.height / 2) pos++; }
    return { z: z.dataset.zona, pos };
  };
  const pegar = (ev, de) => {
    if (somenteLeitura || ev.button || (ev.pointerType === 'touch' && !(ev.target.closest && ev.target.closest('.din-alca')))) return;
    const x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId; let ativo = false;
    const anda = (e) => { if (e.pointerId !== id) return; if (!ativo && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; ativo = true; e.preventDefault(); setArr({ x: e.clientX, y: e.clientY, nome: de.n, alvo: alvoEm(e.clientX, e.clientY) }); };
    const fim = (e, solta) => {
      removeEventListener('pointermove', anda); removeEventListener('pointerup', sobe); removeEventListener('pointercancel', cancela); removeEventListener('keydown', esc, true);
      setArr(null); if (!ativo) return;
      pulou.current = true; setTimeout(() => { pulou.current = false; }, 0);
      const a = solta ? alvoEm(e.clientX, e.clientY) : null; if (!a) return;
      const cp = de.sigma ? {} : campoDe(de.n); if (!cp) return;
      if (cp.calc && a.z !== 'val') { avisar('O campo calculado só vai em Valores.', { ic: 'info' }); return; }
      if (de.sigma) { if (a.z === 'lin' || a.z === 'col') porValores(a.z); else avisar('Os valores ficam em Linhas ou em Colunas.', { ic: 'info' }); return; }
      if (de.z === a.z && (a.pos === de.i || a.pos === de.i + 1)) return;
      aplicar(de.z ? T.moverItem(din, de.z, de.i, a.z, a.pos, cp) : porNovo(cp, a), `${de.n} em ${NOME_ZONA[a.z]}`);
    };
    const sobe = (e) => { if (e.pointerId === id) fim(e, true); }, cancela = (e) => { if (e.pointerId === id) fim(e, false); }, esc = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fim(e, false); } };
    addEventListener('pointermove', anda, { passive: false }); addEventListener('pointerup', sobe); addEventListener('pointercancel', cancela); addEventListener('keydown', esc, true);
  };
  /* data arrastada da lista entra agrupada, como ao marcar a caixinha */
  const porNovo = (cp, a) => { const gs = cp.data && a.z !== 'val' && !T.estaEmUso(din, cp.n) ? T.gruposIniciais(motor, r.fonte, cp) : []; return gs.length ? gs.reduce((d, g, k) => T.porCampo(d, { ...cp, g }, a.z, a.pos + k), din) : T.porCampo(din, cp, a.z, a.pos); };
  const cliqueSo = (fn) => (ev) => { if (pulou.current) { ev.preventDefault(); return; } fn(ev); };
  const origem = <div className="din-origem"><span data-din-origem>{r.fonte ? `Dados: ${r.fonte.nome}, ${r.fonte.total.toLocaleString('pt-BR')} linha${r.fonte.total === 1 ? '' : 's'}` : 'Sem lista de origem'}</span>{!somenteLeitura && <button type="button" className="din-link" data-din-mudar onClick={mudarOrigem}>Mudar</button>}</div>;
  return (
    <section className={'din-painel' + (cel ? ' cel' : curto ? ' curto' : '') + (arr ? ' arrastando' : '')} ref={raiz} aria-label="Campos da tabela dinâmica" data-din-painel onKeyDown={(ev) => { ev.stopPropagation(); if (ev.key === 'Escape' && !arr) { ev.preventDefault(); aoFechar(); } }} onWheel={(ev) => ev.stopPropagation()}>
      <header className="din-h">
        <h3>{cel ? 'Tabela dinâmica' : 'Campos da tabela dinâmica'}{(cel || curto) && origem}</h3>
        {!somenteLeitura && <button type="button" className="iconbtn" data-din-mais aria-label="Mais opções da tabela dinâmica" title="Mais opções" aria-haspopup="menu" onClick={(ev) => aoMais(ev.currentTarget)}><Icone n="mais" /></button>}
        {!somenteLeitura && <button type="button" className="iconbtn" data-din-excluir aria-label="Excluir a tabela dinâmica" title="Excluir a tabela dinâmica" onClick={excluir}><Icone n="lixeira" /></button>}
        <button type="button" className="iconbtn" data-din-fechar aria-label="Fechar o painel" title="Fechar o painel" onClick={aoFechar}><Icone n="x" /></button>
      </header>
      {!cel && !curto && origem}
      {(r.erro || aviso || (r.faltam && r.faltam.length > 0)) && <p className="din-aviso" role="alert">{r.erro ? r.erro + ' Os valores ficaram como estavam.' : aviso || `Não está mais na lista: ${r.faltam.join(', ')}.`}</p>}
      {doExcel && !r.erro && <p className="din-aviso">Veio do Excel. Enquanto você não mexer, fica igual ao original.</p>}
      <div className="din-cx din-lista"><b>Campos</b>
        {campos.length > 14 && <input type="search" className="din-busca" placeholder="Procurar campo" aria-label="Procurar campo" value={busca} onChange={(ev) => setBusca(ev.target.value)} />}
        <div className="din-campos">{vistos.map((f) => (
          <label key={f.n} className="din-campo" title={f.n} data-din-campo={f.n} onPointerDown={(ev) => pegar(ev, { n: f.n, novo: f })} onClick={(ev) => { if (pulou.current) ev.preventDefault(); }}>
            <input type="checkbox" disabled={somenteLeitura} checked={T.estaEmUso(din, f.n)} onChange={() => { if (!pulou.current) aplicar(T.alternarCampo(din, f, f.data && !T.estaEmUso(din, f.n) ? T.gruposIniciais(motor, r.fonte, f) : null), (T.estaEmUso(din, f.n) ? 'Tirar ' : 'Pôr ') + f.n); }} /><span>{f.n}</span>{f.calc && !somenteLeitura && <button type="button" className="din-fx" data-din-conta={f.n} aria-label={`Mudar a conta de ${f.n}`} title={`= ${f.calc}`} onPointerDown={(ev) => ev.stopPropagation()} onClick={(ev) => { ev.preventDefault(); ev.stopPropagation(); conta(f.n); }}>fx</button>}
          </label>))}</div>
      </div>
      <div className="din-areas">{T.ZONAS.map(([z, nome]) => (
        <div key={z} className={'din-cx' + (arr && arr.alvo && arr.alvo.z === z ? ' alvo' : '')} data-zona={z}><b>{nome}</b>
          <div className="din-chips">{din[z].map((f, i) => (
            <div key={z + i + T.rotuloCampo(f)} className={'din-chip' + (campoDe(f.n) ? '' : ' falta') + (arr && arr.alvo && arr.alvo.z === z && arr.alvo.pos === i ? ' antes' : '')} data-din-chip={T.rotuloCampo(f)} onPointerDown={(ev) => pegar(ev, { n: f.n, z, i })}>
              <i className="din-alca" aria-hidden="true" />
              <button type="button" className="din-chip-n" disabled={somenteLeitura} aria-haspopup="menu" title={(z === 'val' ? T.nomeDoValor(f) : T.rotuloCampo(f)) + (f.filt && T.comFiltro(f) && !(f.fora && f.fora.length) ? ': ' + textoDoFiltro(f.filt, f.filt.t === 'rot' ? '' : nomeDoValorNoFiltro(din, f.filt)) : ': opções')} onClick={cliqueSo((ev) => aoMenu(ev.currentTarget, z, i))}><span>{T.rotuloCampo(f)}</span>{z === 'val' && <em>{ROTULO_COMO[f.p] || (f.p ? '% ' : '') + ([...T.FUNCOES_DIN, ...T.FUNCOES_MAIS].find((x) => x[0] === f.fn) || T.FUNCOES_DIN[0])[1].replace(/ \(.*/, '')}</em>}{T.comFiltro(f) && <Icone n="filtro" />}</button>
              {!somenteLeitura && <button type="button" className="din-chip-x" aria-label={`Tirar ${f.n} de ${nome}`} title="Tirar" onClick={cliqueSo(() => aplicar(T.tirarItem(din, z, i), `Tirar ${f.n}`))}><Icone n="x" /></button>}
            </div>))}
            {din.val.length > 1 && z === (din.op.vl ? 'lin' : 'col') && <div className="din-sigma" data-din-sigma={z} onPointerDown={(ev) => pegar(ev, { n: 'Valores', sigma: 1 })}><i className="din-alca" aria-hidden="true" /><button type="button" className="din-chip-n" disabled={somenteLeitura} aria-haspopup="menu" title="Os valores: lado a lado (Colunas) ou um embaixo do outro (Linhas)" onClick={cliqueSo((ev) => menuValores(ev.currentTarget))}>Valores</button></div>}
            {!din[z].length && !(din.val.length > 1 && z === (din.op.vl ? 'lin' : 'col')) && <small className="din-nada">{arr ? 'Solte aqui' : 'Vazio'}</small>}
          </div>
        </div>))}</div>
      {!somenteLeitura && <footer className="din-pe"><button type="button" className="btn sm" data-din-totais onClick={(ev) => menuTotais(ev.currentTarget)}>Totais<Icone n="chevronBaixo" /></button><button type="button" className="btn sm" data-din-estilo onClick={estilos}>Estilo</button><button type="button" className="btn sm" data-din-grafico onClick={grafico}>Gráfico</button><button type="button" className="btn sm" data-din-atualizar onClick={atualizar}>Atualizar</button></footer>}
      {arr && <div className="din-fantasma" style={{ left: arr.x + 10, top: arr.y + 8 }}>{arr.nome}</div>}
    </section>
  );
}

/* ---------------- estilo de cor (v0.6.228) ---------------- */
const TONS = [['claro', 'Claro'], ['forte', 'Forte']];
function Amostra({ est }) {
  const linha = (tipo, z) => { const e = T.estiloDin({ tipo, z, v: 1 }, est); return { background: e.fundo || '#fff', color: e.cor || '#26323d', fontWeight: e.b ? 700 : 400, ...(e.bd && e.bd.t ? { borderTop: `1px solid ${e.bdc}` } : {}), ...(e.bd && e.bd.b ? { borderBottom: `1px solid ${e.bdc}` } : {}) }; };
  return <span className="din-amostra" aria-hidden="true">{[['cab', 0], ['item', 1], ['item', 0], ['total', 0]].map(([t, z], i) => <i key={i} style={linha(t, z)}><b /><b /></i>)}</span>;
}
export function JanelaEstilos({ atual, aoAplicar, aoFechar }) {
  const [e, setE] = useState({ cor: 'azul', tom: 'claro', ...atual }), com = (x) => ({ ...x, ...(e.fx ? { fx: 1 } : {}) });
  const igualA = (x) => (x.tom === 'simples' ? e.tom === 'simples' : e.tom === x.tom && e.cor === x.cor);
  const opcao = (x, nome) => <button key={x.tom + (x.cor || '')} type="button" role="radio" aria-checked={igualA(x)} aria-label={nome} title={nome} data-din-est={x.tom + (x.cor ? '-' + x.cor : '')} className={'din-est' + (igualA(x) ? ' on' : '')} onClick={() => setE((s) => ({ ...(s.fx ? { fx: 1 } : {}), ...x }))}><Amostra est={com(x)} /></button>;
  const ok = () => { const o = {}; if (e.tom === 'simples') o.tom = 'simples'; else { if (e.cor && e.cor !== 'azul') o.cor = e.cor; if (e.tom === 'forte') o.tom = 'forte'; } if (e.fx) o.fx = 1; aoAplicar(o); aoFechar(); };
  return (
    <Janela titulo="Estilo da tabela dinâmica" icone="tabela" aoFechar={aoFechar} classe="pl-jdados din-jest" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-est-ok onClick={ok}>OK</button></>
    )}>
      <div className="janela-c rg-corpo" role="radiogroup" aria-label="Estilo">
        {TONS.map(([tom, nome]) => <section key={tom} className="rg-cartao"><span className="rg-cab">{nome}</span><div className="din-ests">{T.CORES_DIN.map(([cor, nc]) => opcao({ cor, tom }, `${nc} ${nome.toLowerCase()}`))}</div></section>)}
        <section className="rg-cartao"><span className="rg-cab">Sem cor</span><div className="din-ests">{opcao({ tom: 'simples' }, 'Sem cor')}</div><label className="dd-col"><input type="checkbox" data-din-est-fx checked={!!e.fx} onChange={(ev) => setE((s) => { const n = { ...s }; if (ev.target.checked) n.fx = 1; else delete n.fx; return n; })} /><span>Linhas em faixas</span></label></section>
      </div>
    </Janela>
  );
}

/* ---------------- agrupar a data ---------------- */
export function JanelaGrupos({ titulo, atuais, aoAplicar, aoFechar }) {
  const [gs, setGs] = useState(() => new Set(atuais));
  const alternar = (g) => setGs((s) => { const n = new Set(s); if (n.has(g)) n.delete(g); else { if (g === '') n.clear(); else n.delete(''); n.add(g); } return n; });
  return (
    <Janela titulo={'Agrupar ' + titulo} icone="data" aoFechar={aoFechar} classe="pl-jdados din-jgrupos" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-grupos-ok disabled={!gs.size} onClick={() => { aoAplicar(['ano', 'tri', 'mes', ''].filter((g) => gs.has(g))); aoFechar(); }}>OK</button></>
    )}>
      <div className="janela-c rg-corpo"><section className="rg-cartao">
        {['ano', 'tri', 'mes', ''].map((g) => <label key={g} className="dd-col"><input type="checkbox" data-din-grupo-data={g || 'dia'} checked={gs.has(g)} onChange={() => alternar(g)} /><span>{NOME_GRUPO[g]}</span></label>)}
        <p className="dd-dica">Marque um ou mais. Mês sem Ano junta o mesmo mês de anos diferentes, como no Excel.</p>
      </section></div>
    </Janela>
  );
}

/* ---------------- escolher os itens ---------------- */
const MAX_VISTOS = 400;
export function JanelaItens({ titulo, itens, fora, aoAplicar, aoFechar }) {
  const [sem, setSem] = useState(() => new Set(fora)), [busca, setBusca] = useState('');
  const vistos = busca ? itens.filter((x) => x.t.toLowerCase().includes(busca.toLowerCase())) : itens;
  const marcados = itens.filter((x) => !sem.has(x.k)).length, todos = vistos.length > 0 && vistos.every((x) => !sem.has(x.k));
  const alternar = (k) => setSem((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return (
    <Janela titulo={'Filtrar ' + titulo} icone="filtro" subtitulo={`${marcados} de ${itens.length} ${itens.length === 1 ? 'item' : 'itens'}`} aoFechar={aoFechar} classe="pl-jdados din-jitens" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-itens-ok disabled={!marcados} onClick={() => { aoAplicar([...sem]); aoFechar(); }}>OK</button></>
    )}>
      <div className="janela-c rg-corpo">
        {itens.length > 8 && <input type="search" data-foco placeholder="Procurar" aria-label="Procurar item" value={busca} onChange={(ev) => setBusca(ev.target.value)} />}
        <section className="rg-cartao">
          <label className="dd-col"><input type="checkbox" data-din-todos checked={todos} onChange={() => setSem((s) => { const n = new Set(s); for (const x of vistos) if (todos) n.add(x.k); else n.delete(x.k); return n; })} /><b>Selecionar tudo</b></label>
          <div className="din-itens">{vistos.slice(0, MAX_VISTOS).map((x) => <label key={x.k} className="dd-col"><input type="checkbox" data-din-item={x.t} checked={!sem.has(x.k)} onChange={() => alternar(x.k)} /><span>{x.t}</span></label>)}</div>
          {vistos.length > MAX_VISTOS && <p className="dd-dica">Mais {vistos.length - MAX_VISTOS} itens. Use a busca para achar.</p>}
          {!vistos.length && <p className="dd-dica">Nenhum item com esse texto.</p>}
        </section>
      </div>
    </Janela>
  );
}
