/* ===== dados.js ===== */
/* Monitoramento · dados.js — camada de dados no mesmo formato do EFCwork: col(nome).watch/add/set/update/get/all/remove.
   Duas pontas com a mesma cara: LOCAL (demonstração e testes; guarda no aparelho) e FIRESTORE (recebe o `fdb` do app).
   Coleções ganham o prefixo "mon_" (sem tocar nas coleções do EFCwork). Prefixo do módulo: Dados.
   Fila de envio: toda gravação entra na fila e sai quando a nuvem confirma. Sem sinal, o Firestore guarda no aparelho
   e a confirmação só chega depois; no modo local o botão "sem sinal" faz o mesmo (segura as confirmações). */
const Dados = (function () {
  const PREFIXO = 'mon_';
  const COLECOES = ['pragas', 'pivos', 'talhoes', 'visitas', 'notas', 'fixos', 'estruturas', 'config', 'historico', 'aplicacoes', 'chuva', 'moscas']; /* v0.7.30 · ITENS 930 e 931: aplicações no talhão e chuva do pluviômetro */ /* v0.6.14: historico = registro das mudanças nos parâmetros das pragas (só recebe registros novos) */ /* v0.6.7: estruturas = contorno da fazenda (id "fazenda") e sede, galpão, poço... */
  /* C2: o talhão é o cadastro oficial do EFCwork (sv2_talhoes), sem o prefixo mon_. As áreas do mapa saem dele. */
  const NA_NUVEM = { talhoes: 'sv2_talhoes' };
  /* v0.7.5 · fotos em registro próprio: só dentro do Cwork novo (nuvem). Fica FORA de COLECOES de propósito: o app escuta todas
     as COLECOES ao abrir, e as fotos nunca são baixadas todas (cada uma vem quando alguém toca o ponto). */
  const SO_NA_NUVEM = ['fotos'];
  /* v0.6.24 · ITEM 453: nome do banco do aparelho no modo sem login. NUNCA MUDAR: um nome novo abre um banco vazio e o antigo
     fica sem ninguém ler. É o mesmo nos dois endereços (/Monitoramento/ e /efcwork/monitoramento/, mesmo site: ITEM 486).
     Se um dia precisar mudar, migrar antes (abrir o antigo e copiar tudo) e aceitar o nome antigo nas cópias. */
  const BANCO_LOCAL = 'monitoramento-demo-v6';
  /* v0.7.0 · dentro do Cwork, o aparelho guarda do talhão só o desenho (geo*, pivoGeo); todo o resto é do cadastro do Cwork
     (Coletas › Cadastros) e só muda lá. Revisor 5: lista fechada do que fica no aparelho, em vez de uma lista do que não fica. */
  const DO_APARELHO = k => k === 'pivoGeo' || /^geo/.test(k);
  const NO_CWORK_NOVO = 'Talhão novo se cadastra no Cwork, em Coletas › Cadastros';
  const NO_CWORK_CAD = 'Código, hectares, cultura e situação do talhão mudam no Cwork, em Coletas › Cadastros';
  let n = 0; const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 6);
  const limpa = o => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));

  function criar(op) {
    op = op || {};
    const fdb = op.fdb || null, serverTs = op.serverTimestamp || (() => new Date().toISOString());
    const guarda = op.guarda || { ler: () => Promise.resolve(null), gravar: () => Promise.resolve() }; /* persistência do modo local */
    const mem = {}, obs = {}, fila = [], filaObs = [];
    let online = true, seguradas = [], aoMudar = null; /* v0.6.24: avisa quando algo é gravado (o celular deixa de estar "como novo") */
    const mudou = nome => { if (aoMudar) try { aoMudar(nome); } catch (e) {} };
    const avisaFila = () => filaObs.slice().forEach(f => f(fila.slice()));
    /* v0.6.4 · o item da fila leva o que foi gravado (op, coleção, id, documento), para entrar na cópia de segurança */
    const entra = (t, p, conteudo) => {
      const it = { id: uid(), t: t, d: new Date().toISOString() }; if (conteudo) it.carga = conteudo; fila.push(it); avisaFila();
      const sai = () => { const i = fila.indexOf(it); if (i >= 0) { fila.splice(i, 1); avisaFila(); } };
      return p.then(r => { sai(); return r; }, e => { sai(); throw e; });
    };
    /* v0.6.4 · revisor D: o que foi apagado sai da cópia (a gravação ainda na fila não deve voltar ao abrir uma cópia) */
    const tiraCarga = (col, id) => fila.forEach(it => { if (it.carga && it.carga.col === col && it.carga.id === id) delete it.carga; });
    /* modo local: sem sinal segura a confirmação; com sinal, libera */
    const confirma = () => new Promise(res => { if (online) res(); else seguradas.push(res); });
    const carga = {};
    const carrega = nome => carga[nome] || (carga[nome] = guarda.ler(PREFIXO + nome).then(a => { mem[nome] = Array.isArray(a) ? a : []; }));
    const avisa = nome => (obs[nome] || []).slice().forEach(w => w(mem[nome].slice()));
    const salva = nome => guarda.gravar(PREFIXO + nome, mem[nome]);

    /* v0.7.0 · a Ligação: dentro do Cwork os talhões vêm do cadastro do Cwork pela porta (só leitura). O aparelho guarda,
       por talhão, só o que é do Monitoramento (desenho, ruas, prazo...); o cadastro sempre vence. Talhão novo, apagar e mudar
       código, hectares, cultura ou situação recusam: isso é no Cwork. */
    const ponte = op.ponte || null; let talPonte = null;
    const nuvem = op.nuvem || null; /* v0.7.2: a porta do Cwork com 'nuvem' (lê e grava mon_*) */
    function ponteTalhoes(base) {
      let rem = null, off = null; const ov = {}, obsP = []; /* ov: o que está no aparelho, por id (atualizado na hora, sem esperar o watch: revisor 9) */
      const tira = o => { const x = {}; Object.keys(o || {}).forEach(k => { if (DO_APARELHO(k)) x[k] = o[k]; }); return x; }; /* revisor 5: lista fechada (só o desenho) */
      /* v0.7.7 · o desenho na nuvem (questionário de 03/12 14:4x): com a porta do Cwork v0.6.73 ('desenho'), o desenho vai para o
         próprio cadastro do talhão (sv2_talhoes), só pelo Líder ou o Administrador, e vale em todos os aparelhos. O aparelho guarda
         só o que ainda não subiu: mt[id].sobe (esperando a nuvem; erro = o motivo da última recusa) ou o desenho antigo, de antes
         desta versão, que o Líder escolhe se sobe (mt[id].fica = escolheu deixar só neste celular). */
      const dz = (() => { try { return ponte && typeof ponte.desenho === 'function' && Array.prototype.indexOf.call(ponte.recursos || [], 'desenho') >= 0 ? ponte : null; } catch (e) { return null; } })();
      const podeDes = !!(dz && op.podeDesenhar), mt = {}, ver = {}, indo = {}, deNovo = {};
      const semDes = r => { const x = {}; Object.keys(r || {}).forEach(k => { if (!DO_APARELHO(k)) x[k] = r[k]; }); return x; };
      /* o que o aparelho mostra: o que espera subir; o antigo onde a nuvem não tem desenho; e, para o Líder, o antigo ainda não escolhido */
      /* revisor I1: registro do aparelho sem contorno não esconde o da nuvem · revisor I4: quem deixou de poder desenhar vê a nuvem */
      const usaLocal = r => { const x = ov[r.id]; if (!x) return false; if (!dz) return true; if (!x.geo) return false; if (!r.geo) return true; if (!podeDes) return false; const m = mt[r.id] || {}; return !!m.sobe || !m.fica; };
      const junta = () => (rem || []).map(r => (usaLocal(r) ? Object.assign(dz ? semDes(r) : Object.assign({}, r), tira(ov[r.id]), { id: r.id, doCwork: true }) : Object.assign({}, r, { id: r.id, doCwork: true })));
      const avisaP = () => { if (rem) obsP.slice().forEach(w => { try { w(junta()); } catch (e) { console.error('talhoes', e); } }); };
      const avisaD = () => { if (op.aoDesenho) try { op.aoDesenho(); } catch (e) {} };
      let leuOk; const leu = new Promise(r => { leuOk = r; }); /* o que o aparelho guardava já foi lido (a nuvem pode chegar antes) */
      base.watch(l => { Object.keys(ov).forEach(k => { delete ov[k]; delete mt[k]; }); (l || []).forEach(x => { ov[x.id] = tira(x); mt[x.id] = { sobe: x._sobe === true, erro: x._erro || '', fica: x._fica === true, forca: x._forca === true }; }); leuOk(); avisaP(); avisaD(); });
      let chegouOk; const chegou = new Promise(r => { chegouOk = r; }); /* revisor I6: os talhões vieram de verdade do Cwork (não o prazo de 8 s) */
      const pronto = new Promise(res => {
        /* revisor 2: nada que dê errado aqui pode voltar para o Cwork (ele pararia de mandar os talhões) */
        const recebe = l => { try { rem = JSON.parse(JSON.stringify(Array.isArray(l) ? l : [])).filter(x => x && x.id); } catch (e) { rem = rem || []; } res(); avisaP(); };
        const prazo = setTimeout(() => { if (!rem) { recebe([]); if (op.aoAtrasar) try { op.aoAtrasar(); } catch (e) {} } }, 8000); /* a porta não respondeu: abre vazio, avisa e atualiza quando chegar */
        try { off = ponte.talhoes(l => { clearTimeout(prazo); try { recebe(l); } catch (e) { console.error('talhoes', e); } chegouOk(); }); } catch (e) { clearTimeout(prazo); recebe([]); }
        /* revisor 3: a tela recarregou ou fechou: o Cwork para de ouvir por esta tela */
        try { window.addEventListener('pagehide', () => { try { if (typeof off === 'function') off(); } catch (e) {} }); } catch (e) {}
      });
      const rm = id => (rem || []).find(x => x.id === id);
      const mudaCad = (id, o) => { const r = rm(id); return Object.keys(o || {}).some(k => k !== 'id' && !DO_APARELHO(k) && o[k] !== undefined && JSON.stringify(o[k] == null ? null : o[k]) !== JSON.stringify(r[k] == null ? null : r[k])); };
      const confere = (id, o) => pronto.then(() => { if (!rm(id)) throw new Error(NO_CWORK_NOVO); if (mudaCad(id, o)) throw new Error(NO_CWORK_CAD); });
      /* v0.7.7: o Líder grava e o desenho sobe; os outros (e o Cwork antigo, sem 'desenho') guardam só neste aparelho, como antes */
      const guarda = (id, x, rot) => { const m = mt[id] || {}; return base.set(id, Object.assign({}, x, m.sobe ? { _sobe: true } : {}, m.erro ? { _erro: m.erro } : {}, m.fica ? { _fica: true } : {}, m.forca ? { _forca: true } : {}), rot); };
      const grava = (id, x, rot) => { ov[id] = x; ver[id] = (ver[id] || 0) + 1; mt[id] = { sobe: podeDes }; avisaP(); const g = guarda(id, x, rot); if (podeDes) Promise.resolve(g.gravado || g).then(() => manda(id), () => manda(id)); avisaD(); return g; };
      /* o desenho que vai: os campos que o aparelho tem (revisor B2: o que ele não tem fica como está na nuvem). O histórico junta o da
         nuvem e o do aparelho, e o desenho da nuvem que é trocado entra nele (nada do histórico se perde) */
      const CAMPOS = ['geo', 'geoP', 'geoHa', 'geoFonte', 'geoEm', 'geoPor', 'pivoGeo', 'geoCantos', 'geoArcos', 'geoRuas'];
      const hk = e => JSON.stringify([e && e.geo, e && e.ate]);
      function campos(x, r) {
        const c = {}; CAMPOS.concat(Object.keys(x || {}).filter(DO_APARELHO)).forEach(k => { if (k !== 'geoHist' && x[k] !== undefined) c[k] = x[k]; });
        const h = [], visto = {}; (Array.isArray(r && r.geoHist) ? r.geoHist : []).concat(Array.isArray(x.geoHist) ? x.geoHist : []).forEach(e => { if (e && !visto[hk(e)]) { visto[hk(e)] = 1; h.push(e); } });
        if (r && r.geo && r.geo !== c.geo && !h.some(e => e.geo === r.geo) && typeof Edita !== 'undefined') h.push(Edita.registro(r, op.quem || '', 'Trocado pelo desenho guardado neste celular'));
        if (h.length) c.geoHist = h.sort((a, b) => (String(a.ate || '') < String(b.ate || '') ? -1 : 1)); return JSON.parse(JSON.stringify(c));
      }
      const DES_MAX = 800000; /* o registro do Firestore vai até 1 MB; o cadastro do talhão leva o resto */
      async function manda(id) {
        if (!dz || !podeDes) return; if (indo[id]) { deNovo[id] = true; return; }
        indo[id] = true; avisaD(); const v = ver[id];
        try {
          await chegou; const x = ov[id], m = mt[id]; if (!x || !m || !m.sobe) return;
          const r = rm(id); if (!r) throw Object.assign(new Error('O talhão não existe mais no Cwork'), { code: 'not-found' });
          /* revisor I3: outro aparelho desenhou depois deste desenho (e ele não partiu do de lá): não passa por cima; volta para a escolha */
          if (!m.forca && r.geo && r.geo !== x.geo && r.geoEm && x.geoEm && String(r.geoEm) > String(x.geoEm) && !(Array.isArray(x.geoHist) ? x.geoHist : []).some(e => e && e.geo === r.geo)) {
            mt[id] = {}; await Promise.resolve(guarda(id, x, 'Desenho só neste celular')).catch(() => {}); if (op.aoRecusarDesenho) try { op.aoRecusarDesenho(id, 'mais-novo'); } catch (e) {} return;
          }
          const c = campos(x, r); if (JSON.stringify(c).length > DES_MAX) throw Object.assign(new Error('desenho grande demais'), { code: 'grande' });
          await Promise.resolve(dz.desenho(id, c, op.uid));
          Object.assign(r, c); /* a nuvem confirmou: o aparelho já mostra o que foi (sem esperar a escuta do Cwork) */
          if (ver[id] === v) { delete ov[id]; delete mt[id]; await Promise.resolve(base.remove(id)).catch(() => {}); } /* desenhou de novo no meio: o mais novo sobe a seguir */
        } catch (e) {
          const cod = String((e && e.code) || 'erro');
          if (ver[id] === v && mt[id] && mt[id].sobe) { mt[id].erro = cod; Promise.resolve(guarda(id, ov[id], 'Desenho esperando')).catch(() => {}); if (op.aoRecusarDesenho) try { op.aoRecusarDesenho(id, cod); } catch (x) {} }
        } finally { indo[id] = false; avisaP(); avisaD(); if (deNovo[id]) { deNovo[id] = false; manda(id); } }
      }
      /* o que só este aparelho tem e é igual ao da nuvem sai sem perguntar (o mesmo desenho, ligado em dois aparelhos) */
      const chave = o => JSON.stringify(['geo', 'pivoGeo', 'geoRuas', 'geoCantos', 'geoArcos'].map(k => (o && o[k] != null ? o[k] : null)));
      const histTem = (x, r) => { const n = {}; (Array.isArray(r.geoHist) ? r.geoHist : []).forEach(e => { n[hk(e)] = 1; }); return (Array.isArray(x.geoHist) ? x.geoHist : []).every(e => !e || n[hk(e)]); };
      async function limpaIguais() { await chegou; await leu; for (const id of Object.keys(ov)) { const r = rm(id), m = mt[id] || {}; if (r && r.geo && !indo[id] && !m.sobe /* revisor B1: só a confirmação da nuvem tira o que espera */ && chave(ov[id]) === chave(r) && histTem(ov[id], r)) { delete ov[id]; delete mt[id]; await Promise.resolve(base.remove(id)).catch(() => {}); } } avisaP(); avisaD(); }
      /* ao abrir: o que esperava a nuvem sobe de novo (com o mesmo conteúdo) */
      if (dz) chegou.then(limpaIguais).then(() => Object.keys(mt).forEach(id => { if (mt[id].sobe) manda(id); })).catch(e => console.warn('desenho', e));
      return {
        watch(cb) { obsP.push(cb); pronto.then(() => { if (obsP.indexOf(cb) >= 0) cb(junta()); }); return () => { const i = obsP.indexOf(cb); if (i >= 0) obsP.splice(i, 1); }; },
        add() { return Promise.reject(new Error(NO_CWORK_NOVO)); },
        set(id, o, rot) { return confere(id, o).then(() => grava(id, tira(o), rot)); },
        /* v0.7.7: a mudança parte do desenho que a pessoa vê (o da nuvem, quando não há um deste aparelho): ruas e histórico continuam */
        update(id, patch, rot) { return confere(id, patch).then(() => { const r = rm(id), b = ov[id] && usaLocal(r) ? ov[id] : dz ? tira(r) : ov[id] || {}; return grava(id, Object.assign({}, b, tira(patch)), rot); }); },
        /* abrir uma cópia: entra só o desenho dos talhões que existem no Cwork; devolve quantos entraram */
        lote(docs, rot) { const q = pronto.then(() => { const l = (docs || []).filter(d => d && d.id && rm(d.id) && !(dz && (!d.geo || (mt[d.id] || {}).sobe))).map(d => Object.assign({ id: d.id }, tira(d))); /* revisor I1: na nuvem, só o que tem contorno e não está esperando para subir */ l.forEach(d => { ov[d.id] = tira(d); delete mt[d.id]; ver[d.id] = (ver[d.id] || 0) + 1; }); const r = base.lote(l, rot); return Promise.resolve(r.gravado || r).then(() => l.length); }); q.gravado = q; return q; },
        /* v0.7.7 · a tela Sincronização: o que espera a nuvem e o que está só neste aparelho (desenho antigo) */
        desenhos() {
          if (!dz) return []; return Object.keys(ov).filter(id => rm(id)).map(id => { const r = rm(id), m = mt[id] || {};
            return { id, codigo: r.codigo || id, local: Object.assign(semDes(r), tira(ov[id]), { id }), sobe: !!m.sobe, erro: m.erro || '', indo: !!indo[id], fica: !!m.fica, nuvemTem: !!r.geo }; });
        },
        tentar(id) { if (!podeDes || !mt[id] || !mt[id].sobe) return Promise.resolve(false); mt[id].erro = ''; avisaD(); return manda(id).then(() => !ov[id]); },
        podeDesenhar: podeDes,
        /* o Líder marcou quais desenhos antigos sobem; os outros ficam só neste aparelho */
        escolhe(marcados) {
          if (!podeDes) return Promise.resolve(0); const sim = {}; (marcados || []).forEach(id => { sim[id] = 1; }); let n = 0;
          return Promise.all(Object.keys(ov).filter(id => rm(id) && !(mt[id] || {}).sobe).map(id => { if (sim[id]) { n++; mt[id] = { sobe: true, forca: true }; ver[id] = (ver[id] || 0) + 1; return Promise.resolve(guarda(id, ov[id], 'Desenho para a nuvem')).then(() => { manda(id); }); } /* o Líder escolheu: vai mesmo com outro desenho na nuvem · revisor I5: não espera a nuvem */ mt[id] = { fica: true }; return guarda(id, ov[id], 'Desenho só neste celular'); }))
            .then(() => { avisaP(); avisaD(); return n; });
        },
        quantos() { return pronto.then(() => Object.keys(ov).filter(id => rm(id)).length); },
        /* v0.7.10 · limpeza: tira deste celular o desenho que ficou só aqui (nunca o que espera subir) */
        esquece(id) { return leu.then(() => { const m = mt[id] || {}; if (!ov[id] || m.sobe || indo[id]) return false; delete ov[id]; delete mt[id]; return Promise.resolve(base.remove(id)).then(() => { avisaP(); avisaD(); return true; }); }); }, /* revisor 6: "só neste celular" = os desenhos */
        remove() { return Promise.reject(new Error('Talhão só se apaga ou desativa no Cwork, em Coletas › Cadastros')); },
        get(id) { return pronto.then(() => junta().find(x => x.id === id) || null); },
        all() { return pronto.then(junta); }
      };
    }
    function col(nome, cru) {
      if (COLECOES.indexOf(nome) < 0 && !(nuvem && SO_NA_NUVEM.indexOf(nome) >= 0)) throw new Error('coleção desconhecida: ' + nome);
      if (ponte && nome === 'talhoes' && !cru) return talPonte || (talPonte = ponteTalhoes(col('talhoes', true)));
      /* v0.7.2 · gravar na nuvem: dentro do Cwork novo, as coleções mon_* vão pela porta (o Cwork grava no Firestore com o login
         de quem entrou). O talhão continua como na v0.7.0: cadastro do Cwork + o desenho guardado no aparelho (vai para a nuvem
         na v0.7.3). Visitas, anotações e pontos fixos passam pela caixa de saída (app.js): a nuvem recusando, nada se perde. */
      if (nuvem && nome !== 'talhoes') {
        const vem = p => Promise.resolve(p); /* a promessa vem do Cwork (outra janela): embrulha numa daqui */
        return {
          watch(cb) {
            if (SO_NA_NUVEM.indexOf(nome) >= 0) throw new Error('as fotos não se escutam: cada uma vem quando alguém toca o ponto');
            let viu = false; const off = nuvem.watch(nome, l => { viu = true; if (op.aoAceitar) try { op.aoAceitar(nome); } catch (e) {} cb(Array.isArray(l) ? l : []); }, cod => { if (op.aoRecusar) try { op.aoRecusar(nome, cod); } catch (e) {} if (!viu) { viu = true; cb([]); } });
            /* a tela recarregou ou fechou: o Cwork para de ouvir por esta tela (como nos talhões, revisor 3 da v0.7.0) */
            const tira = () => { try { if (typeof off === 'function') off(); } catch (e) {} }; try { window.addEventListener('pagehide', tira); } catch (e) {}
            return () => { try { window.removeEventListener('pagehide', tira); } catch (e) {} tira(); };
          },
          add(o, rot) { const id = uid(); const p = this.set(id, o, rot); p.docId = id; return p; },
          set(id, o, rot) { const d = limpa(o); delete d.id; const p = entra(rot || nome, vem(nuvem.set(nome, id, d, op.uid)).then(() => id), { op: 'set', col: nome, id: id, doc: d }); p.docId = id; p.gravado = p; return p; },
          update(id, patch, rot) { const d = limpa(patch); const p = entra(rot || nome, vem(nuvem.update(nome, id, d, op.uid)), { op: 'update', col: nome, id: id, doc: d }); p.gravado = p; return p; },
          lote(docs, rot) { const l = (docs || []).filter(x => x && x.id).map(x => limpa(x)); const q = entra(rot || nome, Promise.all(l.map(x => { const d = Object.assign({}, x); delete d.id; return vem(nuvem.set(nome, x.id, d, op.uid)); })).then(() => l.length)); q.gravado = q; return q; },
          quantos() { return vem(nuvem.all(nome)).then(l => (l || []).length); },
          remove(id) { tiraCarga(nome, id); return vem(nuvem.remove(nome, id, op.uid)); },
          get(id) { return vem(nuvem.get(nome, id)); },
          all() { if (SO_NA_NUVEM.indexOf(nome) >= 0) return Promise.reject(new Error('as fotos não se leem todas de uma vez')); return vem(nuvem.all(nome)).then(l => l || []); }
        };
      }
      if (fdb) {
        const c = () => fdb.collection(NA_NUVEM[nome] || PREFIXO + nome);
        const doc = d => Object.assign({ id: d.id }, d.data());
        return {
          /* v0.6.7 revisor 6: sem permissão para ler uma coleção (regra ainda não publicada), o app abre com ela vazia em vez de travar */
          watch(cb) { let viu = false; return c().onSnapshot(s => { viu = true; cb(s.docs.map(doc)); }, e => { console.error(nome, e); if (!viu) { viu = true; cb([]); } }); },
          add(o, rot) { const r = c().doc(); const p = entra(rot || nome, r.set(Object.assign(limpa(o), { srv: serverTs() })).then(() => r.id), { op: 'set', col: nome, id: r.id, doc: limpa(o) }); p.docId = r.id; return p; },
          set(id, o, rot) { const p = entra(rot || nome, c().doc(id).set(Object.assign(limpa(o), { srv: serverTs() })).then(() => id), { op: 'set', col: nome, id: id, doc: limpa(o) }); p.docId = id; return p; },
          update(id, patch, rot) { return entra(rot || nome, c().doc(id).update(limpa(patch)), { op: 'update', col: nome, id: id, doc: limpa(patch) }); },
          remove(id) { tiraCarga(nome, id); return c().doc(id).delete(); },
          get(id) { return c().doc(id).get().then(d => (d.exists ? doc(d) : null)); },
          all() { return c().get().then(q => q.docs.map(doc)); }
        };
      }
      return {
        watch(cb) { const w = cb; (obs[nome] = obs[nome] || []).push(w); carrega(nome).then(() => { if ((obs[nome] || []).indexOf(w) >= 0) cb(mem[nome].slice()); }); return () => { obs[nome] = (obs[nome] || []).filter(x => x !== w); }; },
        add(o, rot) { const id = uid(); const p = this.set(id, o, rot); p.docId = id; return p; },
        /* v0.6.24 · revisor A3: `gravado` resolve quando já está no aparelho (sem esperar o "sem sinal" simulado liberar) */
        set(id, o, rot) {
          const g = carrega(nome).then(() => { mem[nome] = mem[nome].filter(x => x.id !== id); mem[nome].push(Object.assign({ id: id }, limpa(o))); avisa(nome); mudou(nome); return salva(nome); });
          const q = entra(rot || nome, g.then(confirma).then(() => id), { op: 'set', col: nome, id: id, doc: limpa(o) }); q.docId = id; q.gravado = g.then(() => id); return q;
        },
        update(id, patch, rot) {
          const g = carrega(nome).then(() => { const x = mem[nome].find(y => y.id === id); if (!x) throw new Error('não encontrado: ' + id); Object.assign(x, limpa(patch)); avisa(nome); mudou(nome); return salva(nome); });
          const q = entra(rot || nome, g.then(confirma), { op: 'update', col: nome, id: id, doc: limpa(patch) }); q.gravado = g; return q;
        },
        /* v0.6.24 · revisor A11: vários documentos de uma vez (abrir uma cópia), uma gravação só no aparelho e um item só na fila */
        lote(docs, rot) {
          const l = (docs || []).filter(x => x && x.id).map(x => limpa(x));
          const g = carrega(nome).then(() => { const ids = {}; l.forEach(x => { ids[x.id] = 1; }); mem[nome] = mem[nome].filter(x => !ids[x.id]).concat(l); avisa(nome); mudou(nome); return salva(nome); }).then(r => { if (r === null) throw new Error('não coube no celular'); }); /* guardaIDB.gravar devolve null quando não grava */
          const q = entra(rot || nome, g.then(confirma).then(() => l.length)); q.gravado = g.then(() => l.length); return q;
        },
        quantos() { return carrega(nome).then(() => mem[nome].length); },
        remove(id) { tiraCarga(nome, id); return carrega(nome).then(() => { mem[nome] = mem[nome].filter(x => x.id !== id); avisa(nome); mudou(nome); return salva(nome); }); },
        get(id) { return carrega(nome).then(() => { const x = mem[nome].find(y => y.id === id); return x ? limpa(x) : null; }); },
        all() { return carrega(nome).then(() => mem[nome].map(limpa)); }
      };
    }
    return {
      col: col, PREFIXO: PREFIXO,
      fila: { lista: () => fila.slice(), watch(cb) { filaObs.push(cb); cb(fila.slice()); return () => { const i = filaObs.indexOf(cb); if (i >= 0) filaObs.splice(i, 1); }; } },
      /* só no modo local: liga/desliga o "sem sinal" (no Firestore quem decide é a rede) */
      online: { get: () => online, set(v) { online = !!v; if (online) { const s = seguradas; seguradas = []; s.forEach(f => f()); } } },
      novoId: uid,
      quandoMudar(f) { aoMudar = f; }
    };
  }
  /* persistência do modo local no aparelho (IndexedDB); fora do navegador cai para memória */
  function guardaIDB(nomeBanco) {
    if (typeof indexedDB === 'undefined') return undefined;
    /* v0.6.3 · uma conexão só (fecha se outra versão do banco pedir) e prazo: se o navegador não responder, não trava a visita */
    const PRAZO_ABRIR = 4000, PRAZO_TX = 8000; let dbP = null;
    const prazo = (pr, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('prazo')), ms); pr.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
    const abre = () => dbP || (dbP = prazo(new Promise((ok, no) => { const r = indexedDB.open(nomeBanco || 'monitoramento', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => { const db = r.result; db.onversionchange = () => { db.close(); dbP = null; }; ok(db); }; r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloqueado')); }), PRAZO_ABRIR).catch(e => { dbP = null; throw e; }));
    const tx = (modo, f) => abre().then(db => prazo(new Promise((ok, no) => { const t = db.transaction('c', modo), q = f(t.objectStore('c')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error); }), PRAZO_TX));
    /* v0.6.3 · apagar e limpar (fotos da visita em aberto); gravar devolve null quando não coube */
    return { ler: k => tx('readonly', s => s.get(k)).catch(() => null), gravar: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null),
      apagar: k => tx('readwrite', s => s.delete(k)).then(() => true).catch(() => false), limpar: () => tx('readwrite', s => s.clear()).then(() => true).catch(() => false) };
  }
  return { criar, guardaIDB, PREFIXO, COLECOES, NA_NUVEM, BANCO_LOCAL, SO_NA_NUVEM };
})();
if (typeof module !== 'undefined') module.exports = Dados;

