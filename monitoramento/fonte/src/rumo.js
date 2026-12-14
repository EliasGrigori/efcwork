/* ===== rumo.js ===== */
/* Monitoramento · rumo.js — para onde a pessoa está virada (v0.6.6, ITENS 215 e 231). Prefixo: Rumo.
   Andando (mais de 0,8 m/s), vale a direção do GPS; parada, vale a bússola do celular (deviceorientationabsolute no
   Chrome do Android; webkitCompassHeading no iPhone, que pede permissão num toque). Sem nenhuma das duas, não há seta.
   Uso: const off = Rumo.ouvir(graus => ...) (graus: 0 = norte, sentido horário; null = sem rumo); Rumo.gps(coords);
        Rumo.pedir() dentro de um toque (iPhone); Rumo.suave(anterior, novo) para girar pelo caminho mais curto. */
const Rumo = (function () {
  const ouvintes = new Set(); let bussola = null, tBussola = 0, gpsR = null, tGps = 0, ligado = false, ultimo = null, relogio = null;
  const norm = g => ((g % 360) + 360) % 360;
  /* média circular simples: segue o novo valor sem pular na virada 359 → 0 */
  const mistura = (a, b, k) => (a == null ? b : norm(a + k * (((b - a + 540) % 360) - 180)));
  function atual() {
    const agora = Date.now();
    if (gpsR != null && agora - tGps < 4000) return gpsR;
    if (bussola != null && agora - tBussola < 3000) return bussola;
    return null;
  }
  function avisa() { const r = atual(); if (r === ultimo && r == null) return; if (r === ultimo || (r != null && ultimo != null && Math.abs(((r - ultimo + 540) % 360) - 180) < 2)) return; ultimo = r; ouvintes.forEach(f => { try { f(r); } catch (e) {} }); }
  const anguloTela = () => { try { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; } catch (e) { return 0; } };
  function naBussola(ev) {
    let h = null;
    if (typeof ev.webkitCompassHeading === 'number' && !isNaN(ev.webkitCompassHeading)) h = ev.webkitCompassHeading; /* iPhone: já é a bússola */
    else if ((ev.absolute || ev.type === 'deviceorientationabsolute') && typeof ev.alpha === 'number') h = 360 - ev.alpha; /* Android: alpha absoluto, anti-horário */
    if (h == null) return; h = norm(h + anguloTela());
    bussola = mistura(bussola, h, .35); tBussola = Date.now(); avisa();
  }
  function liga() {
    if (ligado || typeof window === 'undefined') return; ligado = true;
    /* revisor 1: sem leitura nova (GPS parado, bússola que não manda), a seta some depois do prazo, em vez de ficar presa */
    relogio = setInterval(avisa, 1000);
    if ('ondeviceorientationabsolute' in window) window.addEventListener('deviceorientationabsolute', naBussola);
    else window.addEventListener('deviceorientation', naBussola);
  }
  function desliga() { if (!ligado) return; ligado = false; clearInterval(relogio); relogio = null; window.removeEventListener('deviceorientationabsolute', naBussola); window.removeEventListener('deviceorientation', naBussola); bussola = null; gpsR = null; ultimo = null; }
  return {
    ouvir(f) { ouvintes.add(f); liga(); f(atual()); return () => { ouvintes.delete(f); if (!ouvintes.size) desliga(); }; },
    /* coords do GPS: heading só vale andando (parado, o GPS inventa direção) */
    gps(c) { if (c && typeof c.heading === 'number' && !isNaN(c.heading) && c.speed > 0.8) { gpsR = norm(c.heading); tGps = Date.now(); } avisa(); },
    /* iPhone: a bússola só liga com a permissão, pedida dentro de um toque */
    pedir() { try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {} },
    /* ângulo para girar a seta pelo caminho mais curto (de 350° para 10° gira 20°, não 340°) */
    suave(ant, novo) { if (ant == null) return novo; return ant + (((novo - ant) % 360 + 540) % 360) - 180; },
    _norm: norm, _mistura: mistura
  };
})();
if (typeof module !== 'undefined') module.exports = Rumo;

