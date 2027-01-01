/* Vértice Docs · Documento (v0.6.167, 0.8.0c): o SmartArt na folha e os comandos da aba Design do SmartArt. Desenha sempre pelo desenho
   pronto (drawingN.xml), o nosso ou o do Word. Comandos: inserir (janela Escolher Elemento Gráfico), Adicionar Forma (depois, antes,
   acima, abaixo), Promover, Rebaixar, Painel de Texto, Layouts, Alterar Cores e Redefinir. Carrega com o 1.º SmartArt. */
import { NodeSelection } from 'prosemirror-state';
import { registrarSmartArt } from './desenhoDoc.js';
import { carregarFormas, formasProntas } from './formasDoc.js';
import { caminhosDaForma } from './formasGeo.js'; import { caminhosLivres } from './formaLivre.js';
import * as D from './smartArtDoc.js';
import { LAYOUTS, nosIniciais } from './smartArtLayouts.js';

const W0 = 432, H0 = 252; /* o tamanho do Word para o SmartArt novo: 15,24 × 8,89 cm */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cache = new Map();

/* ---------- desenhar ---------- */
/** o elemento do desenho (formas lidas do drawingN.xml) em w × h pt. vazios = modelIds dos nós sem texto (mostram "[Texto]") */
let nFoto = 0;
export function elementoDesenho(doc, desenho, w, h, vazios = new Set(), fotos = () => null) {
  const P = formasProntas() || {};
  const d = doc.createElement('div');
  d.className = 'dc-smartart';
  d.style.cssText = `position:relative;width:${w}pt;height:${h}pt;line-height:normal;overflow:hidden`;
  const base = desenho.base || { w, h }, kx = w / (base.w || w), ky = h / (base.h || h), kf = Math.min(kx, ky);
  for (const f of desenho.formas) {
    const fw = f.w * kx, fh = f.h * ky;
    const caixa = doc.createElement('div');
    caixa.className = 'dc-sa-forma';
    if (f.modelId) caixa.setAttribute('data-model', f.modelId);
    caixa.style.cssText = `position:absolute;left:${(f.x * kx).toFixed(2)}pt;top:${(f.y * ky).toFixed(2)}pt;width:${fw.toFixed(2)}pt;height:${fh.toFixed(2)}pt;${f.rot ? `transform:rotate(${f.rot}deg);` : ''}`;
    let caminhos = null, txt = { l: 0, t: 0, r: fw, b: fh };
    const livre = f.livre && caminhosLivres(f.livre, fw, fh);
    if (livre) caminhos = livre;
    else if (f.cam) { let p = ''; for (const [mv, x, y] of f.cam) p += `${mv ? 'M' : 'L'}${(x * kx).toFixed(2)} ${(y * ky).toFixed(2)}`; caminhos = [{ d: p + (f.camFecha ? 'Z' : ''), fill: f.camFecha ? 'norm' : 'none', stroke: true }]; }
    else if (f.prst && P[f.prst]) { const r = caminhosDaForma(P[f.prst], fw, fh, f.adj || {}); caminhos = r.caminhos; txt = r.texto; }
    else if (f.prst === 'ellipse') caminhos = [{ d: `M0 ${fh / 2}A${fw / 2} ${fh / 2} 0 1 1 ${fw} ${fh / 2}A${fw / 2} ${fh / 2} 0 1 1 0 ${fh / 2}Z`, fill: 'norm', stroke: true }];
    else caminhos = [{ d: `M0 0H${fw}V${fh}H0Z`, fill: 'norm', stroke: true }];
    if (f.lugar) { const [a, b, c, e] = f.lugar.cx; txt = { l: a * fw, t: b * fh, r: (a + c) * fw, b: (b + e) * fh }; }
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${Math.max(0.1, fw)} ${Math.max(0.1, fh)}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = `position:absolute;left:0;top:0;width:${fw}pt;height:${fh}pt;overflow:visible;${f.flipH || f.flipV ? `transform:scale(${f.flipH ? -1 : 1},${f.flipV ? -1 : 1});` : ''}`;
    svg.innerHTML = caminhos.map((c) => `<path d="${c.d}" fill="${c.fill === 'none' || !f.fundo ? 'none' : '#' + f.fundo.hex}"${f.fundo && f.fundo.alfa < 1 ? ` fill-opacity="${f.fundo.alfa}"` : ''} stroke="${c.stroke && f.linha ? '#' + f.linha.hex : 'none'}" stroke-width="${Math.max(0.25, f.lw * kf)}" stroke-linejoin="round"/>`).join('');
    const url = f.foto && fotos(f.foto.id); /* v0.6.323 (D-284) */
    if (url) { const [e, c, di, b] = f.foto.folga, [ce, cc, cd, cb] = f.foto.corte, id = 'dc-sa-foto' + ++nFoto, lw = fw * (1 - e - di), lh = fh * (1 - c - b), iw = lw / Math.max(0.01, 1 - ce - cd), ih = lh / Math.max(0.01, 1 - cc - cb), cheias = caminhos.filter((x) => x.fill !== 'none').map((x) => `<path d="${x.d}"/>`).join('');
      svg.insertAdjacentHTML('afterbegin', `<defs><clipPath id="${id}">${cheias}</clipPath></defs><g clip-path="url(#${id})"><image href="${url}" x="${e * fw - ce * iw}" y="${c * fh - cc * ih}" width="${iw}" height="${ih}" preserveAspectRatio="none"/></g>`); } else if (f.foto) svg.querySelectorAll('path').forEach((x) => x.setAttribute('fill', '#d9d9d9'));
    caixa.appendChild(svg);
    const temTexto = f.paragrafos && f.paragrafos.some((p) => p.runs.some((r) => r.t));
    if (f.paragrafos && f.paragrafos.length && (temTexto || vazios.has(f.modelId))) {
      const t = doc.createElement('div');
      t.className = 'dc-sa-texto';
      const [il, it, ir, ib] = f.ins.map((x) => x * kf);
      t.style.cssText = `position:absolute;${f.lugar && f.lugar.rot ? `transform:rotate(${f.lugar.rot}deg);` : ''}left:${txt.l + il}pt;top:${txt.t + it}pt;width:${Math.max(4, txt.r - txt.l - il - ir)}pt;height:${Math.max(4, txt.b - txt.t - it - ib)}pt;display:flex;flex-direction:column;justify-content:${{ ctr: 'center', b: 'flex-end' }[f.ancora] || 'flex-start'};overflow:visible;font-family:Calibri,Carlito,'Segoe UI',sans-serif;line-height:1.08;overflow-wrap:normal;word-break:normal`;
      if (!temTexto) {
        const p0 = f.paragrafos[0], ph = doc.createElement('div');
        ph.className = 'dc-sa-ph'; ph.textContent = '[Texto]';
        ph.style.cssText = `text-align:center;font-size:${((p0.sz || 18) * kf * 0.8).toFixed(1)}pt;color:${f.fundo && f.fundo.hex !== 'FFFFFF' ? 'rgba(255,255,255,.75)' : '#8a8f96'}`;
        t.appendChild(ph);
      } else for (const p of f.paragrafos) {
        const el = doc.createElement('div');
        el.style.textAlign = { ctr: 'center', r: 'right', just: 'justify' }[p.algn] || 'left';
        const sz = (p.runs.find((r) => r.sz) || p).sz || 18;
        el.style.fontSize = (sz * kf).toFixed(1) + 'pt';
        if (p.nivel) el.style.paddingLeft = (sz * kf * 0.9).toFixed(1) + 'pt';
        el.innerHTML = (p.bullet ? `<span style="margin-left:-0.8em;display:inline-block;width:0.8em">${esc(p.bullet)}</span>` : '') + p.runs.map((r) => `<span style="color:#${r.cor ? r.cor.hex : '000000'}${r.b ? ';font-weight:700' : ''}${r.i ? ';font-style:italic' : ''}">${esc(r.t)}</span>`).join('') + (p.runs.length ? '' : '&#8203;');
        t.appendChild(el);
      }
      caixa.appendChild(t);
    }
    d.appendChild(caixa);
  }
  return d;
}
/** liga o desenho do SmartArt às partes do documento (partes(): as de agora) */
export const carregarDesenho = () => carregarFormas();
export function registrar(partes) {
  {
    registrarSmartArt({
      elemento: (doc, bruto, w, h) => {
        const ps = partes(), xml = D.desenhoDe(ps, bruto);
        if (!xml) return null;
        let des = cache.get(xml);
        if (!des) { des = D.lerDesenho(xml, D.temaDe(ps)); cache.set(xml, des); if (cache.size > 40) cache.delete(cache.keys().next().value); }
        const e = D.estadoDe(ps, bruto), vazios = new Set();
        if (e) { const marcar = (l) => l.forEach((n) => { if (!n.texto) vazios.add(n.id); marcar(n.filhos); }); marcar(e.nos); }
        return elementoDesenho(doc, des, w, h, vazios, D.fotosDoDesenho(ps, bruto));
      },
    });
  }
  return carregarFormas();
}

/* ---------- a lista do Painel de Texto (cada linha com o nível) e a árvore ---------- */
export const plano = (nos, nivel = 0, out = []) => { for (const n of nos) { out.push({ id: n.id, texto: n.texto, nivel }); plano(n.filhos || [], nivel + 1, out); } return out; };
export function arvoreDe(linhas) {
  const raiz = [], pilha = [];
  for (const l of linhas) {
    const nivel = Math.max(0, Math.min(l.nivel, pilha.length));
    const no = { id: l.id || D.guid(), texto: l.texto || '', filhos: [] };
    pilha.length = nivel;
    (nivel ? pilha[nivel - 1].filhos : raiz).push(no);
    pilha.push(no);
  }
  return raiz;
}
/* layouts que precisam de uma raiz (o centro, o título, o chefe) */
const COM_RAIZ = new Set(['radial1', 'matrix1', 'orgChart1', 'hierarchy1', 'hierarchy2']);
function ajustarParaLayout(nos, layout) {
  if (COM_RAIZ.has(layout) && nos.length > 1) return [{ ...nos[0], filhos: [...nos[0].filhos, ...nos.slice(1)] }];
  return nos;
}
export const PRONTOS = [{ id: 'pdca', nome: 'Ciclo PDCA', layout: 'cycle2', desc: 'O ciclo de melhoria da qualidade: Planejar, Fazer, Checar e Agir.', textos: ['Planejar (Plan)', 'Fazer (Do)', 'Checar (Check)', 'Agir (Act)'] }];

/* ---------- os comandos ---------- */
const APIS = new WeakMap();
/** um só conjunto de comandos por editor (a faixa e o Painel de Texto falam com o mesmo, que guarda a forma atual) */
export function smartArtDe(ed) { let a = APIS.get(ed.view); if (!a) { a = criarSmartArt(ed); APIS.set(ed.view, a); } return a; }
/** ed: { view, esquema, partes(), porPartes(p), podeEditar(), aviso(m), largura(), aoJanela(tipo, dados) } */
export function criarSmartArt(ed) {
  let atual = null; /* o modelId da forma clicada dentro do SmartArt (para Adicionar Forma, Promover e Rebaixar) */
  const sel = () => { const s = ed.view.state.selection; return s instanceof NodeSelection && s.node.type.name === 'ilhaInline' && D.ehSmartArt(s.node.attrs.bruto) ? s : null; };
  const proximoId = () => { let m = 0; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); }); return m + 1; };
  let pronto = null;
  const garantir = () => pronto || (pronto = registrar(ed.partes));
  ed.view.dom.addEventListener('mousedown', (ev) => { const f = ev.target.closest && ev.target.closest('.dc-smartart [data-model]'); atual = f ? f.getAttribute('data-model') : atual; marcarAtual(); }, true);
  function marcarAtual() { ed.view.dom.querySelectorAll('.dc-sa-atual').forEach((x) => x.classList.remove('dc-sa-atual')); const s = sel(); if (!s || !atual) return; const dom = ed.view.nodeDOM(s.from); const f = dom && dom.querySelector(`[data-model="${atual}"]`); if (f) f.classList.add('dc-sa-atual'); }
  /** grava o estado (novo ou o do SmartArt escolhido) */
  async function gravar(estado, pos = null) {
    await garantir();
    const v = ed.view, n = pos != null ? v.state.doc.nodeAt(pos) : null, ext = n && /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(n.attrs.bruto);
    const W = ext ? ext[1] / 12700 : Math.min(ed.largura(), W0), H = ext ? ext[2] / 12700 : Math.round(W * (H0 / W0));
    const tema = D.temaDe(ed.partes()), x = D.partesDoEstado({ ...estado, nos: ajustarParaLayout(estado.nos, estado.layout) }, W, H, tema);
    const r = D.comSmartArtPartes(ed.partes(), x, n ? { ...D.relIdsDe(n.attrs.bruto), dr: D.relDesenho(ed.partes(), n.attrs.bruto) } : null);
    ed.porPartes(r.partes);
    let tr, alvo = pos;
    if (n) tr = v.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: D.comRelIds(n.attrs.bruto, r.relIds) });
    else {
      const no = ed.esquema.nodes.ilhaInline.create({ bruto: D.trechoSmartArt({ relIds: r.relIds, cx: Math.round(W * 12700), cy: Math.round(H * 12700), id: proximoId() }), nome: 'w:r', texto: '' });
      tr = v.state.tr; if (tr.selection.node) tr.setSelection(tr.selection.constructor.near(tr.doc.resolve(tr.selection.to)));
      tr = tr.replaceSelectionWith(no, false);
      alvo = tr.selection.from - no.nodeSize;
    }
    if (tr.doc.nodeAt(alvo)) tr = tr.setSelection(NodeSelection.create(tr.doc, alvo));
    v.dispatch(tr.scrollIntoView());
    setTimeout(marcarAtual, 0);
    return true;
  }
  const estado = () => { const s = sel(); return s ? D.estadoDe(ed.partes(), s.node.attrs.bruto) : null; };
  const mudar = async (f) => { const s = sel(); if (!s || !ed.podeEditar()) return false; await garantir(); const e = estado(); if (!e) return false; const e2 = f(e); return e2 ? gravar(e2, s.from) : false; };
  /* mexe na lista plana (como o Painel de Texto do Word) a partir da linha da forma atual */
  const naLista = (f) => mudar((e) => {
    const ls = plano(e.nos);
    let i = ls.findIndex((l) => l.id === atual);
    if (i < 0) i = ls.length - 1;
    const r = f(ls, i);
    if (!r) return null;
    if (r.atual) atual = r.atual;
    return { ...e, nos: arvoreDe(r.linhas) };
  });
  const fimDaSubarvore = (ls, i) => { let j = i + 1; while (j < ls.length && ls[j].nivel > ls[i].nivel) j++; return j; };
  return {
    selecionado: () => !!sel(),
    carregar: garantir,
    estado,
    /** Inserir › SmartArt: k = id do layout ou 'pronto:pdca' */
    async inserir(k) {
      if (!ed.podeEditar()) return false;
      const p = String(k).startsWith('pronto:') ? PRONTOS.find((x) => x.id === k.slice(7)) : null, layout = p ? p.layout : LAYOUTS.some((l) => l.id === k) ? k : 'default';
      const comId = (l) => l.map((n) => ({ ...n, id: D.guid(), filhos: comId(n.filhos) }));
      const nos = p ? p.textos.map((t) => ({ id: D.guid(), texto: t, filhos: [] })) : comId(nosIniciais(layout));
      atual = null;
      return gravar({ docId: D.guid(), layout, cores: 'accent1_2', nos });
    },
    adicionar: (onde) => naLista((ls, i) => {
      const novo = { id: D.guid(), texto: '', nivel: ls.length ? ls[i].nivel : 0 }, l = [...ls];
      if (!ls.length) return { linhas: [novo], atual: novo.id };
      if (onde === 'antes') l.splice(i, 0, novo);
      else if (onde === 'acima') { const j = fimDaSubarvore(ls, i); for (let k = i; k < j; k++) l[k] = { ...l[k], nivel: l[k].nivel + 1 }; l.splice(i, 0, novo); }
      else if (onde === 'abaixo') { novo.nivel = ls[i].nivel + 1; l.splice(fimDaSubarvore(ls, i), 0, novo); }
      else l.splice(fimDaSubarvore(ls, i), 0, novo);
      return { linhas: l, atual: novo.id };
    }),
    promover: () => naLista((ls, i) => (ls[i] && ls[i].nivel > 0 ? { linhas: ls.map((l, k) => (k === i ? { ...l, nivel: l.nivel - 1 } : l)) } : null)),
    rebaixar: () => naLista((ls, i) => (i > 0 && ls[i - 1].nivel >= ls[i].nivel ? { linhas: ls.map((l, k) => (k === i ? { ...l, nivel: l.nivel + 1 } : l)) } : null)),
    layout: (id) => mudar((e) => (LAYOUTS.some((l) => l.id === id) ? { ...e, layout: id, nos: ajustarParaLayout(e.nos, id) } : null)),
    cores: (id) => mudar((e) => ({ ...e, cores: id })),
    redefinir: () => mudar((e) => ({ ...e, cores: 'accent1_2' })),
    /** o Painel de Texto troca as linhas */
    linhas: (ls) => mudar((e) => ({ ...e, nos: arvoreDe(ls) })),
    painel: () => { const s = sel(); if (!s) return false; garantir().then(() => ed.aoJanela && ed.aoJanela('painelSmartArt', {})); return true; },
    valor: (k) => { const e = estado(); return e ? e[k] : ''; },
    atual: () => atual,
    escolherAtual: (id) => { atual = id; marcarAtual(); },
  };
}
