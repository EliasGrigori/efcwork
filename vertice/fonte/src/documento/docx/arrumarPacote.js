/* Vértice Docs · Documento (v0.6.263): o pacote do Word arrumado na entrada.
   O resto do app procura as peças pelo nome e pelo jeito de escrever do Word do computador. Outros programas gravam o mesmo documento de
   outros jeitos, todos válidos, e o texto não abria ou sumia:
   - o Word da internet grava o texto em word/document22.xml (o _rels/.rels diz onde está);
   - o formato "Documento Strict Open XML" usa outros endereços nos namespaces;
   - programas em .NET, Java e Python escrevem <w:tab />, atributo entre aspas simples, <ns0:p> no lugar de <w:p>, CDATA ou UTF-16.
   Só mexe no que precisa: a peça já no jeito do Word sai com os mesmos bytes. */
import { semMedidas, semStrict, semEstranha, semCdata, textoDe, comPrefixos } from '../../nucleo/xmlArrumado.js';
const PRINCIPAL = 'word/document.xml', enc = new TextEncoder();
const ehTexto = (n) => /\.(xml|rels|vml)$/i.test(n) && !/^customXml\//i.test(n);

/* prefixo de costume de cada namespace */
const S = 'http://schemas.openxmlformats.org/', M = 'http://schemas.microsoft.com/office/';
const COSTUME = new Map([['wordprocessingml/2006/main', 'w'], ['officeDocument/2006/relationships', 'r'], ['officeDocument/2006/math', 'm'], ['drawingml/2006/main', 'a'], ['drawingml/2006/picture', 'pic'], ['drawingml/2006/wordprocessingDrawing', 'wp'], ['drawingml/2006/chart', 'c'], ['markup-compatibility/2006', 'mc']].map(([k, v]) => [S + k, v])
  .concat([['word/2010/wordml', 'w14'], ['word/2012/wordml', 'w15'], ['word/2010/wordprocessingShape', 'wps'], ['word/2010/wordprocessingGroup', 'wpg'], ['word/2010/wordprocessingDrawing', 'wp14']].map(([k, v]) => [M + k, v]), [['urn:schemas-microsoft-com:vml', 'v'], ['urn:schemas-microsoft-com:office:office', 'o'], ['urn:schemas-microsoft-com:office:word', 'w10']]));

/** o XML de uma peça no jeito do Word */
export const arrumarXml = (t) => semMedidas(comPrefixos(semEstranha(semCdata(t.includes('purl.oclc.org/ooxml') ? semStrict(t) : t)), COSTUME));

/** onde está o texto do documento, pelo _rels/.rels */
function principalDe(rels) {
  const m = [...rels.matchAll(/<Relationship\b[^>]*>/g)].map((x) => x[0]).find((x) => /\bType="[^"]*\/officeDocument"/.test(x));
  const a = m && (/\bTarget="([^"]+)"/.exec(m) || [])[1]; return a ? a.replace(/^\.?\//, '') : '';
}

/** partes: [{ nome, dados: Uint8Array }] → as mesmas, arrumadas */
export function arrumarPacote(partes) {
  const saida = partes.filter((p) => !p.nome.endsWith('/')).map((p) => {
    if (!ehTexto(p.nome)) return p;
    const t = textoDe(p.dados), n = arrumarXml(t); return n === t && !(p.dados[0] >= 0xfe) ? p : { ...p, dados: enc.encode(n) };
  });
  const dec = new TextDecoder(), por = (nome, f) => { const i = saida.findIndex((p) => p.nome === nome); if (i >= 0) saida[i] = { ...saida[i], dados: enc.encode(f(dec.decode(saida[i].dados))) }; };
  const rels = saida.find((p) => p.nome === '_rels/.rels'), onde = rels ? principalDe(dec.decode(rels.dados)) : '';
  if (!onde || onde === PRINCIPAL || !saida.some((p) => p.nome === onde)) return saida;
  /* a pasta do texto vira word/ e o texto vira document.xml, com as ligações junto */
  const pasta = onde.slice(0, onde.lastIndexOf('/') + 1), base = onde.slice(pasta.length), relsDe = pasta + '_rels/' + base + '.rels';
  const novo = (n) => { if (n === onde) return PRINCIPAL; if (n === relsDe) return 'word/_rels/document.xml.rels'; if (n === PRINCIPAL) return 'word/document-outro.xml'; if (n === 'word/_rels/document.xml.rels') return 'word/_rels/document-outro.xml.rels'; return pasta && pasta !== 'word/' && n.startsWith(pasta) ? 'word/' + n.slice(pasta.length) : n; };
  if (new Set(saida.map((p) => novo(p.nome))).size !== saida.length) return saida;
  const nomes = new Map(saida.map((p) => [p.nome, novo(p.nome)]));
  por('_rels/.rels', (t) => t.replace(/(<Relationship\b[^>]*\bTarget=")([^"]+)(")/g, (m, a, alvo, z) => { const n = nomes.get(alvo.replace(/^\.?\//, '')); return a + (n || alvo) + z; }));
  por('[Content_Types].xml', (t) => t.replace(/(\bPartName=")\/([^"]+)(")/g, (m, a, n, z) => a + '/' + (nomes.get(n) || n) + z));
  if (!pasta) por(relsDe, (t) => t.replace(/(<Relationship\b(?![^>]*TargetMode="External")[^>]*\bTarget=")([^"/][^"]*)(")/g, (m, a, alvo, z) => a + '/' + alvo + z)); /* texto na raiz: as ligações passam a contar da raiz */
  return saida.map((p) => ({ ...p, nome: nomes.get(p.nome) }));
}
