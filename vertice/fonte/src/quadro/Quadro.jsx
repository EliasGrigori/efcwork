/* EFCdocs — editor do quadro de post-its (v0.3.1).
   Quadro livre (post-its, formas de fluxograma, texto, imagem, raias, páginas, legenda) com setas presas,
   visão Kanban dos mesmos post-its, exportar PNG/PDF paisagem e imprimir.
   Toda mudança vira um diff: entra no desfazer/refazer e grava só o que mudou. */
import { usarLotes } from './lotes.js';
import { usarGraficoQ } from './graficoQuadroUi.jsx'; /* v0.6.186 a v0.6.188 (0.8.6): gráfico no quadro */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { antesDeSair } from '../nucleo/voltar.js'; /* v0.6.229 */ import { ler, gravar } from '../nucleo/armazem.js';
import { Icone, Janela, andarSuave, rodaDeMouse, deltaEmPx } from '../ui/comum.jsx';
import * as Q from './modelo.js';
import { itemNoPonto, itensNoRet, normalizarRet, enquadrar, ancora, limites, areaLivre } from './geometria.js';
import { limitesDoQuadro } from './desenho.js';
import { exportarPdf, exportarPng, imprimir, quadroVazio, pdfDoQuadro, baixar } from './exportar.js';
import { paraArquivoQuadro, lerArquivoQuadro } from './arquivoQuadro.js'; /* v0.6.180 (0.8.4b) */
import { trataOrganizar } from './trataOrganizar.js'; import { semRecolhidos, escondidos, mudancasRecolher } from './organizarMapa.js'; import { gruposEscolhidos } from './grupos.js'; /* v0.6.181 (0.8.4c) */
import { VERSAO } from '../nucleo/modelo.js';
import { ItemView, CamadaSetas, PontosLigacao, Alca, BarraSelecao, Minimapa, Temporizador, JanelaCores, JanelaFormas, JanelaLocalizar, JanelaModelos, Ferramentas, CoresCelular, Assistente, PainelTarefa, PainelLegenda, PortalPainel } from './partes.jsx';
import { KanbanVista } from './Kanban.jsx';
import { Z_MIN, Z_MAX, limitarZ, COM_TEXTO, COM_COR, LIGAVEL, NOME_TIPO, clipQ, clipDaVez, levarMarca } from './comumQuadro.js'; import { criarGestos } from './gestosQuadro.js'; import { usarRodaETeclado } from './tecladoQuadro.js'; import { barraDaSelecao } from './barraQuadro.jsx'; import { painelDoQuadro } from './painelQuadro.jsx'; /* v0.6.102 */
import { derivar, mudancasLegenda, alturaLegenda } from './legenda.js';
import { resumoTarefa, hojeISO, mudancasOrdenarGut, mudancasTarefa, valorGut } from './tarefa.js';
import { problemas } from './assistente.js';
import { aplicarModelo, ModeloPorId } from './modelos.js';
import { manterCentro, usarItemVisivel, rolarNaBorda } from './celular.js';
import { definirArquivoDaConversa, avisarConversa, cartaoDaRota, tirarCartaoDaRota } from '../ponte/conversa.js'; /* v0.6.85: conversa do cartão pelo Cwork */
import { JanelaAssinatura } from '../ui/assinatura.jsx'; import { estiloDoFundo, JanelaFundo, fundoValido } from './fundo.jsx'; /* v0.6.50 */ import { JanelaTitulo } from './postitUi.jsx'; import { JanelaImprimirQuadro } from './imprimirUi.jsx'; import { CartaoComentario, pedirComentarioDo, respostaNova } from './comentarioQuadro.jsx'; import { trataLayoutQuadro, valorLayoutQuadro } from './layoutQuadro.js'; import { CamadaQuebras } from './quebrasUi.jsx'; import { proximaSelecaoTudo } from './selecao.js'; import { trataEstiloQuadro, valorEstiloQuadro } from './estiloQuadro.js'; import { lembrarEtiquetas, raiasPorEtiqueta } from './etiquetas.js'; /* v0.6.66 (N1) */ import { lembrarFluxo, quemAgora } from './fluxoKanban.js'; import { registrarTudo } from './historico.js'; import { fazerIrmao, setaDoPai } from './mapaMental.js'; /* v0.6.68 e v0.6.69 (R44); v0.6.71 (Q1) */ import { trataArrumar, valorArrumar, AVISO_TRAVADO } from './arrumar.js'; import { ehImpQPadrao } from './impressaoQuadro.js'; import { mudancasTitulo, mudancasFeito, mostraCaixas, estaFeito, tituloDe } from './postit.js'; /* v0.6.51 */

/* v0.6.102: Z_MIN, limitarZ, COM_TEXTO, COM_COR, LIGAVEL, NOME_TIPO e a área de transferência (clipQ) moram em comumQuadro.js */

function lerImagem(arquivo, max = 1200) {
  return new Promise((ok, erro) => {
    const fr = new FileReader();
    fr.onerror = () => erro(new Error('Não deu para ler a imagem.'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => erro(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const e = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * e);
        cv.height = Math.round(img.height * e);
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        ok({ src: cv.toDataURL('image/jpeg', 0.82), w: cv.width, h: cv.height });
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(arquivo);
  });
}

export function Quadro({ arquivo, cx }) {
  const ficha = arquivo.ficha; definirArquivoDaConversa(ficha); /* v0.6.85: a conversa do cartão sabe o arquivo (ponte/conversa.js) */
  const c = arquivo.conteudo; const cSemRec = useMemo(() => semRecolhidos(c), [c]); /* v0.6.181: o que aparece (sem os ramos recolhidos), para a tela, o PNG e o PDF */ lembrarEtiquetas(c); lembrarFluxo(c); /* v0.6.66 (N1): a faixa e o post-it leem a lista daqui; v0.6.68 (R44): e o selo da atividade */
  const somenteLeitura = !!cx.bloqueado('inserir.postit');

  const [vista, setVistaEstado] = useState(() => (ler('vista:' + ficha.id, 'quadro') === 'kanban' ? 'kanban' : 'quadro'));
  const setVista = (v) => { setVistaEstado(v); gravar('vista:' + ficha.id, v); };
  const vpSalvo = useRef(ler('vp:' + ficha.id, null));
  const [view, setView] = useState(() => vpSalvo.current || { x: 60, y: 60, z: 1 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const [sel, setSelEstado] = useState({ itens: [], seta: null });
  const [arrasto, setArrasto] = useState(null);
  const [editando, setEditando] = useState(null);
  const [modo, setModo] = useState(null); const [comVer, setComVer] = useState(null); const comTimer = useRef(0); const abrirCom = (id, ret, fixo) => { clearTimeout(comTimer.current); setComVer((v) => (v && v.fixo && !fixo && v.id === id ? v : { id, ret, fixo })); }; const sairCom = () => { clearTimeout(comTimer.current); comTimer.current = setTimeout(() => setComVer((v) => (v && !v.fixo ? null : v)), 300); }; /* v0.6.55: cartão do comentário (comentarioQuadro.jsx) */
  /* v0.6.85: o aviso de conversa do Cwork abre o cartão (#/arq/<id>/c/<cartão>): no quadro livre, o cartão do comentário fica aberto no item; no Kanban, a gaveta (Kanban.jsx) */
  const cartaoVisto = useRef('');
  useEffect(() => { const f = () => { const id = cartaoDaRota(); if (!id) { cartaoVisto.current = ''; return; } if (id === cartaoVisto.current || !c.itens[id] || vista === 'kanban') return; cartaoVisto.current = id;
    requestAnimationFrame(() => { const el = document.querySelector('[data-com-marcador="' + CSS.escape(id) + '"]'); if (el && c.itens[id].nota) { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); abrirCom(id, el.getBoundingClientRect(), true); } tirarCartaoDaRota(); cartaoVisto.current = ''; }); };
    f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, [c, vista]); // eslint-disable-line react-hooks/exhaustive-deps
  const [qp, setQp] = useState(() => {
    const salvo = ler('quadro-prefs', {});
    /* v0.4.4.1: a barra da esquerda começa escondida (a faixa Inserir tem tudo); quem já tinha escolha antiga volta ao novo padrão uma vez */
    if (salvo.v !== 2) { salvo.ferramentas = false; salvo.v = 2; }
    return { minimapa: false, codigos: true, ortografia: true, ferramentas: false, quebras: true, ...salvo };
  });
  const [assistAberto, setAssistAberto] = useState(false);
  const [timer, setTimer] = useState(false);
  const [janela, setJanela] = useState(null);
  const [asn, setAsn] = useState(null); /* janela da assinatura: { id (null = nova), inicial } */
  const [area, setArea] = useState({ w: 800, h: 600 });
  const areaRef = useRef(null);
  const imgRef = useRef(null); const vqRef = useRef(null); /* v0.6.180 */
  const gesto = useRef(null);
  const toques = useRef(new Map());
  const descidas = useRef([0, 0]); // hora dos dois últimos toques no quadro (para os dois cliques)
  const espaco = useRef(false);

  useEffect(() => { gravar('quadro-prefs', qp); }, [qp]);
  const trocarQp = (k) => setQp((p) => ({ ...p, [k]: !p[k] }));

  /* seleção sempre só com o que existe (depois de desfazer, por exemplo) */
  const selValida = useMemo(() => ({
    itens: sel.itens.filter((id) => c.itens[id]),
    seta: sel.seta && c.setas[sel.seta] ? sel.seta : null,
  }), [sel, c]);
  const setSel = setSelEstado; const umItem = selValida.itens.length === 1 ? c.itens[selValida.itens[0]] : null;

  /* criouRef: item recém-criado; o primeiro texto dele entra na mesma ação do desfazer (um Ctrl+Z desfaz criar + escrever) */
  const criouRef = useRef(null);
  const aplicarQ = useCallback((mud, rotulo, acao, opcoes = {}) => {
    if (!mud || !Object.keys(mud).length) return false;
    const ok = cx.aplicar(Q.noArquivo(registrarTudo(c, mud, { rastrear: !!ficha.pastaNome, quem: quemAgora(cx.perfilNome) })), rotulo, acao, opcoes); /* v0.6.68 (R44): quem iniciou e quem concluiu; v0.6.69: e o histórico */
    criouRef.current = opcoes.criou || null;
    return ok;
  }, [cx, c, ficha]);

  /* ---------- tamanho da área e primeiro enquadramento ---------- */
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return undefined;
    const medir = () => manterCentro(el, setArea, setView); medir(); /* v0.6.32 (PL12): girar o celular mantém o centro */
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vista]);

  const ajustar = useCallback(() => {
    const el = areaRef.current;
    if (!el) return;
    const lim = limitesDoQuadro(c);
    if (!lim) { setView({ x: 60, y: 60, z: 1 }); return; }
    setView(enquadrar(lim, el.clientWidth, el.clientHeight, 48, Z_MIN, 1.25));
  }, [c]);

  useEffect(() => {
    if (!vpSalvo.current && Q.listaItens(c).length) ajustar();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setTimeout(() => gravar('vp:' + ficha.id, view), 400);
    return () => clearTimeout(t);
  }, [view, ficha.id]);

  /* ---------- conteúdo com o arrasto em andamento ---------- */
  const cd = useMemo(() => derivar(cSemRec), [cSemRec]); /* v0.6.181: os ramos recolhidos não aparecem */ /* legendas com altura e linhas calculadas (nunca gravado) */
  const cv = useMemo(() => {
    if (!arrasto) return cd;
    if (arrasto.tipo === 'mover' && (arrasto.dx || arrasto.dy)) {
      const itens = { ...cd.itens };
      for (const id of arrasto.ids) if (itens[id]) itens[id] = { ...itens[id], x: Math.round(itens[id].x + arrasto.dx), y: Math.round(itens[id].y + arrasto.dy) };
      return { ...cd, itens };
    }
    if (arrasto.tipo === 'tamanho' && cd.itens[arrasto.id]) {
      return { ...cd, itens: { ...cd.itens, [arrasto.id]: { ...cd.itens[arrasto.id], w: arrasto.w, h: arrasto.h } } };
    }
    return cd;
  }, [cd, arrasto]);
  /* "hoje" acompanha o relógio: passou da meia-noite (ou o aparelho acordou), os prazos se atualizam sozinhos */
  const [hoje, setHoje] = useState(hojeISO);
  useEffect(() => {
    const confere = () => setHoje((h) => { const n = hojeISO(); return n === h ? h : n; });
    const t = setInterval(confere, 30000);
    document.addEventListener('visibilitychange', confere);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', confere); };
  }, []);
  const pendencias = useMemo(() => problemas(c, hoje), [c, hoje]);

  const ordenados = useMemo(() => Q.porZ(cv), [cv]);

  /* ---------- coordenadas ---------- */
  const paraMundo = (px, py) => {
    const r = areaRef.current.getBoundingClientRect();
    const v = viewRef.current;
    return { x: (px - r.left - v.x) / v.z, y: (py - r.top - v.y) / v.z };
  };
  const centroVisivel = () => {
    const v = viewRef.current;
    return { x: (area.w / 2 - v.x) / v.z, y: (area.h / 2 - v.y) / v.z };
  };
  const zoomEm = (fator, sx, sy) => {
    setView((v) => {
      const z = limitarZ(v.z * fator);
      const px = sx ?? area.w / 2, py = sy ?? area.h / 2;
      return { z, x: px - ((px - v.x) * z) / v.z, y: py - ((py - v.y) * z) / v.z };
    });
  };
  const irPara = (wx, wy) => setView((v) => ({ ...v, x: area.w / 2 - wx * v.z, y: area.h / 2 - wy * v.z }));
  const mostrarItem = (it) => {
    const v = viewRef.current;
    const sx = v.x + it.x * v.z, sy = v.y + it.y * v.z;
    if (sx < 0 || sy < 0 || sx + it.w * v.z > area.w || sy + it.h * v.z > area.h) irPara(it.x + it.w / 2, it.y + it.h / 2);
  };

  /* ---------- ações ---------- */
  const avisoSelecione = () => cx.avisar('Escolha um item no quadro antes.', { ic: 'info' });

  const inserir = useCallback((tipo, extra = {}) => {
    if (vista === 'kanban' && tipo !== 'postit') setVista('quadro');
    const t = Q.TIPOS_ITEM[tipo];
    const ctr = centroVisivel();
    let v = Q.vagaLivre(c, ctr.x - (extra.w || t.w) / 2, ctr.y - (extra.h || t.h) / 2, extra.w || t.w, extra.h || t.h, 28, areaRef.current ? areaLivre(areaRef.current, viewRef.current) : null); /* v0.6.26 (PL01): vaga que cabe na parte da tela que aparece */
    let campos = tipo === 'pagina' ? { texto: 'Página ' + (Q.contagem(c).paginas + 1) } : {};
    if (tipo === 'pagina') {
      /* página nova não cai em cima de outra: vai para a direita da última, e desce quando a fileira enche */
      const w = extra.w || t.w, h = extra.h || t.h;
      const outras = Q.listaItens(c).filter((i) => i.tipo === 'pagina');
      const bate = (x, y) => outras.some((o) => x < o.x + o.w && x + w > o.x && y < o.y + o.h && y + h > o.y);
      let { x, y } = v;
      for (let i = 0; i < 60 && bate(x, y); i++) {
        x += w + 40;
        if ((i + 1) % 3 === 0) { x = v.x; y += h + 40; }
      }
      v = { x, y };
    }
    if (tipo === 'legenda') {
      /* a legenda entra ao lado do fluxo, com a altura que as linhas pedem */
      const miolo = Q.listaItens(c).filter((i) => !Q.ehFundo(i));
      const lim = miolo.length ? limites(miolo) : null;
      campos = { h: alturaLegenda(c, {}) };
      if (lim) v = { x: Math.round(lim.x + lim.w + 60), y: Math.round(lim.y) };
    }
    const r = Q.novoItem(c, tipo, { ...v, ...campos, ...extra });
    aplicarQ(r.mudancas, 'Novo: ' + t.nome.toLowerCase(), 'criou item', { criou: r.item.id });
    setSel({ itens: [r.item.id], seta: null }); mostrarItem(r.item); /* v0.6.26 (PL01): sem vaga na tela, a tela vai até o novo */
    if (COM_TEXTO(r.item) && tipo !== 'raia') setEditando({ id: r.item.id, valor: r.item.texto || '' });
    return r.item;
  }, [c, vista, aplicarQ]); // eslint-disable-line react-hooks/exhaustive-deps

  const graf = usarGraficoQ({ c, cx, aplicarQ, inserir, umItem, somenteLeitura }); /* v0.6.186: Inserir › Gráfico, dois cliques, Design do Gráfico, ligadas à Planilha */

  const excluir = useCallback(() => {
    if (!selValida.itens.length && !selValida.seta) { avisoSelecione(); return; }
    const soltos = selValida.itens.filter((i) => !(c.itens[i] && c.itens[i].trava)); if (selValida.itens.length && !soltos.length && !selValida.seta) { cx.avisar(AVISO_TRAVADO, { ic: 'cadeado' }); return; } const mud = Q.mudancasExcluir(c, soltos, selValida.seta ? [selValida.seta] : []);
    const n = soltos.length; /* v0.6.59: travados ficam */
    aplicarQ(mud, n ? `Excluir ${n} ${n === 1 ? 'item' : 'itens'}` : 'Excluir seta', 'excluiu');
    setSel({ itens: [], seta: null });
    cx.avisar((n ? `${n} ${n === 1 ? 'item excluído' : 'itens excluídos'}.` : 'Seta excluída.') + (soltos.length < selValida.itens.length ? ' Os travados ficaram.' : ''), { ic: 'lixeira', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } });
  }, [c, selValida, aplicarQ, cx]);

  const copiar = useCallback((recortar) => {
    if (!selValida.itens.length) { avisoSelecione(); return; }
    clipQ.interno = { ...Q.copiar(c, selValida.itens), id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7) };
    clipQ.marca = clipQ.interno.itens.map((i) => i.texto).join('\n') || ' ';
    /* v0.4.9: a rubrica vai junto, mas só no armazenamento deste aparelho (nunca na área de transferência do sistema, que leva só o nome);
       se não couber, a cópia segue sem a rubrica */
    try { localStorage.setItem('efcdocs:clip-quadro', JSON.stringify({ ...clipQ.interno, marca: clipQ.marca })); }
    catch { try { localStorage.setItem('efcdocs:clip-quadro', JSON.stringify({ ...clipQ.interno, marca: clipQ.marca, itens: clipQ.interno.itens.map((i) => { if (i.tipo !== 'assinatura') return i; const { rub, ...resto } = i; return resto; }) })); } catch { try { localStorage.removeItem('efcdocs:clip-quadro'); } catch { /* sem guarda */ } /* cheio: vale a da memória */ } }
    levarMarca(clipQ.marca, clipQ.interno.id, clipQ.interno.itens.map((i) => i.texto || '').filter((t) => t.trim())); /* v0.6.288 */
    if (recortar) {
      aplicarQ(Q.mudancasExcluir(c, selValida.itens), 'Recortar', 'recortou');
      setSel({ itens: [], seta: null });
    } else cx.avisar(`${clipQ.interno.itens.length} ${clipQ.interno.itens.length === 1 ? 'item copiado' : 'itens copiados'}.`, { ic: 'copiar' });
  }, [c, selValida, aplicarQ, cx]);

  const colarClip = useCallback((clip) => {
    if (!clip || !clip.itens || !clip.itens.length) { cx.avisar('Nada para colar. Copie itens do quadro antes.', { ic: 'info' }); return; }
    const lim = limites(clip.itens);
    const ctr = centroVisivel();
    const dentroDaTela = selValida.itens.length || (lim && Math.abs(lim.x + lim.w / 2 - ctr.x) < area.w / viewRef.current.z / 2);
    const soAssinatura = clip.itens.every((i) => i.tipo === 'assinatura');
    const desl = dentroDaTela ? (soAssinatura && lim ? { x: Math.round(lim.w + 24), y: 0 } : { x: 24, y: 24 }) : { x: Math.round(ctr.x - lim.x - lim.w / 2), y: Math.round(ctr.y - lim.y - lim.h / 2) };
    /* v0.4.8 (B02): se o lugar já está ocupado (por uma cópia anterior, até de antes de recarregar), anda para o lado até achar espaço livre */
    const passo = soAssinatura && lim ? { x: Math.round(lim.w + 24), y: 0 } : { x: 24, y: 24 };
    const existentes = Q.listaItens(c).filter((i) => !Q.ehFundo(i));
    const ocupado = (d) => clip.itens.some((it) => existentes.some((ex) => {
      const ox = Math.min(it.x + d.x + it.w, ex.x + ex.w) - Math.max(it.x + d.x, ex.x);
      const oy = Math.min(it.y + d.y + it.h, ex.y + ex.h) - Math.max(it.y + d.y, ex.y);
      return ox > 0 && oy > 0 && ox * oy > 0.25 * Math.min(it.w * it.h, ex.w * ex.h);
    }));
    /* v0.4.9: o lugar escolhido precisa ficar livre E dentro do que se vê na tela; se o lado esgotou, procura numa grade sobre a área visível */
    const v = viewRef.current;
    const vis = { x1: -v.x / v.z, y1: -v.y / v.z, x2: (-v.x + area.w) / v.z, y2: (-v.y + area.h) / v.z };
    const cabe = (d) => !lim || (lim.x + d.x >= vis.x1 && lim.y + d.y >= vis.y1 && lim.x + d.x + lim.w <= vis.x2 && lim.y + d.y + lim.h <= vis.y2);
    const candidatos = [{ ...desl }];
    for (let n = 1; n < 40; n++) candidatos.push({ x: desl.x + passo.x * n, y: desl.y + passo.y * n });
    if (lim) {
      const gw = lim.w + 24, gh = lim.h + 24;
      for (let y = vis.y1 + 16; y + lim.h <= vis.y2; y += gh) for (let x = vis.x1 + 16; x + lim.w <= vis.x2; x += gw) candidatos.push({ x: Math.round(x - lim.x), y: Math.round(y - lim.y) });
    }
    const escolhido = candidatos.find((d) => !ocupado(d) && cabe(d)) || candidatos.find((d) => !ocupado(d)) || desl;
    desl.x = escolhido.x; desl.y = escolhido.y;
    const r = Q.colar(c, clip, desl);
    aplicarQ(r.mudancas, 'Colar', 'colou');
    setSel({ itens: r.ids, seta: null });
    /* a próxima colagem sai um pouco mais adiante, em vez de cair em cima desta */
    if (clip.marca) clipQ.marca = clip.marca; /* depois de recarregar a marca vem do aparelho; sem isso a 2ª colagem não era reconhecida */
    clipQ.interno = { itens: clip.itens.map((i) => ({ ...i, x: i.x + desl.x, y: i.y + desl.y })), setas: clip.setas || [], ...(clip.marca ? { marca: clip.marca } : {}), ...(clip.id ? { id: clip.id } : {}) };
  }, [c, selValida, aplicarQ, cx, area]); // eslint-disable-line react-hooks/exhaustive-deps

  const colar = useCallback(() => {
    colarClip(clipDaVez());
  }, [colarClip]);

  const duplicar = useCallback(() => {
    if (!selValida.itens.length) { avisoSelecione(); return; }
    const r = Q.colar(c, Q.copiar(c, selValida.itens));
    aplicarQ(r.mudancas, 'Duplicar', 'duplicou');
    setSel({ itens: r.ids, seta: null });
  }, [c, selValida, aplicarQ]); // eslint-disable-line react-hooks/exhaustive-deps

  const proximo = useCallback((id, lado = 'r') => {
    if (!LIGAVEL(c.itens[id])) return;
    const r = Q.proximoPasso(c, id, lado);
    if (!r) return;
    aplicarQ(r.mudancas, 'Próximo passo', 'criou item');
    setSel({ itens: [r.item.id], seta: null });
    setEditando({ id: r.item.id, valor: '' });
    mostrarItem(r.item);
  }, [c, aplicarQ]); // eslint-disable-line react-hooks/exhaustive-deps

  const ligar = useCallback((de, para) => {
    if (de === para) return false;
    if (!LIGAVEL(c.itens[de]) || !LIGAVEL(c.itens[para])) { cx.avisar('Página, raia e legenda não se ligam com seta.', { ic: 'info' }); return false; }
    if (Q.setaEntre(c, de, para)) { cx.avisar('Esses dois já estão ligados por uma seta.', { ic: 'info' }); return false; }
    const r = Q.novaSeta(c, de, para);
    aplicarQ(r.mudancas, 'Ligar com seta', 'ligou');
    setSel({ itens: [], seta: r.seta.id });
    return true;
  }, [c, aplicarQ, cx]);

  const mudarFonte = (chave) => {
    const alvo = selValida.itens.map((id) => c.itens[id]).filter(COM_TEXTO);
    if (!alvo.length) { avisoSelecione(); return; }
    const todos = alvo.every((it) => it.fonte && it.fonte[chave]);
    const mud = {};
    for (const it of alvo) mud['itens.' + it.id] = { ...it, fonte: { ...(it.fonte || {}), [chave]: !todos } };
    aplicarQ(mud, { n: 'Negrito', i: 'Itálico', s: 'Sublinhado' }[chave], 'formatou');
  };
  const mudarCampo = (campos, rotulo, ids = selValida.itens) => {
    if (!ids.length) { avisoSelecione(); return false; }
    return aplicarQ(Q.mudancasCampo(c, ids, campos), rotulo, 'formatou'); /* v0.6.85: quem chama sabe se entrou (o comentário só avisa o Cwork se entrou) */
  };
  const mudarTarefa = (id, campos) => mudancasTarefa(c, id, campos);
  const mudarLegenda = (id, tipo, campo, valor) => mudancasLegenda(c, id, tipo, campo, valor);
  const mudarSeta = (campos, rotulo) => {
    const s = c.setas[selValida.seta];
    if (s) aplicarQ({ ['setas.' + s.id]: { ...s, ...campos } }, rotulo, 'mudou seta');
  };

  const pedirComentario = () => {
    if (!umItem) { avisoSelecione(); return; }
    const alvo = umItem; /* v0.6.55: guarda quem escreveu (comentarioQuadro.jsx); tirar o texto tira também as respostas */
    pedirComentarioDo(cx, alvo, NOME_TIPO(alvo), (campos, rot) => mudarCampo(campos, rot, [alvo.id]));
  };
  const pedirLink = () => {
    if (!umItem) { avisoSelecione(); return; }
    cx.perguntar({ titulo: 'Link · ' + (umItem.cod || NOME_TIPO(umItem)), campo: 'Endereço (começa com https://). Deixe vazio para tirar.', valor: umItem.link || '', confirmar: 'Salvar link', max: 500, modo: 'url', dica: 'https://',
      validar: (v) => (!v.trim() || /^https?:\/\/\S+$/i.test(v.trim()) ? '' : 'Use um endereço que comece com https:// ou http://'),
      aoConfirmar: (v) => mudarCampo({ link: v.trim() || undefined }, v.trim() ? 'Link' : 'Tirar link', [umItem.id]) });
  };

  const exportar = async (como) => { const c = cSemRec; /* v0.6.181: o PNG e o PDF saem como a tela (sem os ramos recolhidos) */
    if (quadroVazio(c, vista)) { cx.avisar(vista === 'kanban' ? 'O Kanban está sem post-its.' : 'O quadro está vazio.', { ic: 'info' }); return; }
    const opcoes = { vista, codigos: qp.codigos, demo: cx.demo };
    try {
      if (como === 'pdf') { cx.avisar('Gerando o PDF paisagem…', { ic: 'pdf' }); await exportarPdf(c, ficha.nome, opcoes); cx.avisar(`PDF pronto: ${ficha.nome}.pdf`, { ic: 'pdf' }); }
      if (como === 'png') { await exportarPng(c, ficha.nome, opcoes); cx.avisar(`Imagem pronta: ${ficha.nome}.png`, { ic: 'imagem' }); }
      if (como === 'imprimir') await imprimir(c, ficha.nome, opcoes);
      if (como === 'cwork') cx.compartilharCwork(async () => { const q = await pdfDoQuadro(c, ficha.nome, opcoes); return { pdf: q.bytes, paginas: q.paginas, papel: q.papel || 'A4', orient: q.orient || 'paisagem' }; }); /* v0.6.16 (Ponte 1) */
    } catch {
      cx.avisar('Não deu para gerar o arquivo. Tente de novo.', { ic: 'aviso' });
    }
  };

  const escolherImagem = async (arq) => {
    if (!arq) return;
    if (!/^image\//.test(arq.type)) { cx.avisar('Escolha um arquivo de imagem (JPG ou PNG).', { ic: 'aviso' }); return; }
    try {
      const im = await lerImagem(arq);
      const e = Math.min(1, 320 / im.w);
      inserir('imagem', { src: im.src, w: Math.round(im.w * e), h: Math.round(im.h * e), texto: arq.name.replace(/\.[^.]+$/, '') });
      setEditando(null);
      if (im.src.length > 600000) cx.avisar('Imagem grande: ela ocupa espaço no aparelho. Prefira fotos menores.', { ic: 'aviso' });
    } catch (e) {
      cx.avisar(e.message, { ic: 'aviso' });
    }
  };

  /* assinatura: cria ou troca nome e rubrica de uma vez (um só Ctrl+Z) */
  const confirmarAssinatura = (v) => {
    const alvo = asn && asn.id ? c.itens[asn.id] : null;
    if (alvo) {
      const novo = { ...alvo, texto: v.nome };
      if (v.rub) novo.rub = v.rub; else delete novo.rub;
      aplicarQ({ ['itens.' + alvo.id]: novo }, 'Assinatura', 'editou');
      return;
    }
    inserir('assinatura', v.rub ? { texto: v.nome, rub: v.rub } : { texto: v.nome });
    cx.avisar('Assinatura inserida. Toque duas vezes nela para mudar o nome ou a rubrica.', { ic: 'assinatura' });
  };

  const usarModelo = (id) => {
    const m = ModeloPorId[id];
    if (!m) return;
    if (vista === 'kanban' && id !== 'kanban') setVista('quadro');
    if (vista !== 'kanban' && id === 'kanban') setVista('kanban');
    const r = aplicarModelo(c, id);
    aplicarQ(r.mudancas, 'Modelo: ' + m.nome, 'criou modelo');
    setSel({ itens: r.ids, seta: null });
    if (id !== 'kanban') setTimeout(() => { const el = areaRef.current; if (el) setView(enquadrar(r.lim, el.clientWidth, el.clientHeight, 70, Z_MIN, 1.1)); }, 40);
    cx.avisar(`Modelo "${m.nome}" inserido. Troque os textos de exemplo.`, { ic: 'quadro', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } });
  };

  const irParaPendencia = (p) => {
    const it = c.itens[p.item];
    if (!it) return;
    setVista('quadro');
    setSel({ itens: [it.id], seta: null });
    setTimeout(() => mostrarItem(it), 40);
    if (cx.cel) setAssistAberto(false);
  };

  /* ---------- comandos do catálogo ---------- */
  const trata = (id) => { if ((id.startsWith('inserir.grafico') || id.startsWith('grafQ.')) && !somenteLeitura) return graf.trata(id); /* v0.6.186 */ const ao = trataOrganizar(id, { c, selecionados: selValida.itens, aplicarQ, avisar: cx.avisar, setSel, somenteLeitura }); if (ao !== undefined) return ao; /* v0.6.181 */ const aq = trataArrumar(id, { c, selecionados: selValida.itens, aplicarQ, avisar: cx.avisar }); if (aq !== undefined) return aq; /* v0.6.59: alinhar, distribuir, travar (arrumar.js) */ const eq = trataEstiloQuadro(id, { c, selecionados: selValida.itens, aplicarQ, avisar: cx.avisar, perguntar: cx.perguntar }); if (eq !== undefined) return eq; /* v0.6.57: Letra e Textura (estiloQuadro.js) */ const lq = trataLayoutQuadro(id, { c, selecionados: selValida.itens, aplicarQ, abrirJanela: () => { setVista('quadro'); setJanela('imprimir'); }, trocarQp, avisar: cx.avisar }); if (lq !== undefined) return lq; /* v0.6.55: Layout da Página (layoutQuadro.jsx) */
    switch (id) {
      case 'inserir.postit': inserir('postit'); return true;
      case 'inserir.processo': inserir('processo'); return true;
      case 'inserir.decisao': inserir('decisao'); return true;
      case 'inserir.inicio': inserir('inicio'); return true;
      case 'inserir.dados': inserir('dados'); return true;
      case 'inserir.texto': inserir('texto', { texto: '' }); return true;
      case 'inserir.pagina': inserir('pagina'); return true;
      case 'inserir.legenda': inserir('legenda'); return true;
      case 'inserir.modelo': setJanela('modelos'); return true;
      case 'exibir.ferramentas': trocarQp('ferramentas'); return true;
      case 'exibir.assistente': setAssistAberto(!assistAberto); return true;
      case 'organizar.ordenarGut': {
        if (!Q.listaItens(c).some((i) => valorGut(i) > 0)) { cx.avisar('Nenhum post-it tem a nota GUT. Dê notas de 1 a 5 em G, U e T no painel do post-it.', { ic: 'info' }); return true; }
        const mud = mudancasOrdenarGut(c);
        if (!Object.keys(mud).length) cx.avisar('As colunas já estão na ordem do GUT.', { ic: 'info' });
        else { aplicarQ(mud, 'Ordenar pelo GUT', 'ordem'); cx.avisar('Cada coluna ficou do maior GUT para o menor. Post-its sem nota ficam no fim.', { ic: 'kanban', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } }); }
        return true;
      }
      case 'inserir.forma': setJanela('formas'); return true;
      case 'inserir.imagem': imgRef.current && imgRef.current.click(); return true;
      /* v0.6.180 (0.8.4b): o quadro editável num arquivo (.vquadro) e de volta, como um quadro novo */
      case 'arquivo.exportarQuadro': baixar(new Blob([paraArquivoQuadro(c, { nome: ficha.nome, versao: VERSAO })], { type: 'application/json' }), (ficha.nome || 'Quadro').replace(/[\\/:*?"<>|]/g, '-') + '.vquadro'); cx.avisar(`Quadro pronto: ${ficha.nome}.vquadro (abre de volta em Arquivo › Importar quadro)`, { ic: 'baixar' }); return true;
      case 'arquivo.importarQuadro': vqRef.current && vqRef.current.click(); return true;
      case 'inserir.assinatura': setAsn({ id: null, inicial: {} }); return true;
      case 'inserir.link': pedirLink(); return true;
      case 'inserir.seta':
        if (vista === 'kanban') setVista('quadro');
        setModo(modo && modo.tipo === 'seta' ? null : { tipo: 'seta', de: umItem ? umItem.id : null });
        return true;
      case 'inserir.proximo': if (umItem) proximo(umItem.id); else avisoSelecione(); return true; case 'inserir.irmao': if (umItem && LIGAVEL(umItem)) fazerIrmao({ c, id: umItem.id, aplicarQ, setSel, setEditando, mostrarItem, avisar: cx.avisar }); else avisoSelecione(); return true; /* v0.6.71 */
      case 'editar.copiar': copiar(false); return true;
      case 'editar.recortar': copiar(true); return true;
      case 'editar.colar': colar(); return true;
      case 'editar.duplicar': duplicar(); return true;
      case 'editar.excluir': excluir(); return true;
      case 'editar.selecionarTudo': setSel({ itens: proximaSelecaoTudo(c, selValida.itens), seta: null }); return true; /* v0.6.56: em dois passos (selecao.js) */
      case 'editar.comentar': pedirComentario(); return true;
      case 'editar.localizar': setJanela('localizar'); return true;
      case 'editar.pincel':
        if (modo && modo.tipo === 'pincel') { setModo(null); return true; }
        if (!umItem) { cx.avisar('Escolha o item com a formatação que quer copiar e toque no Pincel.', { ic: 'info' }); return true; }
        setModo({ tipo: 'pincel', estilo: { cor: umItem.cor, fonte: umItem.fonte, alinh: umItem.alinh } });
        return true;
      case 'formatar.negrito': mudarFonte('n'); return true;
      case 'formatar.italico': mudarFonte('i'); return true;
      case 'formatar.sublinhado': mudarFonte('s'); return true;
      case 'formatar.corFonte': if (selValida.itens.length) setJanela('corFonte'); else avisoSelecione(); return true;
      case 'formatar.preenchimento': if (selValida.itens.length) setJanela('cores'); else avisoSelecione(); return true;
      case 'formatar.esquerda': mudarCampo({ alinh: 'e' }, 'Alinhar à esquerda'); return true;
      case 'formatar.centro': mudarCampo({ alinh: 'c' }, 'Centralizar'); return true;
      case 'formatar.direita': mudarCampo({ alinh: 'd' }, 'Alinhar à direita'); return true;
      case 'organizar.kanban': setVista(vista === 'kanban' ? 'quadro' : 'kanban'); return true;
      case 'organizar.quadro': setVista('quadro'); return true;
      case 'organizar.raias': {
        if (vista === 'kanban') setVista('quadro');
        const v = viewRef.current;
        const rx = Math.round(-v.x / v.z + 20), ry = Math.round(-v.y / v.z + 20); aplicarQ(raiasPorEtiqueta(c, rx, ry, { idCurto: Q.idCurto, menorZ: Q.menorZ }) || Q.criarRaias(c, rx, ry), 'Raias por setor', 'criou raias'); /* v0.6.66 (N1): com etiquetas, uma raia por etiqueta, com os post-its dela */
        cx.avisar('Raias criadas. Toque duas vezes no nome para trocar o setor.', { ic: 'raias' });
        return true;
      }
      case 'organizar.frente': if (selValida.itens.length) aplicarQ(Q.mudancasFrente(c, selValida.itens), 'Trazer para a frente', 'ordem'); else avisoSelecione(); return true;
      case 'organizar.tras': if (selValida.itens.length) aplicarQ(Q.mudancasTras(c, selValida.itens), 'Mandar para trás', 'ordem'); else avisoSelecione(); return true;
      case 'organizar.temporizador': setTimer(!timer); return true;
      case 'exibir.zoom': setJanela('zoom'); return true; case 'exibir.fundo': setVista('quadro'); setJanela('fundo'); return true; case 'formatar.tituloPostit': if (umItem && umItem.tipo === 'postit') setJanela('titulo'); else avisoSelecione(); return true; case 'exibir.caixas': aplicarQ({ caixas: c.caixas === false }, c.caixas === false ? 'Mostrar caixinhas de feito' : 'Esconder caixinhas de feito'); return true;
      case 'exibir.ajustar': setVista('quadro'); setTimeout(ajustar, 0); return true;
      case 'exibir.minimapa': trocarQp('minimapa'); return true;
      case 'exibir.codigos': trocarQp('codigos'); return true;
      case 'revisao.ortografia':
        trocarQp('ortografia');
        cx.avisar(qp.ortografia ? 'Correção ortográfica desligada.' : 'Correção ortográfica ligada: o corretor do aparelho sublinha as palavras ao escrever.', { ic: 'ortografia' });
        return true;
      case 'arquivo.exportarPDF': case 'arquivo.compartilharCwork': case 'arquivo.exportarImagem': case 'arquivo.imprimir': /* v0.6.16: compartilhar = Ponte 1 */
        if ((id === 'arquivo.exportarPDF' || id === 'arquivo.imprimir') && vista !== 'kanban') { if (quadroVazio(c, vista)) cx.avisar('O quadro está vazio.', { ic: 'info' }); else setJanela('imprimir'); return true; } exportar({ 'arquivo.exportarPDF': 'pdf', 'arquivo.compartilharCwork': 'cwork', 'arquivo.exportarImagem': 'png', 'arquivo.imprimir': 'imprimir' }[id]); return true; /* v0.6.54: no quadro, PDF e Imprimir abrem a janela Imprimir e PDF */
      default: return false;
    }
  };

  const ligado = (id) => { const vq = valorLayoutQuadro(id, c, qp) ?? valorEstiloQuadro(id, c, selValida.itens) ?? valorArrumar(id, c, selValida.itens); if (vq !== undefined) return vq; /* v0.6.55 */
    const alvo = selValida.itens.map((i) => c.itens[i]).filter(COM_TEXTO);
    const todos = (f) => alvo.length > 0 && alvo.every(f);
    switch (id) {
      case 'organizar.kanban': return vista === 'kanban';
      case 'organizar.quadro': return vista === 'quadro';
      case 'exibir.minimapa': return qp.minimapa;
      case 'exibir.ferramentas': return qp.ferramentas;
      case 'exibir.assistente': return assistAberto;
      case 'exibir.codigos': return qp.codigos; case 'exibir.caixas': return c.caixas !== false;
      case 'revisao.ortografia': return qp.ortografia;
      case 'organizar.temporizador': return timer;
      case 'inserir.modelo': return janela === 'modelos';
      case 'editar.pincel': return !!(modo && modo.tipo === 'pincel');
      case 'inserir.seta': return !!(modo && modo.tipo === 'seta');
      case 'formatar.negrito': return todos((it) => it.fonte && it.fonte.n);
      case 'formatar.italico': return todos((it) => it.fonte && it.fonte.i);
      case 'formatar.sublinhado': return todos((it) => it.fonte && it.fonte.s);
      case 'formatar.esquerda': return todos((it) => (it.alinh || (it.tipo === 'texto' ? 'e' : 'c')) === 'e');
      case 'formatar.centro': return todos((it) => (it.alinh || (it.tipo === 'texto' ? 'e' : 'c')) === 'c');
      case 'formatar.direita': return todos((it) => it.alinh === 'd');
      default: return undefined;
    }
  };

  const maos = useRef({}); maos.current = { trata, ligado, guardar: () => guardarTexto(), irA: (id) => { const it = c.itens[id]; if (!it) return; setSel({ itens: [id], seta: null }); if (vista === 'kanban') { const e = document.querySelector('.kb-card[data-item="' + CSS.escape(id) + '"]'); if (e) e.scrollIntoView({ block: 'center', inline: 'center' }); } else mostrarItem(it); } }; /* v0.6.282 */
  useEffect(() => {
    cx.registrarEditor({ trata: (id) => maos.current.trata(id), ligado: (id) => maos.current.ligado(id), irA: (o) => maos.current.irA(o.item) });
    const solta = antesDeSair(arquivo.ficha.id, () => maos.current.guardar()); /* v0.6.26 (PL03): sair da página ou esconder o app no meio da edição passa o texto para o arquivo (o app guarda e recupera ao abrir); v0.6.229: o Voltar também */
    return () => { cx.registrarEditor(null); solta(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const contagemQ = useMemo(() => Q.contagem(c), [c]); /* v0.6.179 */
  /* v0.6.179 (0.8.4a): enquanto a tela anda (rolar, zoom, arrastar o fundo), o desenho do quadro vira uma camada só que só desliza;
     parado, ele é desenhado de novo, nítido */
  const mexendo = useRef(0), zoomando = useRef(0), zAntes = useRef(view.z); /* v0.6.235: data-zoom = o véu do zoom (quadro.css) */
  useEffect(() => { const el = areaRef.current; if (!el) return undefined; if (!el.dataset.mexendo) el.dataset.mexendo = '1'; /* atributo próprio (não a classe): mudar a classe acordava as animações da tela a cada passo */
    if (zAntes.current !== view.z) { zAntes.current = view.z; if (!el.dataset.zoom) el.dataset.zoom = '1'; }
    clearTimeout(mexendo.current); cancelAnimationFrame(zoomando.current); /* v0.6.235: a espera começa depois de o passo aparecer na tela (num quadro grande, o desenho demorava mais que a espera e a camada era desfeita e refeita a cada passo) */
    zoomando.current = requestAnimationFrame(() => { zoomando.current = requestAnimationFrame(() => { mexendo.current = setTimeout(() => { delete el.dataset.zoom; mexendo.current = setTimeout(() => { delete el.dataset.mexendo; }, 100); }, 120); }); }); return undefined;
  }, [view.x, view.y, view.z]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(mexendo.current); cancelAnimationFrame(zoomando.current); }, []);
  /* status no rodapé (e avisa o topo que o que está ligado mudou) */
  useEffect(() => {
    cx.setStatus({ ...contagemQ, sel: selValida.itens.length + (selValida.seta ? 1 : 0), zoom: vista === 'quadro' ? view.z : 0, vista, qp, modo: modo && modo.tipo });
  }, [c, selValida.itens.length, selValida.seta, view.z, vista, qp, modo]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- edição de texto ---------- */
  const comecarEdicao = (it) => {
    if (somenteLeitura && cx.travado && cx.chamarFaixa) cx.chamarFaixa();
    if (somenteLeitura) return;
    if (it.tipo === 'assinatura') { setSel({ itens: [it.id], seta: null }); setAsn({ id: it.id, inicial: { nome: it.texto, rub: it.rub } }); return; }
    if (it.tipo === 'grafico') { setSel({ itens: [it.id], seta: null }); graf.abrir(it); return; } /* v0.6.186 */
    if (!COM_TEXTO(it)) return;
    setSel({ itens: [it.id], seta: null });
    setEditando({ id: it.id, valor: it.texto || '' });
  };
  const guardarTexto = () => { if (editando && editando.seta) { const s = c.setas[editando.seta], v = editando.valor.trim().slice(0, 60); if (s && (s.rotulo || '') !== v) aplicarQ({ ['setas.' + s.id]: { ...s, rotulo: v } }, 'Texto da seta', 'editou texto'); return; } const e = editando, it = e && !e.seta && c.itens[e.id]; if (it && it.texto !== e.valor) aplicarQ(Q.mudancasCampo(c, [it.id], { texto: e.valor.slice(0, 2000) }), 'Editar texto', 'editou texto', { juntar: criouRef.current === it.id, criou: criouRef.current }); };
  const terminarEdicao = (salvar) => {
    const e = editando;
    setEditando(null);
    if (!salvar || !e) return;
    if (e.seta) {
      const s = c.setas[e.seta];
      if (s && (s.rotulo || '') !== e.valor.trim()) aplicarQ({ ['setas.' + s.id]: { ...s, rotulo: e.valor.trim().slice(0, 60) } }, 'Texto da seta', 'editou texto');
      return;
    }
    const it = c.itens[e.id];
    if (it && it.texto !== e.valor) aplicarQ(Q.mudancasCampo(c, [it.id], { texto: e.valor.slice(0, 2000) }), 'Editar texto', 'editou texto', { juntar: criouRef.current === it.id });
  };

  const { aoBaixar, aoMover, aoSoltar, aoDuploClique } = criarGestos({ aplicarQ, areaRef, arrasto, c, cd, comecarEdicao, descidas, editando, espaco, gesto, ligar, modo, paraMundo, proximo, selValida, setArrasto, setEditando, setModo, setSel, setView, somenteLeitura, toques, viewRef }); /* v0.6.102: toque e mouse em gestosQuadro.js */

  usarRodaETeclado({ aplicarQ, area, areaRef, c, centroVisivel, colarClip, comecarEdicao, copiar, cx, duplicar, escolherImagem, espaco, excluir, janela, mostrarItem, proximo, selValida, setEditando, setModo, setSel, setView, somenteLeitura, trata, umItem, vista, zoomEm }); /* v0.6.102: roda do mouse e teclado em tecladoQuadro.js */
  /* celular: faixa de baixo com "Editar" e as cores, só quando o que está escolhido tem cor */
  const itensSel = selValida.itens.map((id) => c.itens[id]).filter(Boolean);
  const faixaCores = cx.cel && vista === 'quadro' && !somenteLeitura && !arrasto && !editando && !modo && itensSel.length > 0 && itensSel.some(COM_COR);
  usarItemVisivel(cx.cel && vista === 'quadro', areaRef, selValida.itens, !arrasto && !editando, setView); /* v0.6.32 (PL10) */

  const barra = barraDaSelecao({ aplicarQ, area, arrasto, c, comecarEdicao, cv, cx, duplicar, editando, excluir, faixaCores, modo, mostrarItem, mudarSeta, pedirComentario, proximo, selValida, setEditando, setJanela, setModo, setSel, somenteLeitura, trata, view, vista }); /* v0.6.102: barra da seleção em barraQuadro.jsx */
  const secaoPainel = painelDoQuadro({ aplicarQ, c, hoje, mudarCampo, mudarLegenda, mudarSeta, mudarTarefa, pedirComentario, pedirLink, pendencias, selValida, somenteLeitura, umItem }); /* v0.6.102: painel lateral em painelQuadro.jsx */
  const zi = (it, i) => (Q.ehFundo(it) ? 1 + i : 100 + i);
  const ligando = arrasto && arrasto.tipo === 'ligar' ? { de: arrasto.de, p: arrasto.p } : null;
  const retArea = arrasto && arrasto.tipo === 'area' ? normalizarRet(arrasto.a, arrasto.b) : null;
  const vazio = useMemo(() => Q.listaItens(c).length === 0, [c]);
  const recConta = useMemo(() => escondidos(c).conta, [c]), gruposSel = useMemo(() => gruposEscolhidos(cv, selValida.itens), [cv, selValida.itens]); /* v0.6.181 */ /* v0.6.179: não refaz a lista de mil itens a cada passo do rolar */
  const marcarRef = useRef(null); marcarRef.current = (id, v) => aplicarQ(mudancasFeito(c, id, v), v ? 'Marcar como feito' : 'Desmarcar feito');
  const marcarEstavel = useCallback((id, v) => marcarRef.current(id, v), []); /* v0.6.179: a mesma função sempre (o post-it não se redesenha à toa) */
  /* v0.6.179 (0.8.4a): a lista de itens só é montada de novo quando algo dela muda (rolar e zoom não refazem os mil post-its) */
  const alvoLigar = arrasto && arrasto.tipo === 'ligar' ? arrasto.alvo : null, editId = editando && editando.id && !editando.seta ? editando.id : null;
  const itensJsx = useMemo(() => ordenados.map((it, i) => (
              <ItemView key={it.id} it={it} zi={zi(it, i)} sel={selValida.itens.includes(it.id) || (alvoLigar === it.id)} codigos={qp.codigos} escondeTexto={editId === it.id} tarefa={it.tipo === 'postit' ? resumoTarefa(cv, it, hoje) : null} caixa={it.tipo === 'postit' && mostraCaixas(c)} feito={it.tipo === 'postit' && estaFeito(c, it)} aoMarcar={somenteLeitura ? null : marcarEstavel} aoComentario={abrirCom} aoSairComentario={sairCom} gq={graf.gq(it)} />
            )), [ordenados, selValida.itens, alvoLigar, qp.codigos, editId, cv, hoje, c, somenteLeitura]); // eslint-disable-line react-hooks/exhaustive-deps
  const { lotes, refDe, pronto, quais } = usarLotes({ ordenados, base: (id) => c.itens[id], escolhidos: selValida.itens, view, areaRef, ativo: vista !== 'kanban' }); /* v0.6.264: com muitos itens, só os lotes perto da tela são desenhados */
  const itensNaTela = useMemo(() => (lotes ? lotes.map((l) => <div key={l.k} ref={refDe(l.k)} style={{ display: 'contents' }} data-lote={l.k}>{pronto(l.k) && l.itens.map(([, i]) => itensJsx[i])}</div>) : itensJsx), [lotes, itensJsx, quais]); // eslint-disable-line react-hooks/exhaustive-deps
  const editItem = editando && editando.id ? cv.itens[editando.id] : null;
  /* nas formas, o texto de quem escreve fica no meio da caixa (como na forma desenhada) */
  const taRef = useRef(null);
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta || !editItem || !['inicio', 'processo', 'dados', 'decisao'].includes(editItem.tipo)) return;
    const h = editItem.h;
    ta.style.paddingTop = '0px'; ta.style.paddingBottom = '0px'; ta.style.height = '0px';
    const t = ta.scrollHeight;
    ta.style.height = h + 'px';
    const p = Math.max(6, Math.floor((h - 4 - t) / 2));
    ta.style.paddingTop = p + 'px'; ta.style.paddingBottom = '6px';
  }, [editItem && editItem.id, editando && editando.valor]);
  const editSeta = editando && editando.seta ? c.setas[editando.seta] : null;

  return (
    <div className={'sup sup-postits qd' + (somenteLeitura ? ' leitura' : '')} data-vista={vista}>
      <input ref={imgRef} type="file" accept="image/*" hidden onChange={(ev) => { escolherImagem(ev.target.files[0]); ev.target.value = ''; }} />
      <input ref={vqRef} type="file" accept=".vquadro,application/json" hidden data-importar-quadro onChange={async (ev) => { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; try { const r = lerArquivoQuadro(await f.text()); await cx.criarCom('postits', r.nome, r.conteudo, r.imagensFora ? `"{nome}" importado. ${r.imagensFora} imagem(ns) de fora do arquivo ficaram de fora.` : '"{nome}" importado do arquivo .vquadro.'); } catch (e) { cx.avisar(e.message || 'Não deu para importar o quadro.', { ic: 'aviso' }); } }} />
      <div className="qd-vistas" role="tablist" aria-label="Visão do quadro">
        <button type="button" role="tab" aria-selected={vista === 'quadro'} className={vista === 'quadro' ? 'on' : ''} onClick={() => setVista('quadro')}><Icone n="quadro" />Quadro</button>
        <button type="button" role="tab" aria-selected={vista === 'kanban'} className={vista === 'kanban' ? 'on' : ''} onClick={() => setVista('kanban')}><Icone n="kanban" />Kanban</button>
        {vista === 'kanban' && !somenteLeitura && <button type="button" className="qd-gut" data-cmd="organizar.ordenarGut" title="Ordenar cada coluna pela nota GUT (maior primeiro)" onClick={() => trata('organizar.ordenarGut')}><Icone n="classificar" />GUT</button>}
      </div>
      {somenteLeitura && <div className="qd-modo leitura"><Icone n="ver" />{cx.travado && cx.travado.motivo === 'conflito' ? 'Em espera: escolha no aviso do topo o que fazer.' : cx.travado && cx.travado.motivo === 'lancado' ? 'Registro lançado: só para ler' : cx.travado ? 'Só para ver' : 'Só leitura: seu perfil de teste não edita o quadro.'}</div>}

      {vista === 'kanban' ? (
        <KanbanVista c={c} aplicarQ={aplicarQ} somenteLeitura={somenteLeitura} sel={selValida} setSel={setSel} cx={cx} codigos={qp.codigos} hoje={hoje} ficha={ficha} />
      ) : (
        <div className={'qd-area' + (modo ? ' modo-' + modo.tipo : '') + (fundoValido(c.fundo).cor !== 'padrao' ? ' com-cor' : '')} ref={areaRef} data-fundo={fundoValido(c.fundo).tipo}
          style={estiloDoFundo(c.fundo, view)}
          onPointerDown={aoBaixar} onPointerMove={aoMover} onPointerUp={aoSoltar} onPointerCancel={aoSoltar} onDoubleClick={aoDuploClique}
          role="application" tabIndex={0} aria-label={'Quadro ' + ficha.nome} aria-description="Seta: escolhe o primeiro item. Alt com seta: vai ao item vizinho. Enter: escreve no item. Seta: move o item escolhido. Tab: cria o próximo item ligado. Esc: solta.">
          <div className="qd-mundo" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}>
            {itensNaTela}
            <CamadaSetas c={cv} selSeta={selValida.seta} ligando={ligando} editandoSeta={editSeta && editSeta.id} /><CamadaQuebras c={c} mostrar={vista === 'quadro' && qp.quebras !== false} />
            {[...recConta.entries()].map(([id, n]) => cv.itens[id] && ( /* v0.6.181: o ramo recolhido: "+N" ao lado do cartão; o clique abre */
              <button key={'rec' + id} type="button" className="qd-rec" data-recolhido={id} title={`Abrir o ramo (${n} ${n === 1 ? 'cartão escondido' : 'cartões escondidos'})`} aria-label={`Abrir o ramo: ${n} escondidos`} disabled={somenteLeitura}
                style={{ left: cv.itens[id].x + cv.itens[id].w - 4, top: cv.itens[id].y + cv.itens[id].h / 2 - 11 }} onPointerDown={(ev) => ev.stopPropagation()}
                onClick={() => { const r = mudancasRecolher(c, [id], false); if (r.mud) aplicarQ(r.mud, 'Abrir ramo', 'formatou'); }}>+{n}</button>
            ))}
            {gruposSel.map((g) => { const its = g.ids.map((i) => cv.itens[i]).filter(Boolean); if (!its.length) return null; const x = Math.min(...its.map((i) => i.x)), y = Math.min(...its.map((i) => i.y)), x2 = Math.max(...its.map((i) => i.x + i.w)), y2 = Math.max(...its.map((i) => i.y + i.h));
              return <div key={'grp' + g.grp} className="qd-grupo" data-grupo={g.grp} aria-hidden="true" style={{ left: x - 8, top: y - 8, width: x2 - x + 16, height: y2 - y + 16 }} />; })}
            {!somenteLeitura && umItem && !arrasto && !editando && !modo && cv.itens[umItem.id] && (
              <>
                {LIGAVEL(umItem) && <PontosLigacao it={cv.itens[umItem.id]} />}
                {umItem.tipo !== 'legenda' && !umItem.trava && <Alca it={cv.itens[umItem.id]} />}
              </>
            )}
            {retArea && <div className="qd-ret" style={{ left: retArea.x, top: retArea.y, width: retArea.w, height: retArea.h }} />}
            {arrasto && arrasto.guias && arrasto.guias.map((gu, i) => (
              <div key={i} className={'qd-guia ' + (gu.h ? 'v' : 'h')} style={gu.h ? { left: gu.x, top: gu.y, height: gu.h } : { left: gu.x, top: gu.y, width: gu.w }} />
            ))}
            {editItem && (
              <textarea ref={taRef} className={'qd-edita qd-edita-' + editItem.tipo} autoFocus spellCheck={qp.ortografia} lang="pt-BR" value={editando.valor} aria-label="Texto do item"
                style={editItem.tipo === 'raia'
                  ? { left: editItem.x + 50, top: editItem.y + 6, width: Math.min(320, editItem.w - 60), height: 40 }
                  : editItem.tipo === 'pagina'
                    ? { left: editItem.x + 12, top: editItem.y + 2, width: Math.min(420, editItem.w - 24), height: 30, textAlign: 'center' }
                  : { left: editItem.x, top: editItem.y, width: editItem.w, height: editItem.h, textAlign: { e: 'left', d: 'right', c: 'center' }[editItem.alinh || (editItem.tipo === 'texto' ? 'e' : 'c')], background: editItem.tipo === 'postit' ? Q.COR[editItem.cor] : undefined }}
                onChange={(ev) => setEditando({ ...editando, valor: ev.target.value })}
                onPointerDown={(ev) => ev.stopPropagation()}
                onKeyDown={(ev) => {
                  if (ev.key === 'Escape') { ev.stopPropagation(); terminarEdicao(true); } /* v0.6.26 (D15): o Esc guarda o texto; o Ctrl+Z desfaz */
                  if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); terminarEdicao(true); }
                  if (ev.key === 'Tab') { ev.preventDefault(); terminarEdicao(true); proximo(editItem.id, ev.shiftKey ? 'b' : 'r'); }
                }}
                onBlur={() => terminarEdicao(true)} />
            )}
            {editSeta && (() => {
              const a = c.itens[editSeta.de.id], b = c.itens[editSeta.para.id];
              const m = { x: (a.x + a.w / 2 + b.x + b.w / 2) / 2, y: (a.y + a.h / 2 + b.y + b.h / 2) / 2 };
              return (
                <input className="qd-edita-seta" autoFocus value={editando.valor} maxLength={60} aria-label="Texto da seta" placeholder="Ex.: Sim"
                  style={{ left: m.x - 80, top: m.y - 16 }} onChange={(ev) => setEditando({ ...editando, valor: ev.target.value })}
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === 'Escape') { if (ev.key === 'Escape') ev.stopPropagation(); terminarEdicao(true); } }}
                  onBlur={() => terminarEdicao(true)} />
              );
            })()}
          </div>

          {barra}

          {!cx.cel && !somenteLeitura && qp.ferramentas && <Ferramentas aoUsar={(id) => trata(id)} ligada={ligado} aoFechar={() => trocarQp('ferramentas')} />}
          {faixaCores && (
            <CoresCelular cor={(itensSel.find(COM_COR) || {}).cor}
              aoCor={(id) => mudarCampo({ cor: id }, 'Cor', selValida.itens.filter((i) => COM_COR(c.itens[i])))}
              aoEditar={itensSel.length === 1 && (COM_TEXTO(itensSel[0]) || itensSel[0].tipo === 'assinatura' || itensSel[0].tipo === 'grafico') ? () => comecarEdicao(itensSel[0]) : null} />
          )}

          {cx.cel && editando && !somenteLeitura && (
            <div className="qd-ok-cel card" role="group" aria-label="Terminar de escrever" onPointerDown={(ev) => ev.stopPropagation()} onMouseDown={(ev) => ev.preventDefault()}>
              <button type="button" className="btn sm" data-ok="cancelar" onClick={() => terminarEdicao(false)}>Cancelar</button>
              <button type="button" className="btn sm primary" data-ok="ok" onClick={() => terminarEdicao(true)}>OK</button>
            </div>
          )}

          {modo && (
            <div className="qd-modo" role="status">
              <Icone n={modo.tipo === 'seta' ? 'seta' : 'pincel'} />
              <span>{modo.tipo === 'seta' ? (modo.de ? `Agora toque no destino da seta (saindo de ${c.itens[modo.de] ? c.itens[modo.de].cod || NOME_TIPO(c.itens[modo.de]) : ''}).` : 'Toque no item de onde a seta sai.') : 'Toque no item que vai receber a formatação.'}</span>
              <button type="button" className="btn sm" onClick={() => setModo(null)}>Cancelar</button>
            </div>
          )}

          {vazio && !somenteLeitura && (
            <div className="qd-vazio card">
              <span title="Dois toques no quadro também criam um post-it">Comece por:</span>
              <div className="chips">
                <button type="button" className="chipb" onClick={() => inserir('postit')}><Icone n="postit" />Post-it</button>
                <button type="button" className="chipb" onClick={() => inserir('inicio', { texto: 'Início' })}><Icone n="inicio" />Fluxograma</button>
                <button type="button" className="chipb" onClick={() => setVista('kanban')}><Icone n="kanban" />Kanban</button>
                <button type="button" className="chipb" data-cmd="inserir.modelo" onClick={() => setJanela('modelos')}><Icone n="modelo" />Modelos</button>
              </div>
            </div>
          )}

          <div className="qd-zoom card" role="group" aria-label="Zoom">
            <button type="button" className="rbi" title="Diminuir" aria-label="Diminuir o zoom" onClick={() => zoomEm(1 / 1.2)}><Icone n="menos" /></button>
            <button type="button" className="qd-pct" title="Voltar a 100%" onClick={() => zoomEm(1 / view.z)}>{Math.round(view.z * 100)}%</button>
            <button type="button" className="rbi" title="Aumentar" aria-label="Aumentar o zoom" onClick={() => zoomEm(1.2)}><Icone n="maiszoom" /></button>
            <button type="button" className="rbi" title="Ajustar à tela" aria-label="Ajustar à tela" onClick={ajustar}><Icone n="ajustar" /></button>
            <button type="button" className={'rbi' + (qp.minimapa ? ' on' : '')} title="Minimapa" aria-label="Minimapa" aria-pressed={qp.minimapa} onClick={() => trocarQp('minimapa')}><Icone n="mapa" /></button>
          </div>
          {qp.minimapa && <Minimapa itens={ordenados} view={view} area={area} aoIr={irPara} />}
        </div>
      )}

      <Assistente alvo={cx.cel ? null : cx.alvoRodape} lista={pendencias} aberto={assistAberto} aoAlternar={() => setAssistAberto(!assistAberto)} aoIr={irParaPendencia}
        folga={cx.cel ? undefined : vista === 'kanban' ? 14 : qp.minimapa ? 150 : 10} />
      {timer && <Temporizador fechar={() => setTimer(false)} avisar={cx.avisar} />}
      <PortalPainel alvo={cx.alvoPainel}>{secaoPainel}</PortalPainel>

      {janela === 'cores' && <JanelaCores titulo="Cor" aoEscolher={(id) => mudarCampo({ cor: id }, 'Cor', selValida.itens.filter((i) => COM_COR(c.itens[i])))} aoFechar={() => setJanela(null)} />}
      {janela === 'corFonte' && <JanelaCores titulo="Cor da fonte" fonte aoEscolher={(hex) => {
        const mud = {};
        for (const id of selValida.itens) { const it = c.itens[id]; if (COM_TEXTO(it)) mud['itens.' + id] = { ...it, fonte: { ...(it.fonte || {}), cor: hex === '#1f2328' ? undefined : hex } }; }
        aplicarQ(mud, 'Cor da fonte', 'formatou');
      }} aoFechar={() => setJanela(null)} />}
      {graf.janela}{/* v0.6.186 */}
      {asn && <JanelaAssinatura inicial={asn.inicial} titulo={asn.id ? 'Editar assinatura' : 'Nova assinatura'} confirmar={asn.id ? 'Salvar' : 'Inserir'} aoConfirmar={confirmarAssinatura} aoFechar={() => setAsn(null)} />}
      {janela === 'modelos' && <JanelaModelos aoEscolher={usarModelo} aoFechar={() => setJanela(null)} />}
      {janela === 'formas' && <JanelaFormas aoEscolher={(t) => inserir(t, t === 'inicio' ? { texto: 'Início' } : {})} aoFechar={() => setJanela(null)} />}
      {janela === 'localizar' && (
        <JanelaLocalizar aoFechar={() => setJanela(null)}
          achar={(q) => {
            const ids = Q.localizar(c, q);
            if (!ids.length) return `Nada encontrado para "${q}".`;
            if (vista === 'kanban' && ids.some((id) => document.querySelector('.kb-card[data-item="' + CSS.escape(id) + '"]'))) { const no = ids.filter((id) => document.querySelector('.kb-card[data-item="' + CSS.escape(id) + '"]')); maos.current.irA(no[0]); setSel({ itens: no, seta: null }); return `${no.length} ${no.length === 1 ? 'cartão encontrado e marcado' : 'cartões encontrados e marcados'} no Kanban.`; } /* v0.6.285 (Grok 253.5): no Kanban, vai ao cartão sem trocar de tela */
            setVista('quadro');
            setSel({ itens: ids, seta: null });
            const lim = limites(ids.map((id) => c.itens[id]));
            if (lim && areaRef.current) setView(enquadrar(lim, areaRef.current.clientWidth, areaRef.current.clientHeight, 80, Z_MIN, 1.2));
            return `${ids.length} ${ids.length === 1 ? 'item encontrado e marcado' : 'itens encontrados e marcados'} no quadro.`;
          }}
          substituir={(q, novo) => {
            if (somenteLeitura) return 'Seu perfil não permite esta ação.';
            const r = Q.substituirTudo(c, q, novo);
            if (!r.total) return `Nada encontrado para "${q}".`;
            aplicarQ(r.mudancas, 'Substituir', 'substituiu');
            return `${r.total} ${r.total === 1 ? 'troca feita' : 'trocas feitas'}. Dá para desfazer com Ctrl+Z.`;
          }} />
      )}
      {comVer && c.itens[comVer.id] && c.itens[comVer.id].nota && <CartaoComentario key={comVer.id} it={c.itens[comVer.id]} ret={comVer.ret} fixo={comVer.fixo} somenteLeitura={somenteLeitura} aoEntrar={() => clearTimeout(comTimer.current)} aoSair={sairCom} aoFechar={() => setComVer(null)} aoResponder={(t, a) => { const m = respostaNova(c.itens[comVer.id], t, a); if (m && aplicarQ(Q.mudancasCampo(c, [comVer.id], m), 'Responder comentário', 'formatou')) avisarConversa({ ...c.itens[comVer.id], ...m }, t); }} aoEditar={() => { const it = c.itens[comVer.id]; setComVer(null); pedirComentarioDo(cx, it, NOME_TIPO(it), (campos, rot) => aplicarQ(Q.mudancasCampo(c, [it.id], campos), rot, 'formatou')); }} aoExcluir={() => { aplicarQ(Q.mudancasCampo(c, [comVer.id], { nota: undefined, notaA: undefined, notaAi: undefined, notaR: undefined }), 'Excluir comentário', 'formatou'); setComVer(null); }} />}{janela === 'imprimir' && <JanelaImprimirQuadro c={cSemRec} nome={ficha.nome} escolhidos={selValida.itens} codigos={qp.codigos} somenteLeitura={somenteLeitura} aoFechar={() => setJanela(null)} aoSalvar={(imp) => aplicarQ({ impressao: ehImpQPadrao(imp) ? null : imp }, 'Configurar página')} aoPdf={async (imp) => { cx.avisar('Gerando o PDF…', { ic: 'pdf' }); await exportarPdf(cSemRec, ficha.nome, { vista, codigos: qp.codigos, demo: cx.demo, imp, escolhidos: selValida.itens }); cx.avisar(`PDF pronto: ${ficha.nome}.pdf`, { ic: 'pdf' }); }} aoImprimir={(imp) => imprimir(c, ficha.nome, { vista, codigos: qp.codigos, demo: cx.demo, imp, escolhidos: selValida.itens })} />}{janela === 'titulo' && umItem && umItem.tipo === 'postit' && <JanelaTitulo it={umItem} aoFechar={() => setJanela(null)} aoAplicar={(t) => aplicarQ(mudancasTitulo(c, [umItem.id], t), t ? 'Título' : 'Tirar título')} />}{janela === 'fundo' && <JanelaFundo fundo={c.fundo} somenteLeitura={somenteLeitura} aoFechar={() => setJanela(null)} aoAplicar={(f) => aplicarQ({ fundo: f }, 'Fundo do quadro')} />}{janela === 'zoom' && (
        <Janela titulo="Zoom" icone="maiszoom" aoFechar={() => setJanela(null)}>
          <div className="janela-c">
            <div className="chips">
              {[50, 75, 100, 125, 150, 200].map((p) => <button key={p} type="button" className={'chipb' + (Math.round(view.z * 100) === p ? ' on' : '')} onClick={() => { zoomEm(p / 100 / view.z); setJanela(null); }}>{p}%</button>)}
              <button type="button" className="chipb" onClick={() => { setVista('quadro'); setTimeout(ajustar, 0); setJanela(null); }}><Icone n="ajustar" />Ajustar à tela</button>
            </div>
            <p className="qd-dica">No computador: Ctrl + roda do mouse. No celular: dois dedos.</p>
          </div>
        </Janela>
      )}
    </div>
  );
}
