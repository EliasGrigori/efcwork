/* EFCwork · base.js — configuração, armazenamento do aparelho, ajudantes, ícones e dados (Firebase ou modo demonstração).
   Prefixo dos nomes deste módulo: nenhum (é a base). Os outros módulos usam prefixos próprios (cs, en, ini, ar, adm).
   Store e Data vieram do EFClaudian v2.102.59 (mesmo projeto Firebase, mesmas coleções sv2_*), quase sem mudança. */
const VERSAO = '0.6.105';
/* v0.6.90 ITEM 840: "1 item", "2 itens" (no lugar de "item(ns)") */
const nPl = (n, um, varios) => n + ' ' + (Number(n) === 1 ? um : varios);
/* v0.6.86 (rapidez): um comparador de português só, para todas as ordenações por nome. Antes cada comparação criava um novo
   (localeCompare com 'pt-BR' e opções), e ordenar 600 áreas levava de 90 a 170 ms com o celular lento. A ordem é a mesma. */
const TXT_COL = new Intl.Collator('pt-BR', { numeric: true });
const APP_NOME = 'EFCwork';
const APP_APELIDO = 'Cwork Quality';
const APP_FAMILIA = 'EFClaudian';
const EFCLAUDIAN_URL = 'https://eliasgrigori.github.io/efclaudian/';
/* configuração pública do projeto Firebase (a mesma do EFClaudian; não é senha: quem protege os dados são as regras e o login) */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAm5bkvHaWaS3mMBmfFP-ug0kB2ve9GjQ4',
  authDomain: 'docseliasflorencio.firebaseapp.com',
  projectId: 'docseliasflorencio',
  storageBucket: 'docseliasflorencio.firebasestorage.app',
  messagingSenderId: '1043678730602',
  appId: '1:1043678730602:web:6e03bf65fd892f9782ad13'
};
const fbConfigAtual = () => FIREBASE_CONFIG;
/* v0.4.11 (09/11): App Check igual ao EFClaudian (reCAPTCHA Enterprise, chave pública do site). O Firebase do projeto principal
   está exigindo App Check no Firestore: sem ele o EFCwork entrava com a senha certa mas o banco recusava tudo ("permissão").
   Liga no app 'efcwork' antes do Firestore. Na demonstração não liga. Qualquer falha não impede o app. */
const APPCHECK_CHAVE = '6LdLDeYtAAAAADNuye_RKI1MROdCo56DGI31jDS-';
function appCheckLigar(app) {
  S._appCheck = 'desligado';
  try {
    if (DEMO || !app || !APPCHECK_CHAVE || !firebase.appCheck || !firebase.appCheck.ReCaptchaEnterpriseProvider) return false;
    app.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(APPCHECK_CHAVE), true);
    S._appCheck = 'ligado'; return true;
  } catch (e) { console.warn('App Check:', e && (e.code || e.message)); S._appCheck = 'erro'; return false; }
}
/* v0.6.105 (ITEM 1048): o Firebase recusou a leitura com a senha certa. Foi o App Check (a proteção contra robôs não deu a este navegador o
   comprovante dela) ou foram as regras? true = foi a proteção. Só pergunta; não muda nem contorna a proteção. */
async function appCheckRecusou() {
  if (S._appCheck !== 'ligado') return S._appCheck === 'erro';
  try { const app = firebase.apps.find(x => x.name === 'efcwork') || firebase.app(), t = await Promise.race([app.appCheck().getToken(false), new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), 8000))]); return !(t && t.token); } catch (e) { console.warn('App Check:', e && (e.code || e.message)); return true; }
}
const APPCHECK_AVISO = 'A senha está certa, mas a proteção contra robôs do Firebase não reconheceu este navegador. Entre pelo Chrome ou pelo Edge do seu aparelho. O navegador na nuvem do Claude não passa por ela.';
function storeAvisoCheio() { try { aviso('O armazenamento deste navegador está cheio. Libere espaço para o app guardar os dados.', 'erro'); } catch {} }

const Store = (function () {
  /* v2.102.9 (Nº 28): LER e GRAVAR separados. Memória cheia não impede de ler o que já estava guardado; o que não couber
     vai para a memória da aba (sessionStorage: sobrevive a recarregar) e, por último, para a memória da página. */
  const mem = {}, SES = 'sv2s:'; let ok = false, le = false, ses = false;
  try { localStorage.getItem('__sv2t'); le = true; } catch (e) { le = false; }
  try { const k = '__sv2t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); ok = true; } catch (e) { ok = false; }
  try { const k = '__sv2t'; sessionStorage.setItem(k, '1'); sessionStorage.removeItem(k); ses = true; } catch (e) { ses = false; }
  const falha = { n: 0, cota: false, chave: '', em: '' };
  const tem = k => Object.prototype.hasOwnProperty.call(mem, k);
  function registrar(k, e) {
    falha.n++; falha.chave = k; falha.em = new Date().toISOString();
    if (e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014 || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) falha.cota = true;
    try { console.warn('Armazenamento: não gravou', k, e && (e.name || e.code)); } catch {}
    setTimeout(() => { try { storeAvisoCheio(); } catch {} }, 0);
  }
  return {
    persistente: ok, falha: falha,
    get(k) {
      if (tem(k)) return mem[k];
      if (ses) { try { const v = sessionStorage.getItem(SES + k); if (v !== null) return v; } catch {} }
      if (le) { try { return localStorage.getItem(k); } catch {} }
      return null;
    },
    set(k, v) {
      v = String(v);
      if (le) { try { localStorage.setItem(k, v); delete mem[k]; if (ses) { try { sessionStorage.removeItem(SES + k); } catch {} } return; } catch (e) { registrar(k, e); } }
      if (ses) { try { sessionStorage.setItem(SES + k, v); delete mem[k]; return; } catch {} }
      mem[k] = v;
    },
    del(k) { if (le) { try { localStorage.removeItem(k); } catch {} } if (ses) { try { sessionStorage.removeItem(SES + k); } catch {} } delete mem[k]; },
    soNaAba() { const l = Object.keys(mem); if (ses) { try { for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); if (k && k.indexOf(SES) === 0) l.push(k.slice(SES.length)); } } catch {} } return l; }
  };
})();
/* v0.6.38 (SDK novo): o banco do aparelho do Firestore muda de formato (16 → 18). Enquanto uma aba ou janela da versão anterior
   estiver aberta, o navegador segura a mudança ("blocked") e esta aba espera em "Abrindo o EFCwork…". Avisa o que fazer; ao fechar
   ou atualizar a outra, esta segue sozinha, sem perder nada. Só observa o pedido do Firestore deste app (não muda nada nele). */
(function () {
  try {
    const abre = IDBFactory.prototype.open; if (!abre || abre._efc) return;
    const nova = function (nome) {
      const r = abre.apply(this, arguments);
      if (typeof nome === 'string' && nome.indexOf('firestore/efcwork/') === 0) {
        let t = 0; const diz = () => { try { aviso('Outra aba ou janela do EFCwork ainda está na versão anterior. Para terminar de abrir, toque em Atualizar nela ou feche-a.', 'erro'); } catch (e) {} };
        r.addEventListener('blocked', () => { S._bancoPreso = true; diz(); try { if (!S.pronto) render(); } catch (e) {} });
        const fim = () => { clearInterval(t); if (S._bancoPreso) { S._bancoPreso = false; try { if (!S.pronto) render(); aviso('Pronto: a versão nova terminou de abrir.'); } catch (e) {} } };
        r.addEventListener('success', fim); r.addEventListener('error', fim);
      }
      return r;
    };
    nova._efc = true; IDBFactory.prototype.open = nova;
  } catch (e) {}
})();
/* v0.6.38: o que a regra de segurança (CSP) barrar fica no console e anotado neste aparelho (os últimos 20, em 'cw-csp'),
   para achar a causa se algo parar de carregar. Não mostra nada na tela. */
document.addEventListener('securitypolicyviolation', e => {
  const r = { em: new Date().toISOString(), regra: e.effectiveDirective || e.violatedDirective || '', bloqueado: String(e.blockedURI || '').slice(0, 160), linha: e.lineNumber || 0 };
  try { console.warn('CSP barrou:', r.regra, r.bloqueado); } catch (x) {}
  try { const l = JSON.parse(Store.get('cw-csp') || '[]'); l.push(r); Store.set('cw-csp', JSON.stringify(l.slice(-20))); } catch (x) {}
});

let DEMO = /[?&]demo=1/.test(location.search) || /(^|#|&)demo(=1)?($|&)/.test(location.hash) || Store.get('sv2-demo') === '1';
/* nomes dos perfis na tela (pedido do Elias 05/11: trocar "Secundário"). O valor gravado no Firebase não muda (principal, principal_temp,
   secundario + estrela, visitante): o EFClaudian continua lendo igual. Proposta A em aprovação: Administrador · Líder · Colaborador · Consulta. */
const PERFIL_NOMES = { principal: 'Administrador', principal_temp: 'Administrador temporário', lider: 'Líder', secundario: 'Colaborador', visitante: 'Consulta' };
const PERFIS = { principal: PERFIL_NOMES.principal, principal_temp: PERFIL_NOMES.principal_temp, secundario: PERFIL_NOMES.secundario, visitante: PERFIL_NOMES.visitante };

/* ============ AJUDANTES ============ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const esc = v => v == null ? '' : String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const imgSrc = u => { const s = String(u == null ? '' : u).trim(); return /^(data:image\/[a-z0-9.+-]+[;,]|blob:|https:\/\/)/i.test(s) ? esc(s) : ''; };
/* v0.6.29 (varredura S5): endereço que vira link clicável só se for https (o dado pode ter sido gravado fora do app) */
const linkSeguro = u => { const s = String(u == null ? '' : u).trim(); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? esc(s) : ''; };
const SENHA_MIN = 8; /* v0.6.29 (varredura S3): a mesma regra no primeiro acesso, no cadastro de pessoa e em Meu perfil */
const emailReal = e => { const s = String(e || '').trim().toLowerCase(); return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s) && !/@efclaudian\.app$/.test(s) ? s : ''; };
/* modo demonstração: as mesmas listas das regras do Firestore (06/11) para quem não é líder ★/Administrador, para os testes pegarem permissão negada */
const DEMO_REGRAS = { sv2_alm_inv: ['contagens', 'folhas'], sv2_alm_equip: ['situacao', 'local', 'posicao', 'guardadoEm', 'sitAntes', 'posAntes', 'restricaoCal', 'qtdLocal', 'qtdGuard', 'trfQtd', 'transito', 'hist', 'atualizadoEm'], sv2_alm_cal: [] };
const demoSoVer = col => typeof sovNegaCol === 'function' && sovNegaCol(col) ? Promise.reject(Object.assign(new Error('Missing or insufficient permissions. (demonstração: só ver nesta área)'), { code: 'permission-denied' })) : null; /* v0.6.50 [R8] */
/* v0.6.85 (código do talhão livre): caminho de campo EM PEDAÇOS. Um nome com ponto (ex.: o talhão "TX03 (0.1)") partia o caminho
   'progs.' + período + '.' + código e gravava no lugar errado; com dbCampo('progs', período, código) cada pedaço vale inteiro
   (FieldPath do Firebase), com qualquer sinal. A chave guardada é a mesma de sempre: o código inteiro. */
const DB_SEP = '\u001f', dbCampo = (...p) => p.map(String).join(DB_SEP), dbPedacos = k => String(k).indexOf(DB_SEP) >= 0 ? String(k).split(DB_SEP) : String(k).split('.');
function demoRegraNega(col, chaves) { const l = DEMO_REGRAS[col], u = S.user; if (!l || !u || typeof isSup !== 'function' || isSup(u)) return ''; return chaves.map(k => dbPedacos(k)[0]).find(k => l.indexOf(k) < 0) || ''; }
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const nowISO = () => new Date().toISOString();
const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const clean = o => JSON.parse(JSON.stringify(o));
function slugLogin(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, ''); }
const emailOf = login => slugLogin(login) + '@efclaudian.app';
const perfilLabel = u => !u ? '' : u.perfil === 'secundario' && u.estrela ? PERFIL_NOMES.lider : (PERFIL_NOMES[u.perfil] || u.perfil);
const isPrincipal = u => !!u && (u.perfil === 'principal' || u.perfil === 'principal_temp');
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/* v0.6.8 (varredura): dia LOCAL de um registro. Os carimbos (criadoEm, ts…) são gravados em UTC; cortar os 10 primeiros caracteres dá o dia
   seguinte para o que foi feito entre 21h e meia-noite (UTC−3). Data pura (AAAA-MM-DD) volta igual. */
const diaLocal = ts => { const s = String(ts || ''); if (!s || /^\d{4}-\d{2}-\d{2}$/.test(s)) return s; const d = new Date(s); return isNaN(d) ? s.slice(0, 10) : d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
function fmtD(iso) { if (!iso) return '—'; const p = diaLocal(iso).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : '—'; }
function dataLonga(d) { d = d || new Date(); const s = DIAS[d.getDay()]; return s.charAt(0).toUpperCase() + s.slice(1) + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
function iniciais(nome) { const p = String(nome || '?').trim().split(/\s+/); return ((p[0] || '?').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }

/* aviso na tela (com Desfazer opcional) */
function aviso(txt, tipo, desfazer) {
  const h = $('#avisos'); if (!h) return;
  const d = document.createElement('div'); d.className = 'av ' + (tipo || 'ok');
  /* desfazer: função (botão "Desfazer") ou { rot, fn } (v0.6.41: botão com outro nome, ex.: "Etiquetas") */
  const acao = desfazer && typeof desfazer === 'object' ? desfazer : desfazer ? { rot: 'Desfazer', fn: desfazer } : null;
  d.innerHTML = '<span>' + esc(txt) + '</span>' + (acao ? '<button type="button" class="av-df">' + esc(acao.rot) + '</button>' : '');
  if (acao) d.querySelector('.av-df').addEventListener('click', () => { try { acao.fn(); } catch {} d.remove(); });
  h.appendChild(d); setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 300); }, desfazer ? 6000 : 3800);
}

/* ============ ÍCONES (desenhados, sem emoji) ============ */
const ICS = {
  casa: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>',
  frasco: '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>',
  pizza: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  lista: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  pino: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  guarda: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 12h17M10 8h4M10 16h4"/>',
  bancada: '<path d="M3 9h18M5 9v11M19 9v11M8 9V5h3v4M14 9V6h2v3"/>',
  caixa: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  escudo: '<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  graf: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  med: '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4.2-5"/><circle cx="12" cy="17" r="1.3"/><path d="M6.2 11.4l1 .7M12 8.6v1.3M17.8 11.4l-1 .7"/>', /* v0.6.90 ITEM 831: mostrador da calibração (o eng parecia o sol do tema) */
  envia: '<path d="M4.5 11.5 19.5 4.5l-5 15-3-6.5z"/><path d="m11.5 13 8-8.5"/>', /* v0.6.90 ITEM 837 */
  eng: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  nuvem: '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.25 4.25 0 0 1-.5 8.5z"/>', gira: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v4.5h-4.5"/>',
  sino: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  recolhe: '<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/>', cadeado: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', recontar: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4"/>', entra: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>', sai: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19h14"/>', lapis: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l2 2"/>', ajuste: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', seta: '<path d="m9 6 6 6-6 6"/>', volta: '<path d="m15 6-6 6 6 6"/>', recoleta: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
  broto: '<path d="M12 21v-8"/><path d="M12 13c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5zM12 11c0-3.5 2.6-6 6.5-6 0 3.5-2.6 6-6.5 6z"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', esq: '<path d="m14.5 6-6 6 6 6"/>', dir: '<path d="m9.5 6 6 6-6 6"/>', cima: '<path d="m6 14.5 6-6 6 6"/>', baixo: '<path d="m6 9.5 6 6 6-6"/>', excl: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.2v.2"/>', alerta: '<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.3v.2"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', sair: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  predio: '<path d="M4 21V5l8-2v18M12 8l8 2v11M3 21h18M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>', pessoas: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.3 2.5 3.5 5.2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', externo: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  desfaz: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  filtro: '<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/>',
  ordAsc: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M14 6h6M14 12h4.5M14 18h3"/>', ordDesc: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M14 6h3M14 12h4.5M14 18h6"/>',
  ordPad: '<path d="M4 7h16M4 12h16M4 17h16"/>', abre: '<path d="m7 10 5 5 5-5"/>', arrasta: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  colunas: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.5 4v16M14.5 4v16"/>',
  planilha: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M8.5 12h7M8.5 16h7M12 12v6"/>',
  impressora: '<path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  pasta: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/>', /* v0.6.30 */
  baixar: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>',
  copia: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  lixo: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6"/>', imagem: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m20.5 16-5-5-8 8.5"/>', camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3l1.5-2h5.4l1.5 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.4"/>' /* v0.6.100 ITEM 1020 */
};
/* v0.6.15 (Grok D10): marca a foto que falhou ao carregar (o CSS mostra um espaço neutro no lugar) */
document.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'IMG') t.classList.add('img-x'); }, true);
const ic = (n, cls) => '<svg class="ic' + (n === 'x' ? ' ic-x' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICS[n] || '') + '</svg>';

/* ============ DADOS (do EFClaudian v2.102.59) ============ */
const Data = (function () {
  let fdb = null, fauth = null, demoAuthCb = null;
  const watchers = {};
  const dk = n => 'sv2demo_' + n;
  const dLoad = n => { try { return JSON.parse(Store.get(dk(n)) || '[]'); } catch (e) { return []; } };
  const dSave = (n, a) => { try { Store.set(dk(n), JSON.stringify(a)); } catch (e) {} };
  const dAuth = () => { try { return JSON.parse(Store.get('sv2demo_auth') || '{}'); } catch (e) { return {}; } };
  function dView(n, o) {
    let a = dLoad(n);
    if (o && o.desde && o.order) a = a.filter(x => String(x[o.order] || '') >= o.desde);
    if (o && o.contem) a = a.filter(x => Array.isArray(x[o.contem[0]]) && x[o.contem[0]].indexOf(o.contem[1]) >= 0); /* v2.89.0 */
    if (o && o.igual) a = a.filter(x => x[o.igual[0]] === o.igual[1]); /* v0.6.20: só os registros de uma pessoa (Bugs e sugestões) */
    if (o && o.order) a = a.slice().sort((x, y) => String(y[o.order]).localeCompare(String(x[o.order])));
    if (o && o.limit) a = a.slice(0, o.limit);
    return a;
  }
  function dNotify(n) { (watchers[n] || []).forEach(w => w.cb(dView(n, w.o))); }
  function setPath(obj, path, val) {
    const p = dbPedacos(path); let o = obj; /* v0.6.85: aceita o caminho em pedaços */
    for (let i = 0; i < p.length - 1; i++) o = (o[p[i]] = o[p[i]] || {});
    o[p[p.length - 1]] = val;
  }
  /* v2.84.0: leitura que não pendura sem internet — tenta a nuvem por até 4 s; sem resposta, usa a cópia guardada no aparelho */
  const fbDoc = d => d && d.exists ? Object.assign({ id: d.id }, d.data()) : null;
  /* v0.6.85: com algum caminho em pedaços, usa a forma (campo, valor, campo, valor...) com FieldPath; sem nenhum, o objeto como sempre */
  const fbCampos = patch => { const ks = Object.keys(patch || {}); if (!ks.some(k => k.indexOf(DB_SEP) >= 0)) return [patch]; const a = []; ks.forEach(k => { a.push(k.indexOf(DB_SEP) >= 0 ? new firebase.firestore.FieldPath(...k.split(DB_SEP)) : k, patch[k]); }); return a; };
  function fbGet(ref) {
    const cache = () => ref.get({ source: 'cache' }).then(fbDoc).catch(() => undefined);
    const srv = () => ref.get().then(fbDoc);
    if (navigator.onLine === false) return cache().then(x => x !== undefined ? x : srv());
    let t = null;
    const lim = new Promise(r => { t = setTimeout(() => r({ lento: true }), 4000); });
    return Promise.race([srv().then(x => ({ x: x }), e => ({ e: e })), lim]).then(r => {
      clearTimeout(t);
      if ('x' in r) return r.x;
      return cache().then(x => { if (x !== undefined) return x; if (r.e) throw r.e; return srv(); });
    });
  }
  /* v0.4.15 (Nº 46): consultas que estão sendo escutadas, para o botão "Atualizar agora" ler tudo de novo direto do servidor */
  const QS_ATIVAS = [];
  function fbQuery(name, o) {
    let q = fdb.collection(name);
    if (o.desde && o.order) q = q.where(o.order, '>=', o.desde);
    if (o.contem) q = q.where(o.contem[0], 'array-contains', o.contem[1]); /* v2.89.0 */
    if (o.igual) q = q.where(o.igual[0], '==', o.igual[1]); /* v0.6.20: sem orderBy junto, para não pedir índice composto */
    if (o.order) q = q.orderBy(o.order, 'desc');
    if (o.limit) q = q.limit(o.limit);
    return q;
  }
  function col(name) {
    if (DEMO) {
      return {
        watch(cb, o) {
          const w = { cb: cb, o: o || {} };
          (watchers[name] = watchers[name] || []).push(w);
          setTimeout(() => cb(dView(name, w.o)), 0);
          return () => { watchers[name] = (watchers[name] || []).filter(x => x !== w); };
        },
        add(obj) { const sv = demoSoVer(name); if (sv) return sv; const a = dLoad(name); const id = uid(); a.push(Object.assign({ id: id }, clean(obj))); dSave(name, a); dNotify(name); return Promise.resolve(id); },
        set(id, obj) { const sv = demoSoVer(name); if (sv) return sv; const a = dLoad(name).filter(x => x.id !== id); a.push(Object.assign({ id: id }, clean(obj))); dSave(name, a); dNotify(name); return Promise.resolve(id); },
        update(id, patch) { const sv = demoSoVer(name); if (sv) return sv; const ruim = Object.keys(patch).find(k => k.indexOf(DB_SEP) >= 0 ? dbPedacos(k).some(x => !x) : /[~*\/\[\]]/.test(k)); if (ruim) return Promise.reject(new Error('Invalid field path (' + ruim + '): o Firestore não aceita ~ * / [ ] num caminho com ponto, nem pedaço vazio')); const nega = demoRegraNega(name, Object.keys(patch)); if (nega) return Promise.reject(Object.assign(new Error('Missing or insufficient permissions (' + nega + ')'), { code: 'permission-denied' })); const a = dLoad(name); const it = a.find(x => x.id === id); if (!it) return Promise.reject(new Error('nf')); Object.keys(patch).forEach(k => setPath(it, k, clean({ v: patch[k] }).v)); dSave(name, a); dNotify(name); return Promise.resolve(); },
        /* v2.84.0: acrescenta um item numa lista do registro sem regravar a lista inteira (ninguém apaga o passo do outro) */
        push(id, campo, item, extra) { const sv = demoSoVer(name); if (sv) return sv; const a = dLoad(name); const it = a.find(x => x.id === id); if (!it) return Promise.reject(new Error('nf')); it[campo] = (Array.isArray(it[campo]) ? it[campo] : []).concat([clean({ v: item }).v]); Object.keys(extra || {}).forEach(k => setPath(it, k, clean({ v: extra[k] }).v)); dSave(name, a); dNotify(name); return Promise.resolve(); },
        get(id) { return Promise.resolve(dLoad(name).find(x => x.id === id) || null); },
        fresco(id) { return Promise.resolve(dLoad(name).find(x => x.id === id) || null); }, /* v2.89.1 */
        frescos(o) { return Promise.resolve(dView(name, o || {})); }, /* v0.6.42 */
        seq(id, min) { const a = dLoad(name); let it = a.find(x => x.id === id); if (!it) { it = { id: id, ultimo: 0 }; a.push(it); } it.ultimo = Math.max(Number(it.ultimo) || 0, Number(min) || 0) + 1; dSave(name, a); return Promise.resolve(it.ultimo); },
        all() { return Promise.resolve(dLoad(name)); }
      };
    }
    return {
      watch(cb, o) {
        o = o || {};
        const q = fbQuery(name, o), reg = { name: name, o: o }; QS_ATIVAS.push(reg);
        const off = q.onSnapshot(s => cb(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), e => { console.error(name, e); if (o.onError) o.onError(e); });
        return () => { const k = QS_ATIVAS.indexOf(reg); if (k >= 0) QS_ATIVAS.splice(k, 1); off(); };
      },
      add(obj) {
        const ref = fdb.collection(name).doc();
        const p = ref.set(Object.assign(clean(obj), { srv: firebase.firestore.FieldValue.serverTimestamp() })).then(() => ref.id);
        p.docId = ref.id; return p; /* v2.84.0: o número do registro já existe antes de a nuvem confirmar */
      },
      set(id, obj) {
        const p = fdb.collection(name).doc(id).set(Object.assign(clean(obj), { srv: firebase.firestore.FieldValue.serverTimestamp() })).then(() => id);
        p.docId = id; return p;
      },
      update(id, patch) { return fdb.collection(name).doc(id).update(...fbCampos(patch)); }, /* v0.6.85: caminho em pedaços */
      push(id, campo, item, extra) { const p = Object.assign({}, extra || {}); p[campo] = firebase.firestore.FieldValue.arrayUnion(clean({ v: item }).v); return fdb.collection(name).doc(id).update(p); },
      get(id) { return fbGet(fdb.collection(name).doc(id)); },
      fresco(id) { return fdb.collection(name).doc(id).get({ source: 'server' }).then(fbDoc); }, /* v2.89.1: direto do servidor */
      frescos(o) { return fbQuery(name, o || {}).get({ source: 'server' }).then(q => q.docs.map(d => Object.assign({ id: d.id }, d.data()))); }, /* v0.6.42: a lista direto do servidor (não a da memória do aparelho) */
      /* v0.6.20: contador (o próximo número), numa transação: dois envios ao mesmo tempo não pegam o mesmo número */
      seq(id, min) { const ref = fdb.collection(name).doc(id); return fdb.runTransaction(t => t.get(ref).then(d => { const n = Math.max(Number(d.exists && d.data().ultimo) || 0, Number(min) || 0) + 1; t.set(ref, { ultimo: n, ts: nowISO(), porId: (S.user && S.user.id) || '' }); return n; })); },
      all() { return fdb.collection(name).get().then(q => q.docs.map(d => Object.assign({ id: d.id }, d.data()))); }
    };
  }
  const auth = {
    onChange(cb) {
      if (DEMO) { demoAuthCb = cb; cb(Store.get('sv2demo_session') || null); }
      else if (fauth) fauth.onAuthStateChanged(u => { if (!DEMO) cb(u ? u.uid : null); });
    },
    async signIn(login, senha) {
      if (DEMO) {
        if (String(login).indexOf('@') >= 0) { const e = String(login).trim().toLowerCase(), a = dAuth(); login = Object.keys(a).find(k => a[k].email === e) || '__sem__'; } /* v2.74.0 */
        const r = dAuth()[slugLogin(login)];
        if (!r || r.pass !== senha) { const e = new Error('x'); e.code = 'auth/invalid-credential'; throw e; }
        Store.set('sv2demo_session', r.uid);
        if (demoAuthCb) demoAuthCb(r.uid);
        return r.uid;
      }
      /* v2.74.0: login ou e-mail; o login procura a ligação login → e-mail (sv2_login) e tenta o e-mail confirmado e o pendente */
      const ent = String(login || '').trim(); let cands = [], trocado = false; /* v2.79.0 */
      if (ent.indexOf('@') >= 0) cands = [ent.toLowerCase()];
      else { try { const d = await fdb.collection('sv2_login').doc(slugLogin(ent)).get(); if (d.exists) { const x = d.data(); if (x.trocadoPara) trocado = true; [x.email, x.emailNovo, x.interno].forEach(e => { if (e && cands.indexOf(e) < 0) cands.push(e); }); } } catch (e) {} if (trocado) { const er = new Error('login-trocado'); er.code = 'auth/login-trocado'; throw er; } if (!cands.length) cands.push(emailOf(ent)); }
      let ult = null;
      for (const e of cands) { try { const c = await fauth.signInWithEmailAndPassword(e, senha); return c.user.uid; } catch (er) { ult = er; if (!/invalid-credential|wrong-password|user-not-found|invalid-login-credentials|invalid-email/.test(er && er.code || '')) throw er; } }
      throw ult;
    },
    /* v2.73.0: confere a senha de quem está logado (tela bloqueada) */
    async verificar(senha) {
      if (DEMO) { const r = dAuth()[slugLogin(S.user && S.user.login)]; return !!r && r.pass === senha; }
      const u = fauth && fauth.currentUser; if (!u) return false;
      try { await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, senha)); return true; }
      catch (e) { if (/wrong-password|invalid-credential|invalid-login-credentials/.test(e && e.code || '')) return false; throw e; }
    },
    async signOut() {
      if (DEMO) { Store.del('sv2demo_session'); if (demoAuthCb) demoAuthCb(null); return; }
      await fauth.signOut();
    },
    /* v2.102.39 (Nº 43): com o espaço do navegador cheio o signOut pode falhar e a conta fica; aqui se apaga a sessão guardada à força */
    aindaLogado() { return !DEMO && !!(fauth && fauth.currentUser); },
    async forcarSaida() {
      try { Object.keys(localStorage).filter(k => k.indexOf('firebase:authUser') === 0).forEach(k => localStorage.removeItem(k)); } catch {}
      try { Object.keys(sessionStorage).filter(k => k.indexOf('firebase:') === 0).forEach(k => sessionStorage.removeItem(k)); } catch {}
      try { await new Promise(r => { const q = indexedDB.deleteDatabase('firebaseLocalStorageDb'); q.onsuccess = q.onerror = q.onblocked = () => r(); setTimeout(r, 1500); }); } catch {}
    },
    /* cria a conta de acesso SEM trocar a sessão de quem está logado */
    async createAccount(login, senha, emailInterno) {
      if (DEMO) {
        const a = dAuth(), k = slugLogin(login);
        if (a[k] && !emailInterno) { const e = new Error('x'); e.code = 'auth/email-already-in-use'; throw e; } /* v2.74.0: liberar = acesso novo com o mesmo login */
        const id = uid(); a[k] = { uid: id, pass: senha };
        Store.set('sv2demo_auth', JSON.stringify(a));
        return id;
      }
      let sec = firebase.apps.find(x => x.name === 'sec'); if (!sec) { sec = firebase.initializeApp(fbConfigAtual(), 'sec'); appCheckLigar(sec); }
      const c = await sec.auth().createUserWithEmailAndPassword(emailInterno || emailOf(login), senha);
      await sec.auth().signOut();
      return c.user.uid;
    },
    /* primeiro acesso: cria a conta Principal e já entra com ela */
    async createFirst(login, senha, email) {
      if (DEMO) { const id = await this.createAccount(login, senha); if (email) { const a = dAuth(); a[slugLogin(login)].email = email; Store.set('sv2demo_auth', JSON.stringify(a)); } Store.set('sv2demo_session', id); return id; }
      const c = await fauth.createUserWithEmailAndPassword(email || emailOf(login), senha);
      if (email) try { await c.user.sendEmailVerification(); } catch (e) {}
      return c.user.uid;
    },
    /* v2.74.0: senha nova, e-mail (Firebase confirma por link), recuperar e o e-mail atual da conta */
    async trocarSenha(nova) {
      if (DEMO) { const a = dAuth(), k = slugLogin(S.user.login); if (a[k]) { a[k].pass = nova; Store.set('sv2demo_auth', JSON.stringify(a)); } return; }
      await fauth.currentUser.updatePassword(nova);
    },
    async definirEmail(email) {
      if (DEMO) { const a = dAuth(), k = slugLogin(S.user.login); if (a[k]) { a[k].email = email; Store.set('sv2demo_auth', JSON.stringify(a)); } return true; }
      await fauth.currentUser.verifyBeforeUpdateEmail(email); return false;
    },
    async recuperar(email) { if (DEMO) return; await fauth.sendPasswordResetEmail(email); },
    /* v0.6.29 (varredura S2): o e-mail confirmado de um login, para o "Esqueci a senha" (sv2_login é lido sem estar logado, só pelo login exato) */
    async emailDoLogin(login) {
      const k = slugLogin(login); if (!k) return '';
      if (DEMO) { const r = dAuth()[k]; return emailReal(r && r.email); }
      try { const d = await fdb.collection('sv2_login').doc(k).get(); return d.exists ? emailReal(d.data().email) : ''; } catch (e) { return ''; }
    },
    /* grava a ligação login → e-mail sem apagar o que o EFClaudian já guardou nela (lê e junta) */
    async ligarLogin(login, campos) {
      const k = slugLogin(login); if (!k || DEMO || !fauth.currentUser) return;
      const ref = fdb.collection('sv2_login').doc(k); let atual = {};
      try { const d = await ref.get(); if (d.exists) atual = d.data(); } catch (e) {}
      if (atual.uid && atual.uid !== fauth.currentUser.uid) return;
      await ref.set(Object.assign({}, atual, { uid: fauth.currentUser.uid, interno: atual.interno || emailOf(k) }, campos, { em: nowISO() }));
    },
    emailAtual() { if (DEMO) { const r = dAuth()[slugLogin(S.user && S.user.login)]; return r && r.email || ''; } return fauth && fauth.currentUser ? fauth.currentUser.email || '' : ''; }
  };
  return {
    get mode() { return DEMO ? 'demo' : 'nuvem'; },
    auth: auth,
    col: col,
    async init() {
      if (DEMO) return;
      if (typeof firebase === 'undefined') throw new Error('sdk');
      /* v0.4.10 (09/11): app do Firebase com nome próprio. O EFClaudian fica no mesmo endereço (eliasgrigori.github.io) e,
         com o app padrão, os dois dividiam o login e o cache do aparelho: sair de um derrubava o outro e limpar o cache de um
         quebrava o outro ("The client has already been terminated"). Com o nome 'efcwork', cada app tem o seu login e o seu cache.
         Os dados na nuvem são os mesmos. Efeito colateral: na 1ª abertura da v0.4.10 é preciso entrar de novo. */
      const app = firebase.apps.find(x => x.name === 'efcwork') || firebase.initializeApp(fbConfigAtual(), 'efcwork');
      appCheckLigar(app); /* antes do Firestore e do login */
      fdb = app.firestore(); fauth = app.auth(); try { fauth.languageCode = 'pt'; } catch (e) {}
      try { await fauth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); } catch (e) { try { await fauth.setPersistence(firebase.auth.Auth.Persistence.SESSION); S._authSessao = true; } catch {} } /* v2.76.0: o aparelho guarda a sessão; ao abrir, o app pede a senha (funciona sem internet). v2.102.9: se não der, guarda na aba */
      /* v0.4.9: se o cache do aparelho quebrou duas vezes seguidas, abre sem ele por 1 dia (o app funciona online normalmente) */
      let semCache = false; try { semCache = Number(localStorage.getItem('cw-semcache-ate') || 0) > Date.now(); } catch {}
      if (semCache) S._semCache = 'desligado'; else try { await fdb.enablePersistence({ synchronizeTabs: true }); } catch (e) { console.warn('Sem cache offline:', e.code); S._semCache = (e && (e.name === 'QuotaExceededError' ? 22 : e.code)) || 'erro'; } /* v2.84.0: avisa na tela */
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(v => { S._persistido = !!v; }).catch(() => {}); } catch {} /* v2.102.9: pede ao navegador para não apagar o cache sozinho */
    },
    async setupDone() {
      if (DEMO) return Store.get('sv2demo_setup') === '1';
      const d = await fbGet(fdb.collection('sv2_meta').doc('setup'));
      if (d) Store.set('sv2-setup', '1'); /* v2.84.0: o aparelho lembra (o login aparece na hora, mesmo sem internet) */
      return !!d;
    },
    /* v0.4.15 (Nº 46, pedido do Elias 30/10: "um botão atualizar dentro da nuvem para forçar uma atualização"): lê de novo, direto do
       servidor, tudo o que a tela está escutando. O que chegar atualiza o aparelho e as telas na hora. Sem resposta em 12 s = falha. */
    async atualizar() {
      if (DEMO) return { ok: true, n: 0, falhas: 0, demo: true };
      if (!fdb) return { ok: false, n: 0, falhas: 1, motivo: 'sem nuvem' };
      const qs = QS_ATIVAS.slice(); let falhas = 0, motivo = '';
      const lim = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('tempo')), ms));
      await Promise.all(qs.map(r => Promise.race([fbQuery(r.name, r.o).get({ source: 'server' }), lim(12000)]).catch(e => { falhas++; motivo = motivo || (e && (e.code || e.message)) || ''; })));
      return { ok: falhas === 0, n: qs.length, falhas: falhas, motivo: motivo };
    },
    /* v2.84.0: a nuvem responde? (um documento pequeno, escutado com a marca "veio do aparelho") */
    conexao(cb) {
      if (DEMO || !fdb) return () => {};
      try { return fdb.collection('sv2_meta').doc('setup').onSnapshot({ includeMetadataChanges: true }, s => cb(!s.metadata.fromCache), () => cb(null)); } catch (e) { return () => {}; }
    },
    /* grava o perfil Principal e a marca "instalado" juntos */
    /* v2.53.0: ambiente de teste — grava a cópia de um backup no armazenamento do modo demo */
    importarDemo(cols, senha) {
      if (!DEMO) return 0; let n = 0, cabe = true; const a = {};
      Object.keys(cols || {}).forEach(c => { if (!/^sv2_/.test(c)) return; const l = (cols[c] || []).map(x => { const y = Object.assign({}, x); delete y.srv; return y; }); const txt = JSON.stringify(l); Store.set(dk(c), txt); try { if (localStorage.getItem(dk(c)) !== txt) cabe = false; } catch (e) { cabe = false; } n += l.length; });
      (cols.sv2_users || []).forEach(u => { if (u && u.login && u.id) a[slugLogin(u.login)] = { uid: u.id, pass: senha }; });
      Store.set('sv2demo_auth', JSON.stringify(a)); Store.set('sv2demo_setup', '1'); Store.del('sv2demo_session'); this._cabe = cabe; return n;
    },
    importarCabe() { return this._cabe !== false; },
    /* v2.102.9 (Nº 28 / 32.4): a nuvem confirmou tudo o que foi lançado neste aparelho? (sem internet: não, depois de ms) */
    async semPendentes(ms) { if (DEMO || !fdb) return true; try { return await Promise.race([fdb.waitForPendingWrites().then(() => true), new Promise(r => setTimeout(() => r(false), ms || 2500))]); } catch (e) { return false; } },
    /* apaga só a CÓPIA da nuvem guardada neste navegador (cache offline). Depois disso a página precisa recarregar. */
    /* v0.4.9 (09/11: "The client has already been terminated" ao entrar): o Firestore se desliga sozinho quando o banco do
       navegador (IndexedDB) quebra. Conserto: apaga só a cópia da nuvem guardada no aparelho e recarrega; o login continua.
       Na 2ª vez seguida, abre sem cache por 1 dia. Nada da nuvem é apagado. */
    async reparaCache() {
      if (DEMO || !fdb) return;
      let n = 0; try { n = Number(sessionStorage.getItem('cw-reparou') || 0); sessionStorage.setItem('cw-reparou', String(n + 1)); } catch {}
      if (n >= 1) { try { localStorage.setItem('cw-semcache-ate', String(Date.now() + 864e5)); } catch {} }
      try { await fdb.terminate(); } catch {} try { await fdb.clearPersistence(); } catch (e) { console.warn('clearPersistence', e); }
      location.reload();
    },
    async limparCache() { if (DEMO || !fdb) return false; try { await fdb.terminate(); } catch {} await fdb.clearPersistence(); return true; },
    /* v2.85.0: várias gravações juntas — ou entram todas, ou nenhuma (lote do Firestore; funciona sem internet) */
    novoId(name) { return DEMO || !fdb ? uid() : fdb.collection(name).doc().id; },
    lote(ops) {
      if (DEMO) {
        for (const o of ops) { const sv = demoSoVer(o.col); if (sv) return sv; }
        for (const o of ops) if (o.tipo === 'update' && !dLoad(o.col).some(x => x.id === o.id)) return Promise.reject(new Error('nf'));
        ops.forEach(o => { const c = col(o.col); if (o.tipo === 'set') c.set(o.id, o.dados); else c.update(o.id, o.dados); });
        return Promise.resolve(ops.length);
      }
      const b = fdb.batch();
      ops.forEach(o => { const ref = fdb.collection(o.col).doc(o.id); if (o.tipo === 'set') b.set(ref, Object.assign(clean(o.dados), { srv: firebase.firestore.FieldValue.serverTimestamp() })); else b.update(ref, ...fbCampos(o.dados)); }); /* v0.6.85 */
      return b.commit().then(() => ops.length);
    },
    /* v0.6.60 (restaurar backup): só CRIA (quem já existe não entra aqui: o chamador conferiu). Cada registro leva a marca de quem restaurou e quando
       (hora do servidor), para as regras deixarem apagar só estes, só em 48 h (Desfazer). A hora original do servidor (`srv`) vira `srvOriginal`. */
    restaurarLote(ops, lote) {
      /* devolve { criados: [ids], pulados: [ids] }: quem já existe NÃO é tocado (a conferência é refeita no servidor, na hora de gravar) */
      const base = (o) => { const d = Object.assign({}, o.dados); delete d.id; if (typeof d.srv === 'string') d.srvOriginal = d.srv; delete d.srv; return d; };
      if (DEMO) {
        const criados = [], pulados = [];
        ops.forEach(o => { const a = dLoad(o.col); if (a.some(x => x.id === o.id)) { pulados.push(o.id); return; } a.push(Object.assign({ id: o.id }, clean(base(o)), { restauradoPor: S.user.id, restauradoEm: nowISO(), restauradoLote: lote })); dSave(o.col, a); dNotify(o.col); criados.push(o.id); });
        return Promise.resolve({ criados: criados, pulados: pulados });
      }
      const T = firebase.firestore.FieldValue.serverTimestamp();
      return fdb.runTransaction(async t => {
        const refs = ops.map(o => fdb.collection(o.col).doc(o.id)), snaps = await Promise.all(refs.map(r => t.get(r))), criados = [], pulados = [];
        snaps.forEach((sn, i) => { if (sn.exists) { pulados.push(ops[i].id); return; } t.set(refs[i], Object.assign(clean(base(ops[i])), { srv: T, restauradoPor: S.user.id, restauradoEm: T, restauradoLote: lote })); criados.push(ops[i].id); });
        return { criados: criados, pulados: pulados };
      });
    },
    /* só para o Desfazer da restauração (as regras só deixam apagar o que foi restaurado por esta pessoa nas últimas 48 h) */
    apagarLote(ops) {
      if (DEMO) { ops.forEach(o => { dSave(o.col, dLoad(o.col).filter(x => x.id !== o.id)); dNotify(o.col); }); return Promise.resolve(ops.length); }
      const b = fdb.batch(); ops.forEach(o => b.delete(fdb.collection(o.col).doc(o.id))); return b.commit().then(() => ops.length);
    },
    async firstSetup(profile) {
      if (DEMO) { await col('sv2_users').set(profile.id, profile); Store.set('sv2demo_setup', '1'); return; }
      const b = fdb.batch();
      b.set(fdb.collection('sv2_users').doc(profile.id), Object.assign(clean(profile), { srv: firebase.firestore.FieldValue.serverTimestamp() }));
      b.set(fdb.collection('sv2_meta').doc('setup'), { por: profile.id, em: nowISO() });
      await b.commit();
    }
  };
})();
