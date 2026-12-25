/* Mostra o que pesou em cada trecho sem folga do processador: const fim = await perfilar(cdp); ...ação...; await fim(400) (ms mínimos). */
export async function perfilar(cdp) {
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 400 }); await cdp.send('Profiler.start');
  return async (min = 200, q1 = 9, q2 = 26) => {
    const { profile } = await cdp.send('Profiler.stop'), byId = new Map(profile.nodes.map((n) => [n.id, n])), pai = new Map(); for (const n of profile.nodes) for (const c of n.children || []) pai.set(c, n.id);
    let g = null; const gs = [], nm = (n) => n.callFrame.functionName + ':' + n.callFrame.lineNumber + ':' + n.callFrame.columnNumber;
    profile.samples.forEach((s, i) => { const d = profile.timeDeltas[i] / 1000, n0 = byId.get(s); if (n0.callFrame.functionName === '(idle)') { g = null; return; } if (!g) gs.push(g = { ms: 0, m: new Map(), t: new Map() }); g.ms += d; g.m.set(nm(n0), (g.m.get(nm(n0)) || 0) + d); const vis = new Set(); let n = n0; while (n) { const k = nm(n); if (!vis.has(k)) { vis.add(k); g.t.set(k, (g.t.get(k) || 0) + d); } n = byId.get(pai.get(n.id)); } });
    const o = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, b]) => b.toFixed(0) + ' ' + a).join(' | '); for (const x of gs.filter((y) => y.ms > min)) console.log('PERFIL', x.ms.toFixed(0), 'PROPRIO', o(x.m, q1), '\nPERFIL      TOTAL', o(x.t, q2));
  };
}
