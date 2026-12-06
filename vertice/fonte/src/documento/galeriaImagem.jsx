/* Vértice Docs · Documento (v0.6.133, 0.7.3c): as galerias do Formato da Imagem, como as do Word: cada opção mostra a própria
   imagem escolhida já com o efeito (Correções, Cor, Transparência e Estilos), e a Posição mostra a folha com o lugar. */
import { useEffect, useRef } from 'react';

const BC = [-40, -20, 0, 20, 40];
const filtro = (b, c) => [b ? `brightness(${1 + b / 100})` : '', c ? `contrast(${1 + c / 100})` : ''].filter(Boolean).join(' ') || 'none';
const Mini = ({ src, estilo, moldura }) => (
  <span className="dc-gi-mini" style={moldura}>{src ? <img src={src} alt="" draggable={false} style={estilo} /> : <i style={estilo} />}</span>
);

/** Correções: Brilho e Contraste de -40% a +40%, numa grade 5 × 5 */
export function GaleriaCorrecoes({ executar, fechar, bloq, valor }) {
  const f = valor || {}, b0 = Math.round((f.brilho || 0) * 100), c0 = Math.round((f.contraste || 0) * 100);
  return (
    <div className="dc-gi" data-galeria-img="correcoes" role="group" aria-label="Brilho e contraste">
      <span className="dc-gi-cab">Brilho/Contraste</span>
      <div className="dc-gi-grade c5">
        {BC.flatMap((c) => BC.map((b) => {
          const nome = `Brilho: ${b > 0 ? '+' : ''}${b}% Contraste: ${c > 0 ? '+' : ''}${c}%`, on = !f.desbotado && b === b0 && c === c0;
          return <button key={b + ':' + c} type="button" disabled={!!bloq} className={on ? 'on' : undefined} aria-pressed={on} title={nome} aria-label={nome} data-correcao={b + ':' + c}
            onClick={() => { fechar(); executar(`imagemDoc.correcoes|${b}:${c}`); }}><Mini src={f.src} estilo={{ filter: filtro(b, c) }} /></button>;
        }))}
      </div>
    </div>
  );
}

const CORES = [['nenhum', 'Sem Recolorir', 'none'], ['cinza', 'Tons de Cinza', 'grayscale(1)'], ['pb', 'Preto e Branco: 50%', 'grayscale(1) contrast(100)'], ['desbotado', 'Desbotado', 'brightness(1.45) contrast(.3)']];
/** Cor › Recolorir: Sem Recolorir, Tons de Cinza, Preto e Branco e Desbotado */
export function GaleriaCor({ executar, fechar, bloq, valor }) {
  const f = valor || {}, atual = f.desbotado ? 'desbotado' : f.pb ? 'pb' : f.cinza ? 'cinza' : 'nenhum';
  return (
    <div className="dc-gi" data-galeria-img="cor" role="group" aria-label="Recolorir">
      <span className="dc-gi-cab">Recolorir</span>
      <div className="dc-gi-grade c4">
        {CORES.map(([k, nome, fl]) => <button key={k} type="button" disabled={!!bloq} className={atual === k ? 'on' : undefined} aria-pressed={atual === k} title={nome} aria-label={nome} data-cor-img={k}
          onClick={() => { fechar(); executar('imagemDoc.cor|' + k); }}><Mini src={f.src} estilo={{ filter: fl }} /><small>{nome}</small></button>)}
      </div>
    </div>
  );
}

const TRANSP = [0, 15, 30, 50, 65, 80, 95];
/** Transparência: de 0% a 95% */
export function GaleriaTransparencia({ executar, fechar, bloq, valor }) {
  const f = valor || {}, atual = Math.round((1 - (f.alfa == null ? 1 : f.alfa)) * 100);
  return (
    <div className="dc-gi" data-galeria-img="transparencia" role="group" aria-label="Transparência">
      <span className="dc-gi-cab">Transparência</span>
      <div className="dc-gi-grade c4">
        {TRANSP.map((t) => { const nome = `Transparência: ${t}%`; return <button key={t} type="button" disabled={!!bloq} className={atual === t ? 'on' : undefined} aria-pressed={atual === t} title={nome} aria-label={nome} data-transp={t}
          onClick={() => { fechar(); executar('imagemDoc.transparencia|' + t); }}><Mini src={f.src} estilo={{ opacity: 1 - t / 100 }} moldura={{ background: 'repeating-conic-gradient(#d8d8d8 0 25%, #fff 0 50%) 0 0 / 10px 10px' }} /><small>{t}%</small></button>; })}
      </div>
    </div>
  );
}

const ESTILOS = [
  ['nenhum', 'Sem Estilo', {}], ['molduraBranca', 'Moldura Simples, Branca', { outline: '4px solid #fff', outlineOffset: -2, boxShadow: '1px 2px 4px rgba(0,0,0,.45)' }],
  ['sombra', 'Retângulo com Sombra Suave', { boxShadow: '2px 3px 5px rgba(0,0,0,.45)' }], ['arredondado', 'Retângulo Arredondado', { borderRadius: 6 }],
  ['fina', 'Moldura Simples, Preta', { outline: '1px solid #000', outlineOffset: -0.5 }], ['oval', 'Oval Suave', { borderRadius: '50%' }],
  ['dupla', 'Moldura Dupla, Preta', { outline: '3px double #000', outlineOffset: -1.5 }],
];
/** Estilos de Imagem: os 6 simples e Sem Estilo (valor: { ...figura, src, estilo }) */
export function GaleriaEstilosImg({ executar, fechar, bloq, valor }) {
  const f = valor || {};
  return (
    <div className="dc-gi" data-galeria-img="estilos" role="group" aria-label="Estilos de imagem">
      <span className="dc-gi-cab">Estilos de Imagem</span>
      <div className="dc-gi-grade c4">
        {ESTILOS.map(([k, nome, est]) => <button key={k} type="button" disabled={!!bloq} className={f.estilo === k ? 'on' : undefined} aria-pressed={f.estilo === k} title={nome} aria-label={nome} data-estilo-img={k}
          onClick={() => { fechar(); executar('imagemDoc.estilo|' + k); }}><Mini src={f.src} estilo={est} /><small>{nome.replace(', ', ' ')}</small></button>)}
      </div>
    </div>
  );
}

const LUGARES = [['tl', 'Superior Esquerda'], ['tc', 'Superior Centro'], ['tr', 'Superior Direita'], ['cl', 'Centro Esquerda'], ['cc', 'Centro'], ['cr', 'Centro Direita'], ['bl', 'Inferior Esquerda'], ['bc', 'Inferior Centro'], ['br', 'Inferior Direita']];
/** Posição: Alinhado com o Texto e os 9 lugares da folha com o texto em volta (Quadrado), como no Word */
export function GradePosicao({ executar, fechar, bloq, valor }) {
  const f = valor || {}, atual = !f.flut ? 'inline' : f.H && f.V && f.H.de === 'margin' && f.V.de === 'margin' && f.H.alin && f.V.alin ? { top: 't', center: 'c', bottom: 'b' }[f.V.alin] + { left: 'l', center: 'c', right: 'r' }[f.H.alin] : '';
  return (
    <div className="dc-gi" data-galeria-img="posicao" role="group" aria-label="Posição">
      <span className="dc-gi-cab">Alinhado com o Texto</span>
      <div className="dc-gi-grade c3">
        <button type="button" disabled={!!bloq} className={atual === 'inline' ? 'on' : undefined} aria-pressed={atual === 'inline'} title="Alinhado com o Texto" aria-label="Alinhado com o Texto" data-posicao="inline"
          onClick={() => { fechar(); executar('imagemDoc.posicao|inline'); }}><span className="dc-gi-folha"><i className="dc-gi-lin" /><b className="pos-in" /><i className="dc-gi-lin" /></span></button>
      </div>
      <span className="dc-gi-cab">Com Quebra Automática de Texto</span>
      <div className="dc-gi-grade c3">
        {LUGARES.map(([k, nome]) => <button key={k} type="button" disabled={!!bloq} className={atual === k ? 'on' : undefined} aria-pressed={atual === k} title={nome} aria-label={nome} data-posicao={k}
          onClick={() => { fechar(); executar('imagemDoc.posicao|' + k); }}><span className="dc-gi-folha"><b className={`pos-${k}`} /></span></button>)}
      </div>
    </div>
  );
}

/* v0.6.158 (0.7.7e): Efeitos Artísticos, os 22 do Word (e o Nenhum): cada miniatura é a própria imagem com o efeito (feito na hora, pequeno) */
const NOMES_ART = [['nenhum', 'Nenhum'], ['marcador', 'Marcador'], ['lapisCinza', 'Esboço a Lápis em Tons de Cinza'], ['lapis', 'Esboço a Lápis'], ['linhas', 'Desenho de Linha'], ['giz', 'Esboço a Giz'], ['pinceladas', 'Pinceladas'], ['pincel', 'Pincel'], ['brilhoDifuso', 'Brilho Difuso'], ['desfoque', 'Desfoque'], ['telaClara', 'Tela Clara'], ['aquarela', 'Esponja de Aquarela'], ['granulado', 'Granulado do Filme'], ['mosaico', 'Mosaico de Bolhas'], ['vidro', 'Vidro'], ['cimento', 'Cimento'], ['textura', 'Texturizador'], ['gravura', 'Gravura Cruzada'], ['pasteis', 'Pastéis Suaves'], ['plastico', 'Plástico Filme'], ['recorte', 'Recorte'], ['fotocopia', 'Fotocópia'], ['bordasBrilhantes', 'Bordas Brilhantes']];
function MiniArt({ src, k }) {
  const ref = useRef(null);
  useEffect(() => {
    let vivo = true;
    const cv = ref.current; if (!cv || !src) return undefined;
    const im = new Image();
    im.onload = () => import('./efeitosArtisticos.js').then((E) => {
      if (!vivo) return;
      const W = 64, H = 48, k2 = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k2, h = im.naturalHeight * k2, g = cv.getContext('2d');
      g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      if (k !== 'nenhum') { const px = g.getImageData(0, 0, W, H); E.aplicarArtistico(px, k, 0.12); g.putImageData(px, 0, 0); }
    });
    im.src = src;
    return () => { vivo = false; };
  }, [src, k]);
  return <span className="dc-gi-mini"><canvas ref={ref} width={64} height={48} /></span>;
}
export function GaleriaArtisticos({ executar, fechar, bloq, valor }) {
  const f = valor || {}, src = f.original || f.src, atual = f.artistico || 'nenhum';
  return (
    <div className="dc-gi" data-galeria-img="artisticos" role="group" aria-label="Efeitos artísticos">
      <span className="dc-gi-cab">Efeitos Artísticos</span>
      <div className="dc-gi-grade c5">
        {NOMES_ART.map(([k, nome]) => <button key={k} type="button" disabled={!!bloq} className={atual === k ? 'on' : undefined} aria-pressed={atual === k} title={nome} aria-label={nome} data-artistico={k}
          onClick={() => { fechar(); executar('imagemDoc.artistico|' + k); }}><MiniArt src={src} k={k} /></button>)}
      </div>
    </div>
  );
}

