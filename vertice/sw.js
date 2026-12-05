/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.147';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-TEGKVU2Q.css",
  "./assets/app-Y5MUEXJT.js",
  "./assets/parte-2RMARS43.js",
  "./assets/parte-2TJERL7S.js",
  "./assets/parte-2VCLC2EQ.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4X3ECSQA.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-5GW544SW.js",
  "./assets/parte-67KAGZV6.js",
  "./assets/parte-6FSLQS7M.js",
  "./assets/parte-6RHS3CSB.js",
  "./assets/parte-6YWNH5VT.js",
  "./assets/parte-7E7ENLOU.js",
  "./assets/parte-7MCTZEOP.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-BHGATMYY.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CZ64SQF7.js",
  "./assets/parte-DFAFKIAZ.js",
  "./assets/parte-DGATLTNU.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-ECFS76FQ.js",
  "./assets/parte-EHI7VX6E.js",
  "./assets/parte-EOR45IXU.js",
  "./assets/parte-EVNE3UQP.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-FDSXJAZB.js",
  "./assets/parte-FP22ZRRA.js",
  "./assets/parte-FXWHVKVO.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-GAGGQEZV.js",
  "./assets/parte-HOLROCRU.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-IOQ2J5US.js",
  "./assets/parte-JCRKKTUO.js",
  "./assets/parte-JFVDYWKB.js",
  "./assets/parte-JHRZ3T5C.js",
  "./assets/parte-KRSUN76I.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-LHSZOMDD.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LQXYRFX2.js",
  "./assets/parte-MFV2ZLSM.js",
  "./assets/parte-MOSD47AW.js",
  "./assets/parte-MTZK5JT6.js",
  "./assets/parte-NETYE4YW.js",
  "./assets/parte-NGVWJNJV.js",
  "./assets/parte-NRC5IO4V.js",
  "./assets/parte-NTMVKYDN.js",
  "./assets/parte-NYT3DTKV.js",
  "./assets/parte-OAXPZJWG.js",
  "./assets/parte-OCBAS3XH.js",
  "./assets/parte-OIIEK4YK.js",
  "./assets/parte-OQZFUBE4.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-QCNAB4RW.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-RGERQFSU.js",
  "./assets/parte-RJRRKB23.js",
  "./assets/parte-RLNJMOUU.js",
  "./assets/parte-RQ2KAKQP.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SI6H2YQM.js",
  "./assets/parte-TIMWONQM.js",
  "./assets/parte-U3GXWCD6.js",
  "./assets/parte-V6B465DG.js",
  "./assets/parte-VNJZM7EG.js",
  "./assets/parte-W5TE52HJ.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-WUTKPTBS.js",
  "./assets/parte-XOGBENKG.js",
  "./assets/parte-YIPWOPUL.js",
  "./assets/parte-YX25TKZ7.js",
  "./assets/parte-Z5WHQSYF.js",
  "./assets/parte-ZA6DUMYI.js",
  "./assets/parte-ZAMR3Y24.js",
  "./assets/parte-ZMKFI23D.js",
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
