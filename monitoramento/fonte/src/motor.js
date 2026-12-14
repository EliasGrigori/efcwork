/* ===== motor.js ===== */
/* Monitoramento · motor.js — motor de entrada e saída da área (C1, 21/11/2026). Lógica pura, sem tela. Prefixo: Motor.
   Recebe leituras do GPS e batidas do relógio e devolve: dentro ou fora do alvo, tempo dentro, tempo total, pausa, lacunas,
   distância filtrada, entradas e saídas, e a qualidade do GPS. Regras aprovadas no ITEM 188 (estudo de 21/11):
   - descarta leitura com precisão pior que precMax (20 m) e salto acima de velMax (2,5 m/s ≈ 9 km/h); depois de 3 saltos
     seguidos aceita a leitura (a pessoa andou mesmo) e recomeça o trecho sem somar a reta;
   - passo mínimo = o dobro da precisão da leitura (mínimo 3 m), medido do último ponto gravado: o "pulo" do GPS parado
     (que chega ao dobro da precisão entre duas leituras) não vira distância;
   - entrou: 3 leituras seguidas dentro do desenho; saiu: fora (mais de 10 m além da borda) por mais de 60 s;
   - pessoa parada com o app na frente continua contando (o celular pode não mandar leitura sem movimento);
   - lacuna só quando o app sai da frente ou o GPS falha, e só se passar de 2 min (foto rápida não é lacuna);
   - pausa não conta como dentro; ao continuar, não soma a reta até o novo lugar;
   - todo tempo sai do relógio (t em ms), não de contador.
   Uso: const m = Motor.criar({ poly, cfg }); m.leitura({lat, lng, prec, t}); m.batida(t); m.pausar(t); m.continuar(t);
        m.oculto(t); m.visivel(t); m.semSinal(t); m.estado(); m.exportar()  ·  Motor.criar({ poly, de: m.exportar() }) retoma. */
const Motor = (function () {
  const PADRAO = { precMax: 20, velMax: 2.5, saltosAceita: 3, passoMin: 3, folga: 10, entrar: 3, sairMs: 60000, lacunaMs: 120000 };
  const RAD = Math.PI / 180, R = 6371008.8;
  function dist(a, b) {
    const dLa = (b[0] - a[0]) * RAD, dLo = (b[1] - a[1]) * RAD;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function dentro(p, P) {
    let w = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const yi = P[i][0], xi = P[i][1], yj = P[j][0], xj = P[j][1];
      if (((yi > p[0]) !== (yj > p[0])) && (p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi)) w = !w;
    }
    return w;
  }
  /* distância em metros do ponto até a borda do polígono (plano local) */
  function aBorda(p, P) {
    const k = Math.cos(p[0] * RAD), xy = q => [(q[1] - p[1]) * RAD * R * k, (q[0] - p[0]) * RAD * R];
    let mn = Infinity;
    for (let i = 0; i < P.length; i++) {
      const a = xy(P[i]), b = xy(P[(i + 1) % P.length]), dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
      const t = L2 ? Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dy) / L2)) : 0;
      mn = Math.min(mn, Math.hypot(a[0] + t * dx, a[1] + t * dy));
    }
    return mn;
  }

  function criar(op) {
    op = op || {};
    const C = Object.assign({}, PADRAO, op.cfg || {}), poly = op.poly || [], aneis = op.aneis && op.aneis.length ? op.aneis : [poly]; /* v0.6.2 · M60-01: talhão juntado tem vários pedaços */
    const e = Object.assign({
      ini: null, ultT: null, fim: null,
      msTotal: 0, msDentro: 0, msPausa: 0, msLacuna: 0,
      dentro: false, candidato: 0, candDesde: null, msCand: 0, foraDesde: null, msJanela: 0,
      pausado: false, oculto: false, ocultoDesde: null, semSinal: false, semSinalDesde: null,
      balde: null, /* tempo em suspenso enquanto oculto ou sem sinal: vira normal (até 2 min) ou lacuna */
      distM: 0, ultBoa: null, ultTrilha: null, novoTrecho: true, saltos: 0, saltoRef: null,
      aceitas: 0, descPrec: 0, descSalto: 0, somaPrec: 0,
      entradas: [], lacunas: [], trilha: []
    }, op.de ? JSON.parse(JSON.stringify(op.de)) : {});

    /* soma o tempo de ultT até t no estado em que estava */
    function avanca(t) {
      if (e.ini == null) { e.ini = t; e.ultT = t; return; }
      const dt = Math.max(0, t - e.ultT); e.ultT = Math.max(e.ultT, t); if (!dt || e.fim != null) return;
      if (e.pausado) { e.msPausa += dt; return; }
      if (e.balde) { e.balde.ms += dt; if (e.dentro) e.balde.dentro += dt; if (e.candidato) e.balde.cand += dt; return; }
      e.msTotal += dt; if (e.dentro) { e.msDentro += dt; if (e.foraDesde != null) e.msJanela += dt; } else if (e.candidato) e.msCand += dt;
      verificaSaida(t);
    }
    function abreBalde(t, tipo) { if (!e.balde && !e.pausado) e.balde = { desde: t, ms: 0, dentro: 0, cand: 0, tipo: tipo }; }
    function fechaBalde(t) {
      if (!e.balde || e.oculto || e.semSinal) return;
      const b = e.balde; e.balde = null;
      if (b.ms > C.lacunaMs) {
        /* lacuna: o tempo some da conta; a entrada em andamento recomeça; se estava saindo, a próxima leitura decide */
        e.msLacuna += b.ms; e.lacunas.push([b.desde, t, b.tipo || 'fundo']); e.novoTrecho = true; e.candidato = 0; e.msCand = 0; if (e.foraDesde != null) e.esperaLeitura = true; /* a próxima leitura decide se saiu */
      } else { e.msTotal += b.ms; e.msDentro += b.dentro; if (e.dentro && e.foraDesde != null) e.msJanela += b.dentro; if (e.candidato) e.msCand += b.cand; }
    }
    function verificaSaida(t) {
      if (e.dentro && e.foraDesde != null && !e.pausado && !e.esperaLeitura && t - e.foraDesde > C.sairMs) sai();
    }
    /* saiu de fato quando deixou a borda: devolve só o tempo que foi CONTADO como dentro desde então (sem pausa nem lacuna) */
    function sai() {
      e.msDentro = Math.max(0, e.msDentro - e.msJanela); e.msJanela = 0; e.dentro = false;
      const u = e.entradas[e.entradas.length - 1]; if (u && u[1] == null) u[1] = e.foraDesde; e.foraDesde = null;
    }
    function situa(p, t) {
      if (e.pausado) return; /* pausado: nada entra nem sai; ao continuar, as leituras decidem de novo */
      const em = aneis.some(P => dentro(p, P)), perto = em || Math.min.apply(null, aneis.map(P => aBorda(p, P))) <= C.folga;
      e.esperaLeitura = false;
      if (e.dentro) { if (perto) { e.foraDesde = null; e.msJanela = 0; } else if (e.foraDesde == null) { e.foraDesde = t; e.msJanela = 0; } verificaSaida(t); return; }
      if (em) {
        if (!e.candidato) { e.candDesde = t; e.msCand = 0; } e.candidato++;
        if (e.candidato >= C.entrar) {
          /* entrou desde a primeira leitura dentro: credita só o tempo contado desde então (sem pausa nem lacuna) */
          e.dentro = true; e.candidato = 0; e.foraDesde = null; e.msJanela = 0; e.msDentro += e.msCand; e.msCand = 0;
          e.entradas.push([e.candDesde, null]);
        }
      } else { e.candidato = 0; e.msCand = 0; }
    }

    const m = {
      cfg: C,
      leitura(l) {
        const t = l.t, p = [l.lat, l.lng], prec = l.prec == null ? 0 : l.prec;
        if (e.semSinal) { e.semSinal = false; e.semSinalDesde = null; fechaBalde(t); }
        if (e.ultBoa && t <= e.ultBoa.t) { e.descVelha = (e.descVelha || 0) + 1; return 'velha'; } /* relógio voltou ou leitura repetida */
        avanca(t);
        if (e.fim != null) return 'fim';
        if (prec > C.precMax) { e.descPrec++; return 'precisao'; }
        if (e.ultBoa && !e.novoTrecho) {
          const dt = (t - e.ultBoa.t) / 1000, d = dist(e.ultBoa.p, p);
          if (d / dt > C.velMax && d > Math.max(C.passoMin, prec)) {
            /* salto: só conta como "andou mesmo" se os saltos seguidos caem no mesmo lugar (reflexo do sinal pula para lados diferentes) */
            if (e.saltoRef && dist(e.saltoRef, p) <= Math.max(20, 2 * prec)) e.saltos++; else { e.saltos = 1; e.saltoRef = p; }
            if (e.saltos < C.saltosAceita) { e.descSalto++; return 'salto'; }
            e.novoTrecho = true; /* três saltos seguidos para o mesmo lugar: a pessoa andou mesmo; aceita sem somar a reta */
          }
        }
        e.saltos = 0; e.saltoRef = null; e.aceitas++; e.somaPrec += prec; e.ultBoa = { p, t };
        situa(p, t);
        if (e.pausado) { e.novoTrecho = true; return 'pausado'; }
        if (e.novoTrecho || !e.ultTrilha) { e.trilha.push([+p[0].toFixed(6), +p[1].toFixed(6), t - e.ini, 1]); e.ultTrilha = p; e.novoTrecho = false; return 'ok'; }
        const d = dist(e.ultTrilha, p);
        if (d >= Math.max(C.passoMin, 2 * prec)) { e.distM += d; e.trilha.push([+p[0].toFixed(6), +p[1].toFixed(6), t - e.ini, 0]); e.ultTrilha = p; }
        return 'ok';
      },
      batida(t) { avanca(t); },
      pausar(t) { avanca(t); if (e.balde) { fechaBaldeForcado(t); } if (!e.pausado) e.pausadoEm = t; e.pausado = true; e.foraDesde = null; e.msJanela = 0; e.candidato = 0; e.msCand = 0; },
      /* v0.4.0 · guardar para depois (almoço): pausa e fecha a entrada na hora em que parou; ao continuar, a pessoa
         precisa entrar de novo (3 leituras dentro), então o tempo até o GPS responder não conta como dentro */
      deixar(t) { m.pausar(t); if (e.dentro) { const u = e.entradas[e.entradas.length - 1]; if (u && u[1] == null) u[1] = e.pausadoEm != null ? e.pausadoEm : t; e.dentro = false; } },
      continuar(t) { avanca(t); e.pausado = false; e.novoTrecho = true; if (e.oculto) abreBalde(t, 'fundo'); else if (e.semSinal) abreBalde(t, 'sinal'); },
      oculto(t) { avanca(t); e.oculto = true; e.ocultoDesde = t; abreBalde(t, 'fundo'); },
      visivel(t) { avanca(t); e.oculto = false; e.ocultoDesde = null; fechaBalde(t); },
      semSinal(t) { avanca(t); if (!e.semSinal) { e.semSinal = true; e.semSinalDesde = t; abreBalde(t, 'sinal'); } },
      encerrar(t) { avanca(t); if (e.balde) fechaBaldeForcado(t); if (e.dentro && e.foraDesde != null) sai(); if (e.dentro) { const u = e.entradas[e.entradas.length - 1]; if (u && u[1] == null) u[1] = t; } e.fim = t; return m.estado(); },
      /* ao retomar o que ficou guardado: tudo desde a última gravação conta como app fechado (vira lacuna se passar de 2 min) */
      retomar(desde, agora) { if (e.fim != null) return; if (!e.oculto) { e.oculto = true; e.ocultoDesde = desde; abreBalde(Math.max(desde, e.ultT || desde), 'fundo'); } m.visivel(agora); },
      estado() {
        return {
          dentro: e.dentro, pausado: e.pausado, emSuspenso: !!e.balde, ini: e.ini, fim: e.fim,
          msTotal: e.msTotal, msDentro: e.msDentro, msPausa: e.msPausa, msLacuna: e.msLacuna,
          distM: e.distM, entradas: e.entradas.slice(), lacunas: e.lacunas.slice(), nTrilha: e.trilha.length,
          aceitas: e.aceitas, descPrec: e.descPrec, descSalto: e.descSalto, descVelha: e.descVelha || 0, precMedia: e.aceitas ? e.somaPrec / e.aceitas : null,
          ultLeitura: e.ultBoa ? e.ultBoa.t : null, saindo: e.foraDesde != null
        };
      },
      trilha() { return e.trilha.slice(); },
      exportar() { return JSON.parse(JSON.stringify(e)); }
    };
    /* pausa ou fim com tempo em suspenso: decide agora pelo tamanho */
    function fechaBaldeForcado(t) { const o = e.oculto, s = e.semSinal; e.oculto = false; e.semSinal = false; fechaBalde(t); e.oculto = o; e.semSinal = s; }
    return m;
  }
  /* texto curto de tempo: 1 h 05 min, 12 min, 40 s */
  function fmtMs(ms) { const s = Math.round(ms / 1000), h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60); return h ? h + ' h ' + String(mi).padStart(2, '0') + ' min' : mi ? mi + ' min' : s + ' s'; }
  return { criar, PADRAO, fmtMs, aBorda, _dist: dist };
})();
if (typeof module !== 'undefined') module.exports = Motor;

