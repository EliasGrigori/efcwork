/* Vértice Docs · Documento (v0.6.110, 0.7.0f): Arquivo › Informações e Propriedades, como no Word.
   As propriedades moram em docProps/core.xml (Título, Assunto, Autor, Palavras-chave, Comentários...).
   Ler não muda nada. Gravar troca só os campos pedidos e deixa o resto do core.xml como veio; documento sem core.xml
   (o novo do Vértice) ganha o arquivo, a linha no [Content_Types].xml e a ligação no _rels/.rels, que o Word exige. */
import { escapar } from './xmlBruto.js';

export const CORE = 'docProps/core.xml';
const NS = {
  cp: 'http://schemas.openxmlformats.org/package/2006/metadata/core-properties',
  dc: 'http://purl.org/dc/elements/1.1/',
  dcterms: 'http://purl.org/dc/terms/',
  xsi: 'http://www.w3.org/2001/XMLSchema-instance',
};
/** campo do Vértice → [espaço do nome, nome do elemento] */
export const CAMPOS = {
  titulo: ['dc', 'title'], assunto: ['dc', 'subject'], autor: ['dc', 'creator'], palavrasChave: ['cp', 'keywords'],
  comentarios: ['dc', 'description'], categoria: ['cp', 'category'], ultimoAutor: ['cp', 'lastModifiedBy'],
  revisao: ['cp', 'revision'], criado: ['dcterms', 'created'], modificado: ['dcterms', 'modified'],
};
export const EDITAVEIS = ['titulo', 'assunto', 'autor', 'palavrasChave', 'comentarios', 'categoria'];

const desescapar = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** o prefixo que o arquivo usa para um espaço de nomes (o Word usa cp, dc, dcterms; outro programa pode usar outro) */
function prefixoDe(xml, uri) {
  const m = xml.match(new RegExp(`xmlns:([\\w.-]+)="${esc(uri)}"`));
  return m ? m[1] : null;
}
function achar(xml, prefixo, nome) {
  const re = new RegExp(`<${esc(prefixo)}:${nome}(\\s[^>]*)?(\\/>|>([\\s\\S]*?)<\\/${esc(prefixo)}:${nome}>)`);
  const m = xml.match(re);
  return m ? { inteiro: m[0], atributos: m[1] || '', texto: m[3] != null ? desescapar(m[3]) : '', indice: m.index } : null;
}

/** os valores do core.xml (texto vazio quando o campo não existe) */
export function lerPropriedades(partes) {
  const p = (partes || []).find((x) => x.nome === CORE);
  const xml = (p && p.texto) || '';
  const r = {};
  for (const [k, [ns, nome]] of Object.entries(CAMPOS)) {
    const px = xml && prefixoDe(xml, NS[ns]);
    const a = px ? achar(xml, px, nome) : null;
    r[k] = a ? a.texto : '';
  }
  r.existe = !!xml;
  return r;
}

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const coreVazio = () => CAB + `<cp:coreProperties xmlns:cp="${NS.cp}" xmlns:dc="${NS.dc}" xmlns:dcterms="${NS.dcterms}" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="${NS.xsi}"></cp:coreProperties>`;

/** põe (ou troca) um elemento no core.xml; a ordem dos filhos não importa (o esquema do core.xml aceita qualquer ordem) */
function porCampo(xml, k, valor) {
  const [ns, nome] = CAMPOS[k];
  let px = prefixoDe(xml, NS[ns]);
  if (!px) {
    px = ns;
    while (new RegExp(`xmlns:${px}=`).test(xml)) px += 'x';
    xml = xml.replace(/<([\w.-]+:)?coreProperties\b/, (m) => `${m} xmlns:${px}="${NS[ns]}"`);
  }
  const data = ns === 'dcterms';
  const a = achar(xml, px, nome);
  /* data: o xsi:type que veio fica (com o prefixo que o arquivo usa); sem ele, o do padrão */
  const attr = !data ? '' : a && /xsi:type|:type=/.test(a.atributos) ? a.atributos : ` ${prefixoDe(xml, NS.xsi) || 'xsi'}:type="${prefixoDe(xml, NS.dcterms) || 'dcterms'}:W3CDTF"`;
  const novo = valor === '' && !data ? `<${px}:${nome}/>` : `<${px}:${nome}${attr}>${escapar(String(valor))}</${px}:${nome}>`;
  if (a) return xml.slice(0, a.indice) + novo + xml.slice(a.indice + a.inteiro.length);
  return xml.replace(/<\/([\w.-]+:)?coreProperties>\s*$/, (m) => novo + m);
}

const garantirXsi = (xml) => (prefixoDe(xml, NS.xsi) ? xml : xml.replace(/<([\w.-]+:)?coreProperties\b/, (m) => `${m} xmlns:xsi="${NS.xsi}"`));

/**
 * As partes com as propriedades novas.
 * valores: só os campos editáveis que a pessoa mudou ({ titulo, assunto, ... }).
 * quem: nome de quem mudou (vai para "Última modificação por"); agora: data ISO.
 */
export function comPropriedades(partes, valores, { quem = '', agora = new Date().toISOString() } = {}) {
  const lista = [...(partes || [])];
  const i = lista.findIndex((p) => p.nome === CORE);
  const tinha = i >= 0 && lista[i].texto;
  let xml = tinha ? lista[i].texto : coreVazio();
  for (const k of EDITAVEIS) if (valores && k in valores) xml = porCampo(xml, k, String(valores[k] ?? '').slice(0, 2000));
  if (quem) xml = porCampo(xml, 'ultimoAutor', quem);
  const iso = agora.replace(/\.\d+Z$/, 'Z');
  xml = garantirXsi(xml);
  if (!prefixoDe(xml, NS.dcterms)) xml = xml.replace(/<([\w.-]+:)?coreProperties\b/, (m) => `${m} xmlns:dcterms="${NS.dcterms}"`);
  if (!tinha) xml = porCampo(xml, 'criado', iso);
  xml = porCampo(xml, 'modificado', iso);
  if (i >= 0) lista[i] = { nome: CORE, texto: xml }; else lista.push({ nome: CORE, texto: xml });
  if (!tinha) {
    /* o Word só acha o core.xml com o tipo no [Content_Types].xml e a ligação no _rels/.rels */
    const ct = lista.findIndex((p) => p.nome === '[Content_Types].xml');
    if (ct >= 0 && !/PartName="\/docProps\/core\.xml"/.test(lista[ct].texto)) {
      lista[ct] = { ...lista[ct], texto: lista[ct].texto.replace(/<\/Types>\s*$/, '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>') };
    }
    const rl = lista.findIndex((p) => p.nome === '_rels/.rels');
    if (rl >= 0 && !/Target="\/?docProps\/core\.xml"/.test(lista[rl].texto)) {
      const usados = new Set([...lista[rl].texto.matchAll(/Id="([^"]+)"/g)].map((m) => m[1]));
      let n = 1; while (usados.has('rId' + n)) n++;
      lista[rl] = { ...lista[rl], texto: lista[rl].texto.replace(/<\/Relationships>\s*$/, `<Relationship Id="rId${n}" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`) };
    }
  }
  return lista;
}
