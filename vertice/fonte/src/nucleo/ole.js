/* Vértice Docs v0.6.248 — a "pasta" OLE (o pacote antigo da Microsoft): escrever. Ler mora em planilha/xlsx/xls.js (lerOle).
   É dentro dela que o Office guarda um arquivo com senha. gravarOle({ nome: bytes | { ...pasta } }) → bytes. */
const LIVRE = 0xffffffff, FIM = 0xfffffffe, NAFAT = 0xfffffffd, NADIF = 0xfffffffc, T = 512, MINI = 64, CORTE = 4096;
/* a ordem dos irmãos na pasta OLE: primeiro o nome mais curto, depois a letra */
const antes = (a, b) => a.length - b.length || (a.toUpperCase() < b.toUpperCase() ? -1 : 1);

export function gravarOle(arvore) {
  const ent = [{ nome: 'Root Entry', tipo: 5, e: -1, d: -1, f: -1, cor: 1 }];
  const pasta = (o) => {
    const ids = Object.keys(o).sort(antes).map((nome) => { const v = o[nome], b = v instanceof Uint8Array, id = ent.length; ent.push({ nome, tipo: b ? 2 : 1, e: -1, d: -1, f: -1, cor: 1, bytes: b ? v : null, pasta: b ? null : v }); return id; });
    /* os irmãos numa árvore equilibrada; a última fileira, quando incompleta, fica vermelha */
    const fundo = Math.floor(Math.log2(ids.length + 1)) === Math.log2(ids.length + 1) ? 99 : Math.floor(Math.log2(ids.length));
    const monta = (i, j, n) => { if (i > j) return -1; const m = (i + j) >> 1, x = ent[ids[m]]; x.e = monta(i, m - 1, n + 1); x.d = monta(m + 1, j, n + 1); x.cor = n === fundo ? 0 : 1; return ids[m]; };
    const r = monta(0, ids.length - 1, 0); for (const id of ids) if (ent[id].pasta) ent[id].f = pasta(ent[id].pasta); return r;
  };
  ent[0].f = pasta(arvore);
  const setores = [], fat = []; /* cada item: bytes de 512 */
  const por = (b) => { const n = Math.ceil(b.length / T), i0 = setores.length; if (!n) return FIM; for (let i = 0; i < n; i++) { const s = new Uint8Array(T); s.set(b.subarray(i * T, (i + 1) * T)); setores.push(s); fat.push(i === n - 1 ? FIM : i0 + i + 1); } return i0; };
  /* partes pequenas (menos de 4 KB) vão juntas no fluxo pequeno, em pedaços de 64 bytes */
  const peqs = ent.filter((x) => x.bytes && x.bytes.length < CORTE), tot = peqs.reduce((s, x) => s + Math.ceil(x.bytes.length / MINI), 0), mini = new Uint8Array(tot * MINI), mfat = []; let k = 0;
  for (const x of peqs) { const n = Math.ceil(x.bytes.length / MINI); x.s = n ? k : FIM; mini.set(x.bytes, k * MINI); for (let i = 0; i < n; i++) mfat.push(i === n - 1 ? FIM : k + i + 1); k += n; }
  for (const x of ent) if (x.bytes && x.bytes.length >= CORTE) x.s = por(x.bytes);
  ent[0].s = por(mini); ent[0].tam = mini.length;
  const lista = (l, cheio = LIVRE) => { const n = Math.ceil((l.length * 4) / T) * T, b = new Uint8Array(n), v = new DataView(b.buffer); for (let i = 0; i < n / 4; i++) v.setUint32(i * 4, i < l.length ? l[i] >>> 0 : cheio, true); return b; };
  const sMini = por(lista(mfat)), nMini = Math.ceil((mfat.length * 4) / T);
  while (ent.length % 4) ent.push(null); const dir = new Uint8Array(ent.length * 128), dv = new DataView(dir.buffer);
  ent.forEach((x, i) => {
    const p = i * 128; for (const q of [68, 72, 76]) dv.setUint32(p + q, LIVRE, true); if (!x) return;
    for (let j = 0; j < x.nome.length; j++) dv.setUint16(p + j * 2, x.nome.charCodeAt(j), true); dv.setUint16(p + 64, x.nome.length * 2 + 2, true); dir[p + 66] = x.tipo; dir[p + 67] = x.cor;
    dv.setInt32(p + 68, x.e, true); dv.setInt32(p + 72, x.d, true); dv.setInt32(p + 76, x.f, true); dv.setUint32(p + 116, x.tipo === 1 ? 0 : x.s, true); dv.setUint32(p + 120, x.tipo === 1 ? 0 : x.tipo === 5 ? x.tam : x.bytes.length, true);
  });
  const sDir = por(dir);
  /* a tabela dos setores (FAT) conta a si mesma; passando de 109 setores dela, a lista continua em setores próprios (DIFAT) */
  let nF = 0, nD = 0; for (;;) { const f = Math.ceil((setores.length + nF + nD) / 128), d = f > 109 ? Math.ceil((f - 109) / 127) : 0; if (f === nF && d === nD) break; nF = f; nD = d; }
  const sF = setores.length, sD = sF + nF; for (let i = 0; i < nF; i++) fat.push(NAFAT); for (let i = 0; i < nD; i++) fat.push(NADIF);
  const bf = lista(fat); for (let i = 0; i < nF; i++) setores.push(bf.subarray(i * T, (i + 1) * T));
  for (let i = 0; i < nD; i++) { const l = []; for (let j = 0; j < 127; j++) { const q = 109 + i * 127 + j; l.push(q < nF ? sF + q : LIVRE); } l.push(i === nD - 1 ? FIM : sD + i + 1); setores.push(lista(l)); }
  const out = new Uint8Array((setores.length + 1) * T), h = new DataView(out.buffer); out.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  h.setUint16(24, 0x3e, true); h.setUint16(26, 3, true); h.setUint16(28, 0xfffe, true); h.setUint16(30, 9, true); h.setUint16(32, 6, true); h.setUint32(44, nF, true); h.setUint32(48, sDir, true); h.setUint32(56, CORTE, true); h.setUint32(60, mfat.length ? sMini : FIM, true); h.setUint32(64, nMini, true); h.setUint32(68, nD ? sD : FIM, true); h.setUint32(72, nD, true);
  for (let i = 0; i < 109; i++) h.setUint32(76 + i * 4, i < nF ? sF + i : LIVRE, true); setores.forEach((s, i) => out.set(s, (i + 1) * T)); return out;
}
