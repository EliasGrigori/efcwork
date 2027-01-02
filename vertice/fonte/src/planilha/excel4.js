/* Vértice Docs v0.6.331 — Planilha: os comandos da "Excel, parte 4": Filtro Avançado, Análise de Dados e os que vierem no lote.
   Fica fora de Planilha.jsx (arquivo grande não cresce): aqui a decisão; as janelas estão em excel4Ui.jsx (carregadas só quando abrem).
   x = { c, abaId, aba, motor, ativa, faixa, faixas, mudar, cx, ed, regiao(l, c), area(), trocarAba, trata, somenteLeitura } */
import { createElement, lazy, Suspense } from 'react';
import { limparAvancado } from './filtroAvancado.js';
import { lerEndereco, normalFaixa, textoFaixa } from './ref.js'; import { inserirCaixas } from './caixaCelula.js'; import * as L from './limparMais.js'; import { estiloVisto, textoCelula } from './grade.js'; import * as MO from './modosExibicao.js'; import { filtrosDaAba } from './filtrosTabela.js'; import { linhasEscondidasPeloFiltro, temCxFora } from './dados.js'; import { largPadrao } from './modelo.js'; import * as OG from './organizar.js'; import { idObjeto, normalizarObjetos, novaImagem } from './objetos.js'; import { novaForma } from './formas.js'; import { WORDART } from './menusVivos.js';

const preguica = (nome) => { const L = lazy(() => import('./excel4Ui.jsx').then((m) => ({ default: m[nome] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaFiltroAvancado = preguica('JanelaFiltroAvancado'), JanelaAnalise = preguica('JanelaAnalise'), JanelaNovoEstilo = preguica('JanelaNovoEstilo'), JanelaTema = preguica('JanelaTema'); export const PainelSelecao = preguica('PainelSelecao');
const preguica5 = (nome) => { const L = lazy(() => import('./excel5Ui.jsx').then((m) => ({ default: m[nome] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaObter = preguica5('JanelaObter'), JanelaIcones = preguica5('JanelaIcones'), JanelaSinonimos = preguica5('JanelaSinonimos'); export const PainelNavegacao = preguica5('PainelNavegacao'), PainelAcessibilidade = preguica5('PainelAcessibilidade'); /* v0.6.338 */
const preguica6 = (nome) => { const L = lazy(() => import('./excel6Ui.jsx').then((m) => ({ default: m[nome] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaEquacao = preguica6('JanelaEquacao'), JanelaSmartArtPl = preguica6('JanelaSmartArtPl'), JanelaModos = preguica6('JanelaModos'), JanelaModosAba = preguica6('JanelaModosAba'); /* v0.6.339 e v0.6.340 */
const JanelaSolver = (() => { const L = lazy(() => import('./solverUi.jsx').then((m) => ({ default: m.JanelaSolver }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); })();

/** A lista que o Filtro Avançado sugere: a seleção, a que já está filtrada ou a região em volta; os critérios: o bloco de cima ou do lado com um título igual. */
function sugerir(x) {
  const { aba, abaId, motor, ativa } = x, feita = aba.filA && lerEndereco(aba.filA), f = feita && ativa.l >= feita.l1 && ativa.l <= feita.l2 ? feita : x.area(), nome = (l, c) => { const v = motor.valor(abaId, l, c); return typeof v === 'string' ? v.trim().toLowerCase() : ''; };
  const tits = new Set(); for (let c = f.c1; c <= f.c2; c++) { const t = nome(f.l1, c); if (t) tits.add(t); }
  let crit = null; const olha = (l, c) => { if (crit || l < 0 || c < 0 || !tits.has(nome(l, c))) return; const r = x.regiao(l, c); if (r.l2 > r.l1 && (r.l2 < f.l1 || r.l1 > f.l2 || r.c2 < f.c1 || r.c1 > f.c2)) crit = r; };
  for (let l = Math.max(0, f.l1 - 30); l < f.l1 && !crit; l++) for (let c = 0; c <= f.c2 + 2 && c < 60; c++) olha(l, c);
  for (let c = f.c2 + 2; c < f.c2 + 30 && !crit; c++) for (let l = Math.max(0, f.l1 - 2); l < f.l1 + 12; l++) olha(l, c);
  return { lista: textoFaixa(f), crit: crit ? textoFaixa(crit) : '' };
}

/** v0.6.340: as linhas que os filtros de um modo escondem, com os números de agora (null = há critério do Excel que o app não aplica: valem as guardadas) */
export const escondeDe = (x) => (c, abaId) => { const fs = filtrosDaAba(c, abaId); if (!fs.length || fs.some((q) => temCxFora(q.fil))) return null; const o = {}; for (const q of fs) for (const l of linhasEscondidasPeloFiltro(q.fil, (l, k) => textoCelula(x.motor, x.c, abaId, l, k).t, { valorDe: (l, k) => x.motor.valor(abaId, l, k), corDe: (l, k) => { const e = estiloVisto(x.c, x.c.abas[abaId].cel[textoFaixa({ l1: l, l2: l, c1: k, c2: k })], x.motor, abaId, l, k) || {}; return { fundo: e.fundo || '', cor: e.cor || '' }; } })) o[l] = 1; return o; };
/** Trata o comando se for daqui (undefined = não é). */
export function tratarExcel4(id, x) {
  const fs = () => x.faixas.map(normalFaixa), abrir = (Componente, props) => x.ed(() => x.cx.perguntar({ Componente, props: { x, ...props } }));
  switch (id) {
    case 'dados.avancado': return abrir(JanelaFiltroAvancado, sugerir(x));
    case 'dados.analise': { const f = normalFaixa(x.area()); return abrir(JanelaAnalise, { area: f.l1 === f.l2 && f.c1 === f.c2 ? '' : textoFaixa(f), f }); }
    case 'dados.solver': return abrir(JanelaSolver, { m0: x.aba.solver || null, obj: textoFaixa({ l1: x.ativa.l, l2: x.ativa.l, c1: x.ativa.c, c2: x.ativa.c }) }); /* v0.6.335 */
    /* v0.6.338 */
    case 'dados.obter': return abrir(JanelaObter, {});
    case 'inserir.iconePl': return abrir(JanelaIcones, { aoInserir: (svg, nome) => { const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 256; cv.getContext('2d').drawImage(im, 0, 0, 256, 256); x.porObjeto(novaImagem({ src: cv.toDataURL('image/png'), nome: nome[0].toUpperCase() + nome.slice(1), w: 72, h: 72 }, x.ancora()), 'Inserir ícone'); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); } });
    /* v0.6.340 */
    case 'exibir.modosPersonalizados': return abrir(JanelaModos, {});
    case 'exibir.modosAba': return abrir(JanelaModosAba, {});
    case 'exibir.modoNovo': return x.ed(() => { const r = MO.novoModo(x.c, x.abaId, ''); if (r.erro) x.cx.avisar(r.erro, { ic: 'info' }); else if (x.mudar(r.mud, 'Novo modo de exibição')) x.cx.avisar(`${r.nome}: o que você filtrar agora fica só neste modo. Para voltar, escolha Padrão em Exibir.`, { ic: 'n:modosPl' }); });
    /* v0.6.339 */
    case 'inserir.equacaoPl': return abrir(JanelaEquacao, { aoInserir: (d) => x.porObjeto({ ...novaImagem(d, x.ancora()), eq: d.eq }, 'Inserir equação') });
    case 'inserir.smartArtPl': return abrir(JanelaSmartArtPl, { c: x.c, aoOk: async (e) => { const S = await import('./smartArtPl.js'), o = await S.objetoSmartArt(x.c, x.aba, e, { ...x.ancora(), w: 480, h: 280 }, idObjeto()); return o ? x.porObjeto(S.comSigSa(normalizarObjetos([o])[0]), 'Inserir SmartArt') : false; } });
    case 'inserir.wordArtPl': return tratarExcel4('inserir.wordArtPl|azul', x);
    case 'exibir.navegacaoPl': x.painel('nav'); return true;
    case 'revisao.acessibilidadePl': x.painel('ac'); return true;
    case 'revisao.sinonimosPl': { const k = textoFaixa({ l1: x.ativa.l, l2: x.ativa.l, c1: x.ativa.c, c2: x.ativa.c }), cel = x.aba.cel[k], t = cel && cel.f == null && typeof cel.v === 'string' ? cel.v : ''; x.cx.perguntar({ Componente: JanelaSinonimos, props: { palavras: [...new Set(t.match(/\p{L}{3,}/gu) || [])], aoTrocar: (de, para) => x.ed(() => { const { rt, ...r } = cel; void rt; x.mudar({ [`conteudo.abas.${x.abaId}.cel.${k}`]: { ...r, v: t.replace(new RegExp(`(^|[^\\p{L}])${de}(?![\\p{L}])`, 'u'), (q, a) => a + para) } }, `Trocar "${de}" por "${para}"`); }) } }); return true; }
    /* v0.6.337: Organizar */
    case 'planilha.painelSelecao': x.painelSelecao(); return true;
    case 'planilha.objFrente': case 'planilha.objAvancar': case 'planilha.objRecuar': case 'planilha.objTras': case 'planilha.objAgrupar': case 'planilha.objDesagrupar': return x.ed(() => {
      if (!x.escolhidos.size) { x.cx.avisar('Clique primeiro num gráfico, imagem ou forma.', { ic: 'info' }); return; } const ids = [...x.escolhidos]; let l, rot;
      if (id === 'planilha.objAgrupar' || id === 'planilha.objDesagrupar') { const r = id === 'planilha.objAgrupar' ? OG.agrupar(x.objs, ids, idObjeto()) : OG.desagrupar(x.objs, ids); if (r.erro) { x.cx.avisar(r.erro, { ic: 'info' }); return; } l = r.lista; rot = id === 'planilha.objAgrupar' ? 'Agrupar' : 'Desagrupar'; }
      else { const k = { 'planilha.objFrente': ['frente', 'Trazer para a Frente'], 'planilha.objAvancar': ['avancar', 'Avançar'], 'planilha.objRecuar': ['recuar', 'Recuar'], 'planilha.objTras': ['tras', 'Enviar para Trás'] }[id]; l = OG.ordenar(x.objs, ids, k[0]); rot = k[1]; if (l === x.objs) { x.cx.avisar(x.objs.length < 2 ? 'Só há um objeto nesta aba.' : 'Já está nesse lugar.', { ic: 'info' }); return; } } x.gravarObjs(l, rot);
    });
    /* v0.6.333 */
    case 'inserir.caixaSelecao': return x.ed(() => { const r = inserirCaixas(x.c, x.abaId, fs()); if (r.erro) { x.cx.avisar(r.erro, { ic: 'aviso' }); return; } if (r.lote.vazio) { x.cx.avisar('Estas células já têm a caixa de seleção.', { ic: 'n:caixaCelula' }); return; } if (x.mudar(r.lote.mudancas(), 'Caixa de Seleção')) x.cx.avisar(r.texto ? `Caixa de seleção posta. Em ${r.texto === 1 ? 'uma célula' : r.texto + ' células'} já havia texto ou número: a caixinha aparece quando a célula ficar VERDADEIRO ou FALSO.` : 'Clique na caixinha ou aperte espaço para marcar. Delete desmarca; de novo, tira a caixinha.', { ic: 'n:caixaCelula' }); });
    case 'planilha.limparTudo': case 'planilha.limparComentarios': case 'planilha.limparLinks': case 'planilha.tirarLinks': return x.ed(() => {
      const q = { 'planilha.limparTudo': ['Limpar tudo', 'Não há nada para limpar nas células escolhidas.'], 'planilha.limparComentarios': ['Limpar comentários', 'As células escolhidas não têm comentário.'], 'planilha.limparLinks': ['Limpar hiperlinks', 'As células escolhidas não têm link.'], 'planilha.tirarLinks': ['Remover hiperlinks', 'As células escolhidas não têm link.'] }[id];
      const r = id === 'planilha.limparTudo' ? L.limparTudo(x.c, x.abaId, fs()) : id === 'planilha.limparComentarios' ? L.limparComentarios(x.c, x.abaId, fs()) : L.limparLinks(x.c, x.abaId, fs(), id === 'planilha.tirarLinks'); if (!r.n) x.cx.avisar(q[1], { ic: 'info' }); else x.mudar(r.mud, q[0]);
    });
    case 'planilha.larguraPadrao': return x.ed(() => x.cx.perguntar({ titulo: 'Largura padrão', campo: 'Largura em pixels, para as colunas que não foram ajustadas', valor: String(largPadrao(x.aba)), confirmar: 'Aplicar', modo: 'numeric', validar: (t) => (/^\d{1,3}$/.test(t.trim()) && +t >= 8 && +t <= 600 ? '' : 'Use um número de 8 a 600.'), aoConfirmar: (t) => { x.mudar({ [`conteudo.abas.${x.abaId}.largP`]: +t }, 'Largura padrão'); } }));
    case 'formula.calcularPlanilha': { const m = x.motor, tinha = m.pend ? m.pend.size : 0; if (tinha) m.calcularPendentes(x.abaId); else { m.recalcularSujos(m.espalhar(new Set(m.todasFormulas ? [...m.todasFormulas()].filter((f) => f.abaId === x.abaId).map((f) => f.fk) : []))); m.rev = (m.rev || 0) + 1; } x.redesenhar(); x.cx.avisar(`Aba "${x.aba.nome}" calculada.`, { ic: 'atualizar' }); return true; }
    case 'exibir.focoCelula': x.setPrefs((p) => ({ ...p, foco: p.foco && p.foco !== 'nao' ? 'nao' : p.focoCor || 'amarelo' })); return true;
    case 'exibir.dividirVista': x.dividir(x.dividida ? 'nao' : x.ativa.l === 0 && x.ativa.c > 0 ? 'lado' : 'cima'); return true; /* v0.6.334 */
    case 'editar.copiarImagem': { const f = normalFaixa(x.faixa), u = x.usado, g = u ? { ...f, l2: f.l2 - f.l1 > 2000 ? Math.max(f.l1, u.lMax) : f.l2, c2: f.c2 - f.c1 > 200 ? Math.max(f.c1, u.cMax) : f.c2 } : f; import('./copiarImagem.js').then((m) => m.copiarComoImagem({ c: x.c, abaId: x.abaId, motor: x.motor, f: g, ...x.grade }, x.cx, `${x.aba.nome} ${textoFaixa(g).replace(':', '-')}`)); return true; }
    case 'formatar.novoEstilo': return abrir(JanelaNovoEstilo, { e: estiloVisto(x.c, x.aba.cel[textoFaixa({ l1: x.ativa.l, l2: x.ativa.l, c1: x.ativa.c, c2: x.ativa.c })], x.motor, x.abaId, x.ativa.l, x.ativa.c) });
    default: {
      if (id.startsWith('formula.opcoesCalculo')) { const man = id.endsWith('|manual') || (!id.includes('|') && !x.c.calcMan); return x.ed(() => { if (!!x.c.calcMan === man) return; if (x.mudar({ 'conteudo.calcMan': man || undefined }, man ? 'Cálculo manual' : 'Cálculo automático')) x.cx.avisar(man ? 'Cálculo manual: as contas esperam o Calcular Agora (F9).' : 'Cálculo automático: a planilha se calcula a cada mudança.', { ic: 'n:opcoesCalculo' }); }); }
      if (id.startsWith('exibir.modosAba|')) { const k = id.slice(16); return x.ed(() => { const mud = MO.entrarNoModo(x.c, x.abaId, k === 'padrao' ? null : k, { esconde: escondeDe(x) }); if (Object.keys(mud).length) x.mudar(mud, 'Modo de exibição: ' + (k === 'padrao' ? 'Padrão' : (MO.modosDa(x.aba).find((m) => m.id === k) || {}).nome)); }); } /* v0.6.340 */
      if (id.startsWith('inserir.wordArtPl|')) return x.ed(() => { const e = WORDART.find((q) => q[0] === id.slice(18)) || WORDART[0], f = novaForma('textBox', x.ancora(), idObjeto(), { texto: 'Seu texto aqui' }), p = f.partes[0]; p.w = f.w = f.w0 = 360; p.h = f.h = f.h0 = 64; p.texto = { ...p.texto, pars: [{ al: 'ctr', runs: [{ t: 'Seu texto aqui', tam: 32, neg: true, cor: e[2] }] }], anc: 'ctr' }; if (x.porObjeto({ ...f, nome: 'WordArt' }, 'Inserir WordArt')) x.cx.avisar('Dois cliques no WordArt para escrever o seu texto.', { ic: 'n:wordArt' }); }); /* v0.6.338 */
      if (id.startsWith('planilha.objAlinhar')) return x.ed(() => { const k = id.split('|')[1] || 'esquerda', q = OG.ALINHAMENTOS.find((a) => a[0] === k), r = OG.alinhar(x.objs, [...x.escolhidos], k, x.grade); if (r.erro) { x.cx.avisar(r.erro, { ic: 'info' }); return; } if (r.lista !== x.objs) x.gravarObjs(r.lista, q[1]); }); /* v0.6.337 */
      if (id.startsWith('planilha.tema')) { /* v0.6.336 */
        const [cmd, nome] = id.split('|'), qual = { 'planilha.tema': ['tema', 'Tema', 'temaPl'], 'planilha.temaCores': ['cores', 'Cores do tema', 'coresTemaPl'], 'planilha.temaFontes': ['fontes', 'Fontes do tema', 'fontesTemaPl'], 'planilha.temaEfeitos': ['efeitos', 'Efeitos do tema', 'efeitosTemaPl'] }[cmd]; if (!qual) return undefined;
        if (!nome) return abrir(JanelaTema, { qual: qual[0] }); return x.ed(() => { import('./temaPlanilha.js').then((T) => { const r = T.mudarTema(x.c, { [qual[0]]: nome }); if (!Object.keys(r.mud).length) return; x.mudar(r.mud, `${qual[1]}: ${nome}`); }); });
      }
      if (id.startsWith('exibir.dividirVista|')) { x.dividir(id.slice(20)); return true; }
      if (id.startsWith('exibir.focoCelula|')) { const k = id.slice(18); x.setPrefs((p) => ({ ...p, foco: k, ...(k !== 'nao' ? { focoCor: k } : {}) })); return true; }
      return undefined;
    }
  }
}
/** v0.6.339: dois cliques num objeto que tem janela própria (equação). true = abriu. */
export function abrirObjetoEspecial(o, { c, aba, cx, objs, gravarObjs, excluir }) {
  if (o.tipo === 'imagem' && o.eq) { cx.perguntar({ Componente: JanelaEquacao, props: { eq: o.eq, aoExcluir: () => excluir(o), aoInserir: (d) => gravarObjs(objs.map((q) => (q.id === o.id ? { ...q, src: d.src, eq: d.eq, nome: d.nome, w: d.w, h: d.h } : q)), 'Mudar a equação') } }); return true; }
  if (o.tipo === 'forma' && o.saE) { cx.perguntar({ Componente: JanelaSmartArtPl, props: { c, estado: o.saE, w: o.w, h: o.h, aoExcluir: () => excluir(o), aoOk: async (e) => { const S = await import('./smartArtPl.js'), { l, c: cc, dx, dy, w, h } = o, n = await S.objetoSmartArt(c, aba, e, { l, c: cc, dx, dy, w, h }, o.id); if (!n) return false; const k = S.comSigSa(normalizarObjetos([{ ...n, ...(o.nm ? { nm: o.nm } : {}), ...(o.grp ? { grp: o.grp } : {}) }])[0]); gravarObjs(objs.map((q) => (q.id === o.id ? k : q)), 'Mudar o SmartArt'); return true; } } }); return true; }
  return false;
}
/** Dados › Limpar, quando quem escondeu as linhas foi o Filtro Avançado. */
export function limparFiltroAvancado({ aba, abaId, mudar, cx }) { if (!aba.filA || !aba.ocF) return false; mudar(limparAvancado(aba, abaId), 'Limpar filtro'); cx.avisar('Todas as linhas voltaram.', { ic: 'filtro' }); return true; }
