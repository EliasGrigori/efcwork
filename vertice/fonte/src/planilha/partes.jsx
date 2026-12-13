/* EFCdocs — Planilha: peças da tela (abas, barra de status, menus e janelas). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { FONTES, TAMANHOS_LETRA } from './fontes.js';
import { Icone, Janela, usarEsc } from '../ui/comum.jsx';
import { PainelCores } from './cores.jsx';
import { FORMATOS, codigoPt, codigoDePt, formatar } from './formato.js';
import { FUNCOES, CATEGORIAS } from './nomesFuncoes.js';
import { textoFaixa, letraCol } from './ref.js';
import { paraMostrar } from './formula.js';
import { numeroGeral } from './valores.js';

export { CORES_PALETA } from './cores.jsx';

/* ---------- abas da planilha (embaixo) ---------- */
export function AbasPlanilha({ c, abaId, aoTrocar, aoNova, aoMenu, somenteLeitura }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current && ref.current.querySelector('[aria-selected="true"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [abaId]);
  const visiveis = c.ordem.filter((id) => !c.abas[id].oculta);
  const ocultas = c.ordem.length - visiveis.length;
  return (
    <div className="pl-abas" role="tablist" aria-label="Abas da planilha" ref={ref}>
      {/* v0.6.193 (R51): como no Excel, as setas para correr as abas à esquerda e o mais (nova aba) logo depois delas */}
      <span className="pl-abas-setas some-cel">
        <button type="button" className="pl-abas-seta" data-abas-seta="esq" aria-label="Abas anteriores" title="Abas anteriores (Ctrl + clique: a primeira)" onClick={(ev) => { const l = ref.current && ref.current.querySelector('.pl-abas-l'); if (l) l.scrollBy({ left: ev.ctrlKey ? -1e5 : -140, behavior: 'smooth' }); }}><Icone n="chevron" /></button>
        <button type="button" className="pl-abas-seta" data-abas-seta="dir" aria-label="Próximas abas" title="Próximas abas (Ctrl + clique: a última)" onClick={(ev) => { const l = ref.current && ref.current.querySelector('.pl-abas-l'); if (l) l.scrollBy({ left: ev.ctrlKey ? 1e5 : 140, behavior: 'smooth' }); }}><Icone n="chevronDir" /></button>
      </span>
      <div className="pl-abas-l">
        {visiveis.map((id) => {
          const a = c.abas[id];
          return (
            <button key={id} type="button" role="tab" aria-selected={id === abaId} className={'pl-aba' + (id === abaId ? ' on' : '')}
              style={a.cor ? { '--aba-cor': a.cor } : undefined} data-aba={a.nome} data-painel={a.painel ? '' : undefined} title={a.painel ? 'Painel' : undefined}
              onClick={() => aoTrocar(id)} onDoubleClick={() => !somenteLeitura && aoMenu(id, null, 'renomear')}
              onContextMenu={(ev) => { ev.preventDefault(); aoMenu(id, { x: ev.clientX, y: ev.clientY }); }}>
              {a.cor && <span className="pl-aba-ponto" aria-hidden="true" />}
              {a.painel && <span className="pl-aba-pn" aria-hidden="true"><Icone n="n:painelNovo" /></span>}
              {a.nome}
              {id === abaId && <span className="pl-aba-mais" role="button" tabIndex={-1} aria-label="Opções da aba" onClick={(ev) => { ev.stopPropagation(); const r = ev.currentTarget.getBoundingClientRect(); aoMenu(id, { x: r.left, y: r.top }); }}><Icone n="chevronBaixo" /></span>}
            </button>
          );
        })}
      </div>
      {!somenteLeitura && <button type="button" className="pl-aba-nova" title="Nova aba (Shift+F11)" aria-label="Nova aba" onClick={aoNova}><Icone n="plus" /></button>}
      {ocultas > 0 && <span className="pl-abas-ocultas" title="Abas ocultas: use o menu de uma aba para reexibir">+{ocultas} oculta{ocultas > 1 ? 's' : ''}</span>}
    </div>
  );
}

/* ---------- menu flutuante (botão direito, abas, status) ---------- */
/* v0.6.194 (R51): como no Excel: não sai da tela (rola por dentro se for alto), item com submenu (sub: [...], abre ao lado),
   linha de ícones (icones: [...], como as Opções de Colagem) e a minibarra de formatação em cima (topo) */
export function MenuFlutuante({ x, y, itens, aoFechar, topo, sub = false }) {
  const ref = useRef(null);
  usarEsc(aoFechar, !sub, ref);
  const [pos, setPos] = useState({ x, y, alt: null });
  const [aberto, setAberto] = useState(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => { const r = el.getBoundingClientRect(), alt = Math.min(el.scrollHeight + 2, innerHeight - 12); setPos({ x: Math.max(6, Math.min(x, innerWidth - r.width - 6)), y: Math.max(6, Math.min(y, innerHeight - alt - 6)), alt: el.scrollHeight + 2 > innerHeight - 12 ? alt : null }); };
    medir(); requestAnimationFrame(medir); /* de novo no quadro seguinte: os ícones e a minibarra podem mudar a altura */
    if (sub) return;
    const fora = (ev) => { if (!el.contains(ev.target) && !(ev.target.closest && ev.target.closest('.pl-menu-sub, .pl-minibarra'))) aoFechar(); };
    setTimeout(() => addEventListener('pointerdown', fora), 0);
    const b = el.querySelector('.pl-menu-l button:not([disabled])');
    if (b) b.focus();
    return () => removeEventListener('pointerdown', fora);
  }, [x, y]); // eslint-disable-line react-hooks/exhaustive-deps
  const abrirSub = (ev, it, i) => { const r = ev.currentTarget.getBoundingClientRect(); setAberto({ i, x: r.right - 4, y: r.top - 6, itens: it.sub }); };
  return (
    <>
      {topo && <div className="pl-minibarra card" style={{ left: pos.x, top: Math.max(6, pos.y - 84) }} onPointerDown={(ev) => ev.stopPropagation()}>{topo}</div>}
      <div className={'pl-menu card' + (sub ? ' pl-menu-sub' : '')} ref={ref} role="menu" style={{ left: pos.x, top: pos.y, maxHeight: 'calc(100vh - 12px)', overflowY: 'auto' }}
        onKeyDown={(ev) => {
          const bs = [...ref.current.querySelectorAll('.pl-menu-l button:not([disabled])')];
          const i = bs.indexOf(document.activeElement);
          if (ev.key === 'ArrowDown') { ev.preventDefault(); (bs[i + 1] || bs[0]).focus(); }
          if (ev.key === 'ArrowUp') { ev.preventDefault(); (bs[i - 1] || bs[bs.length - 1]).focus(); }
          if (ev.key === 'ArrowRight' && document.activeElement && document.activeElement.dataset.sub) { ev.preventDefault(); document.activeElement.click(); }
          if (ev.key === 'ArrowLeft' && sub) { ev.preventDefault(); aoFechar(); }
        }}>
        <div className="pl-menu-l">
          {itens.filter(Boolean).map((it, i) => (it === '-'
            ? <hr key={i} />
            : it.icones ? (
              <div key={i} className="pl-menu-icones" role="group" aria-label={it.nome}>
                <span className="pl-menu-rot">{it.nome}</span>
                <span className="pl-menu-ics">{it.icones.filter(Boolean).map((b, k) => <button key={k} type="button" role="menuitem" aria-label={b.nome} title={b.nome} disabled={!!b.desligado} data-colar={b.id} onClick={() => { aoFechar(); b.fazer(); }}><Icone n={b.ic} /></button>)}</span>
              </div>
            ) : (
              <button key={i} type="button" role="menuitem" disabled={!!it.desligado} title={it.desligado || it.dica || undefined} className={(it.perigo ? 'perigo' : '') + (aberto && aberto.i === i ? ' aberto' : '')}
                data-sub={it.sub ? '1' : undefined} aria-haspopup={it.sub ? 'menu' : undefined} aria-expanded={it.sub ? !!(aberto && aberto.i === i) : undefined}
                onMouseEnter={(ev) => { if (it.sub) abrirSub(ev, it, i); else if (aberto) setAberto(null); }}
                onClick={(ev) => { if (it.sub) { abrirSub(ev, it, i); return; } aoFechar(); it.fazer(); }}>
                {it.ic ? <Icone n={it.ic} /> : <i />}<span>{it.nome}</span>{it.atalho && <kbd>{it.atalho}</kbd>}{it.sub && <Icone n="chevron" />}
              </button>
            )))}
        </div>
      </div>
      {aberto && <MenuFlutuante sub x={aberto.x} y={aberto.y} itens={aberto.itens} aoFechar={() => { setAberto(null); if (!sub) aoFechar(); }} />}
    </>
  );
}

/* ---------- barra de status (PL06) ---------- */
/* v0.6.193 (R51): na ordem e com os nomes do Excel (Média, Contagem, Contagem Numérica, Mínimo, Máximo, Soma) */
export const ESTATS = [['media', 'Média'], ['cont', 'Contagem'], ['contNum', 'Contagem Numérica'], ['min', 'Mínimo'], ['max', 'Máximo'], ['soma', 'Soma']];
const FUNCAO_EST = { soma: 'SOMA', media: 'MÉDIA', cont: 'CONT.VALORES', contNum: 'CONT.NÚM', min: 'MÍNIMO', max: 'MÁXIMO' };

/* v0.6.193 (R51): os modos de exibição e o zoom com controle deslizante, à direita da barra de status, como no Excel */
const VISTAS = [['normal', 'Normal', 'grade'], ['pagina', 'Layout da Página', 'pagina'], ['quebra', 'Visualização da Quebra de Página', 'quebrapag']];
function VistaEZoom({ st }) {
  const v = st.vista || 'normal', z = st.zoom || 1, a = st.acoes || {};
  return (
    <span className="pl-st-fim some-cel">
      <span className="pl-vistas" role="group" aria-label="Modos de exibição">
        {VISTAS.map(([k, nome, ic]) => <button key={k} type="button" className="pl-vista" data-vista={k} aria-pressed={v === k} aria-label={nome} title={nome} onClick={() => a.vista && a.vista(k)}><Icone n={ic} /></button>)}
      </span>
      <span className="pl-zoom" role="group" aria-label="Zoom">
        <button type="button" className="rbi" aria-label="Diminuir o zoom" onClick={() => a.zoom && a.zoom(Math.round((z - 0.1) * 10) / 10)}><Icone n="menos" /></button>
        <input type="range" className="pl-zoom-barra" data-zoom-barra min={st.zMin || 0.5} max={st.zMax || 2} step={0.05} value={z} aria-label="Zoom" onChange={(ev) => a.zoom && a.zoom(Number(ev.target.value))} />
        <button type="button" className="rbi" aria-label="Aumentar o zoom" onClick={() => a.zoom && a.zoom(Math.round((z + 0.1) * 10) / 10)}><Icone n="plus" /></button>
        <button type="button" className="pl-zpct" title="Voltar a 100%" onClick={() => a.zoom && a.zoom(1)}>{Math.round(z * 100)}%</button>
      </span>
    </span>
  );
}

export function StatusPlanilha({ st }) {
  const [menu, setMenu] = useState(null);
  if (!st) return null;
  if (!st.calc) return <>{st.dica ? <span className="some-cel">{st.dica}</span> : null}<VistaEZoom st={st} /></>;
  const { calc, mostrar, faixa } = st;
  const lista = ESTATS.filter(([k]) => mostrar.includes(k) && calc[k] != null);
  const fmt = (k) => (k === 'cont' || k === 'contNum' ? String(calc[k]) : st.formatar ? st.formatar(calc[k]) : numeroGeral(calc[k]));
  return (
    <>
      {lista.map(([k, nome]) => (
        <button key={k} type="button" className="pl-st" data-est={k} title="Copiar o valor ou pôr a conta na planilha"
          onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); setMenu({ k, x: r.left, y: r.top - 8 }); }}>
          {nome}: <b>{fmt(k)}</b>
        </button>
      ))}
      <button type="button" className="pl-st pl-st-g some-cel" title="Escolher o que aparece aqui" aria-label="Escolher o que aparece na barra de status"
        onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); setMenu({ k: null, x: r.left, y: r.top - 8 }); }}><Icone n="gear" /></button>
      {menu && (
        <MenuFlutuante x={menu.x} y={menu.y - (menu.k ? 120 : 220)} aoFechar={() => setMenu(null)} itens={menu.k ? [
          { nome: `Copiar ${fmt(menu.k)}`, ic: 'copiar', fazer: () => st.acoes.copiar(fmt(menu.k)) },
          !st.somenteLeitura && { nome: `Pôr a conta embaixo: =${FUNCAO_EST[menu.k]}(${textoFaixa(faixa)})`, ic: 'setaBaixo', fazer: () => st.acoes.porConta(FUNCAO_EST[menu.k], 'baixo'), desligado: st.semLugar ? 'Selecione uma coluna ou linha de números' : '' },
          !st.somenteLeitura && { nome: 'Pôr a conta ao lado', ic: 'setaDir', fazer: () => st.acoes.porConta(FUNCAO_EST[menu.k], 'lado'), desligado: st.semLugar ? 'Selecione uma coluna ou linha de números' : '' },
        ] : ESTATS.map(([k, nome]) => ({ nome, ic: mostrar.includes(k) ? 'check' : null, fazer: () => st.acoes.alternar(k) }))} />
      )}
      <VistaEZoom st={st} />
    </>
  );
}

/* ---------- cores (v0.6.0: painel com os 6 módulos; escolher e Aplicar, ou dois cliques na amostra) ---------- */
export function JanelaCor({ titulo, aoEscolher, aoFechar, semCor, valor, cores, aoPegar, leitura, trocar, aoTrocar, icone = 'balde' }) {
  const [esc, setEsc] = useState({ v: valor || undefined, tudo: false });
  const aplicar = (v = esc.v, tudo = esc.tudo) => { if (tudo && aoTrocar) aoTrocar(v); else aoEscolher(v); aoFechar(); };
  return (
    <Janela titulo={titulo} icone={icone} aoFechar={aoFechar} classe="pl-jcor" rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-cor-aplicar data-foco onClick={() => aplicar()}>Aplicar</button>
      </>
    )}>
      <div className="janela-c" onDoubleClick={(ev) => { const b = ev.target.closest && ev.target.closest('.cr-am,.cr-sem'); if (b) aplicar(); }}>
        <PainelCores valor={esc.v} semCor={semCor} cores={cores} aoPegar={aoPegar} leitura={leitura} trocar={trocar}
          aoMudar={(v) => setEsc({ v, tudo: false })} aoTrocar={aoTrocar ? (v) => setEsc({ v, tudo: true }) : undefined} />
      </div>
    </Janela>
  );
}

/* ---------- formatar células (Ctrl+1) ---------- */
/* v0.6.194 (R51): a janela Formatar Células do Excel, com as abas Número, Alinhamento e Fonte (Ctrl+1) */
const ALIN_H = [['', 'Geral'], ['e', 'Esquerda (Recuo)'], ['c', 'Centro'], ['d', 'Direita (Recuo)']];
const ALIN_V = [['t', 'Superior'], ['c', 'Centro'], ['b', 'Inferior']];
export function JanelaFormato({ atual, exemplo, aoAplicar, aoFechar, estilo = {}, aoEstilo, abaInicial = 'numero' }) {
  const [aba, setAba] = useState(abaInicial);
  const [cod, setCod] = useState(codigoPt(atual || 'General'));
  const [al, setAl] = useState({ al: estilo.al || '', av: estilo.av === 'm' ? 'c' : estilo.av || 'b', ind: estilo.ind || 0, rot: estilo.rot || 0, qb: !!estilo.qb, enc: !!estilo.enc });
  const [fo, setFo] = useState({ fonte: estilo.fonte || '', tam: estilo.tam || 11, b: !!estilo.b, i: !!estilo.i, u: !!estilo.u });
  let previa = '', erro = '';
  try { previa = formatar(exemplo == null ? 1234.5 : exemplo, codigoDePt(cod)).t; } catch { erro = 'Código de formato inválido.'; }
  const vertical = al.rot === 255;
  const graus = vertical ? 0 : al.rot > 90 ? -(al.rot - 90) : al.rot;
  const aplicar = () => {
    const nf = codigoDePt(cod);
    if (!aoEstilo) { aoAplicar(nf); aoFechar(); return; }
    aoEstilo({ nf: /^general$/i.test(nf) ? undefined : nf, al: al.al || undefined, av: al.av === 'b' ? undefined : al.av, ind: al.ind > 0 && al.al !== 'c' ? al.ind : undefined, rot: al.rot || undefined, qb: al.qb || undefined, enc: al.enc || undefined,
      fonte: fo.fonte || undefined, tam: Number(fo.tam) === 11 ? undefined : Number(fo.tam), b: fo.b || undefined, i: fo.i || undefined, u: fo.u || undefined });
    aoFechar();
  };
  const abaB = (k, n) => <button type="button" role="tab" aria-selected={aba === k} className={'rg-aba' + (aba === k ? ' on' : '')} data-jf-aba={k} onClick={() => setAba(k)}>{n}</button>;
  return (
    <Janela titulo="Formatar Células" icone="formatar" subtitulo="Número, alinhamento e fonte" aoFechar={aoFechar} classe="pl-jfc" rodape={(
      <>
        <span style={{ flex: 1 }} />
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-jf-ok disabled={!!erro} onClick={aplicar}>OK</button>
      </>
    )}>
      <div className="rg-abas" role="tablist">{abaB('numero', 'Número')}{abaB('alinhamento', 'Alinhamento')}{abaB('fonte', 'Fonte')}</div>
      {aba === 'numero' && (
        <div className="janela-c pl-jform">
          <div className="pl-jform-l" role="listbox" aria-label="Categoria">
            {FORMATOS.map((f) => (
              <button key={f.id} type="button" role="option" aria-selected={codigoDePt(cod) === f.cod} className={codigoDePt(cod) === f.cod ? 'on' : ''} onClick={() => setCod(codigoPt(f.cod))}>{f.nome}</button>
            ))}
          </div>
          <div className="pl-jform-d">
            <label className="campo">Código (o mesmo do Excel)<input value={cod} onChange={(ev) => setCod(ev.target.value)} spellCheck={false} /></label>
            <div className="pl-jform-p">Exemplo: <b>{erro || previa || '(vazio)'}</b></div>
            <p className="qd-dica">0 = dígito obrigatório · # = dígito se houver · . separa os milhares · , separa as casas · dd/mm/aaaa = data · "texto" entre aspas aparece igual.</p>
          </div>
        </div>
      )}
      {aba === 'alinhamento' && (
        <div className="janela-c pl-jfc-al" data-jf-alinhamento>
          <section className="rg-cartao">
            <span className="rg-cab">Alinhamento do texto</span>
            <label className="rg-campo"><span>Horizontal</span><select value={al.al} data-jf="al" onChange={(ev) => setAl({ ...al, al: ev.target.value })}>{ALIN_H.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="rg-campo"><span>Recuo</span><input type="number" min={0} max={15} value={al.ind} data-jf="ind" disabled={al.al === 'c'} onChange={(ev) => setAl({ ...al, ind: Math.max(0, Math.min(15, Number(ev.target.value) || 0)) })} /></label>
            <label className="rg-campo"><span>Vertical</span><select value={al.av} data-jf="av" onChange={(ev) => setAl({ ...al, av: ev.target.value })}>{ALIN_V.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          </section>
          <section className="rg-cartao">
            <span className="rg-cab">Controle de texto</span>
            <label className="rg-chk"><input type="checkbox" checked={al.qb} data-jf="qb" onChange={(ev) => setAl({ ...al, qb: ev.target.checked })} /> Quebrar texto automaticamente</label>
            <label className="rg-chk"><input type="checkbox" checked={al.enc} data-jf="enc" onChange={(ev) => setAl({ ...al, enc: ev.target.checked })} /> Reduzir para caber</label>
          </section>
          <section className="rg-cartao">
            <span className="rg-cab">Orientação</span>
            <label className="rg-chk"><input type="checkbox" checked={vertical} data-jf="vertical" onChange={(ev) => setAl({ ...al, rot: ev.target.checked ? 255 : 0 })} /> Texto vertical (letras em pé)</label>
            <label className="rg-campo"><span>Graus</span><input type="number" min={-90} max={90} value={graus} data-jf="graus" disabled={vertical} onChange={(ev) => { const g = Math.max(-90, Math.min(90, Math.round(Number(ev.target.value) || 0))); setAl({ ...al, rot: g >= 0 ? g : 90 - g }); }} /></label>
          </section>
        </div>
      )}
      {aba === 'fonte' && (
        <div className="janela-c pl-jfc-fo" data-jf-fonte>
          <section className="rg-cartao">
            <label className="rg-campo"><span>Fonte</span><select value={fo.fonte} data-jf="fonte" onChange={(ev) => setFo({ ...fo, fonte: ev.target.value })}>{FONTES.map((f) => <option key={f} value={f}>{f || 'Padrão do app'}</option>)}</select></label>
            <label className="rg-campo"><span>Tamanho</span><select value={fo.tam} data-jf="tam" onChange={(ev) => setFo({ ...fo, tam: Number(ev.target.value) })}>{TAMANHOS_LETRA.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
            <label className="rg-chk"><input type="checkbox" checked={fo.b} data-jf="b" onChange={(ev) => setFo({ ...fo, b: ev.target.checked })} /> Negrito</label>
            <label className="rg-chk"><input type="checkbox" checked={fo.i} data-jf="i" onChange={(ev) => setFo({ ...fo, i: ev.target.checked })} /> Itálico</label>
            <label className="rg-chk"><input type="checkbox" checked={fo.u} data-jf="u" onChange={(ev) => setFo({ ...fo, u: ev.target.checked })} /> Sublinhado</label>
          </section>
        </div>
      )}
    </Janela>
  );
}

/* ---------- fonte ---------- */
export function JanelaFonte({ estilo, aoAplicar, aoFechar }) {
  const [fonte, setFonte] = useState(estilo.fonte || '');
  const [tam, setTam] = useState(estilo.tam || 11);
  return (
    <Janela titulo="Fonte" icone="corfonte" aoFechar={aoFechar} rodape={(
      <>
        <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn primary" onClick={() => { aoAplicar({ fonte: fonte || undefined, tam: Number(tam) === 11 ? undefined : Number(tam) }); aoFechar(); }}>Aplicar</button>
      </>
    )}>
      <div className="janela-c">
        <label className="campo">Fonte
          <select value={fonte} onChange={(ev) => setFonte(ev.target.value)}>
            {FONTES.map((f) => <option key={f} value={f}>{f || 'Padrão do app'}</option>)}
          </select>
        </label>
        <label className="campo">Tamanho
          <select value={tam} onChange={(ev) => setTam(ev.target.value)}>
            {TAMANHOS_LETRA.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
      </div>
    </Janela>
  );
}

/* ---------- congelar painéis ---------- */
export function JanelaCongelar({ ativa, cong, aoEscolher, aoFechar }) {
  const op = (nome, desc, v) => (
    <button type="button" className="pl-opcao" onClick={() => { aoEscolher(v); aoFechar(); }}><b>{nome}</b><span>{desc}</span></button>
  );
  return (
    <Janela titulo="Congelar painéis" icone="congelar" aoFechar={aoFechar}>
      <div className="janela-c pl-opcoes">
        {op('Congelar até a célula ativa', `Linhas acima de ${ativa.l + 1} e colunas antes de ${letraCol(ativa.c)} ficam paradas.`, { l: ativa.l, c: ativa.c })}
        {op('Congelar a linha de cima', 'O cabeçalho fica parado ao rolar (o mais usado em checklist).', { l: 1, c: 0 })}
        {op('Congelar a primeira coluna', 'A coluna A fica parada ao rolar para o lado.', { l: 0, c: 1 })}
        {cong && (cong.l || cong.c) ? op('Descongelar', 'Tudo volta a rolar.', null) : null}
      </div>
    </Janela>
  );
}

/* ---------- inserir função (lista por categoria, com busca) ---------- */
export function JanelaFuncoes({ aoEscolher, aoFechar, catInicial }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(CATEGORIAS[catInicial] ? catInicial : ''); /* v0.6.21 parte 2: a faixa abre já na gaveta escolhida */
  const sem = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /* busca pelo começo das palavras (contar acha CONT.SE e "conta"; procurar acha PROCV e "procura") */
  const bate = (f) => {
    if (!q) return true;
    const alvo = sem(f.pt + ' ' + f.en + ' ' + f.desc + ' ' + f.args.map((a) => a.n).join(' ')).split(/[^a-z0-9]+/);
    return sem(q).split(/\s+/).filter(Boolean).every((w) => { const raiz = w.length > 5 ? w.slice(0, w.length - 2) : w.slice(0, 4); return alvo.some((x) => x.startsWith(raiz)); });
  };
  const lista = useMemo(() => FUNCOES.filter((f) => (!cat || f.cat === cat) && bate(f)), [q, cat]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState(null);
  const f = sel || lista[0];
  return (
    <Janela titulo="Inserir função" icone="funcao" aoFechar={aoFechar} classe="pl-jfun" rodape={(
      <>
        <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn primary" disabled={!f} onClick={() => { aoEscolher(f); aoFechar(); }}>Usar {f ? f.pt : ''}</button>
      </>
    )}>
      <div className="janela-c">
        <input className="pl-jfun-q" placeholder="O que você quer fazer? Ex.: somar, contar, procurar, data" value={q} onChange={(ev) => { setQ(ev.target.value); setSel(null); }} aria-label="Procurar função" />
        <div className="chips">
          <button type="button" className={'chipb' + (!cat ? ' on' : '')} onClick={() => setCat('')}>Todas</button>
          {Object.entries(CATEGORIAS).map(([k, n]) => <button key={k} type="button" className={'chipb' + (cat === k ? ' on' : '')} onClick={() => { setCat(k); setSel(null); }}>{n}</button>)}
        </div>
        <div className="pl-jfun-g">
          <ul className="pl-jfun-l" role="listbox" aria-label="Funções">
            {lista.map((x) => (
              <li key={x.en}><button type="button" className={f === x ? 'on' : ''} onClick={() => setSel(x)} onDoubleClick={() => { aoEscolher(x); aoFechar(); }}>{x.pt}</button></li>
            ))}
            {!lista.length && <li className="nada">Nenhuma função com "{q}".</li>}
          </ul>
          {f && (
            <div className="pl-jfun-d">
              <h4>{f.pt}<small>{f.en !== f.pt ? ` · no Excel em inglês: ${f.en}` : ''}</small></h4>
              <p>{f.desc}</p>
              <code>{f.pt}({f.args.map((a) => (a.opc ? `[${a.n}]` : a.n)).join('; ')}{f.args.some((a) => a.rep) ? '; ...' : ''})</code>
              <dl>{f.args.map((a) => <div key={a.n}><dt>{a.n}{a.opc ? ' (opcional)' : ''}</dt><dd>{a.d}</dd></div>)}</dl>
              <p>Exemplo: <code>{f.ex}</code></p>
              {f.v === '21' && <p className="qd-dica">Esta função só existe no Excel 365 e 2021 (o da empresa).</p>}
            </div>
          )}
        </div>
      </div>
    </Janela>
  );
}

/* ---------- nomes (PL16) ---------- */
export function JanelaNomes({ c, aoIr, aoRenomear, aoExcluir, aoNovo, aoFechar, aoMudar, somenteLeitura }) {
  const lista = Object.values(c.nomes || {}).sort((a, b) => a.n.localeCompare(b.n));
  return (
    <Janela titulo="Nomes da planilha" icone="renomear" aoFechar={aoFechar} rodape={!somenteLeitura && <button type="button" className="btn primary" onClick={() => { aoFechar(); aoNovo(); }}><Icone n="plus" />Dar nome à seleção</button>}>
      <div className="janela-c">
        {lista.length ? (
          <table className="pl-tab-nomes">
            <thead><tr><th>Nome</th><th>Aponta para</th><th /></tr></thead>
            <tbody>
              {lista.map((n) => (
                <tr key={n.n}>
                  <td><b>{n.n}</b></td>
                  <td><button type="button" className="lnk" onClick={() => { aoIr(n); aoFechar(); }}>{paraMostrar(n.ref)}</button></td>
                  <td className="acoes">
                    {!somenteLeitura && aoMudar && <button type="button" className="iconbtn" title="Mudar o valor ou para onde aponta (todas as fórmulas acompanham)" aria-label={'Mudar ' + n.n} onClick={() => aoMudar(n)}><Icone n="formatar" /></button>}
                    {!somenteLeitura && <button type="button" className="iconbtn" title="Renomear (troca em todas as fórmulas)" aria-label={'Renomear ' + n.n} onClick={() => aoRenomear(n)}><Icone n="renomear" /></button>}
                    {!somenteLeitura && <button type="button" className="iconbtn" title="Excluir o nome" aria-label={'Excluir ' + n.n} onClick={() => aoExcluir(n)}><Icone n="lixeira" /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>Nenhum nome ainda. Selecione uma célula (ex.: a meta do cloro), toque em "Dar nome" e escreva, por exemplo, Meta_Cloro. Depois use =SE(B2&gt;=Meta_Cloro;...).</p>}
      </div>
    </Janela>
  );
}

/* ---------- de onde vem / quem usa (PL14) ---------- */
export function JanelaOrigem({ titulo, de, para, aoIr, aoFechar, aoFluxo, nomeCel }) {
  const linha = (x, i) => (
    <li key={i}><button type="button" className="lnk" onClick={() => { aoIr(x); aoFechar(); }}>{x.rotulo}</button>{x.detalhe && <span>{x.detalhe}</span>}</li>
  );
  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <div className="janela-c pl-origem">
        <h4>De onde vem <small>(o que a conta de {nomeCel} usa)</small></h4>
        {de.length ? <ul>{de.map(linha)}</ul> : <p>Esta célula não tem fórmula.</p>}
        <h4>Quem usa esta célula <small>(fórmulas de qualquer aba que dependem de {nomeCel})</small></h4>
        {para.length ? <ul>{para.map(linha)}</ul> : <p>Nenhuma fórmula usa esta célula. Dá para apagar sem quebrar conta.</p>}
        <p className="qd-dica">Alt+← volta para onde você estava.</p>
        {aoFluxo && (de.length > 0 || para.length > 0) && <button type="button" className="btn sm" onClick={aoFluxo}><Icone n="fluxoConta" />Desenhar a conta</button>}
      </div>
    </Janela>
  );
}

/* ---------- localizar e substituir ---------- */
export function JanelaLocalizar({ aoAchar, aoSubstituir, aoFechar, somenteLeitura }) {
  const [q, setQ] = useState('');
  const [novo, setNovo] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <Janela titulo="Localizar e substituir" icone="busca" subtitulo={somenteLeitura ? 'Só procurar (arquivo somente leitura)' : 'Acha em todas as abas'} aoFechar={aoFechar} classe="rg-jan loc-jan"
      rodape={(
        <>
          <button type="button" className="btn sm" onClick={aoFechar}>Fechar</button>
          <span style={{ flex: 1 }} />
          {!somenteLeitura && <button type="button" className="btn sm" data-loc-trocar disabled={!q} onClick={() => setMsg(aoSubstituir(q, novo))}>Trocar todos</button>}
          <button type="button" className="btn sm primary" data-loc-achar disabled={!q} onClick={() => setMsg(aoAchar(q))}>Achar o próximo</button>
        </>
      )}>
      <div className="janela-c">
        <section className="rg-cartao">
          <span className="rg-cab">O que procurar</span>
          <label className="campo rg-campo"><span>Procurar</span><input value={q} data-foco data-loc-q onChange={(ev) => setQ(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter' && q) setMsg(aoAchar(q)); }} /></label>
          {!somenteLeitura && <label className="campo rg-campo"><span>Trocar por</span><input value={novo} data-loc-novo onChange={(ev) => setNovo(ev.target.value)} /></label>}
        </section>
        {msg && <p role="status" className="loc-msg" data-loc-msg>{msg}</p>}
      </div>
    </Janela>
  );
}

/* ---------- barra de símbolos do celular (PL19) ---------- */
export const SIMBOLOS = ['=', ';', '(', ')', ':', '$', '"', '<', '>', '&'];
export function BarraSimbolos({ aoInserir, funcoes }) {
  return (
    <div className="pl-simbolos" role="toolbar" aria-label="Símbolos da fórmula" onPointerDown={(ev) => ev.preventDefault()}>
      {SIMBOLOS.map((s) => <button key={s} type="button" onClick={() => aoInserir(s)}>{s}</button>)}
      {funcoes.map((f) => <button key={f} type="button" className="fn" onClick={() => aoInserir(f + '(')}>{f}</button>)}
    </div>
  );
}

/** Código com zero na frente (001): o número perde o zero. Pergunta se é para guardar como texto (estoque, lotes, amostras). */
/** Conta que deu número pequeno numa célula formatada como data (aparece como 31/12/1899). */
export function JanelaNumeroData({ valor, mostra, aoEscolher, aoFechar }) {
  return (
    <Janela titulo="A célula está como data" icone="data" aoFechar={aoFechar} classe="pl-jzeros" rodape={(
      <>
        <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
        <span className="sp" />
        <button type="button" className="btn" onClick={() => aoEscolher('d')}>Deixar como data</button>
        <button type="button" className="btn primary" onClick={() => aoEscolher('n')}><Icone n="check" />Mostrar como número</button>
      </>
    )}>
      <div className="janela-c">
        <p>Esta conta deu <b>{valor}</b>, mas a célula está formatada como data e mostraria <b>{mostra}</b>.</p>
        <p className="qd-dica">Para contas de contagem, soma ou divisão, o número é o mais claro.</p>
      </div>
    </Janela>
  );
}

export function JanelaZeros({ codigos, colunas, colar, aoEscolher, aoFechar }) {
  const [lembrar, setLembrar] = useState(true);
  const unicos = [...new Set(codigos)];
  const ex = unicos.slice(0, 3).join(', ') + (unicos.length > 3 ? '…' : '');
  const virando = unicos[0].replace(/^0+/, '') || '0';
  const letras = colunas.map(letraCol);
  const ondeLembrar = letras.length === 1 ? `a coluna ${letras[0]}` : `as colunas ${letras.join(', ')}`;
  return (
    <Janela titulo="Código com zero na frente" icone="texto" aoFechar={aoFechar} classe="pl-jzeros" rodape={(
      <>
        <button type="button" className="btn" onClick={aoFechar}>Cancelar</button>
        <span className="sp" />
        <button type="button" className="btn" onClick={() => aoEscolher('n', lembrar)}>Virar número</button>
        <button type="button" className="btn primary" onClick={() => aoEscolher('t', lembrar)}><Icone n="check" />Manter como texto</button>
      </>
    )}>
      <div className="janela-c">
        <p>{colar
          ? <>Na colagem há {codigos.length} {codigos.length === 1 ? 'código que começa' : 'códigos que começam'} com zero ({ex}). Como número, o zero some.</>
          : <>O código <b>{unicos[0]}</b> começa com zero. Como número, vira <b>{virando}</b> e o zero some.</>}</p>
        <p className="qd-dica">Para estoque e para códigos de lote ou de amostra, o texto é o mais seguro: o código fica do jeito que você escreveu.</p>
        <label className="chave"><input type="checkbox" checked={lembrar} onChange={(ev) => setLembrar(ev.target.checked)} />Lembrar a escolha para {ondeLembrar}</label>
      </div>
    </Janela>
  );
}
