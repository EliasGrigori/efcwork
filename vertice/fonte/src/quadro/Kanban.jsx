/* EFCdocs — visão Kanban do quadro: os mesmos post-its, organizados em colunas.
   Arrastar um cartão muda a coluna (e a ordem); o post-it continua no mesmo lugar no quadro livre.
   v0.6.20 (parte 4): desenho novo. O cartão é o próprio post-it (papel da cor que a pessoa escolheu, sem faixa de lado);
   em cima, o andamento do quadro; cada coluna mostra quanto do quadro está nela; ao mover, os cartões deslizam até o lugar. */
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { EM_BLOCOS, GAP, emBlocos, itensParaMedir } from './kanbanBlocos.js'; /* v0.6.271: milhares de cartões */
import { criarArrastoKanban } from './kanbanArrasto.js'; /* v0.6.64: arrastar com fluidez (F1 a F7) */
import { Mov } from '../ui/fluidez.js';
import { vencida, concluida } from './tarefa.js';
import { Icone } from '../ui/comum.jsx';
import { resumoTarefa } from './tarefa.js';
import { falaDoItem, teclaNoCartao } from './tecladoItens.js'; import { anunciar } from '../ui/acessivel.js'; /* v0.6.281 */
import { AVISO_TRAVADO } from './arrumar.js'; /* v0.6.61 */
import { COR, porColuna, mudancasMoverKanban, adicionarColuna, renomearColuna, removerColuna, moverColuna, novoItem, vagaKanban, mudancasCampo, mudancasExcluir } from './modelo.js';
import { tituloDe } from './postit.js'; /* v0.6.51: título do post-it no cartão */
import { texturaDo, estiloTextura, pecasTextura } from './texturas.js'; /* v0.6.65 (V3): a textura do Quadro no cartão */
import { familiaDo, escalaDo, garantirFonte } from './fontesQ.js'; /* v0.6.65 (V3): a letra do Quadro no cartão */
import { antesDeSair } from '../nucleo/voltar.js'; /* v0.6.229 */ import { validarNome } from '../nucleo/modelo.js';
import { GavetaComentarios, totalComentarios } from './comentariosKanban.jsx'; /* v0.6.67 (N2) */
import { cartaoDaRota, tirarCartaoDaRota } from '../ponte/conversa.js'; /* v0.6.85 */
import { etiquetasDe, etiquetaDo, contagemEtiquetas, passaNoFiltro, resumoFiltro, indiceNaColuna, SEM } from './etiquetas.js'; /* v0.6.66 (N1) */
import { segurarPara, ligarTrava } from '../nucleo/segurar.js'; /* v0.6.275 */
import { fluxoLigado, atividadesDoFluxo, mudancasLigarFluxo, linhasAndamento } from './fluxoKanban.js'; /* v0.6.68 (R44) */

/** onde cada cartão está na tela, contando a rolagem: Map id → { k (.kb-item), x, y, w, h } */
const lugaresDe = (el) => { const m = new Map(), sx = el.scrollLeft, sy = el.scrollTop; for (const k of itensParaMedir(el)) { if (!k.classList.contains('kb-item')) continue; const r = k.getBoundingClientRect(); m.set(k.firstElementChild.dataset.item, { k, x: r.left + sx, y: r.top + sy, w: r.width, h: r.height }); } return m; };
const focarCartao = (id) => requestAnimationFrame(() => { const e = document.querySelector('.kb-card[data-item="' + CSS.escape(id) + '"]'); if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }); /* v0.6.281 */
const NIVEL = { alta: 3, media: 2, baixa: 1 };

/** v0.6.65 (V2): o rodapé do cartão só com o que existe: quem responde (ícone de pessoa e nome), o prazo, o GUT e os comentários.
    Saíram o "Sem responsável", o "Sem prazo" e a bolinha de iniciais (regra da auditoria visual). */
function PeCartao({ t, coments, aoComentar }) {
  const resp = t && t.resp, prazo = t && t.prazo, gut = t && t.gut > 0;
  if (!resp && !prazo && !gut && !coments) return null;
  return (
    <div className="kb-pe">
      {resp && <span className="kb-resp" title={'Responsável: ' + t.resp}><Icone n="usuario" /><span>{t.resp}</span></span>}
      {prazo && <span className={'efl-pilula ' + (t.vencida ? 'cr' : t.concluida ? 'ok' : '')}>{t.vencida ? 'Vencido ' + t.prazo : t.prazo}</span>}
      {gut && (
        <span className={'kb-gut n' + (NIVEL[t.nivel] || 0)} title={'Nota GUT ' + t.gut + ' · prioridade ' + t.nivel}>
          <svg viewBox="0 0 14 12" aria-hidden="true"><rect x="0" y="7" width="3" height="5" rx="1" /><rect x="5.5" y="4" width="3" height="8" rx="1" /><rect x="11" y="0" width="3" height="12" rx="1" /></svg>GUT {t.gut}
        </span>
      )}
      {coments > 0 && <button type="button" className="kb-coments" data-kb-coments title={coments === 1 ? 'Ver o comentário' : `Ver os ${coments} comentários`} aria-label={coments === 1 ? '1 comentário' : coments + ' comentários'}
        onPointerDown={(ev) => ev.stopPropagation()} onClick={(ev) => { ev.stopPropagation(); aoComentar(); }}><Icone n="comentario" />{coments}</button>} {/* v0.6.67 (N2): um toque abre a gaveta */}
    </div>
  );
}

/** v0.6.65 (V1): o nome do quadro em cima das colunas; um clique muda, como o nome na barra de cima. */
function NomeQuadro({ ficha, cx }) {
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(ficha ? ficha.nome : '');
  const [erro, setErro] = useState('');
  useEffect(() => { if (ficha) setNome(ficha.nome); }, [ficha && ficha.nome]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ficha) return null;
  const bloq = cx.bloqueado('arquivo.renomear');
  if (!editando) return <button type="button" className="kb-titulo" data-kb-titulo title={bloq || 'Clique para renomear o quadro'} disabled={!!bloq} onClick={() => setEditando(true)}>{ficha.nome}</button>;
  const terminar = (salvar) => {
    if (salvar) { const e = validarNome(nome); if (e) { setErro(e); return; } if (nome.trim() !== ficha.nome) cx.renomear(nome.trim()); }
    setEditando(false); setErro(''); setNome(ficha.nome);
  };
  return (
    <span className="kb-titulo-ed">
      <input className="kb-titulo" aria-label="Nome do quadro" autoFocus value={nome} maxLength={120}
        onChange={(ev) => { setNome(ev.target.value); setErro(''); }}
        onKeyDown={(ev) => { if (ev.key === 'Enter') terminar(true); if (ev.key === 'Escape') { ev.stopPropagation(); terminar(false); } }}
        onBlur={() => terminar(true)} />
      {erro && <span className="erro-t" role="alert">{erro}</span>}
    </span>
  );
}

/** v0.6.66 (N1): filtro único recolhível (botão com o resumo; o painel lista as etiquetas com a contagem). Não é guardado no arquivo. */
function FiltroEtiquetas({ c, todos, escondidas, setEscondidas }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (ev) => { if (ref.current && !ref.current.contains(ev.target)) setAberto(false); };
    const esc = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); setAberto(false); } };
    document.addEventListener('pointerdown', fora, true); window.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', fora, true); window.removeEventListener('keydown', esc, true); };
  }, [aberto]);
  const n = contagemEtiquetas(todos), lista = [...etiquetasDe(c), { id: SEM, nome: 'Sem etiqueta', cor: null }];
  const trocar = (id) => { const s2 = new Set(escondidas); if (s2.has(id)) s2.delete(id); else s2.add(id); setEscondidas(s2); };
  const ativo = escondidas.size > 0;
  return (
    <span className="kb-filtro" ref={ref}>
      <button type="button" className={'btn kb-filtro-b' + (ativo ? ' on' : '')} data-kb-filtro aria-label={"Filtro: " + resumoFiltro(c, escondidas)} aria-expanded={aberto} onClick={() => setAberto(!aberto)}><Icone n="filtro" /><span>{resumoFiltro(c, escondidas)}</span></button>
      {aberto && (
        <div className="filtro-p kb-filtro-p card" role="group" aria-label="Filtrar por etiqueta">
          {lista.map((e) => (
            <label key={e.id || 'sem'} className="kb-filtro-op">
              <input type="checkbox" checked={!escondidas.has(e.id)} onChange={() => trocar(e.id)} data-kb-filtro-op={e.id || 'sem'} />
              <i className="kb-eti-ponto" style={{ background: e.cor || 'transparent', borderColor: e.cor ? 'transparent' : undefined }} aria-hidden="true" />
              <span>{e.nome}</span><small>{n[e.id] || 0}</small>
            </label>
          ))}
          {ativo && <button type="button" className="kb-filtro-limpar" onClick={() => setEscondidas(new Set())}>Mostrar todas</button>}
        </div>
      )}
    </span>
  );
}

/** v0.6.65 (V3): a textura e a letra escolhidas no Quadro também no cartão (o tamanho do cartão é o do Kanban). */
function papelDoCartao(it) {
  const cor = COR[it.cor] || COR.amarelo, tex = texturaDo(it) || 'liso', medida = { ...it, w: 260, h: 96 };
  const style = { '--kb-cor': cor, backgroundColor: cor, ...estiloTextura(medida, cor, escalaDo(it)) };
  if (familiaDo(it)) garantirFonte(familiaDo(it));
  return { tex, style, pecas: pecasTextura(medida, cor), letra: familiaDo(it) ? { fontFamily: `"${familiaDo(it)}", var(--f, sans-serif)`, fontSize: +(15 * escalaDo(it)).toFixed(2) } : null };
}

/** Um cartão. v0.6.245: só é refeito quando muda alguma coisa que ele mostra (com mil cartões, mover um refazia todos). A.current = as ações de agora. */
const mesmo = (a, b) => a === b || (!!a && !!b && typeof a === 'object' && typeof b === 'object' && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]));
/** v0.6.253: com muitos cartões, os que estão fora da tela não são desenhados (content-visibility, kanban.css); a altura de quem ainda não apareceu é estimada pelo texto */
const MUITOS = 150, alturaDe = (it, resumo) => 34 + 21 * Math.max(1, String(it.texto || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 37)), 0)) + (tituloDe(it) ? 24 : 0) + (resumo && (resumo.resp || resumo.prazo || resumo.gut > 0) ? 30 : 0);
const Cartao = memo(function Cartao({ it, muitos, eti, resumo, escolhido, primeiro, coluna, valor, codigos, somenteLeitura, A }) {
  const papel = papelDoCartao(it);
  return (
    <div className="kb-item" style={muitos ? { containIntrinsicSize: `auto ${alturaDe(it, resumo)}px` } : undefined}>
      <article className={'kb-card qi-tex-' + papel.tex + (eti ? ' kb-com-eti' : '') + (it.tipo === 'processo' ? ' kb-ativ' : '') + (escolhido ? ' sel' : '') + (somenteLeitura || it.trava ? '' : ' kb-solto')}
        data-item={it.id} data-tipo={it.tipo} style={papel.style} tabIndex={escolhido || primeiro ? 0 : -1} aria-label={falaDoItem(it, null) + ', coluna ' + coluna} onFocus={(ev) => { if (ev.target === ev.currentTarget && !escolhido) A.current.escolher(it.id); }} onKeyDown={(ev) => A.current.tecla(ev, it)} /* v0.6.281 */
        onPointerDown={(ev) => A.current.baixo(ev, it)}
        onDoubleClick={() => { if (!somenteLeitura) A.current.setEditando({ id: it.id, valor: it.texto }); }}>
        {papel.pecas.map((pc, i) => <span key={'p' + i} className={pc.cls} aria-hidden="true" style={pc.style} />)}
        {!somenteLeitura && (it.trava ? <span className="kb-trava" title="Travado" aria-label="Travado" data-trava={it.id}><Icone n="cadeado" /></span> : <span className="kb-alca" title="Arraste para outra coluna" aria-hidden="true"><Icone n="mao" /></span>)}
        {!somenteLeitura && !it.trava && escolhido && valor == null && (
          <button type="button" className="kb-lixo" title={it.tipo === 'processo' ? 'Excluir a atividade (sai também do fluxo)' : 'Excluir o post-it'} aria-label={(it.tipo === 'processo' ? 'Excluir a atividade ' : 'Excluir o post-it ') + (it.cod || '')} data-kb-excluir={it.id}
            onPointerDown={(ev) => ev.stopPropagation()} onClick={(ev) => { ev.stopPropagation(); A.current.excluirCartao(it); }}><Icone n="lixeira" /></button>
        )}
        {eti && <span className="kb-eti" data-eti={eti.id}><i className="kb-eti-ponto" style={{ background: eti.cor }} aria-hidden="true" />{eti.nome}</span>}
        {codigos && <span className="kb-cod">{it.cod}</span>}
        {tituloDe(it) && <b className="kb-tit" style={papel.letra ? { fontFamily: papel.letra.fontFamily } : undefined}>{tituloDe(it)}</b>}
        {valor != null ? (
          <textarea className="kb-edita" autoFocus onFocus={(ev) => { const n = ev.target.value.length; ev.target.setSelectionRange(n, n); }} value={valor} aria-label="Texto do post-it"
            onChange={(ev) => A.current.setEditando({ id: it.id, valor: ev.target.value })}
            onPointerDown={(ev) => ev.stopPropagation()}
            onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); A.current.terminarEdicao(true); } /* v0.6.26 (D15) */ if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) A.current.terminarEdicao(true); }}
            onBlur={() => A.current.terminarEdicao(true)} />
        ) : <p style={{ ...(papel.letra || {}), fontWeight: it.fonte && it.fonte.n ? 700 : undefined, fontStyle: it.fonte && it.fonte.i ? 'italic' : undefined, color: it.fonte && it.fonte.cor }}>{it.texto || <span className="kb-vazio">Sem texto. Toque duas vezes para escrever.</span>}</p>}
        <PeCartao t={resumo} coments={totalComentarios(it)} aoComentar={() => A.current.abrirGaveta(it.id)} />
        {linhasAndamento(it).length > 0 && <div className="kb-quem" data-kb-quem>{linhasAndamento(it).map((l) => <span key={l.tipo} className={'kb-quem-' + l.tipo} data-kb-quem-tipo={l.tipo}><Icone n={l.tipo === 'fim' ? 'check' : 'usuario'} />{l.texto}</span>)}</div>} {/* v0.6.68 (R44) */}
        {!somenteLeitura && !totalComentarios(it) && <button type="button" className="kb-com-novo" data-kb-comentar={it.id} title="Comentar" aria-label={'Comentar ' + (it.cod || 'o post-it')}
          onPointerDown={(ev) => ev.stopPropagation()} onClick={(ev) => { ev.stopPropagation(); A.current.abrirGaveta(it.id); }}><Icone n="comentario" /></button>}
      </article>
    </div>
  );
}, (a, b) => a.it === b.it && a.muitos === b.muitos && a.escolhido === b.escolhido && a.valor === b.valor && a.codigos === b.codigos && a.somenteLeitura === b.somenteLeitura && mesmo(a.eti, b.eti) && mesmo(a.resumo, b.resumo));

/** v0.6.271: um bloco de cartões da coluna; só é refeito quando um dos dele muda. Enquanto não entra (falta), guarda a altura estimada */
const cartao = (it, q) => <Cartao key={it.id} it={it} muitos={q.muitos} eti={etiquetaDo(q.c, it)} resumo={resumoTarefa(q.c, it, q.hoje)} escolhido={q.sel1.includes(it.id)} primeiro={q.primeiro === it.id} coluna={q.coluna} valor={q.edita && q.edita.id === it.id ? q.edita.valor : null} codigos={q.codigos} somenteLeitura={q.somenteLeitura} A={q.A} />;
const Bloco = memo(function Bloco({ itens, falta, ...q }) {
  const alt = itens.reduce((n, it) => n + GAP + alturaDe(it, resumoTarefa(q.c, it, q.hoje)), -GAP);
  return falta ? <div className="kb-bloco" data-n={itens.length} style={{ height: alt }} aria-hidden="true" /> : <div className="kb-bloco" style={{ containIntrinsicHeight: `auto ${alt}px` }}>{itens.map((it) => cartao(it, q))}</div>;
}, (a, b) => { const tem = (q, id) => q.itens.some((x) => x.id === id); return Object.keys(b).every((q) => a[q] === b[q] || (q === 'itens' && a.itens.length === b.itens.length && a.itens.every((x, i) => x === b.itens[i]))
  || (q === 'sel1' && a.sel1.filter((x) => tem(a, x)).join() === b.sel1.filter((x) => tem(b, x)).join()) || (q === 'edita' && !(a.edita && tem(a, a.edita.id)) && !(b.edita && tem(b, b.edita.id))) || (q === 'c' && a.c.colunas === b.c.colunas && a.c.etiquetas === b.c.etiquetas)); });

/** Uma coluna. v0.6.253: escolher ou escrever num cartão refaz só a coluna dele */
const Coluna = memo(function Coluna({ c, k, i, lista, total, sel1, edita, codigos, hoje, muitos, prontos, primeiro, somenteLeitura, A }) {
  const q = { c, sel1, edita, codigos, hoje, muitos, somenteLeitura, A, primeiro, coluna: k.nome };
  return (
          <section className="kb-col" data-col={k.id} aria-label={'Coluna ' + k.nome}>
            <header className="kb-h">
              <button type="button" className="kb-nome" disabled={somenteLeitura} title="Renomear a coluna" onClick={() => A.current.menuColuna(k, i)}>{k.nome}</button>
              <span className="kb-qt">{lista.length}</span>
              <span className="kb-parte" aria-hidden="true"><i style={{ transform: `scaleX(${total ? lista.length / total : 0})` }} /></span>
              {!somenteLeitura && (
                <span className="kb-acoes">
                  <button type="button" className="rbi" title="Mover a coluna para a esquerda" aria-label="Mover a coluna para a esquerda" disabled={i === 0} onClick={() => A.current.andarColuna(k.id, -1)}><Icone n="setaEsq" /></button>
                  <button type="button" className="rbi" title="Mover a coluna para a direita" aria-label="Mover a coluna para a direita" disabled={i === c.colunas.length - 1} onClick={() => A.current.andarColuna(k.id, 1)}><Icone n="setaDir" /></button>
                  <button type="button" className="rbi" title="Tirar a coluna (só vazia)" aria-label={'Tirar a coluna ' + k.nome} onClick={() => A.current.tirarColuna(k)}><Icone n="lixeira" /></button>
                </span>
              )}
            </header>
            <div className="kb-lista">
              {prontos ? emBlocos(lista).map((b) => <Bloco key={b.i} itens={b.itens} falta={b.i >= prontos} {...q} />) : lista.map((it) => cartao(it, q))}
              {!lista.length && <p className="kb-sem">{somenteLeitura ? 'Nada aqui.' : 'Arraste um post-it para cá.'}</p>}
            </div>
            {!somenteLeitura && <button type="button" className="kb-novo" onClick={() => A.current.novoNaColuna(k.id)}><Icone n="plus" />Post-it</button>}
          </section>
  );
}, (a, b) => Object.keys(b).every((q) => a[q] === b[q] || (q === 'sel1' && a[q].join() === b[q].join())
  || (q === 'c' && a.c.colunas === b.c.colunas && a.c.etiquetas === b.c.etiquetas) || (q === 'lista' && a.lista.length === b.lista.length && a.lista.every((x, i) => x === b.lista[i])))); /* mover um cartão refaz só as duas colunas dele */

export function KanbanVista({ c, aplicarQ, somenteLeitura, sel, setSel, cx, codigos, hoje, ficha }) {
  const grupos = useMemo(() => porColuna(c), [c]);
  const [editando, setEditando] = useState(null);
  const [escondidas, setEscondidas] = useState(() => new Set()); /* v0.6.66 (N1): etiquetas escondidas pelo filtro */
  const listas = useMemo(() => Object.fromEntries(c.colunas.map((k) => [k.id, (grupos[k.id] || []).filter((it) => passaNoFiltro(it, escondidas))])), [c, grupos, escondidas]); /* v0.6.66 (N1) */
  const [gaveta, setGaveta] = useState(null); /* v0.6.67 (N2): post-it com a gaveta de comentários aberta */
  const [pedido, setPedido] = useState(0); /* v0.6.69: o balão do cartão abre a gaveta em Comentários */
  const abrirGaveta = (id) => { setGaveta(id); setPedido((n) => n + 1); };
  /* v0.6.85: o aviso de conversa do Cwork abre a gaveta do cartão (#/arq/<id>/c/<cartão>) */
  const cartaoVisto = useRef('');
  useEffect(() => { const f = () => { const id = cartaoDaRota(); if (!id) { cartaoVisto.current = ''; return; } if (id === cartaoVisto.current || !c.itens[id]) return; cartaoVisto.current = id; abrirGaveta(id); tirarCartaoDaRota(); cartaoVisto.current = ''; /* o endereço volta a #/arq/<id>: o próximo toque abre de novo */
    const vai = (n) => { const el = document.querySelector('.kb-card[data-item="' + CSS.escape(id) + '"]'); if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); else if (n) setTimeout(() => vai(n - 1), 150); }; requestAnimationFrame(() => vai(40)); /* v0.6.271: o cartão pode ainda estar entrando */ };
    f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, [c]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.64: o arrasto mexe só no DOM (kanbanArrasto.js); o React fica sabendo no fim, com a coluna e o lugar */
  const arrastando = useRef(false), aoSoltarRef = useRef(null), arr = useRef(null);
  /* ao mover, criar ou tirar, cada cartão desliza do lugar antigo até o novo (só transform; 250 ms da escala) */
  /* v0.6.253: só quando o quadro muda (escolher um cartão não mede nada). O antes é medido aqui, ainda com a tela de antes; o depois, com ela pronta */
  const conhecidos = useRef(new Set()); /* v0.6.271: os cartões que já estavam no quadro no desenho anterior */
  const palco = useRef(null), lugares = useRef(null), deslizes = useRef([]), mostrado = useRef(null), A = useRef(null), marca = [c, escondidas, codigos, editando && editando.id];
  const mudou = !mostrado.current || marca.some((x, i) => x !== mostrado.current[i]);
  if (mudou && palco.current && !lugares.current && !arrastando.current && !Mov.reduzido()) lugares.current = lugaresDe(palco.current);
  useLayoutEffect(() => {
    mostrado.current = marca; const el = palco.current, antes = lugares.current; lugares.current = null; if (mudou) queueMicrotask(() => { conhecidos.current = new Set(Object.keys(c.itens)); });
    if (!el || !antes || !antes.size || arrastando.current || Mov.reduzido()) return;
    for (const a of deslizes.current) a.cancel(); deslizes.current = []; /* quem ainda deslizava recomeça de onde a pessoa o vê */
    const R = el.getBoundingClientRect(), op = { duration: Mov.ms('--duration-fast', 250), easing: 'cubic-bezier(.22,1,.36,1)' }, mexer = [];
    for (const [id, n] of lugaresDe(el)) {
      if (!(n.x - el.scrollLeft < R.right + 200 && n.x - el.scrollLeft + n.w > R.left - 200 && n.y - el.scrollTop < R.bottom + 200 && n.y - el.scrollTop + n.h > R.top - 200)) continue; /* v0.6.179: só os cartões à vista (com folga) deslizam */
      if (n && !antes.has(id) && conhecidos.current.has(id)) continue; /* v0.6.271: estava num bloco longe da tela: não é novo */
      const a = antes.get(id), dx = a ? a.x - n.x : 0, dy = a ? a.y - n.y : 0; if (!a || Math.abs(dx) > 1 || Math.abs(dy) > 1) mexer.push([n.k, a, dx, dy]);
    }
    for (const [k, a, dx, dy] of mexer) if (a) { const n = k.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], op); n.id = 'kb-desliza'; deslizes.current.push(n); } else k.animate([{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], op).id = 'kb-entra';
  });
  useEffect(() => ligarTrava(palco.current), []); /* v0.6.275: segurar e arrastar com o dedo */
  if (!arr.current) arr.current = criarArrastoKanban({ raiz: () => palco.current, aoMudar: (v) => { arrastando.current = v; }, aoSoltar: (f) => aoSoltarRef.current(f) });
  useEffect(() => () => arr.current && arr.current.parar(), []);
  /* fim do arrasto: o deslize parte de onde cada cartão estava na tela (com a vaga), então o cartão solto não pula */
  aoSoltarRef.current = ({ id, col, indice, cancelado, lugares: ondeEstavam }) => {
    lugares.current = ondeEstavam;
    if (cancelado || !col || !c.itens[id] || c.itens[id].trava) { lugares.current = null; return; }
    const cheia = (grupos[col] || []).filter((x) => x.id !== id), visiveis = cheia.filter((x) => passaNoFiltro(x, escondidas)); /* v0.6.66: com o filtro, a vaga conta só os à vista */
    const mud = mudancasMoverKanban(c, id, col, indiceNaColuna(cheia, visiveis, indice));
    const nome = (c.colunas.find((k) => k.id === col) || {}).nome;
    if (Object.keys(mud).length) flushSync(() => aplicarQ(mud, 'Mover para ' + nome, 'moveu')); else lugares.current = null;
  };
  /* o andamento do quadro: quantos post-its, quantos na última coluna (feitos) e quantos com prazo vencido */
  const { todos, feitos, vencidos } = useMemo(() => { const l = c.colunas.flatMap((k) => grupos[k.id] || []); return { todos: l, feitos: l.filter((it) => concluida(c, it)).length, vencidos: l.filter((it) => vencida(c, it, hoje)).length }; }, [c, grupos, hoje]);
  const muitos = todos.length > MUITOS, blocos = todos.length > EM_BLOCOS, nBlocos = blocos ? Math.max(...c.colunas.map((k) => emBlocos(listas[k.id]).length)) : 0;
  const [entrou, setEntrou] = useState(2), prontos = blocos ? entrou : 0; /* quantos blocos de cada coluna já entraram */
  useEffect(() => { if (!blocos || entrou >= nBlocos) return undefined; let t = 0; const f = () => { if (arrastando.current) t = setTimeout(f, 200); /* no meio do arrasto, espera soltar */ else setEntrou((n) => n + 1); }; t = setTimeout(f, entrou === 2 ? 120 : 16); return () => clearTimeout(t); }, [blocos, entrou, nBlocos]);
  const pct = todos.length ? Math.round((feitos / todos.length) * 100) : 0;

  const baixo = (ev, it) => {
    if (ev.button > 0 || editando) return;
    setSel({ itens: [it.id], seta: null });
    if (somenteLeitura || it.trava) return; /* v0.6.61: travado não sai da coluna arrastando */
    /* no toque, só a alça arrasta (assim o dedo ainda rola a coluna) */
    if (ev.pointerType === 'touch' && !ev.target.closest('.kb-alca')) { const cartao = ev.currentTarget; segurarPara(ev, () => arr.current.baixo(ev, it.id, cartao, true)); return; } /* v0.6.275: ou segurar o post-it um instante */
    arr.current.baixo(ev, it.id, ev.currentTarget);
  };

  const novoNaColuna = (colId) => {
    const v = vagaKanban(c, colId);
    const r = novoItem(c, 'postit', { x: v.x, y: v.y, col: colId });
    aplicarQ(r.mudancas, 'Novo post-it', 'criou item');
    setSel({ itens: [r.item.id], seta: null });
    setEditando({ id: r.item.id, valor: '' });
  };

  const terminarEdicao = (salvar) => {
    if (salvar && editando && c.itens[editando.id] && editando.valor !== c.itens[editando.id].texto) {
      aplicarQ(mudancasCampo(c, [editando.id], { texto: editando.valor }), 'Editar texto', 'editou texto');
    }
    const id = editando && editando.id; setEditando(null);
    if (id) setTimeout(() => { if (document.activeElement === document.body && !matchMedia('(pointer: coarse)').matches) focarCartao(id); }, 0); /* v0.6.281 */
  };
  /* v0.6.26 (PL03): sair da página ou esconder o app no meio da edição guarda o texto (o app anota e recupera ao abrir) */
  const fimRef = useRef(null); fimRef.current = () => terminarEdicao(true);
  useEffect(() => {
    return antesDeSair(ficha.id, () => fimRef.current()); /* v0.6.229: o Voltar também guarda */
  }, []);

  /* v0.6.26 (Elias, 18/11 18:22: "não consigo excluir com facilidade um post-it" no Kanban do celular): lixeira no canto de cima do cartão escolhido */
  const excluirCartao = (it) => {
    if (it.trava) { cx.avisar(AVISO_TRAVADO, { ic: 'cadeado' }); return; } /* v0.6.61: antes dizia "Post-it excluído." sem excluir */
    const ativ = it.tipo === 'processo'; /* v0.6.68 */
    aplicarQ(mudancasExcluir(c, [it.id]), ativ ? 'Excluir atividade' : 'Excluir post-it', 'excluiu');
    setSel({ itens: [], seta: null });
    cx.avisar(ativ ? 'Atividade excluída (saiu também do fluxo).' : 'Post-it excluído.', { ic: 'lixeira', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } });
  };

  const menuColuna = (k, i) => {
    cx.perguntar({
      titulo: 'Coluna "' + k.nome + '"', campo: 'Nome da coluna', valor: k.nome, confirmar: 'Salvar nome', max: 40,
      aoConfirmar: (nome) => { if (nome && nome !== k.nome) aplicarQ(renomearColuna(c, k.id, nome), 'Renomear coluna', 'renomeou coluna'); },
    });
    void i;
  };

  const tirarColuna = (k) => {
    const r = removerColuna(c, k.id);
    if (r.erro) { cx.avisar(r.erro, { ic: 'aviso' }); return; }
    aplicarQ(r.mudancas, 'Tirar coluna', 'tirou coluna');
  };

  A.current = { baixo, setEditando, excluirCartao, terminarEdicao, abrirGaveta, andarColuna: (id, n) => aplicarQ(moverColuna(c, id, n), 'Mover coluna', 'moveu coluna'), menuColuna, tirarColuna, novoNaColuna,
    escolher: (id) => setSel({ itens: [id], seta: null }), /* v0.6.281: só com o teclado */
    tecla: (ev, it) => { if (teclaNoCartao(ev, it, { colunas: c.colunas, listas, focar: focarCartao, editar: (x) => setEditando({ id: x.id, valor: x.texto }), abrir: abrirGaveta, soLeitura: somenteLeitura, mover: (id, col, indice) => { aoSoltarRef.current({ id, col, indice, lugares: palco.current && !Mov.reduzido() ? lugaresDe(palco.current) : null }); focarCartao(id); anunciar(`Movido para ${(c.colunas.find((k) => k.id === col) || {}).nome}, lugar ${indice + 1}`); } })) { ev.preventDefault(); ev.stopPropagation(); } } };
  return (
    <div className={'kb' + (muitos ? ' kb-muitos' : '')} ref={palco}>
      <header className="kb-and" data-kb-andamento aria-label="Andamento do quadro">
        <NomeQuadro ficha={ficha} cx={cx} />
        <b>{todos.length} {todos.some((x) => x.tipo !== 'postit') ? (todos.length === 1 ? 'cartão' : 'cartões') : todos.length === 1 ? 'post-it' : 'post-its'}</b>
        {c.colunas.length > 1 && todos.length > 0 && <span className="kb-and-barra" role="img" aria-label={`${pct}% feito`}><i style={{ transform: `scaleX(${pct / 100})` }} /></span>}
        {c.colunas.length > 1 && todos.length > 0 && <span className="kb-and-pct">{feitos} de {todos.length} em “{c.colunas[c.colunas.length - 1].nome}” · {pct}%</span>}
        {vencidos > 0 && <span className="efl-pilula cr" data-kb-vencidos>{vencidos} {vencidos === 1 ? 'vencido' : 'vencidos'}</span>}
        {etiquetasDe(c).length > 0 && <FiltroEtiquetas c={c} todos={todos} escondidas={escondidas} setEscondidas={setEscondidas} />}
        {(fluxoLigado(c) || atividadesDoFluxo(c).length > 0) && ( /* v0.6.68 (R44): só aparece se o quadro tem fluxo */
          <button type="button" className={'btn kb-fluxo' + (fluxoLigado(c) ? ' on' : '')} data-kb-fluxo aria-pressed={fluxoLigado(c)} disabled={somenteLeitura}
            title={fluxoLigado(c) ? 'As atividades do fluxo estão no Kanban. Clique para tirar.' : 'Pôr as atividades do fluxo no Kanban, em “' + (c.colunas[0] || {}).nome + '”'}
            onClick={() => aplicarQ(mudancasLigarFluxo(c, !fluxoLigado(c)), fluxoLigado(c) ? 'Desligar o fluxo do Kanban' : 'Ligar o fluxo ao Kanban', 'ligou fluxo')}>
            <Icone n="n:fluxo" /><span>{fluxoLigado(c) ? 'Fluxo ligado' : 'Ligar o fluxo'}</span>
          </button>
        )}
      </header>
      {c.colunas.map((k, i) => { const lista = listas[k.id], tem = (id) => c.itens[id] && lista.includes(c.itens[id]); return <Coluna key={k.id} c={c} k={k} i={i} lista={lista} total={todos.length} sel1={sel.itens.filter(tem)} edita={editando && tem(editando.id) ? editando : null} codigos={codigos} hoje={hoje} muitos={muitos} prontos={prontos} primeiro={!sel.itens.length && lista[0] && !c.colunas.slice(0, i).some((x) => listas[x.id].length) ? lista[0].id : ''} somenteLeitura={somenteLeitura} A={A} />; })}
      {gaveta && c.itens[gaveta] && (
        <GavetaComentarios c={c} id={gaveta} pedido={pedido} aplicarQ={aplicarQ} somenteLeitura={somenteLeitura} fechar={() => setGaveta(null)} abrir={setGaveta}
          ids={c.colunas.flatMap((k) => (grupos[k.id] || []).filter((x) => passaNoFiltro(x, escondidas)).map((x) => x.id))} />
      )}
      {!somenteLeitura && (
        <button type="button" className="kb-coluna-nova" onClick={() => cx.perguntar({
          titulo: 'Nova coluna', campo: 'Nome da coluna', valor: '', confirmar: 'Criar coluna', max: 40, validar: (v) => (v.trim() ? '' : 'Digite um nome.'),
          aoConfirmar: (nome) => aplicarQ(adicionarColuna(c, nome).mudancas, 'Nova coluna', 'criou coluna'),
        })}><Icone n="plus" />Coluna</button>
      )}
    </div>
  );
}
