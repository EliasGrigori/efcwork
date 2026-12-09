/* Vértice Docs · Documento (v0.6.161, 0.7.8c): Revisão › Ler em Voz Alta, como no Word.
   A barra no alto da folha com Anterior, Reproduzir/Pausar, Próximo e as Configurações (velocidade e voz). Lê do cursor
   (ou só o texto escolhido), parágrafo por parágrafo, com a voz do navegador; a palavra lida fica pintada e a folha rola
   junto. Teclas do Word: Ctrl+Espaço reproduz ou pausa, Ctrl+seta esquerda/direita vai ao parágrafo anterior/próximo,
   Alt+seta esquerda/direita muda a velocidade. Carrega só quando abre. */
import { useEffect, useRef, useState } from 'react';
import { Icone, usarEsc } from '../ui/comum.jsx';
import { chaveBusca } from './buscaDoc.js';
import { paragrafosParaLer, palavraEm } from './vozDoc.js';

const CHAVE = 'vertice-voz-doc';
const lerPrefs = () => { try { return { veloc: 1, voz: '', ...JSON.parse(localStorage.getItem(CHAVE) || '{}') }; } catch { return { veloc: 1, voz: '' }; } };
const guardar = (p) => { try { localStorage.setItem(CHAVE, JSON.stringify(p)); } catch { /* sem espaço */ } };
export const VELOCIDADES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export function BarraVoz({ ed, aoFechar, aoAviso }) {
  const fala = typeof window !== 'undefined' ? window.speechSynthesis : null;
  const [prefs, setPrefs] = useState(lerPrefs);
  const [estado, setEstado] = useState('parado'); /* lendo, pausado, parado */
  const [vozes, setVozes] = useState([]);
  const [config, setConfig] = useState(false);
  const r = useRef({ lista: [], i: 0, ini: 0, at: 0, token: 0 });
  const prefsRef = useRef(prefs); prefsRef.current = prefs;

  const pintar = (par, palavra) => {
    const tr = ed.view.state.tr.setMeta(chaveBusca, { achados: par ? [par, ...(palavra ? [palavra] : [])] : [], estilo: par ? 'voz' : '', atual: -1, ...(par ? {} : { fixos: false }) }).setMeta('addToHistory', false);
    ed.view.dispatch(tr);
    if (palavra) {
      const area = ed.view.dom.closest('.dc-area'); if (!area) return;
      try { const c = ed.view.coordsAtPos(palavra.de), b = area.getBoundingClientRect(); if (c.top < b.top + 40 || c.bottom > b.bottom - 40) area.scrollTop += c.top - b.top - b.height / 3; } catch { /* fora da folha */ }
    }
  };
  const vozEscolhida = () => { const l = fala ? fala.getVoices() : []; return l.find((v) => v.voiceURI === prefsRef.current.voz) || l.find((v) => /^pt(-|_)BR/i.test(v.lang)) || l.find((v) => /^pt/i.test(v.lang)) || null; };
  /** lê o parágrafo i a partir da letra ini */
  const ler = (i, ini = 0) => {
    const s = r.current; if (!fala) return;
    const p = s.lista[i];
    s.token++; const meu = s.token;
    fala.cancel();
    if (!p) { parar(); return; }
    s.i = i; s.ini = ini; s.at = ini;
    const u = new SpeechSynthesisUtterance(p.txt.slice(ini));
    const v = vozEscolhida(); if (v) u.voice = v; u.lang = (v && v.lang) || 'pt-BR'; u.rate = prefsRef.current.veloc;
    u.onboundary = (e) => {
      if (meu !== s.token || (e.name && e.name !== 'word')) return;
      const [a, b] = palavraEm(p.txt, ini + e.charIndex); s.at = a;
      if (b > a) pintar({ de: p.de, ate: p.ate }, { de: p.mapa[a], ate: p.mapa[b - 1] + 1 });
    };
    u.onend = () => { if (meu === s.token) ler(i + 1, 0); };
    u.onerror = (e) => { if (meu === s.token && e.error !== 'interrupted' && e.error !== 'canceled') { parar(); if (aoAviso) aoAviso('A voz do navegador parou: ' + (e.error || 'erro') + '.'); } };
    pintar({ de: p.de, ate: p.ate }, null);
    fala.speak(u); setEstado('lendo');
  };
  const parar = () => { const s = r.current; s.token++; if (fala) fala.cancel(); setEstado('parado'); pintar(null); };
  /** começa do cursor (ou lê só o texto escolhido) */
  const comecar = () => {
    const sel = ed.view.state.selection, d = ed.view.state.doc, s = r.current;
    s.lista = sel.empty ? paragrafosParaLer(d) : paragrafosParaLer(d, sel.from, sel.to);
    if (!s.lista.length) { if (aoAviso) aoAviso('Não há texto para ler.'); return; }
    let i = 0, ini = 0;
    if (sel.empty) { i = s.lista.findIndex((p) => p.ate >= sel.from); if (i < 0) i = 0; const k = s.lista[i].mapa.findIndex((x) => x >= sel.from); ini = k > 0 ? palavraEm(s.lista[i].txt, k)[0] : 0; }
    ler(i, ini);
  };
  const reproduzir = () => {
    if (!fala) return;
    if (estado === 'lendo') { fala.pause(); setEstado('pausado'); return; }
    if (estado === 'pausado') { fala.resume(); setEstado('lendo'); return; }
    comecar();
  };
  const pular = (k) => { const s = r.current; if (!s.lista.length) { comecar(); return; } ler(Math.max(0, Math.min(s.lista.length - 1, s.i + k)), 0); };
  const mudarPrefs = (o) => { const n = { ...prefsRef.current, ...o }; setPrefs(n); prefsRef.current = n; guardar(n); if (estado !== 'parado') { const s = r.current; ler(s.i, s.at); } };
  const velocidade = (k) => { const i = VELOCIDADES.indexOf(prefsRef.current.veloc); mudarPrefs({ veloc: VELOCIDADES[Math.max(0, Math.min(VELOCIDADES.length - 1, (i < 0 ? 2 : i) + k))] }); };

  useEffect(() => {
    if (!fala) { if (aoAviso) aoAviso('Este navegador não tem leitura em voz alta.'); return undefined; }
    const carregar = () => setVozes(fala.getVoices().filter((v) => /^pt/i.test(v.lang)).concat(fala.getVoices().filter((v) => !/^pt/i.test(v.lang))));
    carregar(); fala.addEventListener && fala.addEventListener('voiceschanged', carregar);
    comecar(); /* como no Word: abrir a barra já começa a ler */
    return () => { r.current.token++; fala.cancel(); fala.removeEventListener && fala.removeEventListener('voiceschanged', carregar); try { ed.view.dispatch(ed.view.state.tr.setMeta(chaveBusca, { achados: [], estilo: '', fixos: false }).setMeta('addToHistory', false)); } catch { /* editor fechado */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* as teclas do Word enquanto a barra está aberta */
  const teclas = useRef(null); teclas.current = { reproduzir, pular, velocidade };
  useEffect(() => {
    const f = (e) => {
      const t = teclas.current;
      if (e.ctrlKey && !e.altKey && e.code === 'Space') { e.preventDefault(); e.stopPropagation(); t.reproduzir(); }
      else if (e.ctrlKey && !e.altKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); t.pular(e.key === 'ArrowLeft' ? -1 : 1); }
      else if (e.altKey && !e.ctrlKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); t.velocidade(e.key === 'ArrowLeft' ? -1 : 1); }
    };
    document.addEventListener('keydown', f, true);
    return () => document.removeEventListener('keydown', f, true);
  }, []);
  usarEsc(() => setConfig(false), config);

  return (
    <div className="dc-voz-barra" role="toolbar" aria-label="Ler em Voz Alta" data-barra-voz data-voz-estado={estado}>
      <button type="button" className="btn sm ic" data-voz-anterior title="Parágrafo anterior (Ctrl+seta esquerda)" aria-label="Parágrafo anterior" onClick={() => pular(-1)}><Icone n="vozAnterior" /></button>
      <button type="button" className="btn sm ic primary" data-voz-play title={estado === 'lendo' ? 'Pausar (Ctrl+Espaço)' : 'Reproduzir (Ctrl+Espaço)'} aria-label={estado === 'lendo' ? 'Pausar' : 'Reproduzir'} onClick={reproduzir}><Icone n={estado === 'lendo' ? 'vozPausar' : 'vozTocar'} /></button>
      <button type="button" className="btn sm ic" data-voz-proximo title="Próximo parágrafo (Ctrl+seta direita)" aria-label="Próximo parágrafo" onClick={() => pular(1)}><Icone n="vozProximo" /></button>
      <span className="dc-voz-sep" />
      <button type="button" className={'btn sm ic' + (config ? ' ativo' : '')} data-voz-config aria-expanded={config} title="Configurações (velocidade e voz)" aria-label="Configurações" onClick={() => setConfig((x) => !x)}><Icone n="gear" /></button>
      <button type="button" className="btn sm ic" data-voz-fechar title="Parar e fechar (Ctrl+Alt+Espaço)" aria-label="Fechar Ler em Voz Alta" onClick={aoFechar}><Icone n="n:x" /></button>
      {config && (
        <div className="dc-voz-config" data-voz-painel>
          <label>Velocidade de leitura <b data-voz-veloc>{String(prefs.veloc).replace('.', ',')}x</b>
            <input type="range" min="0" max={VELOCIDADES.length - 1} step="1" value={Math.max(0, VELOCIDADES.indexOf(prefs.veloc))} data-voz-velocidade aria-label="Velocidade de leitura" onChange={(e) => mudarPrefs({ veloc: VELOCIDADES[Number(e.target.value)] })} />
            <span className="dc-voz-escala"><span>Mais lento</span><span>Mais rápido</span></span>
          </label>
          <label>Seleção de voz
            <select value={prefs.voz} data-voz-voz onChange={(e) => mudarPrefs({ voz: e.target.value })}>
              <option value="">Automática (português)</option>
              {vozes.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
          {!vozes.length && <p className="dc-pr-resumo">O navegador ainda não mostrou as vozes; a leitura usa a voz padrão dele.</p>}
        </div>
      )}
    </div>
  );
}
