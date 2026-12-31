/* Vértice Docs · Documento (v0.6.293): leva um pedaço de um .docx para outro sem perder nada pelo caminho.
   O texto do Word aponta para fora dele: a figura e o link pelo número da ligação (r:embed="rId5"), a lista pelo numId, o estilo pelo código.
   No outro documento esses números são de outra coisa (a figura aparecia trocada, a lista virava outra). Aqui cada coisa vai junto, com
   número novo. Só textos, sem tela. partes: [{ nome, texto } | { nome, b64 }], as do conteúdo do Documento. */
import { porNotas, separarNotas } from './juntarNotas.js';

const RELS = 'word/_rels/document.xml.rels', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NSR = 'http://schemas.openxmlformats.org/package/2006/relationships';
const TIPO = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', CTW = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
const acha = (ps, n) => ps.find((p) => p.nome === n), tx = (ps, n) => (acha(ps, n) || {}).texto || '';
const por = (ps, nome, texto) => (acha(ps, nome) ? ps.map((p) => (p.nome === nome ? { nome, texto } : p)) : [...ps, { nome, texto }]);
const at = (x, a) => (new RegExp(`\\s${a}="([^"]*)"`).exec(x) || [])[1];
const rels = (t) => [...String(t || '').matchAll(/<Relationship\b[^>]*?\/?>/g)].map((m) => ({ id: at(m[0], 'Id'), tipo: at(m[0], 'Type') || '', alvo: at(m[0], 'Target') || '', fora: at(m[0], 'TargetMode') === 'External' }));
const relsDe = (n) => n.replace(/([^/]+)$/, '_rels/$1.rels');
const caminho = (base, alvo) => { if (alvo.startsWith('/')) return alvo.slice(1); const p = base.split('/').slice(0, -1); for (const x of alvo.split('/')) if (x === '..') p.pop(); else if (x !== '.') p.push(x); return p.join('/'); };
const escRx = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** tira do pedaço o que só faz sentido no documento de onde veio: as seções; e, no Comparar, as notas e os comentários (na cópia eles vão junto: juntarNotas.js). v0.6.308: a cópia leva também as seções dos parágrafos (secoes), com o cabeçalho e o rodapé */
export function limparDeFora(xml, notas = false, secoes = false) {
  const x = secoes ? xml : xml.replace(/<w:sectPr\b[^>]*\/>|<w:sectPr\b[\s\S]*?<\/w:sectPr>/g, ''); if (notas) return x;
  return x.replace(/<w:comment(?:RangeStart|RangeEnd)\b[^>]*\/>/g, '')
    .replace(/<w:r\b[^>]*>(?:(?!<\/w:r>)[\s\S])*?<w:(?:footnoteReference|endnoteReference|commentReference)\b[^>]*\/>(?:(?!<\/w:r>)[\s\S])*?<\/w:r>/g, '');
}

/** corpo (XML de blocos) da origem → { partes, corpo } do destino, com as figuras, os links, as listas e os estilos dele */
export function juntar(destino, origem, corpo0, { notas = true, secoes = false } = {}) {
  let partes = destino, corpo = limparDeFora(corpo0, notas, secoes);
  const CT = '[Content_Types].xml', ctO = tx(origem, CT), feitos = new Map(), nomes = new Set(partes.map((p) => p.nome));
  const comTipo = (nome, deQual) => { /* o tipo da parte nova, igual ao da origem */
    let ct = tx(partes, CT); if (!ct) return; const ov = new RegExp(`<Override\\b[^>]*PartName="/${escRx(deQual)}"[^>]*>`).exec(ctO), ext = nome.slice(nome.lastIndexOf('.') + 1).toLowerCase();
    if (ov) { if (!ct.includes(`PartName="/${nome}"`)) ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/${nome}" ContentType="${at(ov[0], 'ContentType')}"/></Types>`); } else if (!new RegExp(`<Default\\b[^>]*Extension="${escRx(ext)}"`, 'i').test(ct)) { const d = new RegExp(`<Default\\b[^>]*Extension="${escRx(ext)}"[^>]*>`, 'i').exec(ctO); ct = ct.replace(/<\/Types>\s*$/, `<Default Extension="${ext}" ContentType="${(d && at(d[0], 'ContentType')) || 'image/' + (ext === 'jpg' ? 'jpeg' : ext)}"/></Types>`); }
    partes = por(partes, CT, ct);
  };
  const levar = (nome) => { /* a parte e o que ela usa (gráfico, diagrama, figura) */
    if (feitos.has(nome)) return feitos.get(nome); const p = acha(origem, nome); if (!p) return null;
    if (p.b64) { const ja = partes.find((q) => q.b64 && q.b64.length === p.b64.length && q.b64 === p.b64); if (ja) { feitos.set(nome, ja.nome); return ja.nome; } }
    const [, a, e] = /^(.*?)\d*(\.[^.]+)$/.exec(nome) || [null, nome, '']; let n = 1; while (nomes.has(`${a}${n}${e}`)) n++; const novo = `${a}${n}${e}`; nomes.add(novo); feitos.set(nome, novo);
    const rs = rels(tx(origem, relsDe(nome))); partes = [...partes, { ...p, nome: novo }]; comTipo(novo, nome);
    if (rs.length) { let r = tx(origem, relsDe(nome)); for (const x of rs) if (!x.fora) { const q = levar(caminho(nome, x.alvo)); if (q) r = r.replace(`Target="${x.alvo}"`, `Target="/${q}"`); } partes = por(partes, relsDe(novo), r); }
    return novo;
  };
  const novaRel = (tipo, alvo, fora, onde = RELS) => {
    let r = tx(partes, onde) || `${CAB}<Relationships xmlns="${NSR}"></Relationships>`; r = r.replace(/<Relationships\b([^>]*)\/>\s*$/, '<Relationships$1></Relationships>');
    const ja = rels(r).find((x) => x.tipo === tipo && x.alvo === alvo && x.fora === fora); if (ja) return ja.id; let k = 1; while (r.includes(`Id="rIdJ${k}"`)) k++;
    partes = por(partes, onde, r.replace(/<\/Relationships>\s*$/, `<Relationship Id="rIdJ${k}" Type="${tipo}" Target="${alvo}"${fora ? ' TargetMode="External"' : ''}/></Relationships>`)); return 'rIdJ' + k;
  };

  /* figuras, gráficos e links */
  const ligar = (x, parte, onde) => {
    const daO = new Map(rels(tx(origem, relsDe(parte))).map((r) => [r.id, r])), ids = new Map();
    let c = x.replace(/(\br:(?:embed|id|link|pict|dm|lo|qs|cs)=")([^"]*)"/g, (tudo, a, id) => {
      if (!ids.has(id)) { const r = daO.get(id); let n = null; if (r && r.fora) n = novaRel(r.tipo, r.alvo, true, onde); else if (r) { const q = levar(caminho(parte, r.alvo)); if (q) n = novaRel(r.tipo, q.replace(/^word\//, ''), false, onde); } ids.set(id, n); }
      return ids.get(id) ? `${a}${ids.get(id)}"` : '\u0001';
    });
    if (c.includes('\u0001')) c = c.replace(/(<w:hyperlink\b[^>]*?)\s?\u0001/g, '$1').replace(/<w:r\b[^>]*>(?:(?!<\/w:r>)[\s\S])*?\u0001[\s\S]*?<\/w:r>/g, '').replace(/\s?\u0001/g, ''); /* a ligação que não existe: o texto do link fica, a figura sai */
    return c;
  };
  corpo = ligar(corpo, 'word/document.xml', RELS);
  /* v0.6.301: as notas e os comentários entram na fila atrás do texto (os estilos e as listas deles são trocados do mesmo jeito) e saem no fim */
  const N = notas ? separarNotas(partes, origem, corpo, { troca: (x, parte) => ligar(x, parte, relsDe(parte)) }) : { corpo, itens: [] };
  corpo = N.corpo + N.itens.map((i) => '\u0003' + i.xml).join('');
  /* v0.6.308: o texto dos cabeçalhos e rodapés que vieram com as seções também entra na fila, para os estilos e as listas dele */
  const H = secoes ? [...feitos.values()].filter((n) => /^word\/(?:header|footer)\d*\.xml$/.test(n)).map((nome) => ({ nome, xml: tx(partes, nome) })) : [];
  corpo += H.map((h) => '\u0004' + h.xml).join('');

  /* estilos: o que o documento já tem (pelo nome) é o dele; o que falta vai junto, com os de que ele depende */
  const estO = tx(origem, 'word/styles.xml'), listar = (x) => new Map([...String(x).matchAll(/<w:style\b[^>]*>[\s\S]*?<\/w:style>/g)].map((m) => [at(m[0], 'w:styleId'), m[0]])), nomeDe = (x) => ((/<w:name\b[^>]*w:val="([^"]*)"/.exec(x) || [])[1] || '').toLowerCase(), tipoDe = (x) => at(x.slice(0, x.indexOf('>') + 1), 'w:type');
  let estD = tx(partes, 'word/styles.xml'); const dO = listar(estO), dD = listar(estD), porNome = new Map([...dD].map(([k, x]) => [tipoDe(x) + '|' + nomeDe(x), k])), est = new Map(), novosEst = [];
  const levarEstilo = (id) => {
    if (est.has(id)) return est.get(id); const x = dO.get(id); if (!x) { est.set(id, dD.has(id) ? id : null); return est.get(id); }
    const ja = porNome.get(tipoDe(x) + '|' + nomeDe(x)); if (ja) { est.set(id, ja); return ja; } if (!estD) { est.set(id, null); return null; }
    let n = id, k = 2; while (dD.has(n)) n = id + k++; est.set(id, n); dD.set(n, x); porNome.set(tipoDe(x) + '|' + nomeDe(x), n);
    let y = x.replace(/w:styleId="[^"]*"/, `w:styleId="${n}"`).replace(/\sw:default="[^"]*"/, ''); y = y.replace(/<w:(basedOn|next|link)\b[^>]*w:val="([^"]*)"[^>]*\/>/g, (t, el, v) => { const q = levarEstilo(v); return q ? `<w:${el} w:val="${q}"/>` : ''; }); novosEst.push(y); return n;
  };
  /* a lista que vem do estilo (Lista com Marcadores): se o estilo daqui não tem lista, ela vai escrita no parágrafo */
  const listaDe = (l, id, n = 0) => { const x = l.get(id); return !x || n > 9 ? '' : (/<w:numPr>[\s\S]*?<\/w:numPr>/.exec(x) || [''])[0] || listaDe(l, (/<w:basedOn\b[^>]*w:val="([^"]*)"/.exec(x) || [])[1], n + 1); };
  corpo = corpo.replace(/<w:pPr>(?:(?!<\/w:pPr>)[\s\S])*?<w:pStyle\b[^>]*w:val="([^"]*)"[^>]*\/>(?:<w:(?:keepNext|keepLines|pageBreakBefore|framePr|widowControl)\b[^>]*\/>)*/g, (t, id, i) => {
    const resto = corpo.slice(i, corpo.indexOf('</w:pPr>', i)), x = dO.get(id), ja = x && porNome.get(tipoDe(x) + '|' + nomeDe(x)), l = ja && !/<w:numPr\b/.test(resto) && listaDe(dO, id); if (!l || listaDe(dD, ja)) return t;
    return t + (/<w:ilvl\b/.test(l) ? l : l.replace('<w:numPr>', '<w:numPr><w:ilvl w:val="0"/>'));
  });
  corpo = corpo.replace(/<w:(pStyle|rStyle|tblStyle)\b[^>]*w:val="([^"]*)"[^>]*\/>/g, (t, el, v) => { const q = levarEstilo(v); return q ? `<w:${el} w:val="${q}"/>` : ''; });

  /* listas */
  const numO = tx(origem, 'word/numbering.xml'), listas = new Map();
  const levarLista = (id) => {
    if (id === '0') return '0'; if (listas.has(id)) return listas.get(id); listas.set(id, null);
    const num = new RegExp(`<w:num\\b[^>]*w:numId="${escRx(id)}"[^>]*>[\\s\\S]*?</w:num>`).exec(numO), abId = num && (/<w:abstractNumId\b[^>]*w:val="([^"]*)"/.exec(num[0]) || [])[1], ab = abId != null && new RegExp(`<w:abstractNum\\b[^>]*w:abstractNumId="${escRx(abId)}"[^>]*>[\\s\\S]*?</w:abstractNum>`).exec(numO); if (!ab) return null;
    let n = tx(partes, 'word/numbering.xml'); if (!n) { n = `${CAB}<w:numbering ${W}></w:numbering>`; novaRel(TIPO + 'numbering', 'numbering.xml', false); let ct = tx(partes, CT); if (ct && !ct.includes('/word/numbering.xml')) { ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/word/numbering.xml" ContentType="${CTW}numbering+xml"/></Types>`); partes = por(partes, CT, ct); } }
    n = n.replace(/<w:numbering\b([^>]*)\/>\s*$/, '<w:numbering$1></w:numbering>'); const max = (rx) => Math.max(0, ...[...n.matchAll(rx)].map((m) => +m[1])), a2 = max(/w:abstractNumId="(\d+)"/g) + 1, n2 = max(/<w:num\b[^>]*w:numId="(\d+)"/g) + 1;
    const abN = ab[0].replace(/w:abstractNumId="[^"]*"/, `w:abstractNumId="${a2}"`).replace(/<w:(?:nsid|tmpl|styleLink|numStyleLink|lvlPicBulletId|pStyle)\b[^>]*\/>/g, '').replace(/\sw15:[\w]+="[^"]*"/g, ''), nuN = num[0].replace(/w:numId="[^"]*"/, `w:numId="${n2}"`).replace(/(<w:abstractNumId\b[^>]*w:val=")[^"]*"/, `$1${a2}"`).replace(/\sw16[\w]*:[\w]+="[^"]*"/g, '');
    const p1 = n.search(/<w:num\s/), fim = n.search(/<w:numIdMacAtCleanup\b|<\/w:numbering>/); n = p1 >= 0 ? n.slice(0, p1) + abN + n.slice(p1, fim) + nuN + n.slice(fim) : n.slice(0, fim) + abN + nuN + n.slice(fim); partes = por(partes, 'word/numbering.xml', n); listas.set(id, String(n2)); return String(n2);
  };
  const trocaListas = (x) => x.replace(/<w:numId\b[^>]*w:val="([^"]*)"[^>]*\/>/g, (t, id) => { const q = levarLista(id); return q ? `<w:numId w:val="${q}"/>` : '<w:numId w:val="0"/>'; });
  corpo = trocaListas(corpo);
  if (novosEst.length) { const nv = novosEst.map(trocaListas).join(''); estD = tx(partes, 'word/styles.xml'); partes = por(partes, 'word/styles.xml', estD.replace(/<\/w:styles>\s*$/, () => nv + '</w:styles>')); }
  if (H.length) { const l = corpo.split('\u0004'); corpo = l[0]; H.forEach((h, k) => { partes = por(partes, h.nome, l[k + 1]); }); }
  if (N.itens.length) { const l = corpo.split('\u0003'); corpo = l[0]; partes = porNotas(partes, origem, N.itens.map((i, k) => ({ ...i, xml: l[k + 1] }))); }
  return { partes, corpo };
}
/** só o que o pedaço usa: serve para guardar a cópia (as partes vêm mínimas) */
export function soOQueUsa(origem, corpo) {
  const base = [{ nome: '[Content_Types].xml', texto: '<Types></Types>' }, { nome: 'word/styles.xml', texto: `<w:styles ${W}></w:styles>` }];
  return juntar(base, origem, corpo, { secoes: true });
}
