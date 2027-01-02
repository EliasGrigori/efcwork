/* Vértice Docs · Planilha (v0.6.341): copiar, recortar, colar e duplicar gráficos, imagens, formas e equações, como no Excel.
   A cópia vai para a área de transferência de dois jeitos: a figura (PNG), para colar no Word, no WhatsApp ou no Excel, e o objeto inteiro, para colar aqui
   (na mesma planilha, em outra aba ou em outra janela). O gráfico colado em outra planilha vira imagem, porque os dados dele ficaram na de origem. */
import { fonteImpressao } from './imprimirLivro.js';
import { idObjeto, MAX_OBJETOS, normalizarObjetos, novaImagem } from './objetos.js';
import * as OG from './organizar.js';

let guardado = null; /* { marca, dados, txt } */
export const temObjetos = () => !!guardado;
export const esquecerObjetos = () => { guardado = null; };
const b64 = (s) => { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); }, deB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)));
const limpo = (t) => String(t || '').replace(/\r/g, '').trim();

/** os dados da cópia. ex = { linhas, colunas } */
export function dadosDaCopia({ c, abaId, motor, ids, ex, fichaId }) {
  const s = new Set(ids), objs = (c.abas[abaId].objs || []).filter((o) => s.has(o.id)); if (!objs.length) return null; const cx = objs.map((o) => OG.caixa(o, ex)), x0 = Math.min(...cx.map((q) => q.x)), y0 = Math.min(...cx.map((q) => q.y)), feitos = objs.some((o) => o.tipo === 'grafico') ? fonteImpressao(c, motor, abaId, '').objetos : [];
  return { v: 1, f: fichaId, aba: abaId, x0, y0, w: Math.max(...cx.map((q) => q.x + q.w)) - x0, h: Math.max(...cx.map((q) => q.y + q.h)) - y0, objs: objs.map((o, i) => { const { noGrupo, grTok, grP0, sa, oc, ...r } = JSON.parse(JSON.stringify(o)); void noGrupo; void grTok; void grP0; void sa; void oc; const g = o.tipo === 'grafico' && feitos.find((q) => q.id === o.id); return { o: r, x: cx[i].x - x0, y: cx[i].y - y0, ...(g && g.svg ? { svg: g.svg } : {}) }; }) };
}
const abrirSvg = async (svg, w, h, k) => { const u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); try { const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; }); const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv; } finally { URL.revokeObjectURL(u); } };
async function figura({ c, abaId, motor, ids, ex }, d) {
  const k = Math.min(2, Math.sqrt(12000000 / Math.max(1, d.w * d.h))), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(d.w * k)); cv.height = Math.max(1, Math.round(d.h * k)); const g = cv.getContext('2d'), s = new Set(ids);
  for (const o of fonteImpressao(c, motor, abaId, '').objetos) { if (!s.has(o.id) || !o.svg) continue; const b = OG.caixa(c.abas[abaId].objs.find((q) => q.id === o.id), ex), [e, t, r, p] = o.folga || [0, 0, 0, 0]; try { g.drawImage(await abrirSvg(o.svg, o.w + e + r, o.h + t + p, k), (b.x - d.x0 - e) * k, (b.y - d.y0 - t) * k); } catch { /* fica sem este */ } }
  return new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('sem figura'))), 'image/png'));
}
/** Copia. ev = o evento de copiar (Ctrl+C), se houver. Devolve quantos objetos foram. */
export function copiarObjetos(p, ev = null) {
  const d = dadosDaCopia(p); if (!d) return 0; const marca = Math.random().toString(36).slice(2), txt = d.objs.map(({ o }) => limpo(o.tipo === 'forma' ? (o.partes || []).flatMap((q) => ((q.texto && q.texto.pars) || []).map((r) => (r.runs || []).map((z) => z.t || '').join(''))).join('\n') : o.tipo === 'grafico' ? o.g.titulo || '' : o.nome || '')).filter(Boolean).join('\n') || 'Objeto do Vértice Docs';
  guardado = { marca, dados: d, txt }; const j = JSON.stringify(d), html = `<div data-efc-objs="${marca}"${j.length < 3e6 ? ` data-efc-d="${b64(j)}"` : ''}>${txt.replace(/[&<>]/g, (q) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[q]))}</div>`;
  if (ev && ev.clipboardData) { ev.preventDefault(); ev.clipboardData.setData('text/plain', txt); ev.clipboardData.setData('text/html', html); }
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof ClipboardItem !== 'undefined') { const f = figura(p, d); f.catch(() => {}); try { navigator.clipboard.write([new ClipboardItem({ 'image/png': f, 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([txt], { type: 'text/plain' }) })]).catch(() => {}); } catch { /* fica a do evento */ } }
  return d.objs.length;
}
/** O que está na área de transferência é objeto daqui? → os dados, ou null */
export function objetosDe({ html, texto } = {}) {
  const m = /data-efc-objs="([^"]+)"(?:[^>]*?data-efc-d="([^"]+)")?/.exec(html || ''); if (!m) return guardado && !/data-efc="/.test(html || '') && limpo(texto) === limpo(guardado.txt) && !/<table/i.test(html || '') ? guardado.dados : null;
  if (guardado && guardado.marca === m[1]) return guardado.dados; try { const d = JSON.parse(deB64(m[2])); return d && d.v === 1 && Array.isArray(d.objs) ? d : null; } catch { return null; }
}
export const objetosGuardados = () => (guardado ? guardado.dados : null);
/** Prepara os objetos novos. alvo = { x, y } em px da folha. → { novos, virou: quantos gráficos viraram imagem } */
export async function objetosColados({ c, dados, ex, fichaId, alvo }) {
  const daqui = dados.f === fichaId, grupos = new Map(); let virou = 0; const out = [];
  for (const q of dados.objs.slice(0, MAX_OBJETOS)) {
    let o = JSON.parse(JSON.stringify(q.o)); if (o.grp) { if (!grupos.has(o.grp)) grupos.set(o.grp, idObjeto()); o.grp = grupos.get(o.grp); }
    if (!daqui) { delete o.xo; delete o.xoSig; delete o.xoNs; delete o.xoRels; if (o.tipo === 'botao' && !c.abas[o.alvo]) o.alvo = ''; for (const p of o.partes || []) if (p.link && p.link.aba) delete p.link;
      if (o.tipo === 'grafico') { if (!q.svg) continue; const k = Math.min(2, Math.sqrt(4000000 / Math.max(1, o.w * o.h))); try { o = { ...novaImagem({ src: (await abrirSvg(q.svg, o.w, o.h, k)).toDataURL('image/png'), nome: o.g && o.g.titulo ? o.g.titulo : 'Gráfico', w: o.w, h: o.h }, { l: 0, c: 0 }), ...(o.grp ? { grp: o.grp } : {}) }; virou++; } catch { continue; } } }
    out.push({ ...o, ...OG.levar(o, Math.max(0, alvo.x + q.x), Math.max(0, alvo.y + q.y), ex), id: idObjeto() });
  }
  return { novos: normalizarObjetos(out), virou };
}

/* ---------- o que a tela chama (Planilha.jsx passa t = o que está à vista agora) ----------
   t = { c, abaId, motor, ex, fichaId, objs, escolhidos, ativa, somenteLeitura, cx, gravarObjs, escolherObjs, setCopia, esquecerCelulas, inserirFoto } */
const NOME = { grafico: 'Gráfico', imagem: 'Imagem', botao: 'Botão', forma: 'Forma', assinatura: 'Assinatura' }, MASC = new Set(['grafico', 'botao']);
/** Copiar ou recortar os objetos escolhidos. false = não há objeto escolhido (copia as células) */
export function copiarEscolhidos(t, recortar = false, ev = null) {
  const ids = [...t.escolhidos]; if (!ids.length) return false; if (recortar && t.somenteLeitura) return true; const n = copiarObjetos({ ...t, ids }, ev); if (!n) return false; t.esquecerCelulas(); t.setCopia(null); const o = t.objs.find((q) => q.id === ids[0]), nome = NOME[o.tipo] || 'Objeto', m = MASC.has(o.tipo) ? 'o' : 'a';
  if (recortar && t.gravarObjs(t.objs.filter((q) => !t.escolhidos.has(q.id)), n > 1 ? `Recortar ${n} objetos` : 'Recortar ' + nome.toLowerCase()) !== false) t.escolherObjs([]); t.cx.avisar(n > 1 ? `${n} objetos ${recortar ? 'recortados' : 'copiados'}. Cole com Ctrl+V.` : `${nome} ${recortar ? 'recortad' : 'copiad'}${m}. Cole com Ctrl+V, aqui ou em outro programa.`, { ic: recortar ? 'recortar' : 'copiar' }); return true;
}
/** Cola os objetos da cópia: na célula escolhida, ou um pouco ao lado do original quando ele ainda está escolhido. */
export async function colarObjetos(t, dados, rotulo = 'Colar') {
  if (t.somenteLeitura) { t.cx.avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; } if (t.objs.length + dados.objs.length > MAX_OBJETOS) { t.cx.avisar(`No máximo ${MAX_OBJETOS} objetos por aba.`, { ic: 'aviso' }); return; }
  const junto = dados.f === t.fichaId && dados.aba === t.abaId && t.escolhidos.size > 0, alvo = junto ? { x: dados.x0 + 16, y: dados.y0 + 16 } : { x: t.ex.colunas.pos(t.ativa.c), y: t.ex.linhas.pos(t.ativa.l) }, { novos, virou } = await objetosColados({ c: t.c, dados, ex: t.ex, fichaId: t.fichaId, alvo }); if (!novos.length) { t.cx.avisar('Não deu para colar este objeto aqui.', { ic: 'aviso' }); return; }
  if (junto) { dados.x0 += 16; dados.y0 += 16; } /* colar de novo desce mais um pouco */
  if (t.gravarObjs([...t.objs, ...novos], novos.length > 1 ? `${rotulo} ${novos.length} objetos` : `${rotulo} ${(NOME[novos[0].tipo] || 'objeto').toLowerCase()}`) === false) return; t.escolherObjs(novos.map((o) => o.id)); if (virou) t.cx.avisar(virou === 1 ? 'O gráfico entrou como imagem: os dados dele ficaram na outra planilha.' : `${virou} gráficos entraram como imagem: os dados deles ficaram na outra planilha.`, { ic: 'imagem' });
}
/** Ctrl+D com objeto escolhido: duplica ao lado, sem mexer na área de transferência. */
export function duplicarEscolhidos(t) { const d = dadosDaCopia({ ...t, ids: [...t.escolhidos] }); if (!d) return false; colarObjetos(t, d, 'Duplicar'); return true; }
/** Ctrl+V: objeto daqui ou foto (print da tela, imagem copiada de um site). false = é texto ou tabela: cola nas células */
export function colarComoObjeto(t, dt) {
  const q = { html: dt.getData ? dt.getData('text/html') : dt.html, texto: dt.getData ? dt.getData('text/plain') : dt.texto }, d = objetosDe(q); if (d) { colarObjetos(t, d); return true; }
  const foto = [...(dt.files || [])].find((f) => /^image\/(png|jpeg|gif|webp|bmp)$/.test(f.type)); if (!foto || limpo(q.texto) || /<table/i.test(q.html || '')) return false; t.inserirFoto(foto); return true;
}
/** os itens do botão direito em cima de um objeto */
export const menuDoObjeto = (t, o, { abrir, trata, colar, excluir }) => { const ed = !t.somenteLeitura, varios = t.escolhidos.size > 1; return [ed && { nome: varios ? 'Mudar este' : 'Mudar…', ic: 'renomear', fazer: () => abrir(o) }, ed && { nome: 'Recortar', ic: 'recortar', atalho: 'Ctrl+X', fazer: () => copiarEscolhidos(t, true) }, { nome: 'Copiar', ic: 'copiar', atalho: 'Ctrl+C', fazer: () => copiarEscolhidos(t) }, ed && { nome: 'Colar', ic: 'colar', atalho: 'Ctrl+V', fazer: colar }, ed && { nome: 'Duplicar', ic: 'dupl', atalho: 'Ctrl+D', fazer: () => duplicarEscolhidos(t) }, ed && '-', ed && { nome: 'Trazer para a Frente', ic: 'n:avancar', fazer: () => trata('planilha.objFrente') }, ed && { nome: 'Enviar para Trás', ic: 'n:recuar', fazer: () => trata('planilha.objTras') }, ed && varios && { nome: o.grp ? 'Desagrupar' : 'Agrupar', ic: 'n:painelSelecao', fazer: () => trata(o.grp ? 'planilha.objDesagrupar' : 'planilha.objAgrupar') }, ed && '-', ed && { nome: 'Excluir', ic: 'lixeira', atalho: 'Delete', perigo: true, fazer: () => excluir(o) }].filter(Boolean); };
