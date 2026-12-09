/* Vértice Docs · Documento (v0.6.167, 0.8.0c): a janela Escolher Elemento Gráfico SmartArt (os grupos à esquerda, os layouts no meio
   e a prévia com a descrição à direita, como no Word) e o Painel de Texto (cada linha uma forma: Enter cria outra, Tab rebaixa,
   Shift+Tab promove, Backspace na linha vazia apaga). Padrão Camadas. Carrega só quando abre. */
import { useEffect, useRef, useState } from 'react';
import { Janela, usarEsc } from '../ui/comum.jsx';
import { LAYOUTS, formasDoLayout, nosIniciais } from './smartArtLayouts.js';
import { desenhoXml, lerDesenho, guid } from './smartArtDoc.js';
import { elementoDesenho, carregarDesenho, PRONTOS, plano, smartArtDe } from './smartArtVista.js';

const GRUPOS = ['Todos', 'Lista', 'Processo', 'Ciclo', 'Hierarquia', 'Relação', 'Matriz', 'Pirâmide', 'Qualidade'];
const ITENS = [...LAYOUTS.map((l) => ({ k: l.id, nome: l.nome, grupo: l.grupo, desc: l.desc, layout: l.id })), ...PRONTOS.map((p) => ({ k: 'pronto:' + p.id, nome: p.nome, grupo: 'Qualidade', desc: p.desc, layout: p.layout, textos: p.textos }))];
let seq = 0;
const comTexto = (l, textos, rot) => l.map((n, i) => ({ ...n, id: 'p' + ++seq, texto: textos ? textos[i] || '' : rot ? rot(i) : '', filhos: comTexto(n.filhos, null, rot) }));
/** o desenho de um layout de exemplo (w × h pt) */
export function Previa({ item, w, h, comNomes = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nos = item.textos ? item.textos.map((t) => ({ id: 'p' + ++seq, texto: t, filhos: [] })) : comTexto(nosIniciais(item.layout), null, comNomes ? (i) => 'Texto ' + (i + 1) : null);
    const des = lerDesenho(desenhoXml(formasDoLayout(item.layout, nos, 432, 252), 432, 252));
    el.textContent = '';
    const d = elementoDesenho(document, des, w, h, new Set(comNomes ? [] : des.formas.map((f) => f.modelId)));
    d.querySelectorAll('.dc-sa-ph').forEach((x) => x.remove());
    el.appendChild(d);
  }, [item.k, w, h, comNomes]);
  return <span ref={ref} className="dc-sa-previa" style={{ width: w + 'pt', height: h + 'pt' }} aria-hidden="true" />;
}

/** Inserir › SmartArt */
export function JanelaSmartArt({ aoFechar, aoOk }) {
  const [pronto, setPronto] = useState(false);
  const [grupo, setGrupo] = useState('Todos');
  const [k, setK] = useState('default');
  useEffect(() => { carregarDesenho().then(() => setPronto(true)); }, []);
  const lista = ITENS.filter((i) => grupo === 'Todos' || i.grupo === grupo), item = ITENS.find((i) => i.k === k) || ITENS[0];
  return (
    <Janela titulo="Escolher Elemento Gráfico SmartArt" icone="n:smartArt" subtitulo="20 layouts do Word e o Ciclo PDCA" aoFechar={aoFechar} classe="dc-jan-smartart"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => { aoFechar(); aoOk(k); }}>OK</button></>}>
      <div className="dc-sa-jan">
        <nav className="dc-sa-grupos" aria-label="Grupos de SmartArt">
          {GRUPOS.map((g) => <button key={g} type="button" className={'dc-sa-grupo' + (g === grupo ? ' on' : '')} aria-pressed={g === grupo} data-sa-grupo={g} onClick={() => setGrupo(g)}>{g}</button>)}
        </nav>
        <section className="rg-cartao dc-sa-lista" aria-label="Layouts">
          <span className="rg-cab">{grupo.toUpperCase()}</span>
          <div className="dc-sa-grade">
            {pronto && lista.map((i) => (
              <button key={i.k} type="button" className={'dc-sa-item' + (i.k === k ? ' on' : '')} title={i.nome} aria-label={i.nome} aria-pressed={i.k === k} data-sa-layout={i.k} onClick={() => setK(i.k)} onDoubleClick={() => { aoFechar(); aoOk(i.k); }}>
                <Previa item={i} w={60} h={35} />
              </button>
            ))}
          </div>
        </section>
        <section className="rg-cartao dc-sa-lado">
          <span className="rg-cab">PRÉVIA</span>
          {pronto && <Previa item={item} w={150} h={88} comNomes />}
          <strong className="dc-sa-nome">{item.nome}</strong>
          <p className="dc-sa-desc">{item.desc}</p>
        </section>
      </div>
    </Janela>
  );
}

/** o Painel de Texto do SmartArt escolhido. ed = o editor do Documento (ed.graficos.ed = as peças); aoFechar */
export function PainelSmartArt({ ed, aoFechar }) {
  const ref = useRef(null);
  const [api, setApi] = useState(null);
  const [linhas, setLinhas] = useState([]);
  const tempo = useRef(null), foco = useRef(null);
  usarEsc(aoFechar, true, ref);
  useEffect(() => {
    const a = smartArtDe({ ...ed.graficos.ed, aoJanela: () => {} });
    setApi(a);
    a.carregar().then(() => { const e = a.estado(); if (e) setLinhas(plano(e.nos)); });
    const t = setInterval(() => {
      if (!a.selecionado()) { aoFechar(); return; }
      if (ref.current && ref.current.contains(document.activeElement)) return;
      const e = a.estado(); if (e) setLinhas((v) => (JSON.stringify(plano(e.nos)) === JSON.stringify(v) ? v : plano(e.nos)));
    }, 400);
    return () => { clearInterval(t); clearTimeout(tempo.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (foco.current != null && ref.current) { const i = ref.current.querySelectorAll('input')[foco.current]; if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } foco.current = null; } });
  const gravar = (ls, ja = false) => { setLinhas(ls); clearTimeout(tempo.current); const f = () => api && api.linhas(ls); if (ja) f(); else tempo.current = setTimeout(f, 300); };
  const tecla = (ev, i) => {
    const ls = linhas;
    if (ev.key === 'Enter') { ev.preventDefault(); const n = [...ls]; n.splice(i + 1, 0, { id: guid(), texto: '', nivel: ls[i].nivel }); foco.current = i + 1; gravar(n, true); }
    else if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); if (i > 0 && ls[i - 1].nivel >= ls[i].nivel) { foco.current = i; gravar(ls.map((l, k) => (k === i ? { ...l, nivel: l.nivel + 1 } : l)), true); } }
    else if (ev.key === 'Tab' && ev.shiftKey) { ev.preventDefault(); if (ls[i].nivel > 0) { foco.current = i; gravar(ls.map((l, k) => (k === i ? { ...l, nivel: l.nivel - 1 } : l)), true); } }
    else if (ev.key === 'Backspace' && !ls[i].texto && ls.length > 1) { ev.preventDefault(); foco.current = Math.max(0, i - 1); gravar(ls.filter((_, k) => k !== i), true); }
    else if (ev.key === 'ArrowUp' && i > 0) { ev.preventDefault(); foco.current = i - 1; setLinhas([...ls]); }
    else if (ev.key === 'ArrowDown' && i < ls.length - 1) { ev.preventDefault(); foco.current = i + 1; setLinhas([...ls]); }
  };
  return (
    <aside ref={ref} className="dc-sa-painel" role="dialog" aria-label="Painel de Texto do SmartArt" data-painel-smartart>
      <header className="dc-sa-painel-cab"><span>Digite seu texto aqui</span><button type="button" className="iconbtn" aria-label="Fechar o Painel de Texto" onClick={aoFechar}><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button></header>
      <ul className="dc-sa-linhas">
        {linhas.map((l, i) => (
          <li key={l.id} style={{ paddingLeft: 8 + l.nivel * 18 + 'px' }}>
            <span className="dc-sa-bola" aria-hidden="true" />
            <input value={l.texto} placeholder="[Texto]" aria-label={`Forma ${i + 1}, nível ${l.nivel + 1}`} data-sa-linha={i} onFocus={() => api && api.escolherAtual(l.id)}
              onChange={(e) => gravar(linhas.map((x, k) => (k === i ? { ...x, texto: e.target.value } : x)))} onKeyDown={(e) => tecla(e, i)} />
          </li>
        ))}
      </ul>
      <p className="dc-sa-painel-dica">Enter cria uma forma; Tab rebaixa e Shift+Tab promove.</p>
    </aside>
  );
}
