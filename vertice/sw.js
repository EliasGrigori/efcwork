/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.160';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-BYQBAB5U.css",
  "./assets/app-CG7SLDNC.js",
  "./assets/parte-2BPG6JBD.js",
  "./assets/parte-2HJSP465.js",
  "./assets/parte-2RWL2SUL.js",
  "./assets/parte-2TO7EI5F.js",
  "./assets/parte-3ATUYBUM.js",
  "./assets/parte-3EPMVFNH.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4KCS7U7A.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4TRVRCQU.js",
  "./assets/parte-4VIYCBDS.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-5EUMGJI4.js",
  "./assets/parte-5JPBDZ5V.js",
  "./assets/parte-5K6IRGZZ.js",
  "./assets/parte-5MUS6WS5.js",
  "./assets/parte-5U76AB6Z.js",
  "./assets/parte-5VFJZ4WS.js",
  "./assets/parte-7GZDQ3YD.js",
  "./assets/parte-7I5DDUOV.js",
  "./assets/parte-7KBGD6K4.js",
  "./assets/parte-7RY5JU3H.js",
  "./assets/parte-7UJNWY3E.js",
  "./assets/parte-A3GJGQDS.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-B2IYP2V4.js",
  "./assets/parte-B7TIALM5.js",
  "./assets/parte-BAOSWQP3.js",
  "./assets/parte-BKC6FHDH.js",
  "./assets/parte-BMUX4KAW.js",
  "./assets/parte-BPSIP4AZ.js",
  "./assets/parte-BVWZNWAB.js",
  "./assets/parte-BZTIM6ZS.js",
  "./assets/parte-C2L3O254.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CEP2UGMZ.js",
  "./assets/parte-CNV7PV7B.js",
  "./assets/parte-CTSUJ3HH.js",
  "./assets/parte-D3YYISCT.js",
  "./assets/parte-DAF3LWOZ.js",
  "./assets/parte-DEBV42G6.js",
  "./assets/parte-DGATLTNU.js",
  "./assets/parte-DOVOO63Y.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-DYCRGDSQ.js",
  "./assets/parte-DZ3A53CJ.js",
  "./assets/parte-DZIFA4AJ.js",
  "./assets/parte-EBHZ5HOC.js",
  "./assets/parte-EMM7QK43.js",
  "./assets/parte-EP3U4IJI.js",
  "./assets/parte-ESUHRR5X.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-FOIOEWDH.js",
  "./assets/parte-FP22ZRRA.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-G7EZ6BUP.js",
  "./assets/parte-GJ2QLDCE.js",
  "./assets/parte-GRXCW3ZM.js",
  "./assets/parte-H4C6L2I6.js",
  "./assets/parte-HE3ZXUPS.js",
  "./assets/parte-HQ7LNRRA.js",
  "./assets/parte-HQGDYNMV.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-JFMHPLNV.js",
  "./assets/parte-K56DWMS6.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-LGPPVE36.js",
  "./assets/parte-LICRNWY6.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LTHSJ3HW.js",
  "./assets/parte-LXAY7XIX.js",
  "./assets/parte-LXFU627Z.js",
  "./assets/parte-MI6SS5NO.js",
  "./assets/parte-MQKNB63X.js",
  "./assets/parte-MSAR7YD4.js",
  "./assets/parte-MXYPFA7I.js",
  "./assets/parte-NFFUTHC3.js",
  "./assets/parte-NIUJJ3ON.js",
  "./assets/parte-NM3K74GN.js",
  "./assets/parte-NO6WP6IC.js",
  "./assets/parte-NR2AEYFC.js",
  "./assets/parte-NUJ2KVIM.js",
  "./assets/parte-NX74ERFJ.js",
  "./assets/parte-NYD2RLFQ.js",
  "./assets/parte-OCBAS3XH.js",
  "./assets/parte-OFIFJXF7.js",
  "./assets/parte-OFNJ7EIO.js",
  "./assets/parte-OR6MD2X2.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-PKRGG4Z2.js",
  "./assets/parte-PNWHYHFI.js",
  "./assets/parte-PW3ROSRO.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QIRQUM4M.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-QX5SQ4QA.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-REXO6M3N.js",
  "./assets/parte-RJRRKB23.js",
  "./assets/parte-RLNJMOUU.js",
  "./assets/parte-RQDDVCJL.js",
  "./assets/parte-RV2NYDFO.js",
  "./assets/parte-RXEWX2BR.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SEIB5NKL.js",
  "./assets/parte-SI6H2YQM.js",
  "./assets/parte-SK6ZNGXI.js",
  "./assets/parte-SKKWPYAP.js",
  "./assets/parte-SP46IIOE.js",
  "./assets/parte-T3HVJQGI.js",
  "./assets/parte-TMKJF47M.js",
  "./assets/parte-TU5SC6WN.js",
  "./assets/parte-UGZ6U3TW.js",
  "./assets/parte-UMUSFCDJ.js",
  "./assets/parte-UOYZSQDK.js",
  "./assets/parte-UOZKFLBC.js",
  "./assets/parte-UTQJDUAI.js",
  "./assets/parte-VBCVRT3T.js",
  "./assets/parte-VE7FYP4Z.js",
  "./assets/parte-VGZFN7TH.js",
  "./assets/parte-W5PG2ZRJ.js",
  "./assets/parte-WENPOWDB.js",
  "./assets/parte-WKHRIQLH.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-WVBMIPVN.js",
  "./assets/parte-XRVE4IAE.js",
  "./assets/parte-YIRM3ODU.js",
  "./assets/parte-YLVXRU6Q.js",
  "./assets/parte-YLZINZYI.js",
  "./assets/parte-ZADZROHZ.js",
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
