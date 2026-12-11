/* Vértice Docs · Documento (v0.6.171, 0.8.1c): a janela Remover Plano de Fundo, como a Remoção de Plano de Fundo do Word.
   A figura aparece com o que vai sair pintado de rosa. Marcar Áreas para Manter e Marcar Áreas para Remover: risque por cima
   da figura para corrigir. Ctrl+Z tira a última marca. Manter Alterações põe a figura sem o fundo no documento (a original
   fica guardada: Redefinir Imagem volta); Descartar Todas as Alterações fecha sem mudar nada. As contas ficam em fundoImagem.js. */
import { useEffect, useRef, useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';
import { mascaraFundo, aplicarMascara, parteQueSai } from './fundoImagem.js';

const MAX_CONTA = 360, MAX_SAIDA = 8000, /* v0.6.178 (Grok 171.7): a figura sem fundo no tamanho da original (antes 1600 px) */ CAIXA = { w: 560, h: 360 };

export function JanelaRemoverFundo({ dados, aoFechar }) {
  const [modo, setModo] = useState('remover');
  const [marcas, setMarcas] = useState([]);
  const [info, setInfo] = useState({ pronto: false, parte: 0, erro: '' });
  const tela = useRef(null), base = useRef(null), conta = useRef(null), mascara = useRef(null), traco = useRef(null), img = useRef(null);
  const [tam, setTam] = useState({ w: CAIXA.w, h: CAIXA.h });

  /* abre a figura e prepara a cópia pequena para as contas */
  useEffect(() => {
    const im = new Image();
    im.onload = () => {
      img.current = im;
      const cw = Math.min(CAIXA.w, Math.max(200, (window.innerWidth || 800) - 84)); /* v0.6.178 (Grok 171.15): no celular a figura cabe na janela */
      const k = Math.min(cw / im.naturalWidth, CAIXA.h / im.naturalHeight, 2);
      setTam({ w: Math.max(40, Math.round(im.naturalWidth * k)), h: Math.max(40, Math.round(im.naturalHeight * k)) });
      const kc = Math.min(1, MAX_CONTA / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(8, Math.round(im.naturalWidth * kc)); c.height = Math.max(8, Math.round(im.naturalHeight * kc));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      conta.current = c.getContext('2d').getImageData(0, 0, c.width, c.height);
      setInfo((x) => ({ ...x, pronto: true }));
    };
    im.onerror = () => setInfo({ pronto: false, parte: 0, erro: 'Não consegui abrir esta imagem.' });
    im.src = dados.url;
  }, [dados.url]);

  /* refaz a máscara a cada marca e pinta de rosa o que sai */
  useEffect(() => {
    if (!info.pronto || !conta.current) return;
    const px = conta.current, m = mascaraFundo(px, marcas);
    mascara.current = m;
    const rosa = document.createElement('canvas'); rosa.width = px.width; rosa.height = px.height;
    const g = rosa.getContext('2d'), id = g.createImageData(px.width, px.height);
    for (let i = 0; i < m.length; i++) if (m[i]) { id.data[i * 4] = 214; id.data[i * 4 + 1] = 32; id.data[i * 4 + 2] = 170; id.data[i * 4 + 3] = 150; }
    g.putImageData(id, 0, 0);
    const cv = tela.current; if (!cv) return;
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(img.current, 0, 0, cv.width, cv.height);
    c.imageSmoothingEnabled = true; c.drawImage(rosa, 0, 0, cv.width, cv.height);
    for (const mk of marcas) desenharMarca(c, mk, cv.width, cv.height);
    setInfo((x) => ({ ...x, parte: parteQueSai(m) }));
  }, [info.pronto, marcas, tam.w, tam.h]);

  const ponto = (ev) => { const r = tela.current.getBoundingClientRect(); return [Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))]; };
  const abaixar = (ev) => {
    if (!info.pronto) return;
    ev.preventDefault(); tela.current.setPointerCapture(ev.pointerId);
    traco.current = { tipo: modo, pontos: [ponto(ev)] };
  };
  const mover = (ev) => {
    const t = traco.current; if (!t) return;
    t.pontos.push(ponto(ev));
    const cv = tela.current, c = cv.getContext('2d'); desenharMarca(c, { ...t, pontos: t.pontos.slice(-2) }, cv.width, cv.height);
  };
  const soltar = () => { const t = traco.current; traco.current = null; if (t) setMarcas((l) => [...l, t]); };
  useEffect(() => {
    const tecla = (ev) => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.stopPropagation(); setMarcas((l) => l.slice(0, -1)); } };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, []);

  const manter = async () => {
    const im = img.current, m = mascara.current, px = conta.current;
    if (!im || !m) return;
    const k = Math.min(1, MAX_SAIDA / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    const alvo = g.getImageData(0, 0, c.width, c.height);
    aplicarMascara(alvo, m, px.width, px.height); g.putImageData(alvo, 0, 0);
    const ok = await dados.aplicar(c.toDataURL('image/png').split(',')[1]);
    if (ok !== false) aoFechar();
  };

  return (
    <Janela titulo="Remover Plano de Fundo" icone="n:removerFundo" subtitulo="O que fica rosa vai sair" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-fundo"
      rodape={<><button type="button" className="btn sm" data-fundo-descartar onClick={aoFechar}>Descartar Todas as Alterações</button><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-fundo-manter disabled={!info.pronto} onClick={manter}>Manter Alterações</button></>}>
      <div className="janela-c" data-janela-fundo>
        <div className="dc-fundo-barra">
          <div className="rg-seg" role="group" aria-label="Marcar áreas">
            <button type="button" className={'btn sm' + (modo === 'manter' ? ' on' : '')} aria-pressed={modo === 'manter'} data-fundo-modo="manter" onClick={() => setModo('manter')}><Icone n="n:marcarManter" />Marcar Áreas para Manter</button>
            <button type="button" className={'btn sm' + (modo === 'remover' ? ' on' : '')} aria-pressed={modo === 'remover'} data-fundo-modo="remover" onClick={() => setModo('remover')}><Icone n="n:marcarRemover" />Marcar Áreas para Remover</button>
          </div>
          <span className="dc-fundo-info" data-fundo-parte={Math.round(info.parte * 100)}>{info.erro || (info.pronto ? `Sai ${Math.round(info.parte * 100)}% da figura · ${marcas.length} marca(s) · Ctrl+Z tira a última` : 'Abrindo a figura...')}</span>
        </div>
        <div className="dc-fundo-area">
          <canvas ref={tela} width={tam.w} height={tam.h} className={'dc-fundo-tela ' + modo} data-fundo-tela onPointerDown={abaixar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} />
          <canvas ref={base} hidden />
        </div>
      </div>
    </Janela>
  );
}

function desenharMarca(c, mk, w, h) {
  const p = mk.pontos; if (!p.length) return;
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, Math.min(w, h) * 0.018);
  c.strokeStyle = mk.tipo === 'manter' ? 'rgba(34, 160, 80, .95)' : 'rgba(200, 40, 60, .95)';
  c.beginPath(); c.moveTo(p[0][0] * w, p[0][1] * h);
  for (const q of p.slice(1)) c.lineTo(q[0] * w, q[1] * h);
  if (p.length === 1) c.lineTo(p[0][0] * w + 0.5, p[0][1] * h);
  c.stroke(); c.restore();
}
