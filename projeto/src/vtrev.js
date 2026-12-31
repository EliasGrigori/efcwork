/* EFCwork · vtrev.js — "Pedir para editar" do Vértice (v0.6.104, ITENS 1043 a 1046). Prefixo: vr.
   Escolha do Elias em 26/12/2026 (opção B do desenho de 02/12): quem só lê muda uma cópia no Vértice e propõe; o superior (Líder ★) ou o
   Administrador vê o antes e o depois e decide. O documento de verdade só muda quando alguém que salva aprova.
   - O pedido é um pedido ao superior como os outros (sv2_aprov, tipo 'vertice_rev'), com as células mudadas no payload. Nenhuma regra nova no Firebase.
   - Quem aplica é o Vértice (é ele que conhece a planilha): por isso, no sino, o botão é "Ver e decidir", que abre #/revisao/<id> nele.
   - A porta (vertice.js, recurso 'revisoes') só mostra a cada um os pedidos que ele fez ou pode decidir; o Administrador vê todos. */
const VR_TIPO = 'vertice_rev', VR_ITENS = 300, VR_LETRAS = 200000;
const vrTxt = (x, n) => String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);
APROV_APLICA[VR_TIPO] = async () => {}; /* quem aplica é o Vértice, antes de decidir */
APROV_ABRE[VR_TIPO] = { rot: 'Ver e decidir', abre: a => vrAbre(a) };
const vrMeu = a => !!(a && a.tipo === VR_TIPO && S.user && (a.solicitanteId === S.user.id || (a.paraIds || []).indexOf(S.user.id) >= 0 || isPrincipal(S.user)));
const vrResumo = a => ({ id: a.id, arq: a.refId || '', nome: (a.payload && a.payload.nome) || '', status: a.status, porId: a.solicitanteId, por: a.solicitanteNome || '', em: a.ts || '', motivo: (a.payload && a.payload.motivo) || '', n: ((a.payload && a.payload.itens) || []).length,
  para: (a.paraNomes || []).join(', '), minha: !!S.user && a.solicitanteId === S.user.id, posso: Aprov.podeDecidir(a) && vtLiga(), decisao: a.decisao ? { por: a.decisao.nome || '', em: a.decisao.ts || '', motivo: a.decisao.motivo || '' } : null });
/* abre a tela certa: quem decide vê a comparação; quem pediu vê o documento */
function vrAbre(a) {
  if (!a || typeof jnAbrir !== 'function') return false;
  const rota = a.status === 'pendente' && vtLiga() && Aprov.podeDecidir(a) ? '#/revisao/' + encodeURIComponent(a.id) : (vtLiga() ? '#/arq/' : '#/documento/') + encodeURIComponent(a.refId || ''), vai = () => jnAbrir('docs', rota);
  if (S.gv) { gvFecharSo(); if (csTemCamada('gv')) csCamadaSaiu('gv', vai); else vai(); } else vai(); /* a gaveta sai da pilha do voltar antes: senão o Vértice abria atrás dela */
  return true;
}
/* o que a porta entrega ao Vértice */
const vrListar = arq => (S.aprov || []).filter(a => vrMeu(a) && (!arq || a.refId === String(arq))).map(vrResumo);
function vrLer(id) { const a = (S.aprov || []).find(x => x.id === String(id)); return vrMeu(a) ? Object.assign(vrResumo(a), { versao: Number(a.payload && a.payload.versao) || 0, itens: JSON.parse(JSON.stringify((a.payload && a.payload.itens) || [])) }) : null; }
async function vrPedir(d) {
  const u = S.user, vu = vtUsuario(); if (!u || !vu) return { ok: false, motivo: 'Entre no Cwork de novo.' };
  if (!DEMO && navigator.onLine === false) return { ok: false, motivo: 'Sem internet. O rascunho fica guardado aqui: envie quando a internet voltar.' };
  const arq = vrTxt(d && d.arq, 120), nome = vrTxt(d && d.nome, 120), motivo = vrTxt(d && d.motivo, 500);
  if (!arq || /[\/_]/.test(arq) || !nome || motivo.length < 3) return { ok: false, motivo: 'Faltou o documento ou o motivo.' };
  const val = v => typeof v === 'number' && isFinite(v) || typeof v === 'boolean' ? v : v == null ? null : String(v).slice(0, 5000);
  const itens = [].concat((d && d.itens) || []).slice(0, VR_ITENS + 1).map(x => ({ abaId: vrTxt(x.abaId, 60), aba: vrTxt(x.aba, 60), cel: vrTxt(x.cel, 12), av: val(x.av), at: String(x.at == null ? '' : x.at).slice(0, 5000), dv: val(x.dv), dt: String(x.dt == null ? '' : x.dt).slice(0, 5000), nf: vrTxt(x.nf, 80) })).filter(x => /^[A-Z]{1,3}[1-9]\d{0,6}$/.test(x.cel));
  if (!itens.length) return { ok: false, motivo: 'Nada foi mudado.' };
  const doc = itens.every(x => x.abaId === 'doc'), nF = doc ? itens.filter(x => x.cel[0] === 'F').length : 0, nT = itens.length - nF; /* v0.6.105 (ITEM 1047): a proposta do documento do Word fala em texto e formatação, não em célula */
  const oque = !doc ? nPl(itens.length, 'célula mudada', 'células mudadas') : [nT ? nPl(nT, 'mudança no texto', 'mudanças no texto') : '', nF ? (nT ? nPl(nF, 'na formatação', 'na formatação') : nPl(nF, 'mudança na formatação', 'mudanças na formatação')) : ''].filter(Boolean).join(' e ');
  if (itens.length > VR_ITENS || JSON.stringify(itens).length > VR_LETRAS) return { ok: false, motivo: 'São mudanças demais para uma proposta só (até ' + VR_ITENS + (doc ? ' mudanças' : ' células') + '). Mande em partes.' };
  const id = await Aprov.pedir({ tipo: VR_TIPO, titulo: 'Revisão de "' + nome + '"', descricao: oque + ' · Motivo: ' + motivo, refTipo: 'vertice', refId: arq, payload: { v: 1, nome: nome, versao: Number(d.versao) || 0, motivo: motivo, itens: itens } });
  if (!id) return { ok: false, motivo: 'O Cwork não conseguiu enviar o pedido.' };
  const a = (S.aprov || []).find(x => x.id === id); return { ok: true, id: id, para: a ? (a.paraNomes || []).join(', ') : '' };
}
async function vrDecidir(id, ok, motivo) {
  const a = (S.aprov || []).find(x => x.id === String(id)); if (!a || a.tipo !== VR_TIPO) return { ok: false, motivo: 'Este pedido não está mais aqui.' };
  if (a.status !== 'pendente') return { ok: false, decidido: true, motivo: 'Este pedido já foi decidido por ' + ((a.decisao && a.decisao.nome) || 'outra pessoa') + '.' };
  if (!vtLiga() || !Aprov.podeDecidir(a)) return { ok: false, motivo: 'Só o superior indicado no pedido ou o Administrador decide.' };
  if (!DEMO && navigator.onLine === false) return { ok: false, motivo: 'Sem internet: a decisão precisa dela.' };
  return await Aprov.decidir(a.id, !!ok, vrTxt(motivo, 500), true) ? { ok: true } : { ok: false, motivo: 'O Cwork não conseguiu gravar a decisão.' };
}
/* o Vértice sabe na hora que chegou ou foi decidido um pedido */
let vrUlt = '';
function vrMudou() { const k = vrListar().map(x => x.id + x.status).join('|'); if (k === vrUlt) return; vrUlt = k; try { window.dispatchEvent(new Event('cwork:revisoes')); } catch (e) { console.warn(e); } }
