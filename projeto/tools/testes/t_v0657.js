/* EFCwork · v0.6.57 · espera depois de senhas erradas na tela de entrar (decisões do Elias de 29/11 03:3x, questionário):
   5 senhas erradas seguidas no mesmo login e no mesmo aparelho → espera de 5, depois 15, depois 60 minutos (fica em 60);
   botão Entrar apagado com o tempo que falta; "Esqueci a senha" liberado; ao entrar, aviso de quantas senhas erradas houve.
   Modo demonstração, contas de teste. O tempo passa adiantando a hora guardada no aparelho (não espera minutos de verdade).
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0657.js
   CEL=1 celular (390 px) · ESCURO=1 · EFC_DIST=<pasta> outro app (prova do antes) · TELAS=<pasta> fotos */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', TELAS = process.env.TELAS || '', CEL = !!process.env.CEL, ESC = !!process.env.ESCURO, PF = (CEL ? 'cel-' : 'pc-') + (ESC ? 'escuro-' : '');
if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, n, sel) => { if (!TELAS) return; await esp(p, 250); const e = sel && await p.$(sel); if (e) await e.screenshot({ path: path.join(TELAS, PF + n + '.png') }); else await p.screenshot({ path: path.join(TELAS, PF + n + '.png') }); };
const est = p => p.evaluate(() => { const b = document.querySelector('[data-form="en-entrar"] button[type=submit]'), m = document.getElementById('en-msg');
  return b ? { off: b.disabled, txt: b.textContent.trim(), msg: m ? m.textContent.trim() : '', h: Math.round(b.getBoundingClientRect().height), cabe: b.scrollWidth <= b.clientWidth + 1, lado: document.documentElement.scrollWidth > innerWidth } : null; });
/* uma tentativa pela tela (como a pessoa faz) */
const tenta = async (p, login, senha) => { await p.fill('#en-login', login); await p.fill('#en-senha', senha); await p.evaluate(() => { const f = document.querySelector('[data-form="en-entrar"]'); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }); await esp(p, 450); };
/* o tempo passa: a espera guardada no aparelho acaba */
const passa = p => p.evaluate(() => { const k = 'cw-en-tent', o = JSON.parse(Store.get(k) || '{}'); Object.keys(o).forEach(x => { if (o[x].ate) o[x].ate = Date.now() - 1000; }); Store.set(k, JSON.stringify(o)); });

(async () => {
  const b = await chromium.launch(), w = CEL ? 390 : 1280, h = CEL ? 844 : 860;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: CEL, hasTouch: CEL, timezoneId: 'America/Fortaleza' }); await ctx.route(/^https:/, r => r.abort());
  const p = await ctx.newPage(), er = []; p.on('pageerror', e => er.push(String(e)));
  await p.goto(URL); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  if (ESC) await p.evaluate(() => csTrocaTema('escuro'));
  await p.evaluate(async () => { await Data.auth.signOut(); }); await esp(p, 700);
  conf(!!(await p.$('[data-form="en-entrar"]')), 'saiu da conta: tela de entrar');
  await p.evaluate(() => { window._chamou = 0; const s0 = Data.auth.signIn; Data.auth.signIn = function () { window._chamou++; return s0.apply(this, arguments); }; });

  console.log('— 1ª a 4ª senha errada: avisa quantas faltam');
  await tenta(p, 'joana.silva', 'errada-1'); await tenta(p, 'joana.silva', 'errada-2');
  let e = await est(p); conf(e && !e.off && e.msg === 'Login ou senha incorretos.', 'depois de 2 erros, a mensagem de sempre e o botão normal (' + (e && e.msg) + ')');
  await tenta(p, 'joana.silva', 'errada-3'); e = await est(p);
  conf(e && /Mais 2 erros e a entrada espera 5 minutos/.test(e.msg), 'no 3º erro avisa: mais 2 erros e espera 5 minutos (' + (e && e.msg) + ')');
  await tenta(p, 'joana.silva', 'errada-4'); e = await est(p);
  conf(e && /Mais 1 erro e a entrada espera 5 minutos/.test(e.msg), 'no 4º erro: mais 1 erro (' + (e && e.msg) + ')');
  await foto(p, '1-aviso-4', '.en-caixa');

  console.log('— 5º erro: espera de 5 minutos');
  await tenta(p, 'joana.silva', 'errada-5'); e = await est(p);
  conf(e && e.off && /^Tente de novo em [45]:\d\d$/.test(e.txt), 'o botão fica apagado com o tempo que falta (' + (e && e.txt) + ')');
  conf(e && /espere 5 minutos/.test(e.msg) && /Esqueci a senha/.test(e.msg), 'a mensagem diz espere 5 minutos e lembra do Esqueci a senha (' + (e && e.msg) + ')');
  await esp(p, 1300); const e2 = await est(p);
  conf(e2 && e2.txt !== e.txt, 'o tempo anda sozinho a cada segundo (' + e.txt + ' → ' + (e2 && e2.txt) + ')');
  conf(e2 && e2.cabe && e2.h >= 44 && !e2.lado, 'o texto cabe no botão, que mantém a altura, sem rolar para o lado (' + JSON.stringify(e2) + ')');
  await foto(p, '2-espera-5', '.en-caixa');
  const antes = await p.evaluate(() => window._chamou);
  await p.fill('#en-senha', 'senha1234'); await p.evaluate(() => { const f = document.querySelector('[data-form="en-entrar"]'); f.requestSubmit(); }); await esp(p, 600);
  conf(await p.evaluate(() => !S.user) && await p.evaluate(() => window._chamou) === antes, 'na espera, nem a senha certa entra: o app nem pergunta ao Firebase');
  await p.fill('#en-login', 'outra.pessoa'); await esp(p, 200); e = await est(p);
  conf(e && !e.off && e.txt === 'Entrar', 'outro login no mesmo aparelho não fica preso (' + (e && e.txt) + ')');
  conf(e && e.msg === '', 'com outro login, a mensagem da espera também sai (revisor) (' + (e && e.msg) + ')');
  for (const x of ['Joana.Silva ', 'joana silva', 'joana.silva!', 'jóana.silva']) { await p.fill('#en-login', x); await esp(p, 150); e = await est(p); conf(e && e.off, 'o mesmo login escrito de outro jeito continua preso: "' + x + '" (revisor)'); }
  await p.fill('#en-login', 'joana.silva'); await esp(p, 200);
  await p.click('[data-act="en-esqueci"]'); await esp(p, 400);
  conf(!!(await p.$('[data-form="en-recup"]')), 'o Esqueci a senha abre durante a espera');
  await p.keyboard.press('Escape'); await esp(p, 400);
  e = await est(p); conf(e && e.off && /espere para tentar de novo/.test(e.msg), 'ao voltar do Esqueci a senha, o botão continua apagado e a mensagem volta (revisor) (' + (e && e.msg) + ')');
  await p.reload(); await esp(p, 900); e = await est(p);
  conf(e && e.off && /Tente de novo/.test(e.txt), 'recarregar a página não tira a espera (' + (e && e.txt) + ')');

  console.log('— a espera cresce: 15 e depois 60 minutos');
  await passa(p); await esp(p, 1300); e = await est(p);
  conf(e && !e.off && e.txt === 'Entrar' && e.msg === '', 'acabou a espera: o botão volta sozinho e a mensagem some');
  for (let i = 0; i < 4; i++) await tenta(p, 'joana.silva', 'errada-b' + i);
  e = await est(p); conf(e && /Mais 1 erro e a entrada espera 15 minutos/.test(e.msg), 'depois da 1ª espera, 5 tentativas de novo; o aviso já diz 15 minutos (' + (e && e.msg) + ')');
  await tenta(p, 'joana.silva', 'errada-b4'); e = await est(p);
  conf(e && e.off && /^Tente de novo em 1[45]:\d\d$/.test(e.txt) && /espere 15 minutos/.test(e.msg), 'segundo limite: 15 minutos (' + (e && e.txt) + ')');
  await passa(p); await esp(p, 1300);
  for (let i = 0; i < 5; i++) await tenta(p, 'joana.silva', 'errada-c' + i);
  e = await est(p); conf(e && /^Tente de novo em (59|60):\d\d$/.test(e.txt) && /espere 60 minutos/.test(e.msg), 'terceiro limite: 60 minutos (' + (e && e.txt) + ')');
  await foto(p, '3-espera-60', '.en-caixa');
  await passa(p); await esp(p, 1300);
  for (let i = 0; i < 5; i++) await tenta(p, 'joana.silva', 'errada-d' + i);
  e = await est(p); conf(e && /^Tente de novo em (59|60):\d\d$/.test(e.txt), 'daí em diante fica em 60 minutos (' + (e && e.txt) + ')');
  const rel = await p.evaluate(() => { const k = 'cw-en-tent', o = JSON.parse(Store.get(k) || '{}'); o['joana.silva'].ate = Date.now() + 10 * 3600000; Store.set(k, JSON.stringify(o)); return enEspera('joana.silva'); });
  conf(rel <= 3600000, 'relógio do aparelho mudado: a espera não passa de 60 minutos (' + Math.round(rel / 60000) + ' min)');
  const r5 = await p.evaluate(() => { const k = 'cw-en-tent', o = JSON.parse(Store.get(k) || '{}'); o['joana.silva'].nivel = 1; o['joana.silva'].ate = Date.now() + 86400000; Store.set(k, JSON.stringify(o)); return enEspera('joana.silva'); });
  conf(r5 <= 5 * 60000, 'no 1º nível, com a hora guardada um dia à frente, a espera é de no máximo 5 minutos (revisor) (' + Math.round(r5 / 60000) + ' min)');
  await p.reload(); await esp(p, 900); const t1 = (await est(p)).txt; await esp(p, 2200); const t2 = (await est(p)).txt;
  conf(/Tente de novo em [45]:\d\d/.test(t1) && t1 !== t2, 'e o tempo volta a andar, em vez de ficar parado (revisor) (' + t1 + ' → ' + t2 + ')');
  await p.evaluate(() => { const k = 'cw-en-tent', o = JSON.parse(Store.get(k) || '{}'); o['joana.silva'].nivel = 3; Store.set(k, JSON.stringify(o)); });

  console.log('— o que não conta como senha errada');
  await passa(p); await esp(p, 1300);
  await p.evaluate(() => { window._s1 = Data.auth.signIn; Data.auth.signIn = () => { const x = new Error('x'); x.code = 'auth/network-request-failed'; return Promise.reject(x); }; });
  for (let i = 0; i < 6; i++) await tenta(p, 'joana.silva', 'qualquer');
  e = await est(p); conf(e && !e.off && /Sem conexão/.test(e.msg), 'sem internet não conta (6 vezes sem conexão e o botão segue normal)');
  await p.evaluate(() => { Data.auth.signIn = () => { const x = new Error('x'); x.code = 'auth/too-many-requests'; return Promise.reject(x); }; });
  await tenta(p, 'joana.silva', 'qualquer'); e = await est(p);
  conf(e && !e.off && /Muitas tentativas. Aguarde alguns minutos/.test(e.msg), 'o bloqueio do próprio Firebase continua com a mensagem dele e não soma (' + (e && e.msg) + ')');
  await p.evaluate(() => { Data.auth.signIn = () => { const x = new Error('x'); x.code = 'auth/invalid-email'; return Promise.reject(x); }; });
  for (let i = 0; i < 6; i++) await tenta(p, 'joana@', 'qualquer');
  e = await est(p); conf(e && !e.off, 'e-mail mal escrito não conta como senha errada (revisor)');
  await p.evaluate(() => { Data.auth.signIn = window._s1; });

  console.log('— acertar a senha: entra, zera e avisa');
  await tenta(p, 'joana.silva', 'errada-e1'); await tenta(p, 'joana.silva', 'errada-e2');
  await tenta(p, 'joana.silva', 'senha1234'); await esp(p, 1200);
  conf(await p.evaluate(() => !!S.user), 'com a senha certa (fora da espera) entra');
  const av = await p.evaluate(() => [...document.querySelectorAll('#avisos .av')].map(a => a.textContent.trim()));
  conf(av.some(a => /^Houve 22 senhas erradas na sua conta neste aparelho desde a última entrada\. Se não foi você, troque a senha em Meu perfil\./.test(a)), 'aviso ao entrar: houve 22 senhas erradas (' + av.join(' | ') + ')');
  await foto(p, '4-aviso-entrou');
  conf(await p.evaluate(() => !enTentDe('joana.silva')), 'a conta do login zera depois de entrar');
  await p.evaluate(async () => { await Data.auth.signOut(); document.getElementById('avisos').innerHTML = ''; }); await esp(p, 700);
  await tenta(p, 'joana.silva', 'senha1234'); await esp(p, 1200);
  const av2 = await p.evaluate(() => [...document.querySelectorAll('#avisos .av')].filter(a => /senhas? errada/.test(a.textContent)).length);
  conf(await p.evaluate(() => !!S.user) && av2 === 0, 'entrar de novo sem erro não mostra aviso');
  conf(!er.length, 'nenhum erro de JavaScript (' + er.slice(0, 2).join(' | ') + ')');
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
