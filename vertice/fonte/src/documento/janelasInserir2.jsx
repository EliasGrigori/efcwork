/* Vértice Docs · Documento (v0.6.248): as janelas Planilha no Documento, Instantâneo de Tela e Brilho e Reflexo. Carregam ao abrir. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { cssEfeitos, familiaCss } from './estilos.js';
import { TAMANHOS_BRILHO, CORES_BRILHO, REFLEXOS } from './brilhoReflexo.js';
import './inserir2.css';
import './ligacoes.css'; /* v0.6.250 */
const Pe = ({ aoFechar, ok, rotulo, off, dado, extra }) => <>{extra}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>{ok && <button type="button" className="btn sm primary" disabled={!!off} {...{ [dado]: true }} onClick={ok}>{rotulo}</button>}</>;

/* ---------- Planilha ---------- */
export function JanelaPlanilhaDoc({ dados, banco, cx, aoOk, aoFechar }) {
  const [ligar, setLigar] = useState(true), [oque, setOque] = useState('t'), [graf, setGraf] = useState(''), [lista, setLista] = useState(null), [livro, setLivro] = useState(null), [aba, setAba] = useState(''), [area, setArea] = useState(''), [op, setOp] = useState({ cores: true, grade: false, repetir: true, novas: true }), [erro, setErro] = useState(''), [lendo, setLendo] = useState(''), arq = useRef(null), M = useRef(null);
  useEffect(() => { Promise.resolve(banco ? banco.fichas() : []).catch(() => []).then((l) => setLista(l.filter((f) => f.tipo === 'planilha' && f.status !== 'lixeira').sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR')))); }, [banco]);
  const abrir = async (conteudo, nome, fic = null) => {
    const [P, { Motor }, { normalizarPlanilha }, L, G] = await Promise.all([import('./planilhaTabela.js'), import('../planilha/motor.js'), import('../planilha/modelo.js'), import('./ligacoesPlanilha.js'), import('./graficoDaPlanilha.js')]), c = normalizarPlanilha(conteudo), abas = c.ordem.map((id) => c.abas[id]).filter((a) => a && !a.oculta && !a.painel);
    const graficos = G.graficosDoLivro(c); if (!abas.length && !graficos.length) throw new Error('A planilha não tem abas com células.'); M.current = { P, L, motor: new Motor(c) };
    setLivro({ c, nome, abas, fic, graficos }); setOque(abas.length ? 't' : 'g'); setGraf((graficos.find((x) => x.vai) || {}).id || ''); if (!abas.length) return; const p = abas.find((a) => P.areaComDados(c, a.id, M.current.motor)) || abas[0]; escolher(p.id, c); setErro('');
  };
  const escolher = (id, c = livro.c) => { const { P, motor } = M.current, f = P.areaComDados(c, id, motor), t = f ? P.textoDaArea(f) : ''; setAba(id); setArea(t); const g = P.lerArea(c, id, motor, t); setOp((o) => ({ ...o, grade: !g.erro && !g.temBorda })); };
  const faz = async (nome, fn) => { setErro(''); setLendo(nome); try { await fn(); } catch (e) { setErro((e && e.message) || String(e)); } setLendo(''); };
  const ficha = (f) => faz(f.nome, async () => { const r = await banco.abrir(f.id); await abrir(r.conteudo, f.nome, r.ficha); });
  const arquivo = (f0) => faz(f0.name, async () => { const f = await (await import('../ui/senhaArquivo.jsx')).destravar(f0, cx); if (!f) return; const r = await (await import('../planilha/xlsx/abrir.js')).lerArquivoExcel(f); await abrir(r.conteudo, f.name.replace(/\.\w+$/, '')); });
  const g = useMemo(() => (livro && M.current ? M.current.P.lerArea(livro.c, aba, M.current.motor, area) : null), [livro, aba, area]);
  /* v0.6.250: ligada = a marca vai no texto alternativo; a área sugerida (só a parte com dados) acompanha as linhas novas */
  const dg = useMemo(() => { if (!livro || oque !== 'g' || !graf) return null; const x = livro.graficos.find((q) => q.id === graf); return x && { x, svg: '' }; }, [livro, oque, graf]), toda = !!(livro && M.current && oque === 't' && (() => { const f = M.current.P.areaComDados(livro.c, aba, M.current.motor); return f && M.current.P.textoDaArea(f) === area; })());
  const [gr, setGr] = useState(null); useEffect(() => { setGr(null); if (!dg) return undefined; let vivo = true; const { L, motor } = M.current; Promise.all([L.lerDaPlanilha({ c: livro.c, motor }, { tipo: 'g', aba: dg.x.aba, alvo: dg.x.id, op: { novas: !!livro.fic && ligar && op.novas } }), import('./graficoDoc.js')]).then(([r, K]) => { if (vivo) setGr(r.erro ? r : { ...r, svg: K.svgDoXml(r.xml, r.w, r.h) }); }).catch((e) => vivo && setGr({ erro: (e && e.message) || String(e) })); return () => { vivo = false; }; }, [dg, ligar, op.novas]); // eslint-disable-line react-hooks/exhaustive-deps
  const marcaDe = (o) => (livro.fic && ligar ? { id: livro.fic.id, nome: livro.nome, modo: 'p', selo: M.current.L.seloDaFicha(livro.fic), op, ...o } : null);
  const ok = async () => {
    const { P, L, motor } = M.current;
    if (oque === 'g') { if (!gr || gr.erro) return; await faz(livro.nome, () => dados.porGrafico({ livro: { c: livro.c, motor }, novo: gr, m: marcaDe({ tipo: 'g', aba: dg.x.aba, alvo: dg.x.id, dig: gr.dig }) })); aoFechar(); return; }
    if (!g || g.erro) return; const m = marcaDe({ tipo: 't', aba, alvo: toda ? '*' : g.area }); let xml = P.tabelaDaPlanilha(g, dados.largura, '%ESTILO%', op); if (m) { m.dig = L.digital(JSON.stringify(g.linhas)); xml = xml.replace(/<w:tblPr>[\s\S]*?<\/w:tblPr>/, (t) => L.marcarTabela(t, m)); } aoOk(xml);
  };
  const marca = (k, r, off) => <label className="dc-marca"><input type="checkbox" checked={op[k] && !off} disabled={off} data-pd={k} onChange={(e) => setOp({ ...op, [k]: e.target.checked })} /> {r}</label>;
  const bd = (x, s) => (x.e.bd[s] ? `${[0, 1, 1.6, 2.2][x.e.bd[s]] || 1}px solid ${(x.e.bdcs || {})[s] || x.e.bdc || '#000'}` : op.grade ? '1px solid #bfbfbf' : '1px dotted #e3e3e3');
  return (
    <Janela titulo="Planilha no Documento" icone="n:planilhaNoDoc" subtitulo={livro ? livro.nome : 'Uma parte da planilha vira uma tabela do documento'} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-pd"
      rodape={<Pe aoFechar={aoFechar} ok={livro && ok} rotulo="Inserir" dado="data-pd-ok" off={oque === 'g' ? !gr || !!gr.erro : !g || !!g.erro} extra={livro ? <button type="button" className="btn sm" data-pd-trocar onClick={() => { setLivro(null); setErro(''); }}>Trocar planilha</button> : <button type="button" className="btn sm" data-pd-arquivo onClick={() => arq.current && arq.current.click()}>Arquivo do Excel…</button>} />}>
      <div className="janela-c" data-janela-planilha-doc>
        <input ref={arq} type="file" hidden accept=".xlsx,.xlsm,.xls,.ods" data-pd-input onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) arquivo(f); }} />
        {erro && <p className="rg-alerta nivel-warning" role="alert">{erro}</p>}
        {lendo && <p className="dc-pr-resumo" role="status">Abrindo {lendo}…</p>}
        {!livro && !lendo && <section className="rg-cartao"><span className="rg-cab">Planilhas do Vértice</span>
          {lista === null ? <p className="dc-pr-resumo">Procurando…</p> : !lista.length ? <p className="dc-pr-resumo">Não há planilhas. Use “Arquivo do Excel…”.</p>
            : <ul className="dc-lado-lista">{lista.map((f) => <li key={f.id}><button type="button" data-pd-planilha={f.id} onClick={() => ficha(f)}><Icone n="planilha" /><span><b>{f.nome}</b><small>Planilha do Vértice</small></span></button></li>)}</ul>}
        </section>}
        {livro && !lendo && livro.graficos.length > 0 && livro.abas.length > 0 && <div className="rg-seg" role="group" aria-label="O que inserir">{[['t', 'Células'], ['g', 'Gráfico']].map(([k, n]) => <button key={k} type="button" className={'btn sm' + (oque === k ? ' on' : '')} aria-pressed={oque === k} data-pd-oque={k} onClick={() => setOque(k)}>{n}</button>)}</div>}
        {livro && !lendo && livro.fic && <label className="dc-marca dc-pd-ligar"><input type="checkbox" checked={ligar} data-pd-ligar onChange={(e) => setLigar(e.target.checked)} /> <span>Ligar à planilha: quando ela mudar, o documento avisa e atualiza</span></label>}
        {livro && !lendo && oque === 'g' && <>
          <label className="campo rg-campo"><span>Gráfico</span><select value={graf} data-pd-grafico onChange={(e) => setGraf(e.target.value)}>{livro.graficos.map((x) => <option key={x.id} value={x.id} disabled={!x.vai}>{x.nome} ({x.vai ? (x.nome === x.tipo ? '' : x.tipo + ', ') + x.nomeAba : 'este tipo ainda não vai para o Documento'})</option>)}</select></label>
          {gr && gr.erro ? <p className="rg-alerta nivel-warning" role="alert" data-pd-erro>{gr.erro}</p> : <div className="dc-pd-previa grafico" data-pd-previa-g dangerouslySetInnerHTML={{ __html: (gr && gr.svg) || '' }} />}
          {livro.fic && ligar && <div className="dc-pd-ops">{marca('novas', 'Levar junto as linhas novas escritas logo abaixo dos dados')}</div>}
          {gr && gr.novas > 0 && <p className="dc-pr-resumo" data-pd-novas>{gr.novas === 1 ? 'A linha' : `As ${gr.novas} linhas`} logo abaixo da área do gráfico já {gr.novas === 1 ? 'entrou' : 'entraram'}: na planilha o gráfico ainda não {gr.novas === 1 ? 'a mostra' : 'as mostra'}.</p>}
        </>}
        {livro && !lendo && oque === 't' && <>
          <div className="dc-pd-topo">
            <label className="campo rg-campo"><span>Aba</span><select value={aba} data-pd-aba onChange={(e) => escolher(e.target.value)}>{livro.abas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}</select></label>
            <label className="campo rg-campo"><span>Área</span><input value={area} data-pd-area spellCheck={false} placeholder="A1:F20" onChange={(e) => setArea(e.target.value.toUpperCase())} /></label>
          </div>
          <div className="dc-pd-ops">{marca('cores', 'Cores e bordas da planilha')}{marca('grade', 'Linhas de grade finas', !op.cores)}{marca('repetir', 'Repetir a 1ª linha em cada folha')}</div>
          {g && g.erro ? <p className="rg-alerta nivel-warning" role="alert" data-pd-erro>{g.erro}</p> : g && <>
            <div className="dc-pd-previa"><table><colgroup>{g.larg.map((w, k) => <col key={k} style={{ width: Math.max(28, w) }} />)}</colgroup><tbody>{g.linhas.slice(0, 40).map((l, i) => <tr key={i}>{l.map((x, k) => (x.some || x.cont ? null
              : <td key={k} colSpan={x.cs || 1} rowSpan={x.rs || 1} style={{ textAlign: { c: 'center', d: 'right' }[x.al], fontWeight: x.e.b ? 700 : 400, fontStyle: x.e.i ? 'italic' : undefined, ...(op.cores ? { background: x.e.fundo, color: x.cor || x.e.cor, borderTop: bd(x, 't'), borderBottom: bd(x, 'b'), borderLeft: bd(x, 'l'), borderRight: bd(x, 'r') } : { border: '1px solid #555' }) }}>{x.t}</td>))}</tr>)}</tbody></table></div>
            <p className="dc-pr-resumo" data-pd-resumo>{g.linhas.length.toLocaleString('pt-BR')} {g.linhas.length === 1 ? 'linha' : 'linhas'} e {g.larg.length} {g.larg.length === 1 ? 'coluna' : 'colunas'}{g.escondidas ? ` (${g.escondidas} escondidas ficam de fora)` : ''}. {livro.fic && ligar ? (toda ? 'As linhas novas da planilha entram junto ao atualizar.' : 'Só esta área fica ligada.') : 'Entram os valores de agora: se a planilha mudar, insira de novo.'}</p>
          </>}
        </>}
      </div>
    </Janela>
  );
}

/* ---------- Instantâneo de Tela ---------- */
export function JanelaInstantaneo({ dados, aoFechar }) {
  const [foto, setFoto] = useState(null), [erro, setErro] = useState(''), [indo, setIndo] = useState(false), [r, setR] = useState(null), box = useRef(null), ini = useRef(null), da = typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia;
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto.url); }, [foto]);
  const capturar = async () => {
    setErro(''); setIndo(true); let s = null;
    try {
      let controller; try { controller = new CaptureController(); controller.setFocusBehavior && controller.setFocusBehavior('no-focus-change'); } catch { controller = undefined; } /* fica no Vértice depois de escolher a janela */
      s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, ...(controller ? { controller } : {}) });
      const v = document.createElement('video'); v.muted = true; v.srcObject = s; await v.play(); await new Promise((ok) => setTimeout(ok, 350)); /* a 1ª imagem costuma vir com o aviso do navegador */
      const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; if (!cv.width) throw new Error('A captura veio vazia.'); cv.getContext('2d').drawImage(v, 0, 0);
      const b = await new Promise((ok) => cv.toBlob(ok, 'image/png')); setFoto({ url: URL.createObjectURL(b), w: cv.width, h: cv.height, cv }); setR(null);
    } catch (e) { if (!e || e.name !== 'NotAllowedError') setErro('Não deu para capturar a tela: ' + ((e && e.message) || e)); else setErro('A captura não começou: nenhuma tela foi escolhida, ou o navegador não deu permissão.'); }
    if (s) s.getTracks().forEach((t) => t.stop()); setIndo(false);
  };
  const ponto = (e) => { const b = box.current.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(1, Math.max(0, (e.clientY - b.top) / b.height))]; };
  const desce = (e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); ini.current = ponto(e); setR(null); };
  const anda = (e) => { if (!ini.current) return; const p = ponto(e), a = ini.current; setR({ x: Math.min(a[0], p[0]), y: Math.min(a[1], p[1]), w: Math.abs(p[0] - a[0]), h: Math.abs(p[1] - a[1]) }); };
  const sobe = () => { ini.current = null; setR((q) => (q && q.w * foto.w >= 8 && q.h * foto.h >= 8 ? q : null)); };
  const inserir = async () => {
    const q = r || { x: 0, y: 0, w: 1, h: 1 }, cv = document.createElement('canvas'), X = Math.round(q.x * foto.w), Y = Math.round(q.y * foto.h); cv.width = Math.max(1, Math.round(q.w * foto.w)); cv.height = Math.max(1, Math.round(q.h * foto.h)); cv.getContext('2d').drawImage(foto.cv, -X, -Y);
    const b = await new Promise((ok) => cv.toBlob(ok, 'image/png')); aoFechar(); dados.inserir(new File([b], 'Instantâneo de tela.png', { type: 'image/png' }));
  };
  return (
    <Janela titulo="Instantâneo de Tela" icone="n:instantaneo" subtitulo={foto ? 'Arraste na imagem para recortar um pedaço' : 'A foto de uma janela ou da tela entra no documento'} aoFechar={aoFechar} classe={'rg-jan dc-jan dc-jan-it' + (foto ? ' com' : '')}
      rodape={<Pe aoFechar={aoFechar} ok={foto ? inserir : null} rotulo={r ? 'Inserir o recorte' : 'Inserir'} dado="data-it-ok" extra={foto && <button type="button" className="btn sm" data-it-outra disabled={indo} onClick={capturar}>Capturar outra</button>} />}>
      <div className="janela-c" data-janela-instantaneo>
        {erro && <p className="rg-alerta nivel-warning" role="alert">{erro}</p>}
        {!foto && (da ? <div className="dc-it-comeco"><Icone n="n:instantaneo" /><p>O navegador vai perguntar qual tela, janela ou guia você quer mostrar. O Vértice tira uma foto só e para de olhar na mesma hora.</p><button type="button" className="btn primary" data-it-capturar disabled={indo} onClick={capturar}>{indo ? 'Esperando a escolha…' : 'Escolher a tela ou a janela'}</button></div>
          : <p className="dc-pr-resumo" data-it-sem>Este aparelho não deixa um app da internet fotografar a tela. Tire o print pelo próprio aparelho e ponha no documento por Inserir › Imagens.</p>)}
        {foto && <><div className="dc-it-foto" ref={box} data-it-foto onPointerDown={desce} onPointerMove={anda} onPointerUp={sobe} onPointerCancel={sobe}><img src={foto.url} alt="A tela capturada" draggable={false} />{r && <i style={{ left: r.x * 100 + '%', top: r.y * 100 + '%', width: r.w * 100 + '%', height: r.h * 100 + '%' }} />}</div>
          <p className="dc-pr-resumo" data-it-medida>{r ? `Recorte de ${Math.round(r.w * foto.w)} × ${Math.round(r.h * foto.h)} pontos. ` : `Tela inteira: ${foto.w} × ${foto.h} pontos. `}{r && <button type="button" className="btn sm" data-it-inteira onClick={() => setR(null)}>Usar a tela inteira</button>}</p></>}
      </div>
    </Janela>
  );
}

/* ---------- Brilho e Reflexo ---------- */
const emObjeto = (css) => Object.fromEntries(css.split(';').filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()).replace(/^webkit/, 'Webkit'), d.slice(i + 1).trim()]; }));
const corDe = (c) => { const t = CORES_BRILHO.find((x) => x[0] === c); return t ? '#' + t[1] : '#' + String(c || '').replace('#', ''); };
const estilo = (t, b, k, pt) => { const x = REFLEXOS.find((q) => q[0] === k), r = { ...t, pt, w14Brilho: b ? { rad: b.rad, cor: corDe(b.cor) } : null, w14Reflexo: x ? { ini: x[2], fim: x[3], dist: x[4] } : null }; return emObjeto(`font-family:${familiaCss(r.fonte || 'Calibri')};font-size:${pt}pt;line-height:1.22;color:${r.cor || '#000'};font-weight:${r.negrito ? 700 : 400};font-style:${r.italico ? 'italic' : 'normal'};` + cssEfeitos(r)); };
export function JanelaBrilhoReflexo({ dados, aoOk, aoFechar }) {
  const t = dados.trecho || {}, deTema = (h) => { const x = CORES_BRILHO.find((q) => '#' + q[1] === String(h || '').toUpperCase()); return x ? x[0] : String(h || '').replace('#', '').toUpperCase(); };
  const b0 = dados.brilho ? { rad: dados.brilho.rad, cor: deTema(dados.brilho.cor) } : null, [aba, setAba] = useState(dados.aba || 'brilho'), [b, setB] = useState(b0), [k, setK] = useState(dados.reflexo || '');
  const ok = () => { const o = {}; if (JSON.stringify(b) !== JSON.stringify(b0)) o.brilho = b; if (k !== (dados.reflexo || '')) o.reflexo = k || null; aoOk(Object.keys(o).length ? o : null); };
  const pinta = (cor) => setB({ rad: b ? b.rad : 8, cor }), outra = b && !CORES_BRILHO.some((x) => x[0] === b.cor);
  return (
    <Janela titulo="Brilho e Reflexo" icone="n:efeitosTexto" subtitulo="Para títulos e chamadas" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-br" rodape={<Pe aoFechar={aoFechar} ok={ok} rotulo="Aplicar" dado="data-br-ok" />}>
      <div className="janela-c" data-janela-brilho>
        <div className="dc-br-previa" data-br-previa><span style={estilo(t, b, k, Math.min(30, Math.max(12, Math.round((Math.min(innerWidth, 520) - 80) / Math.max(1, dados.amostra.length) * 1.4))))}>{dados.amostra}</span></div>
        <div className="rg-seg" role="tablist" aria-label="Efeito">{[['brilho', 'Brilho'], ['reflexo', 'Reflexo']].map(([q, n]) => <button key={q} type="button" role="tab" aria-selected={aba === q} aria-pressed={aba === q} className={'btn sm' + (aba === q ? ' on' : '')} data-br-aba={q} onClick={() => setAba(q)}>{n}</button>)}</div>
        {aba === 'brilho' ? <section className="rg-cartao dc-br-corpo">
          <span className="rg-cab">Cor</span>
          <div className="dc-br-cores"><button type="button" className={'btn sm' + (b ? '' : ' on')} aria-pressed={!b} data-br-cor="nenhum" onClick={() => setB(null)}>Sem brilho</button>{CORES_BRILHO.map(([q, h, n]) => <button key={q} type="button" className="dc-br-cor" aria-label={n} title={n} aria-pressed={!!b && b.cor === q} data-br-cor={q} style={{ background: '#' + h }} onClick={() => pinta(q)} />)}
            <label className="dc-br-cor outra" title="Outra cor" aria-label="Outra cor" data-on={outra || undefined} style={outra ? { background: corDe(b.cor) } : undefined}><input type="color" value={outra ? corDe(b.cor) : '#c00000'} data-br-cor-livre onChange={(e) => pinta(e.target.value.replace('#', '').toUpperCase())} /></label></div>
          <span className="rg-cab">Tamanho</span>
          <div className="rg-seg">{TAMANHOS_BRILHO.map((n) => <button key={n} type="button" className={'btn sm' + (b && b.rad === n ? ' on' : '')} aria-pressed={!!b && b.rad === n} data-br-tam={n} onClick={() => setB({ cor: b ? b.cor : 'accent1', rad: n })}>{n} pt</button>)}</div>
        </section> : <section className="rg-cartao dc-br-corpo">
          <button type="button" className={'btn sm dc-br-sem' + (k ? '' : ' on')} aria-pressed={!k} data-br-reflexo="nenhum" onClick={() => setK('')}>Sem reflexo</button>
          <div className="dc-br-grade">{REFLEXOS.map(([q, n]) => <button key={q} type="button" className={k === q ? 'on' : undefined} aria-pressed={k === q} title={n} aria-label={n} data-br-reflexo={q} onClick={() => setK(q)}><span style={estilo({ ...t, cor: '#222' }, null, q, 20)}>Abc</span><small>{n}</small></button>)}</div>
        </section>}
      </div>
    </Janela>
  );
}
