/* ===== fotonv.js ===== */
/* Monitoramento · fotonv.js — v0.7.6 · fotos em registro próprio (Etapa 8b do PLANO-MONITORAMENTO-NO-CWORK). Prefixo: Fv.
   Decidido por questionário em 02/12/2026 03:2x (todas as recomendadas):
   - visitas e anotações: cada foto vira um registro próprio na nuvem (mon_fotos); a visita e a anotação levam só os números
     (fotoIds) e quantas são (nf). Assim a visita não passa mais do limite de 1 MB do Firestore ("Fotos demais");
   - a foto só vem da nuvem quando alguém toca o ponto (abrir o app não baixa foto nenhuma);
   - as últimas 300 fotos vistas ficam guardadas no celular (abrem sem internet); as mais antigas saem sozinhas;
   - a foto da praga continua dentro do cadastro da praga (uma só e pequena).
   Só vale dentro do Cwork novo (Mon.nuvem). Na demonstração e fora do Cwork, as fotos continuam dentro da visita, como antes.
   O número de cada foto nasce da visita (ou anotação), do ponto e da posição: mandar de novo sobrescreve, não duplica. */
const Fv = (function () {
  const COL = 'fotos';
  const DONOS = { visitas: 'visita', notas: 'nota' };
  const ehFoto = x => typeof x === 'string' && /^data:image\//.test(x);
  const copia = o => JSON.parse(JSON.stringify(o));
  /* ---- separar: a visita (ou anotação) sem as fotos dentro + um registro por foto ---- */
  function separa(id, col, doc) {
    const d = copia(doc || {}), fotos = [], de = DONOS[col];
    const regs = (lista, base, extra, de0) => lista.map((img, k) => { const n = (de0 || 0) + k, fid = base + '-f' + n; /* revisor F: continua depois das que já existiam */ fotos.push({ id: fid, doc: Object.assign({ de: de, donoId: id, n: n, img: img, areaId: d.areaId || null, dia: d.data || null }, extra) }); return fid; });
    if (col === 'visitas') {
      d.pontos = (d.pontos || []).map(p => {
        const f = (p.fotos || []).filter(ehFoto); if (!f.length) return p;
        const ids = (p.fotoIds || []).concat(regs(f, id + '-p' + p.i, { ponto: p.i }, (p.fotoIds || []).length));
        return Object.assign({}, p, { fotos: [], fotoIds: ids, nf: ids.length });
      });
    } else if (col === 'notas') {
      const f = (d.fotos || []).filter(ehFoto);
      if (f.length) { d.fotoIds = (d.fotoIds || []).concat(regs(f, id, {}, (d.fotoIds || []).length)); d.nf = d.fotoIds.length; d.fotos = []; }
    }
    return { doc: d, fotos: fotos };
  }
  const temDentro = (col, doc) => !!DONOS[col] && /"data:image\//.test(JSON.stringify(doc || {}));
  /* ---- guardar na caixa: primeiro as fotos, depois a visita (quem abre a visita já acha as fotos) ----
     Se uma foto não couber no celular, rejeita (quem chamou mantém a visita aberta). Fora da nuvem, a caixa de sempre. */
  async function guardar(id, col, doc, rot) {
    if (!Mon.nuvem || !temDentro(col, doc)) return SAIDA.guardar(id, col, doc, rot);
    const s = separa(id, col, doc);
    if (s.fotos.some(f => String(f.doc.img).length >= api.IMG_MAX)) throw Object.assign(new Error('Uma foto passou do tamanho que a nuvem aceita. Tire a foto de novo.'), { code: 'grande' }); /* revisor I: a regra recusa a partir de 900 mil */
    const vao = []; for (const f of s.fotos) vao.push((await SAIDA.guardar(f.id, COL, f.doc, 'Foto · ' + (rot || col))).enviada);
    return SAIDA.guardar(id, col, s.doc, rot, Promise.all(vao)); /* revisor A: a visita só sai depois das fotos */
  }
  /* a visita da v0.7.2 que ficou esperando na caixa com as fotos dentro (às vezes "grande"): separa e manda de novo */
  async function migraCaixa() {
    if (!Mon.nuvem || !SAIDA) return 0; let l = []; try { l = await SAIDA.lista(); } catch (e) { return 0; }
    let n = 0; for (const x of l) { if (!temDentro(x.col, x.doc)) continue; try { await guardar(x.id, x.col, x.doc, x.rot); n++; } catch (e) {} }
    return n;
  }
  /* ---- as fotos já vistas, guardadas no celular (as últimas MAX) ---- */
  const api = { MAX: 300, IMG_MAX: 890000, PRAZO: 15000 };
  let banco; const bd = () => (banco !== undefined ? banco : (banco = Dados.guardaIDB('monitoramento-fotos-vistas' + SUF_LOCAL) || null));
  let fila = Promise.resolve(); const emOrdem = f => (fila = fila.then(f, f)); /* a lista da ordem é gravada uma de cada vez */
  const mem = {}, indo = {}, memOrd = [];
  const lembra = (id, img) => { if (!mem[id]) { memOrd.push(id); while (memOrd.length > api.MAX) delete mem[memOrd.shift()]; } mem[id] = img; return img; }; /* revisor H: a memória da sessão também guarda só as últimas */
  function guarda(id, img, jaTem) {
    const g = bd(); if (!g) return Promise.resolve();
    return emOrdem(async () => {
      if (!jaTem && (await g.gravar('f:' + id, img)) == null) return; /* não coube: fica só nesta sessão */
      const o = ((await g.ler('ordem')) || []).filter(x => x !== id); o.push(id);
      while (o.length > api.MAX) { const v = o.shift(); await g.apagar('f:' + v); delete mem[v]; }
      await g.gravar('ordem', o);
    });
  }
  /* a foto que já está guardada no celular, sem ir à nuvem (null se não está) */
  api.guardada = id => { const g = bd(); return g ? g.ler('f:' + id).then(v => (ehFoto(v) ? v : null), () => null) : Promise.resolve(null); };
  /* a que esta sessão já tem na memória (para mostrar na hora, sem piscar) */
  api.naMemoria = id => mem[id] || null;
  /* a foto: memória › caixa do celular (ainda não subiu) › guardada no celular › nuvem. Devolve { img } ou { erro } */
  api.foto = function (id) {
    if (mem[id]) return Promise.resolve({ img: mem[id] });
    if (indo[id]) return indo[id];
    const vem = (async () => {
      try { const x = SAIDA && SAIDA.pegar ? await SAIDA.pegar(id) : null; if (x && x.doc && ehFoto(x.doc.img)) return { img: lembra(id, x.doc.img) }; } catch (e) {}
      const g = await api.guardada(id); if (g) { lembra(id, g); guarda(id, g, true); return { img: g }; } /* vista de novo: vai para o fim da fila */
      if (!Mon.nuvem) return { erro: 'sem-nuvem' };
      try {
        const d = await Promise.race([DB.col(COL).get(id), new Promise((ok, nao) => setTimeout(() => nao(Object.assign(new Error('demorou'), { code: 'demorou' })), api.PRAZO))]); /* revisor E */
        if (!d || !ehFoto(d.img)) return { erro: 'nao-chegou' };
        lembra(id, d.img); guarda(id, d.img); return { img: d.img };
      } catch (e) { return { erro: String((e && e.code) || 'erro') }; }
    })();
    indo[id] = vem; vem.then(() => { delete indo[id]; }); return vem;
  };
  /* o texto de quando a foto não veio */
  api.motivo = e => (e === 'permission-denied' ? 'A nuvem recusou a foto. Ela abre quando o acesso for liberado no Firebase'
    : e === 'nao-chegou' ? 'A foto ainda não chegou à nuvem. Toque no ponto de novo daqui a pouco'
    : e === 'sem-nuvem' ? 'Esta foto fica na nuvem do Cwork: abra o Monitoramento dentro do Cwork para ver'
    : e === 'sem-acesso' || e === 'outra-pessoa' ? 'Sem acesso ao Monitoramento nesta conta para ver a foto'
    : e === 'unavailable' || e === 'demorou' || e === 'erro' ? 'Sem internet: a foto abre quando houver sinal'
    : 'A foto não abriu (' + e + '). Toque no ponto de novo'); /* revisor C: cada motivo com o seu texto */
  return Object.assign(api, { COL, separa, guardar, migraCaixa, temDentro });
})();

