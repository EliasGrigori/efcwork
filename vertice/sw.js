/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.152';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-GSVIN4ZY.css",
  "./assets/app-XQ223YDC.js",
  "./assets/parte-2YDLMBXK.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4IR2RTZD.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-5EUMGJI4.js",
  "./assets/parte-5GW544SW.js",
  "./assets/parte-5VFJZ4WS.js",
  "./assets/parte-6H4VC2WY.js",
  "./assets/parte-6TVH5LWR.js",
  "./assets/parte-7MCTZEOP.js",
  "./assets/parte-7OPB5NNN.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-AFSZBL3W.js",
  "./assets/parte-AXXNAI6A.js",
  "./assets/parte-BHGATMYY.js",
  "./assets/parte-BVWZNWAB.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CEP2UGMZ.js",
  "./assets/parte-CV25FJCS.js",
  "./assets/parte-DDS6VPVE.js",
  "./assets/parte-DGATLTNU.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-ED7GNSP5.js",
  "./assets/parte-EFNYTNMF.js",
  "./assets/parte-EMM7QK43.js",
  "./assets/parte-EOR45IXU.js",
  "./assets/parte-EOUBYQYX.js",
  "./assets/parte-ESANFYQE.js",
  "./assets/parte-EVNE3UQP.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-FDSXJAZB.js",
  "./assets/parte-FP22ZRRA.js",
  "./assets/parte-FVQTKGFG.js",
  "./assets/parte-FXWHVKVO.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-GITBNQW7.js",
  "./assets/parte-H4C6L2I6.js",
  "./assets/parte-IER3DASM.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-JFMHPLNV.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-LCO7CGAD.js",
  "./assets/parte-LHSZOMDD.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LO2FRVJC.js",
  "./assets/parte-LUQGG2CA.js",
  "./assets/parte-M3657LJ3.js",
  "./assets/parte-MAI737XZ.js",
  "./assets/parte-MFAJDPFZ.js",
  "./assets/parte-MJTBHGRK.js",
  "./assets/parte-MPGBDJHC.js",
  "./assets/parte-MRZ6B4Q3.js",
  "./assets/parte-MS3AISNE.js",
  "./assets/parte-MTZK5JT6.js",
  "./assets/parte-NG42HJ6R.js",
  "./assets/parte-NRC5IO4V.js",
  "./assets/parte-NTMVKYDN.js",
  "./assets/parte-O54U36KB.js",
  "./assets/parte-OCBAS3XH.js",
  "./assets/parte-OFNJ7EIO.js",
  "./assets/parte-OSIH2KHT.js",
  "./assets/parte-PEK3SDOI.js",
  "./assets/parte-PF5EAML2.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-PTOE3ZH7.js",
  "./assets/parte-PTZINMJK.js",
  "./assets/parte-PXRKG5WY.js",
  "./assets/parte-Q57FFPRA.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-QVOJOYYR.js",
  "./assets/parte-R3XBODGA.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-RGERQFSU.js",
  "./assets/parte-RJRRKB23.js",
  "./assets/parte-RLNJMOUU.js",
  "./assets/parte-RQ2KAKQP.js",
  "./assets/parte-RV4RH4Q4.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SI6H2YQM.js",
  "./assets/parte-SRBLTBEP.js",
  "./assets/parte-TKG6NSOV.js",
  "./assets/parte-TOA3DJX3.js",
  "./assets/parte-TTWTRU75.js",
  "./assets/parte-U3GXWCD6.js",
  "./assets/parte-UG5ZAG7G.js",
  "./assets/parte-V6B465DG.js",
  "./assets/parte-VE7FYP4Z.js",
  "./assets/parte-VXOBRN37.js",
  "./assets/parte-W3HYEMTH.js",
  "./assets/parte-W5TE52HJ.js",
  "./assets/parte-WBCZETVD.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-WXYYLFLG.js",
  "./assets/parte-X2EHDWRD.js",
  "./assets/parte-XOGBENKG.js",
  "./assets/parte-YIEC6TWO.js",
  "./assets/parte-Z37M2NRJ.js",
  "./assets/parte-ZMKFI23D.js",
  "./assets/parte-ZQBZLDLT.js",
  "./assets/parte-ZUYUZZUR.js",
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
