/* Vértice Docs · Planilha (v0.6.258): vínculos com outros arquivos do Excel ([1]Plan1!A1). O arquivo guarda os últimos valores que o Excel leu do
   outro: com eles a conta funciona aqui (conteudo.fora = { '[1]plan1': { nome, arq, cel } }). As partes voltam iguais ao salvar
   (conteudo.vinc): sem elas, o Excel abriria a planilha pedindo conserto (D-142). O outro arquivo nunca é aberto daqui. */
import { tags, tag, desescapar, escapar, XML_CAB } from './xml.js';
import { lerChave } from '../ref.js';

const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', MAX = 400000;
const nomeDoArquivo = (alvo) => { let t = String(alvo || '').split(/[\\/]/).pop(); try { t = decodeURIComponent(t); } catch { /* fica como veio */ } return t; };

/** ler: zip.texto(parte) · rels: Map id → { alvo, externo, url, tipo } da pasta · wb: o texto do workbook.xml */
export async function lerExternos(zip, wb, rels, lerRels, relsDe) {
  const lista = tag(wb, 'externalReferences'), vinc = [], fora = {}; if (!lista) return null; let soma = 0, n = 0;
  for (const e of tags(lista.dentro, 'externalReference')) {
    n++; const r = rels.get(e.a['r:id']), x = r && r.alvo ? await zip.texto(r.alvo) : null; if (!x) { vinc.push(null); continue; }
    soma += x.length; if (soma > 4e6) return null; const rs = lerRels(await zip.texto(relsDe(r.alvo)), r.alvo), dono = (/<(?:\w+:)?(?:externalBook|oleLink|ddeLink)\b[^>]*\br:id="([^"]*)"/.exec(x) || [])[1], liga = dono && rs.get(dono);
    vinc.push({ x: x.replace(/^\s*<\?xml[^>]*\?>\s*/, ''), r: [...rs].map(([id, y]) => ({ id, u: y.url, f: y.externo ? 1 : undefined, t: y.tipo })) });
    const folhas = tags(x, 'sheetName').map((s) => desescapar(s.a.val || '')), arq = nomeDoArquivo(liga && liga.url);
    folhas.forEach((nome) => { fora[`[${n}]${nome.toLowerCase()}`] = { nome, arq, cel: {} }; }); let q = 0;
    for (const d of tags(x, 'sheetData')) {
      const f = folhas[+d.a.sheetId], alvo = f != null && fora[`[${n}]${f.toLowerCase()}`]; if (!alvo || !d.dentro) continue;
      for (const c of tags(d.dentro, 'cell')) {
        if (!c.a.r || !lerChave(c.a.r) || ++q > MAX) continue; const m = /<v>([\s\S]*?)<\/v>/.exec(c.dentro || ''); if (!m) continue; const t = desescapar(m[1]);
        alvo.cel[c.a.r] = { v: c.a.t === 'str' || c.a.t === 's' ? t : c.a.t === 'b' ? t === '1' : c.a.t === 'e' ? { e: t } : Number(t) };
      }
    }
  }
  return vinc.some(Boolean) ? { vinc, fora } : null;
}

/** as peças do arquivo salvo: partes, a lista do workbook.xml, as ligações e os tipos. rid(i) = o nome da ligação na pasta */
export function externosDoXlsx(c) {
  const v = Array.isArray(c.vinc) ? c.vinc : []; if (!v.length) return { partes: [], wb: '', rels: '', tipos: '' };
  const vazio = '<externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"/>', partes = [];
  v.forEach((x, i) => {
    partes.push({ nome: `xl/externalLinks/externalLink${i + 1}.xml`, dados: XML_CAB + (x ? x.x : vazio) });
    if (x && x.r && x.r.length) partes.push({ nome: `xl/externalLinks/_rels/externalLink${i + 1}.xml.rels`, dados: `${XML_CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${x.r.map((r) => `<Relationship Id="${escapar(r.id, true)}" Type="${/^https?:/.test(r.t) ? escapar(r.t, true) : REL + escapar(r.t, true)}" Target="${escapar(r.u, true)}"${r.f ? ' TargetMode="External"' : ''}/>`).join('')}</Relationships>` });
  });
  return { partes, wb: `<externalReferences>${v.map((_, i) => `<externalReference r:id="rIdExt${i + 1}"/>`).join('')}</externalReferences>`,
    rels: v.map((_, i) => `<Relationship Id="rIdExt${i + 1}" Type="${REL}externalLink" Target="externalLinks/externalLink${i + 1}.xml"/>`).join(''),
    tipos: v.map((_, i) => `<Override PartName="/xl/externalLinks/externalLink${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml"/>`).join('') };
}

/** cálculo iterativo no workbook.xml */
export const lerIter = (wb) => { const m = /<calcPr\b[^>]*>/.exec(wb); if (!m || !/\biterate="(?:1|true)"/.test(m[0])) return undefined; const n = /\biterateCount="(\d+)"/.exec(m[0]), d = /\biterateDelta="([\d.eE+-]+)"/.exec(m[0]); return { n: n ? +n[1] : 100, d: d ? Number(d[1]) : 0.001 }; };
export const iterNoXml = (it) => (it ? ` iterate="1"${it.n !== 100 ? ` iterateCount="${it.n}"` : ''}${it.d !== 0.001 ? ` iterateDelta="${it.d}"` : ''}` : '');
