/* Uso: cd <pasta com firebase@13.4.0 instalado> && node prova_sdk_v0685.js <projeto/src/base.js>.
   Prova com o SDK do Firebase 13.4.0 (compat, o mesmo do Cwork), sem internet: a gravação fica no aparelho e a leitura do
   próprio aparelho mostra onde ela caiu. Usa a função fbCampos copiada do base.js da v0.6.85. */
const firebase = require('firebase/compat/app'); require('firebase/compat/firestore');
const fs = require('fs');
const base = fs.readFileSync(process.argv[2], 'utf8');
const DB_SEP = '\u001f', dbCampo = (...p) => p.map(String).join(DB_SEP);
const linha = base.split('\n').find(l => l.indexOf('const fbCampos = ') >= 0); if (!linha) { console.log('FALHA: fbCampos não achado'); process.exit(1); }
eval(linha.trim().replace(/^const /, 'global.'));
let ok = 0, falha = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falha++; console.log('  FALHA  ' + m); } };
(async () => {
  const app = firebase.initializeApp({ projectId: 'prova-local', apiKey: 'x', appId: 'x' });
  const db = firebase.firestore(); await db.disableNetwork();
  const ref = db.collection('sv2_rodizio').doc('r1');
  ref.set({ nome: 'Solo', progs: { '2026-S2': { 'TX01': { data: 'a' } } } });
  const cod = 'JD0823522 (1.0)', s = 'LOTE/7|A:B~1';
  ref.update(...fbCampos({ [dbCampo('progs', '2026-S2', cod)]: { data: '2026-12-15' }, 'atualizadoEm': 'x' }));
  const b = db.batch(); b.update(ref, ...fbCampos({ [dbCampo('liberadas', '2026-S2', s, 'aprovadoPor')]: 'Joana' })); b.commit();
  ref.update(...fbCampos({ 'nome': 'Solo 2026' })); /* sem pedaços: o objeto, como sempre */
  const d = (await ref.get({ source: 'cache' })).data();
  conf(d.progs['2026-S2'][cod] && d.progs['2026-S2'][cod].data === '2026-12-15', 'progs › 2026-S2 › "' + cod + '" gravado com a chave inteira');
  conf(d.progs['2026-S2'].TX01 && d.progs['2026-S2'].TX01.data === 'a', 'a área que já estava no período continua lá');
  conf(!d.progs['2026-S2']['JD0823522 (1'], 'nada caiu em "JD0823522 (1" (o ponto não partiu o caminho)');
  conf(d.liberadas['2026-S2'][s].aprovadoPor === 'Joana', 'lote: liberadas › 2026-S2 › "' + s + '" › aprovadoPor');
  conf(d.atualizadoEm === 'x' && d.nome === 'Solo 2026', 'campos comuns continuam iguais');
  let antes = ''; try { ref.update({ ['progs.2026-S2.' + s]: 1 }); } catch (e) { antes = String(e.message || e); }
  conf(/Invalid field path|Function DocumentReference.update/.test(antes), 'o jeito antigo (texto com ponto) com barra é recusado pelo próprio Firebase: ' + antes.slice(0, 90));
  console.log('\n' + ok + ' ok, ' + falha + ' falha(s)'); await app.delete(); process.exit(falha ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
