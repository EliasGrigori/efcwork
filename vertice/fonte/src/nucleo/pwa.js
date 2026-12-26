/* EFCdocs — instalação (PWA) e aviso de versão nova. */

export const pwa = { aviso: null, instalar: null, ouvintes: new Set() };
const UMA_HORA = 60 * 60 * 1000;
const avisar = () => pwa.ouvintes.forEach((f) => f());

export function iniciarPwa() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    pwa.instalar = ev;
    avisar();
  });
  window.addEventListener('appinstalled', () => {
    pwa.instalar = null;
    avisar();
  });
  setTimeout(pedirGuarda, 6000);
  if (!('serviceWorker' in navigator)) return;
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (location.protocol !== 'https:' && !local) return;

  /* v0.6.74 (P5): o Vértice mora dentro do Cwork (/efcwork/vertice/), e a página pode estar sob o sw do Cwork (escopo /efcwork/)
     antes de o dele se instalar. Só conta como "versão de antes" o sw do próprio Vértice (senão: aviso falso e recarga no meio). */
  const meuSw = new URL('sw.js', location.href).href;
  const ehMeu = (sw) => !!sw && sw.scriptURL === meuSw;
  navigator.serviceWorker.register('sw.js').then((reg) => {
    /* v0.6.276: quem deixa o app aberto a semana toda também fica sabendo da versão nova (o navegador só olha ao abrir a página) */
    let olhou = Date.now(); const olhar = () => { if (document.visibilityState === 'visible' && navigator.onLine !== false && Date.now() - olhou > UMA_HORA) { olhou = Date.now(); reg.update().catch(() => {}); } };
    document.addEventListener('visibilitychange', olhar); setInterval(olhar, UMA_HORA / 4);
    const pronta = (sw) => {
      pwa.aviso = sw;
      avisar();
    };
    if (reg.waiting && ehMeu(navigator.serviceWorker.controller)) pronta(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nova = reg.installing;
      if (!nova) return;
      nova.addEventListener('statechange', () => {
        if (nova.state === 'installed' && ehMeu(navigator.serviceWorker.controller)) pronta(nova);
      });
    });
  }).catch(() => {});

  /* Só recarrega quando uma versão nova assume no lugar de outra.
     Na primeira visita não havia versão antes: recarregar ali piscava a tela à toa (corrigido na v0.3.0). */
  const tinhaVersao = ehMeu(navigator.serviceWorker.controller);
  let recarregou = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaVersao || recarregou) return;
    recarregou = true;
    location.reload();
  });
}

/** v0.6.276: pede ao navegador para não apagar os arquivos do Vértice quando o aparelho ficar sem espaço. Só onde ele decide sozinho, sem abrir pergunta (Chrome, Edge). */
export async function pedirGuarda() {
  try { const s = navigator.storage; if (!s || !s.persist || !/Chrome\//.test(navigator.userAgent) || await s.persisted()) return; await s.persist(); } catch { /* fica como está */ }
}

/** Toque em "Versão nova pronta": a versão nova assume e a tela recarrega. */
export function atualizarAgora() {
  if (pwa.aviso) pwa.aviso.postMessage('pular');
}

export async function pedirInstalacao() {
  const ev = pwa.instalar;
  if (!ev) return false;
  ev.prompt();
  try {
    await ev.userChoice;
  } catch {
    /* sem resposta */
  }
  pwa.instalar = null;
  avisar();
  return true;
}
