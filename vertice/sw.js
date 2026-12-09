/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.164';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-CSRYOTEY.css",
  "./assets/app-JVE4J5UB.js",
  "./assets/parte-2BPG6JBD.js",
  "./assets/parte-2RWL2SUL.js",
  "./assets/parte-3ATUYBUM.js",
  "./assets/parte-3L64SKE6.js",
  "./assets/parte-3QT6MSOH.js",
  "./assets/parte-3XGUH5JK.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4E6FCDH3.js",
  "./assets/parte-4F37OTPQ.js",
  "./assets/parte-4IFZVMUG.js",
  "./assets/parte-4KCS7U7A.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4VIYCBDS.js",
  "./assets/parte-4VZ7X7XP.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-5JPBDZ5V.js",
  "./assets/parte-5K6IRGZZ.js",
  "./assets/parte-5OELZ3DA.js",
  "./assets/parte-5U76AB6Z.js",
  "./assets/parte-5V2IUK6H.js",
  "./assets/parte-5VFJZ4WS.js",
  "./assets/parte-6QYGUNX7.js",
  "./assets/parte-7DXKAWHA.js",
  "./assets/parte-7KBGD6K4.js",
  "./assets/parte-7OUG7ZNM.js",
  "./assets/parte-7UEZAHML.js",
  "./assets/parte-7UJNWY3E.js",
  "./assets/parte-7VIOZBTF.js",
  "./assets/parte-7VZR5GLT.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-AFIOOS2P.js",
  "./assets/parte-AJYJMTR4.js",
  "./assets/parte-AR7YEQT6.js",
  "./assets/parte-ATEWFUMZ.js",
  "./assets/parte-BBPWJJ2G.js",
  "./assets/parte-BVWZNWAB.js",
  "./assets/parte-BWMB722N.js",
  "./assets/parte-C2L3O254.js",
  "./assets/parte-C2QWIQQO.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CEP2UGMZ.js",
  "./assets/parte-DEBV42G6.js",
  "./assets/parte-DGATLTNU.js",
  "./assets/parte-DOVOO63Y.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-DRSRP3TA.js",
  "./assets/parte-E3WKVXXR.js",
  "./assets/parte-E72JHGLO.js",
  "./assets/parte-E7ULVZQA.js",
  "./assets/parte-EBHZ5HOC.js",
  "./assets/parte-EBUZHNX7.js",
  "./assets/parte-EMM7QK43.js",
  "./assets/parte-ERDEBKIY.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-FBTDVFFR.js",
  "./assets/parte-FHS42NEH.js",
  "./assets/parte-FOIOEWDH.js",
  "./assets/parte-FP22ZRRA.js",
  "./assets/parte-FZBLDDH6.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-GRXCW3ZM.js",
  "./assets/parte-H4C6L2I6.js",
  "./assets/parte-HE3VRUKJ.js",
  "./assets/parte-HHNLTVQ6.js",
  "./assets/parte-HOEY2IAN.js",
  "./assets/parte-HQ7LNRRA.js",
  "./assets/parte-HS5RDMAM.js",
  "./assets/parte-I6VDJ6SR.js",
  "./assets/parte-IBXYOQ5K.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-IMUCDXYA.js",
  "./assets/parte-JFMHPLNV.js",
  "./assets/parte-JOSBQ6R2.js",
  "./assets/parte-K56DWMS6.js",
  "./assets/parte-KISGGZ3I.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LMEJ2KUD.js",
  "./assets/parte-LS3ZSUFV.js",
  "./assets/parte-LTHSJ3HW.js",
  "./assets/parte-LXOAKU7G.js",
  "./assets/parte-MDR3RVGP.js",
  "./assets/parte-MFAJDPFZ.js",
  "./assets/parte-MLRFHHVS.js",
  "./assets/parte-MPZOSFER.js",
  "./assets/parte-MSAR7YD4.js",
  "./assets/parte-MTNQ2FD6.js",
  "./assets/parte-MUKZJKDG.js",
  "./assets/parte-NFFUTHC3.js",
  "./assets/parte-NIUJJ3ON.js",
  "./assets/parte-NMLXXF3K.js",
  "./assets/parte-NN3BS5ZN.js",
  "./assets/parte-NPY3DFZ7.js",
  "./assets/parte-NR2AEYFC.js",
  "./assets/parte-O4PX3OV2.js",
  "./assets/parte-OCBAS3XH.js",
  "./assets/parte-OFNJ7EIO.js",
  "./assets/parte-OMINHC3R.js",
  "./assets/parte-OR4TW2DR.js",
  "./assets/parte-OR6MD2X2.js",
  "./assets/parte-OV54K37O.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-PIUZBBXB.js",
  "./assets/parte-PSVZVG3A.js",
  "./assets/parte-PW3ROSRO.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QIRQUM4M.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-R3XBODGA.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-RJRRKB23.js",
  "./assets/parte-RK5GN6OA.js",
  "./assets/parte-RLNJMOUU.js",
  "./assets/parte-RQDDVCJL.js",
  "./assets/parte-RYF3BRUI.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SA5RNXCU.js",
  "./assets/parte-SEIB5NKL.js",
  "./assets/parte-SI6H2YQM.js",
  "./assets/parte-SMAL3F4Y.js",
  "./assets/parte-SP46IIOE.js",
  "./assets/parte-SZP56R2W.js",
  "./assets/parte-TLN5TIXO.js",
  "./assets/parte-TLW5ZWLC.js",
  "./assets/parte-TOA3DJX3.js",
  "./assets/parte-TYHJH2AL.js",
  "./assets/parte-U24HWKAQ.js",
  "./assets/parte-U6HKQ57P.js",
  "./assets/parte-U7YQ6RDX.js",
  "./assets/parte-UGZ6U3TW.js",
  "./assets/parte-UOZKFLBC.js",
  "./assets/parte-UTQJDUAI.js",
  "./assets/parte-VAFFTFTG.js",
  "./assets/parte-VE7FYP4Z.js",
  "./assets/parte-VGZFN7TH.js",
  "./assets/parte-VNFJD5YT.js",
  "./assets/parte-VOCXBD3U.js",
  "./assets/parte-VYGRHVIX.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-XPAAGSNX.js",
  "./assets/parte-XRVE4IAE.js",
  "./assets/parte-YB2DJPX3.js",
  "./assets/parte-YHRY4HEP.js",
  "./assets/parte-YLVXRU6Q.js",
  "./assets/parte-YRDKRQKE.js",
  "./assets/parte-Z5OY5FTW.js",
  "./assets/parte-ZMKFI23D.js",
  "./assets/parte-ZUYUZZUR.js",
  "./assets/parte-ZXQRBYVC.js",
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
