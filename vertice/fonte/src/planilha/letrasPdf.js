/* Vértice Docs · PDF da Planilha (v0.6.280): a letra e o símbolo que a fonte padrão do PDF não tem.
   A Helvetica do PDF só conhece o alfabeto do português e vizinhos; ≤, ≥, ☑, Ω, letras de outros alfabetos e emojis viravam "?".
   Aqui só esse trecho vira um desenho nítido (a mesma letra da tela), do tamanho do texto, e por cima vai o texto invisível com o
   caractere certo, para pesquisar e copiar. O resto da célula continua texto de verdade. */
import { cabeNoPdf } from '../quadro/pdf.js';

const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
const EM = 64, CIMA = 1.05, BAIXO = 0.35, LADO = 0.12;
const cabe = (g) => [...g].every(cabeNoPdf);
const letras = (t) => { try { return [...new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(t)].map((s) => s.segment); } catch { return [...t]; } };

/** o texto em trechos: { t, fora } (fora = a fonte do PDF não tem). Texto da direita para a esquerda sai inteiro como desenho. */
export function trechosPdf(texto) {
  const t = String(texto).normalize('NFC');
  if (cabe(t)) return [{ t, fora: false }];
  const l = letras(t);
  if (RTL.test(t) || l.filter((g) => !cabe(g)).length > l.length * 0.4) return [{ t, fora: true }]; /* quase tudo de fora: a frase inteira com a mesma letra */
  const out = [];
  for (const g of l) {
    const fora = !cabe(g), u = out[out.length - 1];
    if (u && u.fora === fora) u.t += g; else out.push({ t: g, fora });
  }
  /* o espaço entre duas palavras de fora fica no desenho delas */
  for (let i = out.length - 2; i > 0; i--) if (!out[i].fora && out[i - 1].fora && out[i + 1].fora && !out[i].t.trim()) { out[i - 1].t += out[i].t + out[i + 1].t; out.splice(i, 2); }
  return out;
}
export const chaveTrecho = (o, t) => `txt|${o.bold ? 'b' : ''}${o.italic ? 'i' : ''}|${o.cor}|${t}`;

let tela = null;
/** desenha o trecho; devolve { w, h, rgba, medida: { larg, cima, baixo, lado } em tamanhos de letra } (só no navegador) */
export function desenharTrecho(o, t) {
  if (typeof document === 'undefined') return null;
  tela = tela || document.createElement('canvas');
  const fonte = (px) => `${o.italic ? 'italic ' : ''}${o.bold ? '700 ' : ''}${px}px Helvetica, Arial, sans-serif`;
  let c = tela.getContext('2d', { willReadFrequently: true });
  c.font = fonte(EM);
  const larg = c.measureText(t).width / EM; if (!(larg > 0)) return null;
  const px = Math.min(EM, Math.max(16, 8000 / larg));
  const w = Math.ceil((larg + 2 * LADO) * px), h = Math.ceil((CIMA + BAIXO) * px);
  if (w > 16000) return null;
  tela.width = w; tela.height = h; c = tela.getContext('2d', { willReadFrequently: true });
  c.font = fonte(px); c.fillStyle = o.cor || '#000000'; c.textBaseline = 'alphabetic'; c.fillText(t, LADO * px, CIMA * px);
  return { w, h, rgba: c.getImageData(0, 0, w, h).data, medida: { larg, cima: h / px - (h / px - CIMA), baixo: h / px - CIMA, lado: LADO, w: w / px } };
}

/** as fontes vazias do texto invisível: cada caractere ganha um código e o "de para" que o leitor de PDF usa ao copiar */
export function fontesInvisiveis(add) {
  const codigos = new Map(), grupos = [];
  const doCar = (ch) => { let k = codigos.get(ch); if (k == null) { k = codigos.size; codigos.set(ch, k); } return k; };
  /** [{ fonte, hex, n }] para escrever o texto; a largura de cada código é meia letra */
  const escrever = (t) => {
    const out = [];
    for (const ch of t) { const k = doCar(ch), f = Math.floor(k / 250), hex = (k % 250 + 1).toString(16).padStart(2, '0'), u = out[out.length - 1]; grupos[f] = true; if (u && u.fonte === f) { u.hex += hex; u.n++; } else out.push({ fonte: f, hex, n: 1 }); }
    return out;
  };
  const fechar = () => {
    const nomes = [];
    if (!grupos.length) return nomes;
    const glifo = add({ dict: '<< /Length 8 >>', stream: new Uint8Array([53, 48, 48, 32, 48, 32, 100, 48]) }); /* "500 0 d0" */
    grupos.forEach((_, f) => {
      const cs = [...codigos.keys()].slice(f * 250, f * 250 + 250);
      const u16 = (ch) => [...Array(ch.length)].map((_x, i) => ch.charCodeAt(i).toString(16).padStart(4, '0')).join('');
      let linhas = ''; for (let i = 0; i < cs.length; i += 100) { const p = cs.slice(i, i + 100); linhas += `${p.length} beginbfchar\n${p.map((ch, j) => `<${(i + j + 1).toString(16).padStart(2, '0')}> <${u16(ch)}>`).join('\n')}\nendbfchar\n`; }
      const mapa = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /V${f} def\n/CMapType 2 def\n1 begincodespacerange\n<00> <ff>\nendcodespacerange\n${linhas}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend`;
      const m = add({ dict: `<< /Length ${mapa.length} >>`, stream: Uint8Array.from(mapa, (ch) => ch.charCodeAt(0)) });
      const n = add(`<< /Type /Font /Subtype /Type3 /FontBBox [0 0 500 700] /FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << /g ${glifo} 0 R >> /Encoding << /Type /Encoding /Differences [1 ${cs.map(() => '/g').join(' ')}] >> /FirstChar 1 /LastChar ${cs.length} /Widths [${cs.map(() => 500).join(' ')}] /Resources << >> /ToUnicode ${m} 0 R >>`);
      nomes.push(`/V${f} ${n} 0 R`);
    });
    return nomes;
  };
  return { escrever, fechar };
}
