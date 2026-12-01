/* EFCwork · entrar.js — tela de entrar (garota-propaganda: Revista no Escuro, Avisos no Claro) e primeiro acesso. Prefixo: en.
   Usa o mesmo login do EFClaudian (usuário ou e-mail; senha). O primeiro acesso só aparece num projeto/demonstração sem nenhum Principal. */
const EN_ERROS = {
  'auth/invalid-credential': 'Login ou senha incorretos.', 'auth/wrong-password': 'Login ou senha incorretos.', 'auth/user-not-found': 'Login ou senha incorretos.',
  'auth/invalid-email': 'Login ou senha incorretos.', 'auth/invalid-login-credentials': 'Login ou senha incorretos.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.', 'auth/network-request-failed': 'Sem conexão. Conecte-se à internet para entrar.',
  'auth/email-already-in-use': 'Este login já existe.', 'auth/weak-password': 'Senha fraca: use no mínimo 8 caracteres.'
};
const enErro = e => EN_ERROS[e && e.code] || 'Não foi possível entrar agora. Tente de novo.';
/* v0.6.57 · espera depois de senhas erradas (decisões do Elias de 29/11 03:3x, questionário):
   5 senhas erradas seguidas no MESMO login e no MESMO aparelho → espera; a espera cresce: 5, 15 e 60 minutos (depois fica em 60);
   depois de cada espera a pessoa tem de novo 5 tentativas. Acertar a senha zera tudo. Enquanto espera, o botão Entrar fica apagado com o
   tempo que falta; o "Esqueci a senha" continua. Ao entrar, a pessoa vê quantas senhas erradas houve na conta dela neste aparelho.
   Limite (dito ao Elias): é proteção da tela do Cwork neste aparelho; o próprio Firebase também trava depois de muitas tentativas. */
const EN_TENT_MAX = 5, EN_ESPERAS = [5, 15, 60], EN_TENT_K = 'cw-en-tent';
const enTentLe = () => { try { const o = JSON.parse(Store.get(EN_TENT_K) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const enTentGrava = o => { try { Store.set(EN_TENT_K, JSON.stringify(o)); } catch {} };
/* revisor: a mesma forma que o signIn usa (slugLogin tira acento e símbolo); e-mail só em minúsculas. Assim "joana silva" e "joana.silva!" são o mesmo login */
const enTentChave = l => { const x = String(l || '').trim(); return x.indexOf('@') >= 0 ? x.toLowerCase() : slugLogin(x); };
const enTentDe = l => { const k = enTentChave(l); return k ? (enTentLe()[k] || null) : null; };
/* quantos milissegundos faltam para poder tentar de novo (0 = pode) */
/* revisor: se o relógio do aparelho mudou e a hora guardada passou da espera do nível, ela é regravada (o tempo volta a andar e nunca passa da espera do nível) */
const enEspera = l => { const k = enTentChave(l), o = enTentLe(), t = k && o[k]; if (!t || !t.ate) return 0; const r = Number(t.ate) - Date.now(); if (r <= 0) return 0;
  const max = EN_ESPERAS[Math.max(0, Math.min((t.nivel || 1), EN_ESPERAS.length) - 1)] * 60000; if (r > max) { t.ate = Date.now() + max; o[k] = t; enTentGrava(o); return max; } return r; };
const enRelogio = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
const EN_ERRO_SENHA = /invalid-credential|wrong-password|user-not-found|invalid-login-credentials/; /* revisor: e-mail mal escrito (invalid-email) não é senha errada */
/* uma senha errada: soma; no 5º erro começa a espera do nível seguinte. Devolve a espera em minutos (0 = ainda não) */
function enTentErrou(l) {
  const k = enTentChave(l); if (!k) return 0; const o = enTentLe(), t = o[k] || { n: 0, total: 0, nivel: 0, ate: 0 };
  t.n = (t.n || 0) + 1; t.total = (t.total || 0) + 1; let min = 0;
  if (t.n >= EN_TENT_MAX) { t.nivel = Math.min((t.nivel || 0) + 1, EN_ESPERAS.length); min = EN_ESPERAS[t.nivel - 1]; t.ate = Date.now() + min * 60000; t.n = 0; }
  o[k] = t; enTentGrava(o); return min;
}
/* acertou: zera os registros da conta e devolve quantas senhas erradas houve desde a última entrada. Junta o que foi digitado com o login e o
   e-mail da pessoa (revisor: antes de entrar a tela não sabe que "joana.silva" e o e-mail dela são a mesma conta) */
function enTentAcertou(l, u) {
  const o = enTentLe(), ks = Array.from(new Set([enTentChave(l), u && u.login ? enTentChave(u.login) : '', u && u.email ? enTentChave(u.email) : ''].filter(Boolean)));
  let n = 0; ks.forEach(k => { if (o[k]) { n += o[k].total || 0; delete o[k]; } }); enTentGrava(o); return n;
}
const enTentFaltam = l => { const t = enTentDe(l); return EN_TENT_MAX - ((t && t.n) || 0); };
/* o botão Entrar acompanha o login escrito: apagado com o tempo que falta, ou normal */
let enRelogioT = 0;
function enBotaoEspera() {
  clearInterval(enRelogioT); enRelogioT = 0;
  const f = document.querySelector('[data-form="en-entrar"]'), i = $('#en-login'); if (!f || !i) return;
  const bt = f.querySelector('button[type=submit]'); if (!bt || bt.dataset.ocupado === '1') return;
  const passo = () => {
    if (!document.body.contains(bt)) { clearInterval(enRelogioT); enRelogioT = 0; return; }
    const r = enEspera(i.value);
    if (r > 0) { bt.disabled = true; bt.classList.add('en-esp'); bt.textContent = 'Tente de novo em ' + enRelogio(r); if (!S._enMsgEsp) { S._enMsgEsp = true; enMsg('Muitas senhas erradas. Por segurança, espere para tentar de novo, ou use “Esqueci a senha”.'); } }
    else { if (bt.classList.contains('en-esp')) { bt.disabled = false; bt.classList.remove('en-esp'); bt.textContent = 'Entrar'; if (S._enMsgEsp) enMsg(''); } S._enMsgEsp = false; clearInterval(enRelogioT); enRelogioT = 0; }
  };
  passo(); if (enEspera(i.value) > 0) enRelogioT = setInterval(passo, 1000);
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'en-login' && e.target.closest('[data-form="en-entrar"]')) { if (S._enMsgEsp) enMsg(''); S._enMsgEsp = false; enBotaoEspera(); } }); /* revisor: a mensagem da espera sai junto com o botão */
/* o aviso das senhas erradas aparece quando o app já abriu com a conta */
/* revisor: o registro só é apagado quando o app já abriu com a conta (internet lenta ou conta bloqueada não perdem o número); espera até 60 s */
function enAvisoTentativas(l) {
  let k = 0; const t = setInterval(() => { if (!S.user && ++k <= 240) return; clearInterval(t); if (!S.user) return;
    const n = enTentAcertou(l, S.user); if (n) aviso('Houve ' + n + (n === 1 ? ' senha errada' : ' senhas erradas') + ' na sua conta neste aparelho desde a última entrada. Se não foi você, troque a senha em Meu perfil.', 'erro'); }, 250);
}

/* v0.4.2 — tela de entrar com a garota-propaganda (aprovada em 07/11/2026, jeito A):
   tema Escuro = "Revista" (palavra gigante atrás e na frente da foto + faixa dourada com as áreas);
   tema Claro = "Avisos flutuando" (foto num arco dourado + cartões do dia a dia).
   Tudo vem da Administração (sv2_cfg/entrar). Antes do login o Firebase não deixa ler a configuração,
   então o app guarda uma cópia no aparelho (cw-entrar) sempre que alguém entra; sem cópia (ou sem foto), aparece a ilustração padrão. */
/* v0.4.3: ilustração padrão (Flat editorial, escolhida em 07/11/2026): desenho original, sem pessoa real; aparece enquanto
   a empresa não coloca uma foto e em aparelho onde ninguém entrou ainda. Fonte do desenho: tools/ilustracao.py */
const EN_ILUSTRA = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2MDAgOTIwIiB3aWR0aD0iNjAwIiBoZWlnaHQ9IjkyMCI+PGRlZnM+PC9kZWZzPjxwYXRoIGQ9Ik0zNTIgMTY4IEMgNDAwIDIwMCA0MTggMjcwIDQxMCAzNDAgQyA0MDQgNDAwIDQyMCA0NTAgNDA0IDUyMCBDIDM5NiA1NTYgMzgwIDU4MCAzNjYgNjAwIEMgMzcyIDU0OCAzNjggNTAwIDM1NiA0NTIgQyAzNDQgNDA0IDM1MiAzNTIgMzQ0IDMwMCBDIDM0MCAyNjAgMzM2IDIyMCAzMzAgMTk2IFoiIGZpbGw9IiMyYjIwMWQiLz48cGF0aCBkPSJNMjI4IDIwNCBDIDIxNCAxMzAgMjU0IDgyIDMwNCA4MiBDIDM1OCA4MiAzOTQgMTI4IDM4MCAyMDYgQyAzNzYgMjM2IDM2NiAyNTggMzU0IDI3MiBMIDI0NiAyNzIgQyAyMzYgMjU0IDIzMCAyMzAgMjI4IDIwNCBaIiBmaWxsPSIjMmIyMDFkIi8+PHBhdGggZD0iTTE5NiA2MjggQyAyNjAgNjQyIDM0NCA2NDIgNDA0IDYyOCBMIDQyMCA3NjAgTCA0MzIgOTIwIEwgMTY4IDkyMCBMIDE4MCA3NjAgWiIgZmlsbD0iI2Q4YmY5YyIvPjxwYXRoIGQ9Ik0yMzIgMzEyIEMgMjYyIDMwMCAzMzggMzAwIDM2OCAzMTIgQyA0MDAgMzIyIDQxNCAzMzYgNDE4IDM3MiBDIDQyMCA0NDAgNDEwIDUyMCA0MDggNjAwIEMgNDA4IDYyMiA0MDQgNjM2IDQwNCA2NDAgQyAzNDAgNjU0IDI2MCA2NTQgMTk2IDY0MCBDIDE5NCA2MjAgMTkyIDYwMCAxOTIgNTgwIEMgMTkwIDUxMCAxODIgNDQwIDE4MiAzNzIgQyAxODYgMzM2IDIwMCAzMjIgMjMyIDMxMiBaIiBmaWxsPSIjYjM5ZWUwIi8+PHBhdGggZD0iTTQwMiAzMzYgQyA0MjggMzUyIDQzNiA0MDAgNDM4IDQ1MCBDIDQ0MCA1MDAgNDQ2IDU0MCA0NDAgNTcyIEMgNDMyIDYwNCAzOTIgNjI0IDMzOCA2NDAgQyAzMjIgNjQ0IDMxMiA2MjggMzIwIDYxNCBDIDM1OCA1OTIgMzkyIDU3MiAzOTggNTU2IEMgNDAwIDUyMCAzOTIgNDcwIDM4NiA0MzAgWiIgZmlsbD0iI2EyOGJkMiIvPjxwYXRoIGQ9Ik0xNTAgNDcwIEwgMzMwIDM5MiBMIDQwNCA1NjggTCAyMjIgNjQ2IFoiIGZpbGw9IiNiODgyM2YiLz48cGF0aCBkPSJNMTY4IDQ3NiBMIDMyNCA0MDggTCAzODggNTYwIEwgMjMyIDYyOCBaIiBmaWxsPSIjZmZmYWYwIi8+PHBhdGggZD0iTTIyMiA0MzQgTCAyNzAgNDE0IEwgMjgwIDQzNiBMIDIzMiA0NTYgWiIgZmlsbD0iIzhkOGY5OCIvPjxwYXRoIGQ9Ik0xOTggMzM2IEMgMTcyIDM1MiAxNjAgNDAwIDE1NiA0NTAgQyAxNTIgNDk4IDE1NiA1MjggMTc2IDUzOCBDIDIwNCA1NTAgMjQwIDUyOCAyNjggNTA4IEMgMjgwIDQ5OCAyNzYgNDgwIDI2MiA0ODIgQyAyMzggNDk0IDIxNCA1MDYgMjA0IDUwMCBDIDIwMCA0NzAgMjA2IDQzMCAyMTIgNDA0IFoiIGZpbGw9IiNiZGE5ZTgiLz48cGF0aCBkPSJNMjU2IDQ4NiBDIDI3MCA0NzQgMjkyIDQ3NiAyOTYgNDkwIEMgMzAwIDUwNCAyODYgNTE2IDI3MCA1MTYgQyAyNTggNTE2IDI1MCA1MDAgMjU2IDQ4NiBaIiBmaWxsPSIjZTJiMDhkIi8+PHBhdGggZD0iTTMxOCA2MDYgQyAzMzAgNTk0IDM1MiA1OTYgMzU2IDYxMCBDIDM2MCA2MjYgMzQ0IDY0MCAzMjggNjM4IEMgMzE0IDYzNiAzMDggNjE4IDMxOCA2MDYgWiIgZmlsbD0iI2Q5YTI3ZiIvPjxwYXRoIGQ9Ik0yNjggNDk0IEwgMjM2IDQyMCBMIDI0MiA0MTYgTCAyNzYgNDkwIFoiIGZpbGw9IiMyYjJiMzMiLz48cGF0aCBkPSJNMjc2IDI0NCBMIDMyNCAyNDQgTCAzMjYgMzAwIEwgMjc0IDMwMCBaIiBmaWxsPSIjZDY5Yzc4Ii8+PHBhdGggZD0iTTI2MiAyNzAgQyAyODAgMjYyIDMyMCAyNjIgMzM4IDI3MCBMIDM0MiAzMTggQyAzMjAgMzI4IDI4MCAzMjggMjU4IDMxOCBaIiBmaWxsPSIjYzJiMGVhIi8+PHBhdGggZD0iTTMwMCAxMTIgQyAzMzggMTEyIDM2MCAxNDYgMzYwIDE5MCBDIDM2MCAyMzYgMzM0IDI3MiAzMDAgMjcyIEMgMjY2IDI3MiAyNDAgMjM2IDI0MCAxOTAgQyAyNDAgMTQ2IDI2MiAxMTIgMzAwIDExMiBaIiBmaWxsPSIjZThiODkyIi8+PHBhdGggZD0iTTM1NCAxODYgQyAzNjYgMTgyIDM3MiAxOTYgMzY4IDIxMCBDIDM2NCAyMjIgMzU0IDIyMiAzNTIgMjE0IFoiIGZpbGw9IiNkYmE1ODIiLz48cGF0aCBkPSJNMjM4IDE5NiBDIDIzMCAxMzYgMjYyIDk4IDMwNiA5OCBDIDM1MCA5OCAzNzQgMTMyIDM2NiAxODYgQyAzNTYgMTYwIDMzNiAxNDQgMzEyIDE0MCBDIDI4NiAxNTIgMjU4IDE2NiAyMzggMTk2IFoiIGZpbGw9IiMyYjIwMWQiLz48cGF0aCBkPSJNMzAwIDY2MCBDIDMwMiA3NDAgMzAwIDg0MCAyOTggOTIwIiBzdHJva2U9IiNiZmE0N2UiIHN0cm9rZS13aWR0aD0iNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIwMCA0OTYgbCAxMTggLTUxIiBzdHJva2U9IiNjOWMyYjIiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIxMSA1MjEgbCAxMTggLTUxIiBzdHJva2U9IiNjOWMyYjIiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIyMSA1NDYgbCAxMTggLTUxIiBzdHJva2U9IiNjOWMyYjIiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTIzMiA1NzEgbCAxMTggLTUxIiBzdHJva2U9IiNjOWMyYjIiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTE5NiA2MjggQyAyNjAgNjQyIDM0NCA2NDIgNDA0IDYyOCBMIDQwNCA2NTAgQyAzNDQgNjY0IDI2MCA2NjQgMTk2IDY1MCBaIiBmaWxsPSIjYzlhZDg2Ii8+PHBhdGggZD0iTTI5MiA2NDAgQyAyOTAgNjYwIDI4NiA2ODAgMjgyIDcwMCBNIDMwOCA2NDAgQyAzMTAgNjYwIDMxNCA2ODAgMzE4IDcwMCIgc3Ryb2tlPSIjZjZlYWQ3IiBzdHJva2Utd2lkdGg9IjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPjxwYXRoIGQ9Ik0yNjIgMzAwIEMgMjkwIDMxMCAzMTIgMzEwIDMzOCAzMDAiIHN0cm9rZT0iIzlhODZjOCIgc3Ryb2tlLXdpZHRoPSIzIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTM2OCAzMzAgQyA0MDAgMzQwIDQxNCAzNjAgNDE2IDQwMCBDIDQxOCA0NzAgNDEwIDU0MCA0MDggNjAwIEMgMzk2IDU2MCAzOTIgNDcwIDM4NiA0MjAgQyAzODAgMzgwIDM3NiAzNTAgMzY4IDMzMCBaIiBmaWxsPSIjOWM4NmNjIiBvcGFjaXR5PSIuNTUiLz48cGF0aCBkPSJNMjYyIDE1MCBDIDI4NCAxMzIgMzE4IDEyOCAzNDQgMTQwIiBzdHJva2U9IiM1YTQ2NDAiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBmaWxsPSJub25lIiBvcGFjaXR5PSIuNyIvPjwvc3ZnPg==';
const EN_PADRAO = { palavra: 'QUALIDADE', avisos: [['Laudo recebido', 'RU12 · O.S AQ-100'], ['Coleta enviada', '3 amostras · IBRA'], ['Calibração em dia', 'pHmetro PHM-02']] };
const enFaixaPadrao = () => AREAS.filter(a => a.id !== 'inicio' && a.id !== 'adm').map(a => a.nome);
function enCfg() {
  let c = S.cfgEntrar || null;
  if (!c) { try { c = JSON.parse(Store.get('cw-entrar') || 'null'); } catch { c = null; } }
  c = c || {};
  const av = Array.isArray(c.avisos) ? c.avisos.filter(x => x && x[0]) : [];
  const foto = imgSrc(c.foto);
  return { foto: foto || EN_ILUSTRA, padrao: !foto, recorte: foto ? c.recorte !== false : true, palavra: String(c.palavra || EN_PADRAO.palavra).toUpperCase().replace(/\s+/g, '').slice(0, 12) || EN_PADRAO.palavra,
    faixa: (Array.isArray(c.faixa) && c.faixa.filter(Boolean).length ? c.faixa.filter(Boolean) : enFaixaPadrao()).slice(0, 12),
    avisos: (av.length ? av : EN_PADRAO.avisos).slice(0, 3), nome: c.nome || (S.empresa && S.empresa.nome) || '' };
}
/* chamada pela casca sempre que sv2_cfg muda (depois do login) */
function enGuardaCache() {
  const c = Object.assign({}, S.cfgEntrar || {}); delete c.id; delete c.srv; c.nome = (S.empresa && S.empresa.nome) || '';
  try { Store.set('cw-entrar', JSON.stringify(c)); } catch {}
}
const EN_OK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', EN_IDA = '<svg viewBox="0 0 24 24"><path d="M4 12h12M12 6l6 6-6 6"/></svg>';
/* v0.6.68 (efeito da opção 2, escolhido em 01/12 18:08): os quatro símbolos da família (Cwork, Monitoramento, Vértice e Sabiá),
   grandes, dourados e apagados, no fundo da arte, atrás da palavra, da foto e dos avisos; entram uma vez. A caixa não muda. */
/* texto fixo (sem variáveis dentro do HTML: t_html_seg) */
const EN_FAMILIA = '<div class="en-familia" aria-hidden="true"><i class="f0" style="--i:0"><svg viewBox="0 0 48 48"><path d="M24 44V24" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="currentColor"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="currentColor"/></svg></i><i class="f1" style="--i:1"><svg viewBox="0 0 48 48"><path d="M24 43s-13-11-13-22a13 13 0 0 1 26 0c0 11-13 22-13 22z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="24" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></i><i class="f2" style="--i:2"><svg viewBox="0 0 48 48"><path d="M24 7 6 40h36z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg></i><i class="f3" style="--i:3"><svg viewBox="0 0 48 48"><path d="M7 31c2-10 10-16 19-16 3 0 6 1 8 3l8-2-5 6c1 2 1 4 1 6 0 8-7 13-15 13-5 0-9-2-12-5l-9 3 5-8z" fill="currentColor"/></svg></i></div>';
const enFamilia = () => EN_FAMILIA;
function enArte(c, escuro) {
  const ft = c.foto ? '<div class="en-ft' + (c.recorte ? '' : ' moldura') + '" data-px="14"><img src="' + c.foto + '" alt="">' + (c.recorte ? '<i class="en-br"></i>' : '') + '</div>' : '';
  if (escuro) {
    const n = c.palavra.length, meio = Math.ceil(n / 2);
    const pal = cls => '<div class="en-pal' + cls + '" aria-hidden="true">' + c.palavra.split('').map((l, i) => (i === meio && n > 6 ? '<br>' : '') + '<span style="--i:' + i + '">' + esc(l) + '</span>').join('') + '</div>';
    const fx = c.faixa.map(x => '<span>' + esc(x) + '</span>').join('');
    return '<div class="en-fundo"></div>' + enFamilia() + '<canvas class="en-polen" aria-hidden="true"></canvas>' + enDiz() + pal('') + ft + /* v0.6.14 (13/11): a palavra fica só atrás da foto, sem cortar o rosto */
      '<div class="en-faixa" aria-hidden="true"><div>' + fx + '</div></div><i class="en-luz"></i>';
  }
  const pos = ['a', 'b', 'c'];
  return '<div class="en-fundo"></div>' + enFamilia() + '<canvas class="en-polen" aria-hidden="true"></canvas>' + enDiz() + '<div class="en-arco" data-px="5"></div>' + ft +
    c.avisos.map((x, i) => '<div class="en-chip ' + pos[i] + '" data-px="' + [18, 22, 16][i] + '" aria-hidden="true"><i class="' + (i === 1 ? 'ida' : 'ok') + '">' + (i === 1 ? EN_IDA : EN_OK) + '</i><span><b>' + esc(x[0]) + '</b><small>' + esc(x[1] || '') + '</small></span></div>').join('');
}
/* v0.6.14 (Modelo 4 · Pólen, escolhido em 13/11/2026): uma linha diz o que é o app; entra palavra por palavra saindo do desfoque */
const EN_DIZ = 'Coletas, inspeções, documentos e almoxarifado num lugar só.';
const enDiz = () => '<p class="en-diz"><small>Qualidade da fazenda</small><b>' + EN_DIZ.split(' ').map((w, i) => '<span style="--i:' + i + '">' + esc(w) + '</span>').join(' ') + '</b></p>';
/* v0.6.29 (varredura S2 e S3): "Esqueci a senha" manda o link do Firebase para o e-mail cadastrado; a pessoa nova cria
   a própria senha no primeiro acesso (precisaCompletar, gravado pelo cadastro de Pessoas). As duas telas usam a mesma caixa do Entrar. */
const enTrocaPendente = () => !!S.user && S.user.precisaCompletar === true;
const enSenhaCampo = (id, auto, ver) => '<span class="en-sen"><input id="' + esc(id) + '" type="password" autocomplete="' + esc(auto) + '" maxlength="40" required>' + (ver ? '<button type="button" class="bt ic-so" data-act="en-ver" aria-label="Mostrar a senha">' + ic('olho') + '</button>' : '') + '</span>';
function enFormRecup() {
  return '<h2>Esqueci a senha</h2><p>O link para criar uma senha nova vai para o e-mail cadastrado em Meu perfil.</p>' +
    '<form class="en-form" data-form="en-recup" novalidate>' +
    '<label class="cp">Usuário ou e-mail<input id="en-rlogin" autocomplete="username" autocapitalize="none" value="' + esc(S._enRlogin || '') + '" required></label>' +
    '<p class="en-msg" id="en-msg" role="alert"></p><div class="en-bts"><button type="button" class="bt en-bt" data-act="en-voltar">Voltar</button><button class="bt pr en-bt" type="submit">Enviar o link</button></div></form>';
}
function enFormTrocar() {
  const nome = String(S.user.nome || '').split(/\s+/)[0];
  return '<h2>Crie a sua senha</h2><p>' + (nome ? 'Olá, ' + esc(nome) + '. ' : '') + 'A senha que você recebeu vale só para o primeiro acesso.</p>' +
    '<form class="en-form" data-form="en-trocar" novalidate>' +
    '<label class="cp">Senha nova' + enSenhaCampo('en-senha', 'new-password', true) + '<small>No mínimo ' + esc(SENHA_MIN) + ' caracteres.</small></label>' +
    '<label class="cp">Repita a senha nova' + enSenhaCampo('en-senha2', 'new-password', true) + '</label>' +
    '<label class="cp">E-mail para recuperar a senha<input id="en-email" type="email" autocomplete="email" maxlength="120"><small>Opcional. Sem ele, quem esquece a senha não consegue recuperar sozinho.</small></label>' +
    '<p class="en-msg" id="en-msg" role="alert"></p><div class="en-bts"><button type="button" class="bt en-bt" data-act="en-sair">Sair</button><button class="bt pr en-bt" type="submit">Salvar e entrar</button></div></form>';
}
function enTela() {
  const primeiro = S._setup === false, c = enCfg(), escuro = csTema() === 'escuro';
  const n = c.palavra.length;
  const modo = enTrocaPendente() ? 'trocar' : S._enModo === 'recup' && !primeiro ? 'recup' : primeiro ? 'primeiro' : 'entrar';
  const form = modo === 'trocar' ? enFormTrocar() : modo === 'recup' ? enFormRecup() : primeiro ?
    '<h2>Primeiro acesso</h2><p>Crie a conta do Administrador. Depois ele cadastra as outras pessoas.</p>' +
    '<form class="en-form" data-form="en-primeiro" novalidate>' +
    '<label class="cp">Nome completo<input id="en-nome" autocomplete="name" required></label>' +
    '<label class="cp">Usuário<input id="en-login" autocomplete="username" autocapitalize="none" required><small>Só letras, números e ponto. Ex.: joana.silva</small></label>' +
    '<label class="cp">E-mail<input id="en-email" type="email" autocomplete="email"><small>Para recuperar a senha.</small></label>' +
    '<label class="cp">Senha<input id="en-senha" type="password" autocomplete="new-password" required><small>No mínimo ' + esc(SENHA_MIN) + ' caracteres.</small></label>' +
    '<label class="cp">Repita a senha<input id="en-senha2" type="password" autocomplete="new-password" required></label>' +
    '<p class="en-msg" id="en-msg" role="alert"></p><button class="bt pr en-bt" type="submit">Criar e entrar</button></form>' + (DEMO ? '<button type="button" class="bt en-bt en-demo" data-act="cs-sair-demo">Sair da demonstração</button>' : '')
    :
    '<h2>Entrar</h2><p>Use o login que o administrador da empresa criou para você.</p>' +
    '<form class="en-form" data-form="en-entrar" novalidate>' +
    '<label class="cp">Usuário ou e-mail<input id="en-login" autocomplete="username" autocapitalize="none" value="' + esc(Store.get('cw-ultimo-login') || '') + '" required></label>' +
    '<label class="cp">Senha<span class="en-sen"><input id="en-senha" type="password" autocomplete="current-password" required><button type="button" class="bt ic-so" data-act="en-ver" aria-label="Mostrar a senha">' + ic('olho') + '</button></span></label>' +
    '<div class="en-lin"><label class="en-ck"><input type="checkbox" id="en-lembrar"' + (Store.get('cw-ultimo-login') ? ' checked' : '') + '> Lembrar usuário</label><button type="button" class="en-esq" data-act="en-esqueci">Esqueci a senha</button></div>' +
    '<p class="en-msg" id="en-msg" role="alert">' + esc(S._erroEntrar || '') + '</p><button class="bt pr en-bt" type="submit">Entrar</button></form>' +
    '<button type="button" class="bt en-bt en-demo" data-act="' + (DEMO ? 'cs-sair-demo' : 'en-demo') + '">' + (DEMO ? 'Sair da demonstração' : 'Testar sem entrar (demonstração)') + '</button>';
  return '<div class="en ' + (escuro ? 'en-rev' : 'en-avi') + (c.padrao ? ' padrao' : '') + '" style="--n:' + n + ';--h:' + (n > 6 ? Math.ceil(n / 2) : n) + (c.foto && c.recorte ? ';--foto:url(' + c.foto + ')' : '') + '">' +
    '<section class="en-arte">' + enArte(c, escuro) + '</section>' +
    '<section class="en-lado"><div class="en-caixa">' +
    '<div class="en-mk"><span class="cs-logo">' + ic('broto') + '</span><span><b>' + APP_NOME + '</b><small>família ' + APP_FAMILIA + '</small></span></div>' + form +
    '<div class="en-rod"><span>' + APP_APELIDO + ' · v' + VERSAO + (DEMO ? ' · demonstração' : '') + '</span><span>' + esc(c.nome) + '</span></div></div></section></div>';
}
/* a foto e as camadas acompanham o mouse (no PC); parado com "reduzir movimento" */
document.addEventListener('mousemove', e => {
  const en = document.querySelector('.en'); if (!en || matchMedia('(prefers-reduced-motion: reduce)').matches || innerWidth < 900) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; const pv = en.querySelector('.en-polen'); if (pv && pv._mouse) pv._mouse(x + .5, y + .5);
  en.querySelectorAll('[data-px]').forEach(c => { const k = Number(c.dataset.px); c.style.translate = (-x * k * 2).toFixed(1) + 'px ' + (-y * k).toFixed(1) + 'px'; });
});
/* Pólen (React Bits: Particles, refeito sem React): partículas douradas subindo devagar, em profundidade; as de perto
   se deslocam mais com o ponteiro. Para quando a tela de entrar some, quando a aba fica escondida e com "movimento reduzido". */
function enPolen() {
  const cv = document.querySelector('.en-polen'); if (!cv || cv._on) return; cv._on = true;
  const c = cv.getContext('2d'); if (!c) return; let W = 0, H = 0, k = 1, ps = [], raf = 0, ult = 0, ativ = performance.now(); const m = { x: .5, y: .5, tx: .5, ty: .5 };
  const mede = () => { const r = cv.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 1.5); W = r.width; H = r.height; cv.width = Math.max(1, W * k); cv.height = Math.max(1, H * k);
    const n = Math.round(Math.min(90, W * H / 11000)); while (ps.length < n) ps.push({ x: Math.random() * W, y: Math.random() * H, z: .25 + Math.random() * .75, a: Math.random() * 6.28, v: .15 + Math.random() * .35 }); ps.length = n; };
  const desenha = dt => { const esc = csTema() === 'escuro'; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); m.x += (m.tx - m.x) * .05; m.y += (m.ty - m.y) * .05;
    for (const p of ps) { p.a += dt * .3 * p.v; p.y -= dt * 12 * p.v * p.z; p.x += Math.sin(p.a) * dt * 6 * p.z; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      c.fillStyle = esc ? 'rgba(232,200,130,' + (.25 + p.z * .55).toFixed(2) + ')' : 'rgba(154,113,40,' + (.18 + p.z * .45).toFixed(2) + ')';
      c.shadowColor = esc ? 'rgba(217,180,106,.7)' : 'rgba(217,180,106,.4)'; c.shadowBlur = p.z * 8; c.beginPath(); c.arc(p.x + (m.x - .5) * -40 * p.z, p.y + (m.y - .5) * -30 * p.z, .8 + p.z * 2.6, 0, 6.283); c.fill(); }
    c.shadowBlur = 0; };
  const passo = t => { if (!cv.isConnected) { cancelAnimationFrame(raf); removeEventListener('resize', mede); document.removeEventListener('visibilitychange', vis); return; }
    if (performance.now() - ativ > 10000) { raf = 0; ult = 0; return; } /* v0.6.14.2: sem ponteiro mexendo por 10 s, o pólen para (nada se mexe para sempre) */
    const dt = Math.min(.05, (t - (ult || t)) / 1000); ult = t; desenha(dt); raf = requestAnimationFrame(passo); };
  const vis = () => { cancelAnimationFrame(raf); ult = 0; ativ = performance.now(); if (!document.hidden && cv.isConnected && !Mov.reduzido()) raf = requestAnimationFrame(passo); };
  cv._mouse = (x, y) => { m.tx = x; m.ty = y; ativ = performance.now(); if (!raf && cv.isConnected && !document.hidden && !Mov.reduzido()) { ult = 0; raf = requestAnimationFrame(passo); } };
  mede(); addEventListener('resize', mede); document.addEventListener('visibilitychange', vis);
  if (Mov.reduzido()) { for (let i = 0; i < 3; i++) desenha(0); return; } raf = requestAnimationFrame(passo);
}
/* v0.6.65: a demonstração pede uma senha padrão. É só uma porteira para o app de teste (os dados são de exemplo e ficam neste aparelho);
   a conferência é feita aqui mesmo, sem Firebase. Guardamos só a impressão digital (SHA-256) da senha, não a senha escrita. */
const DEMO_SENHA_SHA = '43c27b4e263fa191a6a7ec198cd4d5b47d17413c49d77dc533a01720707e3202';
function enDemoPede() {
  if ($('#cf')) return; S._cfSim = null;
  const d = document.createElement('div'); d.id = 'cf'; d.className = 'cf-fundo';
  d.innerHTML = '<form class="cf-caixa en-dem" data-fm="en-demo" novalidate role="dialog" aria-modal="true" aria-labelledby="cf-t"><span class="cf-ic">' + ic('escudo') + '</span><h2 id="cf-t">Senha da demonstração</h2>' +
    '<p>A demonstração usa dados de exemplo, só neste aparelho. Digite a senha padrão para entrar.</p>' +
    '<label class="cp">Senha<span class="en-sen"><input id="en-dsenha" type="password" autocomplete="off" maxlength="40"><button type="button" class="bt ic-so" data-act="en-dver" aria-label="Mostrar a senha">' + ic('olho') + '</button></span></label>' +
    '<p class="en-msg" id="en-dmsg" role="alert"></p>' +
    '<div class="cf-bts"><button type="button" class="bt" data-act="cf-nao">Cancelar</button><button type="submit" class="bt pr" data-act="en-demo-ok">Entrar na demonstração</button></div></form>';
  document.body.appendChild(d); setTimeout(() => { const i = $('#en-dsenha'); if (i) i.focus(); }, 0);
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-act="en-dver"]'); if (!t) return; const i = $('#en-dsenha'); if (i) i.type = i.type === 'password' ? 'text' : 'password'; });
document.addEventListener('submit', async e => {
  const f = e.target.closest && e.target.closest('[data-fm="en-demo"]'); if (!f) return; e.preventDefault();
  const i = $('#en-dsenha'), m = $('#en-dmsg'), v = i ? i.value : ''; if (!m) return;
  if (!v) { m.textContent = 'Digite a senha da demonstração.'; if (i) i.focus(); return; }
  let ok = false; try { ok = (await bkSha(v)) === DEMO_SENHA_SHA; } catch (er) { ok = false; }
  if (!ok) { m.textContent = 'Senha da demonstração incorreta.'; if (i) { i.select(); i.focus(); } return; }
  try { Store.set('sv2-demo', '1'); } catch (er) {} location.replace(location.pathname);
});
function enDepois() { try { enPolen(); } catch (e) { console.error(e); } try { enBotaoEspera(); } catch (e) { console.error(e); } const i = $('#en-login'); if (i && !i.value) { try { i.focus(); } catch {} } else { const s = $('#en-senha'); if (s) try { s.focus(); } catch {} } }
function enMsg(t, ok) { const m = $('#en-msg'); if (m) { m.textContent = t || ''; m.classList.toggle('ok', !!ok); } }

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act="en-ver"]'); if (!t) return;
  const i = $('#en-senha'), j = $('#en-senha2'); if (!i) return; const tp = i.type === 'password' ? 'text' : 'password'; i.type = tp; if (j && t.closest('[data-form="en-trocar"]')) j.type = tp; /* v0.6.29: na tela de criar a senha, o olho mostra as duas */
});
document.addEventListener('submit', async e => {
  const f = e.target.closest && e.target.closest('[data-form^="en-"]'); if (!f) return;
  e.preventDefault();
  const bt = f.querySelector('button[type=submit]');
  if (f.getAttribute('data-form') === 'en-recup') return enRecuperar(bt);
  if (f.getAttribute('data-form') === 'en-trocar') return enTrocar(bt);
  if (f.getAttribute('data-form') === 'en-entrar') {
    const login = $('#en-login').value.trim(), senha = $('#en-senha').value;
    if (!login || !senha) return enMsg('Preencha o usuário e a senha.');
    const semArroba = login.indexOf('@') < 0 && /(gmail|hotmail|outlook|yahoo|icloud)\.com|\.com\.br$/i.test(login); /* v0.4.7: só avisa DEPOIS de falhar (há logins antigos escritos assim) */
    if (enEspera(login) > 0) { S._enMsgEsp = false; enBotaoEspera(); return; } /* v0.6.57: na espera, nem chega a perguntar ao Firebase */
    bt.disabled = true; bt.dataset.ocupado = '1'; bt.textContent = 'Entrando…'; enMsg(''); S._enMsgEsp = false;
    try {
      if ($('#en-lembrar').checked) Store.set('cw-ultimo-login', login); else Store.del('cw-ultimo-login');
      const id = await Data.auth.signIn(login, senha);
      enAvisoTentativas(login);
      if (DEMO) await csCarregaUsuario(id);
    } catch (er) {
      bt.dataset.ocupado = ''; bt.disabled = false; bt.textContent = 'Entrar';
      /* só senha errada conta; sem internet ou o bloqueio do próprio Firebase não contam */
      const errou = EN_ERRO_SENHA.test(er && er.code || ''), min = errou ? enTentErrou(login) : 0, faltam = errou ? enTentFaltam(login) : 0;
      const base = semArroba ? 'Login ou senha incorretos. Parece um e-mail sem o @: se for e-mail, digite completo (ex.: nome@gmail.com).' : enErro(er);
      if (min) { enMsg('Muitas senhas erradas. Por segurança, espere ' + min + ' minutos para tentar de novo, ou use “Esqueci a senha”.'); S._enMsgEsp = true; }
      else enMsg(base + (errou && faltam <= 2 ? ' ' + (faltam === 1 ? 'Mais 1 erro e' : 'Mais ' + faltam + ' erros e') + ' a entrada espera ' + EN_ESPERAS[Math.min((enTentDe(login) || {}).nivel || 0, EN_ESPERAS.length - 1)] + ' minutos.' : ''));
      enBotaoEspera();
    }
    return;
  }
  /* primeiro acesso */
  const nome = $('#en-nome').value.trim(), login = slugLogin($('#en-login').value), email = $('#en-email').value.trim().toLowerCase(), s1 = $('#en-senha').value, s2 = $('#en-senha2').value;
  if (nome.split(/\s+/).filter(Boolean).length < 2) return enMsg('Informe o nome completo (nome e sobrenome).');
  if (login.length < 3) return enMsg('O usuário precisa de pelo menos 3 letras ou números.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return enMsg('Digite um e-mail válido ou deixe em branco.');
  if (s1.length < SENHA_MIN) return enMsg('A senha precisa de no mínimo ' + SENHA_MIN + ' caracteres.');
  if (s1 !== s2) return enMsg('As senhas não são iguais.');
  bt.disabled = true; bt.textContent = 'Criando…';
  try {
    const id = await Data.auth.createFirst(login, s1, email);
    await Data.firstSetup({ id: id, nome: nome, login: login, perfil: 'principal', estrela: false, bloqueado: false, criadoEm: nowISO(), email: email, emailOk: DEMO, emailPendente: '', precisaCompletar: false });
    if (email) Data.auth.ligarLogin(login, { email: email }).catch(er => console.warn('sv2_login', er)); /* v0.6.29: sem a ligação, o Administrador só entrava digitando o e-mail */
    S._setup = true; Store.set('cw-ultimo-login', login);
    await csCarregaUsuario(id);
  } catch (er) { enMsg(enErro(er)); bt.disabled = false; bt.textContent = 'Criar e entrar'; }
});
/* v0.6.29 (varredura S2): antes o "Esqueci a senha" só dizia para pedir ao Administrador, que não tem como trocar a senha de outra pessoa */
function enRecupAbre() { S._enMsgEsp = false; /* revisor: ao voltar, a mensagem da espera aparece de novo com o botão */ const l = $('#en-login'); S._enRlogin = l ? l.value.trim() : ''; S._enModo = 'recup'; csCamadaAbre('recup', () => { S._enModo = ''; render(); }); render(); const i = $('#en-rlogin'); if (i) try { i.focus(); } catch {} }
async function enRecuperar(bt) {
  const ent = ($('#en-rlogin').value || '').trim(); S._enRlogin = ent;
  if (!ent) return enMsg('Digite o seu usuário ou o e-mail.');
  let email = ent.indexOf('@') >= 0 ? emailReal(ent) : '';
  if (ent.indexOf('@') >= 0 && !email) return enMsg('Digite um e-mail válido, ou o seu usuário.');
  bt.disabled = true; bt.textContent = 'Enviando…'; enMsg('');
  try {
    /* ITEM 147 (20/11): a mesma frase exista ou não a conta, com ou sem e-mail (OWASP); o app só manda o link quando há e-mail */
    if (!email) email = await Data.auth.emailDoLogin(ent);
    if (email) { try { await Data.auth.recuperar(email); } catch (er) { if (er && /too-many-requests|network-request-failed/.test(er.code || '')) throw er; } }
    enMsg('Se houver um e-mail cadastrado para este acesso, o link chega em alguns minutos. Confira também o spam. Se não chegar, fale com o Administrador.', true);
  } catch (er) { enMsg(er && er.code === 'auth/too-many-requests' ? 'Muitos pedidos. Aguarde alguns minutos.' : er && er.code === 'auth/network-request-failed' ? 'Sem conexão. Conecte-se à internet.' : 'Não deu para mandar o link agora. Tente de novo.'); }
  bt.disabled = false; bt.textContent = 'Enviar o link';
}
/* primeiro acesso da pessoa cadastrada em Pessoas: cria a própria senha (diferente da inicial) e, se quiser, o e-mail de recuperar */
async function enTrocar(bt) {
  const s1 = $('#en-senha').value, s2 = $('#en-senha2').value, email = ($('#en-email').value || '').trim();
  if (s1.length < SENHA_MIN) return enMsg('A senha precisa de no mínimo ' + SENHA_MIN + ' caracteres.');
  if (s1 !== s2) return enMsg('As senhas não são iguais.');
  if (email && !emailReal(email)) return enMsg('Digite um e-mail válido ou deixe em branco.');
  bt.disabled = true; bt.textContent = 'Salvando…'; enMsg('');
  try {
    if (await Data.auth.verificar(s1)) { bt.disabled = false; bt.textContent = 'Salvar e entrar'; return enMsg('Use uma senha diferente da inicial.'); }
    await Data.auth.trocarSenha(s1);
    const ag = nowISO(); await Data.col('sv2_users').update(S.user.id, { precisaCompletar: false, completadoEm: ag, senhaTrocadaEm: ag });
    Audit.log({ acao: 'trocar_senha', entidade: 'usuario', entidadeId: S.user.id, resumo: 'Criou a própria senha no primeiro acesso' });
    let aviso2 = 'Senha criada.';
    if (email) { try { aviso2 += await pesDefinirEmail(email) ? '' : ' Abra o link que chegou em ' + emailReal(email) + ' para confirmar o e-mail.'; } catch (er) { aviso2 += ' O e-mail ficou para depois (Meu perfil).'; } }
    S.user.precisaCompletar = false; render(); aviso(aviso2);
  } catch (er) { bt.disabled = false; bt.textContent = 'Salvar e entrar'; enMsg(/recent-login/.test(er && er.code || '') ? 'Por segurança, saia e entre de novo com a senha inicial.' : 'Não deu para salvar agora. Tente de novo.'); }
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act="en-esqueci"],[data-act="en-voltar"],[data-act="en-sair"]'); if (!t) return;
  const a = t.getAttribute('data-act');
  if (a === 'en-esqueci') enRecupAbre(); else if (a === 'en-voltar') csVolta(); else Data.auth.signOut().catch(() => {});
});
