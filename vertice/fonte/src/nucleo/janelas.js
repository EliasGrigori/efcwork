/* Vértice Docs v0.6.170 (0.8.1b): Exibir › Janela › Nova Janela, Organizar Tudo e Alternar Janelas, como no Word.
   Cada janela (ou aba) do Vértice se apresenta às outras por um canal do navegador (BroadcastChannel): número, documento e nome.
   Nova Janela abre o mesmo documento em outra janela, com o número seguinte ("Relatório:2"); como já acontecia com duas abas,
   a segunda acompanha a primeira; clicar ou digitar nela passa a edição para ela (ui/usarJanelas.js, v0.6.288).
   Organizar Tudo põe as janelas uma embaixo da outra: o navegador só deixa mudar o tamanho das que foram abertas pelo Nova Janela.
   Alternar Janelas lista as janelas abertas e traz a escolhida para a frente. */
import { ehDemo } from './armazem.js';

const eu = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), num: 1, arq: '', nome: '' };
const outras = new Map(); /* id -> { id, num, arq, nome } */
export const tomada = { cursor: false, indo: null }; /* v0.6.288: indo = a edição está vindo para cá; cursor = o Documento ainda vai pôr o cursor onde foi o clique */
const abertasPorMim = new Map(); /* id da janela -> objeto window (o navegador só deixa mexer nessas) */
const ouvintes = new Set();
let canal = null, respostas = null, copiaAqui = null;

try { const n = Number(new URL(location.href).searchParams.get('janela')); if (n > 1) eu.num = Math.floor(n); } catch { /* sem endereço */ }

const avisar = () => ouvintes.forEach((f) => { try { f(); } catch { /* ouvinte saiu */ } });
const postar = (m) => { try { if (canal) canal.postMessage({ ...m, de: eu.id }); } catch { /* sem canal */ } };
const apresentar = () => postar({ t: 'sou', j: { ...eu } });

function tratar(ev) {
  const m = ev.data || {};
  if (!m.de || m.de === eu.id) return;
  if (m.t === 'quem') { apresentar(); return; }
  if (m.t === 'sou') { outras.set(m.de, m.j); avisar(); return; }
  if (m.t === 'saiu') { outras.delete(m.de); avisar(); return; }
  if (m.t === 'copia') { if (m.arq && m.arq === eu.arq && copiaAqui) copiaAqui(m.clip); return; }
  if (m.para !== eu.id) return;
  if (m.t === 'focar') { try { window.focus(); } catch { /* o navegador decide */ } return; }
  if (m.t === 'organizar') { organizarEsta(m.r).then((ok) => postar({ t: 'organizei', para: m.de, ok })); return; }
  if (m.t === 'organizei' && respostas) respostas.push(!!m.ok);
}

/** Liga o canal (uma vez, ao abrir o app). */
export function iniciarJanelas() {
  if (canal || typeof BroadcastChannel === 'undefined') return;
  try { canal = new BroadcastChannel('efcdocs-janelas' + (ehDemo() ? '-demo' : '')); } catch { canal = null; return; }
  canal.addEventListener('message', tratar);
  postar({ t: 'quem' }); apresentar();
  addEventListener('pagehide', () => postar({ t: 'saiu' }));
  addEventListener('pageshow', (ev) => { if (ev.persisted) { postar({ t: 'quem' }); apresentar(); } });
}

/** O documento que esta janela mostra agora (arq vazio = nenhum). */
export function definirDocJanela(arq, nome) {
  if (eu.arq === (arq || '') && eu.nome === (nome || '')) return;
  eu.arq = arq || ''; eu.nome = nome || ''; apresentar(); avisar();
}

/* v0.6.288: o que foi copiado (ou recortado) na Planilha vale inteiro nas outras janelas do mesmo arquivo, com fórmulas e formatos */
export const ouvirCopia = (f) => { copiaAqui = f; };
export function mandarCopia(clip) { if (emJanelasDoMesmo()) postar({ t: 'copia', arq: eu.arq, clip }); }

export const minhaJanela = () => ({ ...eu });
export const ouvirJanelas = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };

/** Todas as janelas do Vértice abertas, esta incluída, por documento e número. */
export function listaJanelas() {
  return [{ ...eu, aqui: true }, ...outras.values()].sort((a, b) => String(a.nome).localeCompare(String(b.nome)) || a.num - b.num);
}

/** O título da janela: com ":2" quando o mesmo documento está aberto em mais de uma janela (como o Word). */
export function tituloJanela(nome, arq = eu.arq, lista = listaJanelas()) {
  const mesmas = lista.filter((j) => j.arq && j.arq === arq);
  return mesmas.length > 1 || eu.num > 1 ? `${nome}:${eu.num}` : String(nome);
}

/** O rótulo de cada janela na lista do Alternar Janelas ("1 Relatório:2"). */
export function rotulosJanelas(lista = listaJanelas()) {
  return lista.map((j, i) => {
    const iguais = lista.filter((k) => k.arq && k.arq === j.arq).length;
    const nome = j.nome || 'Vértice Docs (lista de arquivos)';
    return { id: j.id, aqui: !!j.aqui, nome: `${i + 1} ${iguais > 1 || j.num > 1 ? nome + ':' + j.num : nome}` };
  });
}

/** Nova Janela: o mesmo documento em outra janela, com o próximo número. Devolve false se o navegador bloqueou. */
export function novaJanela() {
  if (!eu.arq) return false;
  const nums = listaJanelas().filter((j) => j.arq === eu.arq).map((j) => j.num);
  const num = Math.max(1, ...nums) + 1;
  const u = new URL(location.href); u.searchParams.set('janela', String(num)); u.hash = '#/arq/' + eu.arq;
  const s = typeof screen !== 'undefined' ? screen : { availWidth: 1280, availHeight: 800 };
  const w = Math.round(Math.min(s.availWidth, Math.max(900, outerWidth || 1200)) * 0.8), h = Math.round(Math.min(s.availHeight, outerHeight || 800) * 0.85);
  const x = Math.round((screenX || 0) + 40), y = Math.round((screenY || 0) + 40);
  let jan = null;
  try { jan = window.open(u.href, 'vertice-' + eu.arq + '-' + num, `width=${w},height=${h},left=${x},top=${y}`); } catch { jan = null; }
  if (!jan) return false;
  /* a janela nova se apresenta pelo canal; guardamos a referência para trazer para a frente e organizar depois */
  const ligar = () => { for (const [id, j] of outras) if (j.arq === eu.arq && j.num === num) { abertasPorMim.set(id, jan); return true; } return false; };
  if (!ligar()) { const parar = ouvirJanelas(() => { if (ligar()) parar(); }); setTimeout(parar, 20000); }
  return true;
}

/** Retângulos de Organizar Tudo: as janelas uma embaixo da outra, cada uma com a largura toda da tela. */
export function retangulos(n, tela) {
  const t = tela || { availLeft: 0, availTop: 0, availWidth: 1280, availHeight: 800 };
  const h = Math.floor(t.availHeight / Math.max(1, n));
  return Array.from({ length: n }, (_, i) => ({ x: t.availLeft || 0, y: (t.availTop || 0) + i * h, w: t.availWidth, h }));
}

function organizarEsta(r) {
  try { window.moveTo(r.x, r.y); window.resizeTo(r.w, r.h); } catch { /* o navegador não deixa */ }
  return new Promise((ok) => setTimeout(() => ok(Math.abs(outerHeight - r.h) < 60 && Math.abs(outerWidth - r.w) < 60), 350));
}

/** Organizar Tudo. Devolve { total, organizadas }. */
export async function organizarTudo() {
  const lista = listaJanelas(), tela = typeof screen !== 'undefined' ? screen : undefined, rs = retangulos(lista.length, tela);
  const vieram = []; respostas = vieram; /* v0.6.277: clicar duas vezes seguidas dava erro: a segunda vez apagava a lista da primeira */
  const minhas = [];
  lista.forEach((j, i) => {
    if (j.aqui) { minhas.push(organizarEsta(rs[i])); return; }
    const ref = abertasPorMim.get(j.id);
    if (ref && !ref.closed) { try { ref.moveTo(rs[i].x, rs[i].y); ref.resizeTo(rs[i].w, rs[i].h); } catch { /* bloqueado */ } }
    postar({ t: 'organizar', para: j.id, r: rs[i] });
  });
  const aqui = await Promise.all(minhas);
  await new Promise((ok) => setTimeout(ok, 700));
  const total = lista.length, organizadas = aqui.filter(Boolean).length + vieram.filter(Boolean).length;
  if (respostas === vieram) respostas = null;
  return { total, organizadas: Math.min(total, organizadas) };
}

/** Alternar Janelas: traz a janela escolhida para a frente. */
export function focarJanela(id) {
  if (id === eu.id) { try { window.focus(); } catch { /* já está */ } return; }
  const ref = abertasPorMim.get(id);
  if (ref && !ref.closed) { try { ref.focus(); } catch { /* o navegador decide */ } }
  else if (window.opener && outras.get(id) && outras.get(id).num === 1) { try { window.opener.focus(); } catch { /* o navegador decide */ } }
  postar({ t: 'focar', para: id });
}

/* liga sozinho ao carregar no navegador (a faixa importa este arquivo em toda janela) */
if (typeof window !== 'undefined' && typeof document !== 'undefined') iniciarJanelas();

/** v0.6.174 (0.8.2c, L-105): este documento está aberto em janelas do Nova Janela ("Relatório:2")? Só nelas clicar no texto passa
    a edição para a janela clicada, como no Word. Duas abas abertas cada uma por si continuam com uma só para ler (e o "Editar aqui"). */
export function emJanelasDoMesmo() {
  if (!eu.arq) return false;
  return eu.num > 1 || [...outras.values()].some((j) => j.arq === eu.arq && j.num > 1);
}
