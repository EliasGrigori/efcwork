/* Vértice Docs · Documento (v0.6.143, Grok 7): letras com as mesmas medidas das do Word, para quem não as tem instaladas.
   O Documento quebra as linhas e as folhas pela largura de cada letra. Num aparelho sem Arial, Times New Roman e Calibri (Android,
   Linux sem as Liberation), o navegador trocava por outra letra mais larga e a ficha da Cadeia ia para 2 folhas.
   Agora, só quando a letra do documento e a gêmea dela faltam no aparelho, entra a gêmea livre de mesmas medidas:
   Arimo (Arial), Tinos (Times New Roman) e Carlito (Calibri), SIL OFL 1.1, recorte latino dos pacotes @fontsource
   (em src/fontes/extra/; baixam só quando precisam e o sw.js guarda depois). Não importa o ProseMirror. */

export const LIVRES = {
  Arial: 'arimo', Helvetica: 'arimo', 'Liberation Sans': 'arimo', Arimo: 'arimo',
  'Times New Roman': 'tinos', Times: 'tinos', 'Liberation Serif': 'tinos', Tinos: 'tinos',
  Calibri: 'carlito', Carlito: 'carlito',
};
/** o nome da letra livre no CSS (só existe depois de prepararFontes) */
export const NOME_LIVRE = { arimo: 'EFC Arimo', tinos: 'EFC Tinos', carlito: 'EFC Carlito' };
const GEMEA_SISTEMA = { arimo: ['Arial', 'Liberation Sans', 'Arimo'], tinos: ['Times New Roman', 'Liberation Serif', 'Tinos'], carlito: ['Calibri', 'Carlito'] };

/** as letras que o documento usa (nas partes do Word: rFonts, tema e estilos) */
export function letrasDoDocumento(c) {
  const out = new Set(['Calibri']);
  const partes = (c && c.partes) || [];
  const textos = [c && c.corpo, ...partes.map((p) => (p && /\.xml$/.test(p.nome) ? p.texto : ''))].filter((t) => typeof t === 'string');
  for (const t of textos) {
    for (const m of t.matchAll(/w:(?:ascii|hAnsi|cs)="([^"]+)"/g)) out.add(m[1]);
    for (const m of t.matchAll(/<a:latin typeface="([^"]+)"/g)) out.add(m[1]);
  }
  return [...out];
}

let tela = null;
/** a letra está no aparelho? (a largura muda em relação às letras genéricas) */
export function instalada(nome) {
  if (typeof document === 'undefined') return true;
  if (!tela) tela = document.createElement('canvas').getContext('2d');
  if (!tela) return true;
  const t = 'mmmmmmmmmwwwwwwwliI1@#';
  return ['monospace', 'serif', 'sans-serif'].some((g) => { tela.font = `72px ${g}`; const a = tela.measureText(t).width; tela.font = `72px "${nome}", ${g}`; return Math.abs(tela.measureText(t).width - a) > 0.5; });
}

const ESTILOS = [['400', 'normal'], ['700', 'normal'], ['400', 'italic'], ['700', 'italic']];
const pedidas = new Map();
/** põe as letras livres que faltam e espera chegarem (no máximo 4 s; sem internet, segue com o que tem) */
export function prepararFontes(c) {
  if (typeof document === 'undefined' || !document.fonts || typeof FontFace === 'undefined') return Promise.resolve([]);
  const precisa = new Set();
  for (const f of letrasDoDocumento(c)) { const k = LIVRES[f]; if (k && !GEMEA_SISTEMA[k].some(instalada)) precisa.add(k); }
  const esperas = [...precisa].map((k) => {
    if (!pedidas.has(k)) {
      const faces = ESTILOS.map(([peso, estilo]) => new FontFace(NOME_LIVRE[k], `url(assets/fontes/${k}-latin-${peso}-${estilo}.woff2) format("woff2")`, { weight: peso, style: estilo, display: 'block' }));
      faces.forEach((ff) => document.fonts.add(ff));
      pedidas.set(k, Promise.all(faces.map((ff) => ff.load().catch(() => null))));
    }
    return pedidas.get(k);
  });
  if (c && JSON.stringify(c.corpo || '').includes('<m:oMath')) esperas.push(garantirFonteMat()); /* v0.6.165: a letra das equações */
  const prazo = new Promise((ok) => setTimeout(ok, 4000));
  return Promise.race([Promise.all(esperas), prazo]).then(() => [...precisa]);
}

let mat = null;
/** v0.6.165 (0.8.0a): a letra das equações. Com a Cambria Math do Word no aparelho, nada a fazer; sem ela, a STIX Two Math (SIL OFL 1.1)
    baixa de assets/fontes. Devolve true quando a letra acabou de chegar (o editor mede as folhas de novo) */
export function garantirFonteMat() {
  if (typeof document === 'undefined' || !document.fonts || typeof FontFace === 'undefined') return Promise.resolve(false);
  if (mat) return mat.then(() => false);
  if (instalada('Cambria Math')) { mat = Promise.resolve(); return Promise.resolve(false); }
  const ff = new FontFace('EFC Math', 'url(assets/fontes/stix-two-math-400-normal.woff2) format("woff2")', { display: 'block' });
  document.fonts.add(ff);
  mat = ff.load().catch(() => null);
  return mat.then(() => true);
}
