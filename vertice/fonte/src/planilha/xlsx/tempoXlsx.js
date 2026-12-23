/* Vértice Docs v0.6.233 — Tabela dinâmica: a linha do tempo no arquivo do Excel (2013 em diante), nos dois sentidos.
   Gravar (fim da gravação, depois das tabelas dinâmicas): xl/timelineCaches (a memória, com o período escolhido e os limites),
   xl/timelines (o título e o passo), o quadro no desenho da aba (tsle:timeslicer, com a forma de reserva), a lista da aba
   (x15:timelineRefs) e a do livro (x15:timelineCacheRefs). O filtro em si vai na tabela dinâmica (dinamicaXlsx.js).
   Ler: vira aba.seg com tempo, se a tabela dinâmica dela abriu no painel. */
import { XML_CAB, desescapar, tag, tags } from './xml.js';
import { extLstDaRaiz, noExtLst } from './devolver.js';
import { pontasDaSeg, lugarDaAncora } from './segmentacaoXlsx.js';
import { ligadasNoArquivo, partesDoArquivo } from './segNovasXlsx.js';
import { refsDoSeg } from '../dinamicasVarias.js';
import { serialDe, dataDe } from '../valores.js';

const X15 = 'http://schemas.microsoft.com/office/spreadsheetml/2010/11/main', NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006', TSLE = 'http://schemas.microsoft.com/office/drawing/2012/timeslicer', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const T_TEMPO = 'http://schemas.microsoft.com/office/2011/relationships/timeline', T_CACHE = 'http://schemas.microsoft.com/office/2011/relationships/timelineCache';
const CT_TEMPO = 'application/vnd.ms-excel.timeline+xml', CT_CACHE = 'application/vnd.ms-excel.timelineCache+xml';
const U_ABA = '{7E03D99C-DC04-49d9-9315-930204A7B6E9}', U_LIVRO = '{D0CA8CA8-9F24-4464-BF8E-62219DCF47F9}';
const NIVEL = ['ano', 'tri', 'mes', 'dia'], EMU = 9525;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const iso = (n) => { const d = dataDe(n); return `${d.ano}-${String(d.mes).padStart(2, '0')}-${String(d.dia).padStart(2, '0')}T00:00:00`; };
const daIso = (t) => { const m = /^(\d+)-(\d+)-(\d+)/.exec(t || ''); return m ? serialDe(+m[1], +m[2], +m[3]) : null; };

function ancoraDoTempo(aba, s, id) {
  const { from, to } = pontasDaSeg(aba, s), nome = esc(s.nome);
  return `<xdr:twoCellAnchor xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" editAs="oneCell">${from}${to}<mc:AlternateContent xmlns:mc="${MC}"><mc:Choice xmlns:tsle="${TSLE}" Requires="tsle">`
    + `<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${id}" name="${nome}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${TSLE}"><tsle:timeslicer name="${nome}"/></a:graphicData></a:graphic></xdr:graphicFrame>`
    + `</mc:Choice><mc:Fallback><xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="0" name=""/><xdr:cNvSpPr><a:spLocks noTextEdit="1"/></xdr:cNvSpPr></xdr:nvSpPr><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(s.w * EMU)}" cy="${Math.round(s.h * EMU)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:prstClr val="white"/></a:solidFill><a:ln w="1"><a:solidFill><a:prstClr val="green"/></a:solidFill></a:ln></xdr:spPr>`
    + '<xdr:txBody><a:bodyPr vertOverflow="clip" horzOverflow="clip"/><a:lstStyle/><a:p><a:r><a:rPr lang="pt-BR" sz="1100"/><a:t>Linha do tempo: funciona no Excel 2013 ou mais novo. Não mova nem redimensione.</a:t></a:r></a:p></xdr:txBody></xdr:sp></mc:Fallback></mc:AlternateContent><xdr:clientData/></xdr:twoCellAnchor>';
}

/** ligs = o que gravarDinamicas anotou de cada tabela dinâmica (número da aba, nome, memória e datas). vivas = abas cujas caixas voltaram do original. */
export function gravarTempos(arquivos, abas, { vivas = null, ligs = new Map() } = {}) {
  const res = { gravadas: 0, fora: [], menos: [] }, novas = abas.map((aba, ia) => ({ aba, ia, lista: ((aba && aba.seg) || []).filter((s) => s && s.tempo && (s.novo || !vivas || !vivas.has(ia))) })).filter((x) => x.lista.length);
  if (!novas.length) return res;
  const { por, txt, guardar, livre, overrides, maisRel, porNoDesenho, fecharTipos } = partesDoArquivo(arquivos);
  const usados = new Set(), nomesT = new Set(), caches = new Map(), rids = [];
  for (const [n, a] of por) { for (const m of String(/^xl\/timelineCaches\//.test(n) ? a.dados : '').matchAll(/<(?:\w+:)?timelineCacheDefinition\b[^>]*?\bname="([^"]*)"/g)) usados.add(m[1].toLowerCase()); if (/^xl\/timelines\//.test(n)) for (const m of String(a.dados).matchAll(/<(?:\w+:)?timeline\b[^>]*?\bname="([^"]*)"/g)) nomesT.add(m[1].toLowerCase()); }
  for (const { aba, ia, lista } of novas) {
    const parteAba = `xl/worksheets/sheet${ia + 1}.xml`; let gx = txt(parteAba); const els = [], blocos = [];
    for (const s of lista) {
      const gs = ligadasNoArquivo(s, ligs), g = gs[0], d = g && g.datas && g.datas.get(s.cn); if (!gx || !d || nomesT.has(esc(s.nome).toLowerCase())) { res.fora.push(s.nome); continue; }
      nomesT.add(esc(s.nome).toLowerCase());
      const ch = refsDoSeg(s).join() + '|' + s.cn; if (gs.length < refsDoSeg(s).length) res.menos.push(s.nome); let cache = caches.get(ch);
      if (!cache) {
        const base = 'LinhadoTempoNativa_' + String(s.cn).replace(/[^A-Za-z0-9_.À-ÖØ-öø-ɏ]+/g, '_'); cache = base; for (let i = 1; usados.has(cache.toLowerCase()); i++) cache = base + i; usados.add(cache.toLowerCase()); caches.set(ch, cache);
        const parte = livre((i) => `xl/timelineCaches/timelineCacheApp${i}.xml`), a1 = dataDe(d.min).ano, a2 = dataDe(d.max).ano;
        guardar(parte, `${XML_CAB}<timelineCacheDefinition xmlns="${X15}" xmlns:mc="${MC}" mc:Ignorable="x" xmlns:x="${NS}" name="${esc(cache)}" sourceName="${esc(d.nome)}"><pivotTables>${gs.map((q) => `<pivotTable tabId="${q.tab}" name="${esc(q.nome)}"/>`).join('')}</pivotTables><state minimalRefreshVersion="6" lastRefreshVersion="6" pivotCacheId="${g.cacheId}" filterType="${d.de != null ? 'dateBetween' : 'unknown'}">${d.de != null ? `<selection startDate="${iso(d.de)}" endDate="${iso(d.ate)}"/>` : ''}<bounds startDate="${iso(serialDe(a1, 1, 1))}" endDate="${iso(serialDe(a2 + 1, 1, 1))}"/></state></timelineCacheDefinition>`);
        overrides.push([parte, CT_CACHE]); rids.push(maisRel('xl/workbook.xml', T_CACHE, parte));
      }
      const nv = Math.max(0, NIVEL.indexOf(s.tempo)); els.push(`<timeline name="${esc(s.nome)}" cache="${esc(cache)}" caption="${esc(s.titulo != null ? s.titulo : s.nome)}"${s.semTitulo ? ' showHeader="0"' : ''} level="${nv}" selectionLevel="${nv}" scrollPosition="${iso(d.de != null ? d.de : d.min)}"/>`); blocos.push(s); res.gravadas++;
    }
    if (!els.length) continue;
    const parte = livre((i) => `xl/timelines/timelineApp${i}.xml`); guardar(parte, `${XML_CAB}<timelines xmlns="${X15}" xmlns:mc="${MC}" mc:Ignorable="x" xmlns:x="${NS}">${els.join('')}</timelines>`); overrides.push([parte, CT_TEMPO]);
    const item = `<x15:timelineRef r:id="${maisRel(parteAba, T_TEMPO, parte)}"/>`; if (!/xmlns:r="/.test((/<worksheet\b[^>]*>/.exec(gx) || [''])[0])) gx = gx.replace(/<worksheet\b/, `<worksheet xmlns:r="${NS_R}"`);
    gx = juntar(gx, 'worksheet', U_ABA, 'timelineRefs', item);
    gx = porNoDesenho(ia, gx, (prox) => blocos.map((s) => ancoraDoTempo(aba, s, prox++)).join(''));
    guardar(parteAba, gx);
  }
  if (rids.length) { let wx = txt('xl/workbook.xml'); if (!/xmlns:r="/.test((/<workbook\b[^>]*>/.exec(wx) || [''])[0])) wx = wx.replace(/<workbook\b/, `<workbook xmlns:r="${NS_R}"`); guardar('xl/workbook.xml', juntar(wx, 'workbook', U_LIVRO, 'timelineCacheRefs', rids.map((r) => `<x15:timelineCacheRef r:id="${r}"/>`).join(''))); }
  if (caches.size) { /* o nome definido de cada memória, #N/A como na segmentação */
    let wx = txt('xl/workbook.xml').replace(/<definedNames\s*\/>/, ''); const dn = [...caches.values()].filter((n) => !wx.includes(`name="${esc(n)}"`)).map((n) => `<definedName name="${esc(n)}">#N/A</definedName>`).join('');
    if (/<definedNames>/.test(wx)) wx = wx.replace('</definedNames>', dn + '</definedNames>'); else { const ini = Math.max(0, wx.indexOf('</sheets>')), i = ini + wx.slice(ini).search(/<calcPr\b|<oleSize\b|<customWorkbookViews\b|<pivotCaches\b|<smartTagPr\b|<smartTagTypes\b|<webPublishing\b|<fileRecoveryPr\b|<webPublishObjects\b|<extLst>|<\/workbook>/); wx = wx.slice(0, i) + `<definedNames>${dn}</definedNames>` + wx.slice(i); }
    guardar('xl/workbook.xml', wx);
  }
  fecharTipos();
  return res;
}
/** Junta itens na lista do extLst da raiz (ou cria a lista). */
function juntar(xml, raiz, uri, lista, itens) {
  const er = extLstDaRaiz(xml, raiz), dentro = er ? xml.slice(er[0], er[1]) : '', ext = new RegExp(`<ext\\b[^>]*uri="${uri.replace(/[{}]/g, '\\$&')}"[^>]*>[\\s\\S]*?</ext>`, 'i').exec(dentro), fim = `</x15:${lista}>`;
  if (ext && ext[0].includes(fim)) return xml.slice(0, er[0]) + dentro.replace(ext[0], ext[0].replace(fim, itens.replace(/<x15:(\w+) /g, `<x15:$1 xmlns:x15="${X15}" `) + fim)) + xml.slice(er[1]);
  return noExtLst(xml, raiz, `<ext uri="${uri}" xmlns:x15="${X15}"><x15:${lista}>${itens}</x15:${lista}></ext>`);
}

/** A parte da linha do tempo que veio do Excel, com o título e o passo mudados no app (o lugar vai no desenho). */
export function ajustarParteTempo(xml, aba) {
  return String(xml).replace(/<((?:\w+:)?timeline)\b([^>]*?)(\/?)>/g, (m, tg, at, fim) => {
    const s = ((aba && aba.seg) || []).find((x) => x.tempo && x.nome === desescapar((/\bname="([^"]*)"/.exec(at) || [])[1] || '')); if (!s || !s.mexida) return m;
    const tirar = (k) => { at = at.replace(new RegExp(`\\s${k}="[^"]*"`), ''); }; tirar('caption'); tirar('level'); tirar('showHeader');
    return `<${tg}${at} caption="${esc(s.titulo || '')}"${s.semTitulo ? ' showHeader="0"' : ''} level="${Math.max(0, NIVEL.indexOf(s.tempo))}"${fim}>`;
  });
}
/** O período de uma memória de linha do tempo: { de, ate } ou null; undefined se o filtro é de outro tipo. */
export function periodoDaMemoria(x) {
  const st = tag(x, 'state'); if (!st) return null; const tipo = st.a.filterType || 'unknown', sel = tag(st.dentro, 'selection');
  if (tipo === 'unknown' || !sel) return tipo === 'unknown' ? null : undefined;
  const de = daIso(sel.a.startDate), ate = daIso(sel.a.endDate); return tipo === 'dateBetween' && de != null && ate != null ? { de, ate } : undefined;
}
/** Põe as linhas do tempo do arquivo nas abas. temposDin = nome da memória → { din, n } (só as que abriram no painel). Devolve quantas. */
export async function lerTempos(zip, folhas, conteudo, temposDin) {
  if (!temposDin || !temposDin.size) return 0; let n = 0;
  for (let i = 0; i < folhas.length; i++) {
    const aba = conteudo.abas['a' + (i + 1)], rels = [...(folhas[i].rels || new Map()).values()]; if (!aba) continue;
    const defs = []; for (const r of rels) if (/(^|\/)timeline$/.test(r.tipo) && r.alvo) for (const t of tags((await zip.texto(r.alvo)) || '', 'timeline')) defs.push(t.a); if (!defs.length) continue;
    const lugares = new Map(); for (const r of rels) if (/drawing$/.test(r.tipo) && r.alvo) for (const m of ((await zip.texto(r.alvo)) || '').matchAll(/<(?:\w+:)?twoCellAnchor\b[\s\S]*?<\/(?:\w+:)?twoCellAnchor>/g)) { const s = /<(?:\w+:)?timeslicer\b[^>]*\bname="([^"]*)"/.exec(m[0]), l = s && lugarDaAncora(aba, m[0]); if (l) lugares.set(desescapar(s[1]), l); }
    for (const d of defs) { const q = temposDin.get(d.cache), l = lugares.get(d.name); if (!q || !l) continue; aba.seg = [...(aba.seg || []), { nome: d.name, titulo: d.caption != null ? d.caption : d.name, din: q.din, ...(q.tb ? { tb: q.tb } : {}), cn: q.n, tempo: NIVEL[+(d.level ?? 2)] || 'mes', ...(d.showHeader === '0' ? { semTitulo: 1 } : {}), ...l }]; n++; }
  }
  return n;
}
