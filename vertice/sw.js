/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.137';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-4RGTAVOU.css",
  "./assets/app-COUTHFIH.js",
  "./assets/parte-2TJERL7S.js",
  "./assets/parte-36BWMDPR.js",
  "./assets/parte-3EA55NSC.js",
  "./assets/parte-3JNUAYZM.js",
  "./assets/parte-3SKAMX62.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-6FSLQS7M.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-BHGATMYY.js",
  "./assets/parte-BQZYUHZO.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CNLAURJY.js",
  "./assets/parte-CSPVNZ76.js",
  "./assets/parte-DBZKIRMD.js",
  "./assets/parte-DKQUKJSJ.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-DRH43ARW.js",
  "./assets/parte-E3WVTOOM.js",
  "./assets/parte-EK7NNKLH.js",
  "./assets/parte-EYZZGX4J.js",
  "./assets/parte-HEP3BWFK.js",
  "./assets/parte-JCJZVDV4.js",
  "./assets/parte-JCRKKTUO.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-NGVWJNJV.js",
  "./assets/parte-NYT3DTKV.js",
  "./assets/parte-OYUHIQXW.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-QCNAB4RW.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-S3B4FO5V.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SEJL3JYC.js",
  "./assets/parte-TIMWONQM.js",
  "./assets/parte-TWSPZNEW.js",
  "./assets/parte-V6B465DG.js",
  "./assets/parte-WTAVWKLY.js",
  "./assets/parte-WUTKPTBS.js",
  "./assets/parte-ZMKFI23D.js",
  "./assets/parte-ZWBG6EGW.js",
  "./assets/app-5VSMB6GO.woff2",
  "./assets/app-LAHJG75G.woff2",
  "./assets/app-Q3UVYGXF.woff2",
  "./assets/app-QJ4BPJSY.woff2",
  "./assets/texturas/amassado.png",
  "./assets/texturas/cafe.png",
  "./assets/texturas/grao.png",
  "./assets/texturas/kraft.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./index.html",
  "./manifest.webmanifest"
];
const ESPERA_REDE_MS = 3500;

self.addEventListener('install', (ev) => {
  /* sem a tela guardada esta versão não se instala e a anterior continua valendo */
  ev.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf(PREFIXO) === 0 && k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (ev) => { if (ev.data === 'pular') self.skipWaiting(); });

const guardada = () => caches.open(VERSAO).then((c) => c.match('./index.html').then((x) => x || c.match('./')));

/* a tela: primeiro a internet (pega a versão nova), no máximo 3,5 s; sem internet ou lenta, a guardada */
function navegar(r) {
  const rede = fetch(r).then((resp) => {
    if (resp && resp.ok && resp.type === 'basic') { const cp = resp.clone(); caches.open(VERSAO).then((c) => c.put('./index.html', cp)); }
    return resp;
  });
  return new Promise((res) => {
    let feito = false;
    const fim = (x) => { if (!feito && x) { feito = true; res(x); } };
    const t = setTimeout(() => guardada().then(fim), ESPERA_REDE_MS);
    rede.then((x) => { clearTimeout(t); fim(x); }, () => { clearTimeout(t); guardada().then((g) => g ? fim(g) : fim(Response.error())); });
  });
}

self.addEventListener('fetch', (ev) => {
  const r = ev.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;                 /* só o que é do próprio EFCdocs */
  if (r.mode === 'navigate') { ev.respondWith(navegar(r)); return; }
  ev.respondWith(caches.open(VERSAO).then((c) => c.match(r).then((x) => x || fetch(r).then((resp) => {
    if (resp && resp.status === 200) c.put(r, resp.clone());
    return resp;
  }))));
});
