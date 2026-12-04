/* Vértice Docs · Documento (v0.6.128, 0.7.2b): a janela Formatar Números de Página, como no Word (o formato e em qual número começar). */
import { useEffect, useState } from 'react';
import { Janela } from '../ui/comum.jsx';

const FORMATOS = [['decimal', '1, 2, 3'], ['lowerLetter', 'a, b, c'], ['upperLetter', 'A, B, C'], ['lowerRoman', 'i, ii, iii'], ['upperRoman', 'I, II, III']];
const seg = (rotulo, opcoes, v, set, dado) => (
  <div className="dc-seg" role="radiogroup" aria-label={rotulo}>
    {opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v === k} className={'btn sm' + (v === k ? ' on' : '')} data-campo={dado + '-' + k} onClick={() => set(k)}>{n}</button>)}
  </div>
);

/** dados: { fmt, inicio } (inicio null: continuar) */
export function JanelaNumeroPagina({ dados, aoOk, aoFechar }) {
  const [fmt, setFmt] = useState(dados.fmt || 'decimal');
  const [modo, setModo] = useState(dados.inicio != null ? 'comecar' : 'continuar');
  const [ini, setIni] = useState(String(dados.inicio != null ? dados.inicio : 1));
  const ok = () => {
    const n = Number(ini);
    if (modo === 'comecar' && !(Number.isInteger(n) && n >= 0 && n <= 9999)) return;
    aoOk(JSON.stringify({ fmt, inicio: modo === 'comecar' ? n : null }));
  };
  return (
    <Janela titulo="Formatar Números de Página" icone="n:numeroPagina" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-numeros>
        <section className="rg-cartao">
          <h3>Formato do número</h3>
          {seg('Formato do número', FORMATOS, fmt, setFmt, 'fmt')}
          <h3>Numeração</h3>
          {seg('Numeração das páginas', [['continuar', 'Continuar'], ['comecar', 'Começar em']], modo, setModo, 'modo')}
          {modo === 'comecar' && (
            <label className="campo rg-campo dc-num"><span>Primeiro número</span>
              <span className="dc-num-c"><input type="text" inputMode="numeric" value={ini} data-campo="inicio" autoFocus onChange={(e) => { if (/^\d{0,4}$/.test(e.target.value)) setIni(e.target.value); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></span>
            </label>
          )}
          <p className="dc-nota">Exemplo: com i, ii, iii e começando em 1, a terceira folha mostra iii.</p>
        </section>
      </div>
    </Janela>
  );
}

/* ---------- v0.6.130 (0.7.2d): Marca D'água Personalizada, como no Word (sem marca, imagem ou texto) ---------- */
export const TEXTOS_MARCA = ['CÓPIA NÃO CONTROLADA', 'OBSOLETO', 'RASCUNHO', 'CONFIDENCIAL', 'MODELO', 'NÃO COPIAR', 'URGENTE', 'EXEMPLO'];
const FONTES_MARCA = ['Calibri', 'Arial', 'Times New Roman', 'Verdana'];
const TAMANHOS_MARCA = [['auto', 'Automático'], ['36', '36'], ['54', '54'], ['72', '72'], ['96', '96'], ['120', '120'], ['144', '144']];
const CORES_MARCA = [['silver', 'Cinza-claro', '#C0C0C0'], ['gray', 'Cinza', '#808080'], ['#C00000', 'Vermelho', '#C00000'], ['#1F4E79', 'Azul', '#1F4E79'], ['black', 'Preto', '#000000']];
const ESCALAS_MARCA = [['auto', 'Automático'], ['50', '50%'], ['100', '100%'], ['150', '150%'], ['200', '200%'], ['500', '500%']];
const MAIOR_LADO = 1600; /* px: imagem maior que isso é reduzida (o arquivo do Word não cresce à toa) */
const corDaMarca = (c) => { const x = String(c || '').toLowerCase(); const a = CORES_MARCA.find(([k, , h]) => k.toLowerCase() === x || h.toLowerCase() === x); return a ? a[0] : 'silver'; };

/** a imagem escolhida (ou a que já estava): { b64, ext, largura, altura, url } */
function lerImagem(url) {
  return new Promise((ok, falha) => {
    const im = new Image();
    im.onload = () => {
      let w = im.naturalWidth, h = im.naturalHeight, u = url;
      const png = !/^data:image\/jpe?g/i.test(url);
      if (Math.max(w, h) > MAIOR_LADO || !/^data:image\/(png|jpe?g)/i.test(url)) {
        const f = Math.min(1, MAIOR_LADO / Math.max(w, h)); w = Math.round(w * f); h = Math.round(h * f);
        const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
        u = c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.9);
      }
      const m = /^data:image\/(png|jpe?g);base64,(.*)$/i.exec(u);
      if (!m) { falha(new Error('formato')); return; }
      ok({ b64: m[2], ext: /png/i.test(m[1]) ? 'png' : 'jpeg', largura: w, altura: h, url: u });
    };
    im.onerror = () => falha(new Error('imagem'));
    im.src = url;
  });
}

/** dados: a marca d'água de agora (lerMarca, com url da imagem) ou null */
export function JanelaMarcaDagua({ dados, aoOk, aoFechar }) {
  const m = dados || null, ehTexto = !!m && m.tipo === 'texto';
  const [op, setOp] = useState(m ? m.tipo : 'texto');
  const [texto, setTexto] = useState(ehTexto ? m.texto : 'CONFIDENCIAL');
  const [fonte, setFonte] = useState(ehTexto && FONTES_MARCA.includes(m.fonte) ? m.fonte : 'Calibri');
  const [tamanho, setTamanho] = useState('auto');
  const [cor, setCor] = useState(ehTexto ? corDaMarca(m.cor) : 'silver');
  const [semi, setSemi] = useState(ehTexto ? m.opacidade < 1 : true);
  const [diagonal, setDiagonal] = useState(ehTexto ? m.rot !== 0 : true);
  const [img, setImg] = useState(null);
  const [escala, setEscala] = useState('auto');
  const [desbotar, setDesbotar] = useState(m && m.tipo === 'imagem' ? m.desbotar : true);
  const [erro, setErro] = useState('');
  useEffect(() => { if (m && m.tipo === 'imagem' && m.url) lerImagem(m.url).then(setImg).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const escolher = (ev) => {
    const f = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) { setErro('Escolha uma imagem (PNG ou JPEG).'); return; }
    const r = new FileReader();
    r.onload = () => lerImagem(String(r.result)).then((x) => { setImg({ ...x, nome: f.name }); setErro(''); }).catch(() => setErro('Não deu para ler esta imagem.'));
    r.readAsDataURL(f);
  };
  const ok = () => {
    if (op === 'nenhuma') { aoOk(JSON.stringify({ tipo: 'nenhuma' })); return; }
    if (op === 'texto') {
      const t = texto.trim().slice(0, 60);
      if (!t) { setErro("Escreva o texto da marca d'água."); return; }
      aoOk(JSON.stringify({ tipo: 'texto', texto: t, fonte, tamanho, cor, semi, diagonal })); return;
    }
    if (!img) { setErro('Escolha uma imagem.'); return; }
    aoOk(JSON.stringify({ tipo: 'imagem', b64: img.b64, ext: img.ext, largura: img.largura, altura: img.altura, escala, desbotar }));
  };
  const lista = (rotulo, opcoes, v, set, dado) => (
    <label className="campo rg-campo"><span>{rotulo}</span>
      <select value={v} data-campo={dado} onChange={(e) => set(e.target.value)}>{opcoes.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
    </label>
  );
  const marcar = (rotulo, v, set, dado) => (
    <label className="dc-marcar"><input type="checkbox" checked={v} data-campo={dado} onChange={(e) => set(e.target.checked)} /><span>{rotulo}</span></label>
  );
  return (
    <Janela titulo="Marca D'água Personalizada" icone="n:marcaDagua" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-marca>
        <section className="rg-cartao">
          <div className="dc-seg" role="radiogroup" aria-label="Tipo de marca d'água">
            {[['nenhuma', 'Sem marca'], ['imagem', 'Imagem'], ['texto', 'Texto']].map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={op === k} className={'btn sm' + (op === k ? ' on' : '')} data-op={k} onClick={() => { setOp(k); setErro(''); }}>{n}</button>)}
          </div>
          {op === 'texto' && (<>
            <label className="campo rg-campo"><span>Texto</span>
              <input type="text" list="dc-textos-marca" value={texto} maxLength={60} data-campo="texto" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} />
              <datalist id="dc-textos-marca">{TEXTOS_MARCA.map((t) => <option key={t} value={t} />)}</datalist>
            </label>
            {lista('Fonte', FONTES_MARCA.map((f) => [f, f]), fonte, setFonte, 'fonte')}
            {lista('Tamanho', TAMANHOS_MARCA, tamanho, setTamanho, 'tamanho')}
            <div className="dc-marca-lin cores">
              <span>Cor</span>
              <div className="dc-marca-cores" role="radiogroup" aria-label="Cor">
                {CORES_MARCA.map(([k, n, h]) => <button key={k} type="button" role="radio" aria-checked={cor === k} aria-label={n} title={n} className={'dc-cor' + (cor === k ? ' on' : '')} data-cor={k} style={{ '--c': h }} onClick={() => setCor(k)} />)}
              </div>
            </div>
            {marcar('Semitransparente', semi, setSemi, 'semi')}
            <div className="dc-seg" role="radiogroup" aria-label="Layout">
              {[['diagonal', 'Diagonal'], ['horizontal', 'Horizontal']].map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={diagonal === (k === 'diagonal')} className={'btn sm' + (diagonal === (k === 'diagonal') ? ' on' : '')} data-layout={k} onClick={() => setDiagonal(k === 'diagonal')}>{n}</button>)}
            </div>
          </>)}
          {op === 'imagem' && (<>
            <div className="dc-marca-lin">
              <span>Imagem</span>
              <div className="dc-marca-img">
                {img ? <img src={img.url} alt="" /> : <span className="dc-nota">Nenhuma escolhida.</span>}
                <label className="btn sm">Selecionar Imagem…<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={escolher} /></label>
              </div>
            </div>
            {lista('Escala', ESCALAS_MARCA, escala, setEscala, 'escala')}
            {marcar('Desbotar', desbotar, setDesbotar, 'desbotar')}
          </>)}
          {op === 'nenhuma' && <p className="dc-nota">O OK tira a marca d'água de todas as folhas.</p>}
          {erro && <p className="dc-erro" role="alert">{erro}</p>}
        </section>
      </div>
    </Janela>
  );
}
