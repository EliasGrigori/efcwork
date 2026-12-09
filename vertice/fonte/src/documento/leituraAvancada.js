/* Vértice Docs · Documento (v0.6.170, 0.8.1b): Exibir › Leitura Avançada, como no Word (Immersive Reader).
   Uma aba própria com Largura da Coluna, Cor da Página, Foco de Linha, Espaçamento de Texto, Sílabas e Ler em Voz Alta.
   Só muda a tela, para ler melhor: o documento não muda e, enquanto ela está aberta, o texto fica só para ler (como no Word).
   Aqui fica o que não é tela: as escolhas, a divisão em sílabas do português e o plugin que mostra os pontinhos das sílabas.
   A camada (faixa do foco e cores) fica em camadaLeitura.jsx. */
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

export const LARGURAS = { muitoEstreita: ['Muito Estreita', 340], estreita: ['Estreita', 460], moderada: ['Moderada', 600], larga: ['Larga', 760] };
export const CORES_LEITURA = [['', 'Nenhuma'], ['sepia', 'Sépia', '#F4ECD8', '#3B2F20'], ['inverter', 'Inverter', '#1F1F1F', '#F2F2F2'],
  ['azul', 'Azul claro', '#DEEAF6'], ['verde', 'Verde claro', '#E2EFD9'], ['amarelo', 'Amarelo claro', '#FFF2CC'], ['rosa', 'Rosa claro', '#FBE4E9'], ['cinza', 'Cinza claro', '#EDEDED']];
export const FOCOS = [[0, 'Nenhum'], [1, 'Uma Linha'], [3, 'Três Linhas'], [5, 'Cinco Linhas']];
export const IA_PADRAO = { largura: 'moderada', cor: '', foco: 0, espaco: false, silabas: false };
export const IA_IDS = new Set(['exibir.leituraAvancada', 'leitura.largura', 'leitura.cor', 'leitura.foco', 'leitura.espaco', 'leitura.silabas', 'leitura.fechar']);

const CHAVE = 'vertice-leitura-avancada';
/** As escolhas ficam guardadas para a próxima vez, como no Word. */
export function lerEscolhas(armazem) {
  try { const a = armazem || localStorage; const o = JSON.parse(a.getItem(CHAVE) || '{}'); return { ...IA_PADRAO, ...o }; } catch { return { ...IA_PADRAO }; }
}
export function guardarEscolhas(ia, armazem) { try { (armazem || localStorage).setItem(CHAVE, JSON.stringify(ia)); } catch { /* sem espaço */ } }

/** O que cada comando faz com o estado (null = Leitura Avançada fechada). */
export function acaoLeitura(id, ia, escolhas = IA_PADRAO) {
  const [base, v] = String(id).split('|');
  if (base === 'exibir.leituraAvancada') return ia ? null : { ...IA_PADRAO, ...escolhas };
  if (base === 'leitura.fechar') return null;
  const o = ia || { ...IA_PADRAO, ...escolhas };
  if (base === 'leitura.largura') return LARGURAS[v] ? { ...o, largura: v } : o;
  if (base === 'leitura.cor') return CORES_LEITURA.some(([k]) => k === (v || '')) ? { ...o, cor: v || '' } : o;
  if (base === 'leitura.foco') return FOCOS.some(([n]) => n === Number(v)) ? { ...o, foco: Number(v) } : o;
  if (base === 'leitura.espaco') return { ...o, espaco: !o.espaco };
  if (base === 'leitura.silabas') return { ...o, silabas: !o.silabas };
  return o;
}
/** O que a faixa mostra marcado. */
export function ligadoLeitura(id, ia) {
  if (id === 'exibir.leituraAvancada') return !!ia;
  if (!ia) return false;
  if (id === 'leitura.espaco') return ia.espaco;
  if (id === 'leitura.silabas') return ia.silabas;
  if (id === 'valor.larguraLeitura') return ia.largura;
  if (id === 'valor.corLeitura') return ia.cor;
  if (id === 'valor.focoLeitura') return String(ia.foco);
  return false;
}

/* ---------- divisão em sílabas do português (regras da gramática; serve para ler, não para hifenizar) ---------- */
const VOGAL = /[aeiouyáàâãéêíóôõúü]/;
const FRACA = /[iu]/; /* i e u sem acento: semivogais dos ditongos */
const PAR_INSEPARAVEL = /^([bcfgkp][lr]|[dtv]r)$/; /* at-le-ta e ad-li-gar se separam */
/** As sílabas de uma palavra ("relatório" = ["re", "la", "tó", "ri", "o"]). */
export function silabas(palavra) {
  const p = String(palavra), w = p.toLowerCase(), n = w.length;
  if (n < 2) return [p];
  /* unidades: cada vogal, ou uma consoante (ch, lh, nh, e qu/gu antes de vogal, contam como uma só) */
  const un = [];
  for (let i = 0; i < n;) {
    const d = w.slice(i, i + 2);
    if ((d === 'ch' || d === 'lh' || d === 'nh') || ((d === 'qu' || d === 'gu' || d === 'qü' || d === 'gü') && i + 2 < n && VOGAL.test(w[i + 2]))) { un.push({ i, f: i + 2, v: false }); i += 2; continue; }
    un.push({ i, f: i + 1, v: VOGAL.test(w[i]) }); i++;
  }
  /* núcleos: vogal + i/u sem acento vira ditongo (pai, mui-to), menos antes de nh (ra-i-nha) ou de r, l, z, m, n que fecham a sílaba (ca-ir, a-in-da) */
  const nucleos = [];
  for (let k = 0; k < un.length; k++) {
    if (!un[k].v) continue;
    let fim = k;
    const prox = un[k + 1], depois = un[k + 2], depois2 = un[k + 3];
    if (prox && prox.v) {
      const a = w[un[k].i], b = w[prox.i];
      const fecha = depois && !depois.v && (w.slice(depois.i, depois.f) === 'nh' || (/[rlzmn]/.test(w[depois.i]) && depois.f - depois.i === 1 && (!depois2 || !depois2.v)));
      const nasal = /[ãõ]/.test(a) && /[eo]/.test(b);
      if (nasal || (FRACA.test(b) && a !== b && !fecha)) fim = k + 1;
    }
    nucleos.push([k, fim]); k = fim;
  }
  if (nucleos.length < 2) return [p];
  /* cortes entre os núcleos: 1 consoante vai para a sílaba seguinte; br, cl, tr... não se separam; rr, ss, sc se separam */
  const cortes = [];
  for (let j = 1; j < nucleos.length; j++) {
    const de = nucleos[j - 1][1] + 1, ate = nucleos[j][0]; /* unidades de consoante entre os dois núcleos: [de, ate) */
    const cons = ate - de;
    let corte;
    if (cons <= 1) corte = de;
    else {
      const ult2 = w.slice(un[ate - 2].i, un[ate - 1].f);
      corte = PAR_INSEPARAVEL.test(ult2) && un[ate - 2].f - un[ate - 2].i === 1 ? ate - 2 : ate - 1;
    }
    cortes.push(un[corte].i);
  }
  const out = []; let ini = 0;
  for (const c of cortes) { if (c > ini) { out.push(p.slice(ini, c)); ini = c; } }
  out.push(p.slice(ini));
  return out;
}

/* ---------- os pontinhos entre as sílabas (só na tela; o documento não muda) ---------- */
const chave = new PluginKey('silabasLeitura');
const LIMITE = 20000;
let LIGADO = false;
function decos(doc) {
  if (!LIGADO) return DecorationSet.empty;
  const l = [];
  doc.descendants((nd, pos) => {
    if (l.length > LIMITE) return false;
    if (!nd.isText) return true;
    for (const m of nd.text.matchAll(/[A-Za-zÀ-ÖØ-öø-ÿ]{3,}/g)) {
      const ss = silabas(m[0]);
      let at = pos + m.index;
      for (let k = 0; k < ss.length - 1; k++) {
        at += ss[k].length;
        l.push(Decoration.widget(at, () => { const s = document.createElement('span'); s.className = 'dc-silaba'; s.textContent = '·'; return s; }, { side: -1, ignoreSelection: true, key: 's' }));
      }
    }
    return false;
  });
  return DecorationSet.create(doc, l);
}
const plugin = () => new Plugin({ key: chave, state: { init: (_, st) => decos(st.doc), apply: (tr, v, _, st) => (tr.getMeta(chave) ? decos(st.doc) : tr.docChanged ? v.map(tr.mapping, tr.doc) : v) }, props: { decorations: (st) => chave.getState(st) } });
/** Liga ou desliga os pontinhos das sílabas no editor. */
export function ligarSilabas(view, on) {
  LIGADO = !!on;
  if (!view) return;
  if (!chave.get(view.state)) { if (!on) return; view.updateState(view.state.reconfigure({ plugins: [...view.state.plugins, plugin()] })); }
  view.dispatch(view.state.tr.setMeta(chave, true).setMeta('addToHistory', false));
}
