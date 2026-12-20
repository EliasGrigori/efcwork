/* Dados SÓ DE TESTE para a Mosca na Cwork (ITENS 1009 em diante): talhões TST-0x, armadilhas AR-0x, números de teste.
   Datas contadas a partir de hoje (o teste não envelhece). Roda dentro do Cwork em ?demo=1. */
window.mmSemear = async function () {
  const num = v => { v = v < 0 ? -2 * v - 1 : 2 * v; let o = ''; while (v >= 0x20) { o += String.fromCharCode((0x20 | (v % 32)) + 63); v = Math.floor(v / 32); } return o + String.fromCharCode(v + 63); };
  const cod = anel => { let s = '', a0 = 0, o0 = 0; anel.forEach(p => { const a = Math.round(p[0] * 1e6), o = Math.round(p[1] * 1e6); s += num(a - a0) + num(o - o0); a0 = a; o0 = o; }); return s; };
  const qd = (la, lo) => cod([[la, lo], [la, lo + 0.004], [la - 0.004, lo + 0.004], [la - 0.004, lo]]);
  const H = hojeISO(), d = n => addDias(H, -n), dentro = (la, lo) => [la - 0.002, lo + 0.002];
  const T = [['T1', 'TST-01', 'MAMÃO', -4.900, -37.900], ['T2', 'TST-02', 'MAMÃO', -4.900, -37.890], ['T3', 'TST-03', 'ACEROLA', -4.910, -37.900], ['T4', 'TST-04', 'GOIABA', -4.910, -37.890]];
  for (const t of T) await Data.col('sv2_talhoes').set(t[0], { codigo: t[1], cultura: t[2], ativo: true, geo: qd(t[3], t[4]) });
  await Data.col('mon_config').set('geral', { limiteDias: 7, madLimites: { 'MAMÃO': { c: 2, d: 4 }, 'ACEROLA': { c: 3, d: 6 } } });
  const F = [['fa1', 'AR-01', 'McPhail', dentro(-4.900, -37.900)], ['fa2', 'AR-02', 'Jackson', [-4.9025, -37.8975]], ['fa3', 'AR-03', 'McPhail', dentro(-4.900, -37.890)],
    ['fa4', 'AR-04', 'McPhail', dentro(-4.910, -37.900)], ['fa5', 'AR-05', 'Jackson', dentro(-4.910, -37.890)], ['fa6', 'AR-06', 'McPhail', [-4.950, -37.950]]];
  for (const f of F) await Data.col('mon_fixos').set(f[0], { nome: f[1], tipo: 'Armadilha', modelo: f[2], pos: f[3] });
  await Data.col('mon_fixos').set('fp1', { nome: 'PL-01', tipo: 'Pluviômetro', pos: dentro(-4.900, -37.900) });
  const L = [['m1', 'fa1', 14, 10, null, null], ['m2', 'fa1', 7, 21, 7, 3], ['m3', 'fa2', 10, 5, null, null], ['m4', 'fa2', 3, 35, 7, 5],
    ['m5', 'fa3', 9, 3, null, null], ['m6', 'fa3', 2, 7, 7, 1], ['m7', 'fa4', 20, 2, null, null], ['m8', 'fa4', 12, 40, 8, 5],
    ['m9', 'fa5', 8, 1, null, null], ['m10', 'fa5', 1, 14, 7, 2], ['m11', 'fa6', 1, 4, null, null]];
  for (const m of L) await Data.col('mon_moscas').set(m[0], { fixoId: m[1], data: d(m[2]), moscas: m[3], dias: m[4], mad: m[5], autor: { uid: 'u1', nome: 'Pessoa Teste' }, criado: new Date().toISOString() });
  return true;
};
