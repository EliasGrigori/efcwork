/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.156';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-T7BOMB3I.css",
  "./assets/app-E2TWLM4J.js",
  "./assets/parte-2SZERVS2.js",
  "./assets/parte-3INZIOQD.js",
  "./assets/parte-3NTN6T6T.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4A3IOTAG.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-4XOU3NWJ.js",
  "./assets/parte-52UDAITI.js",
  "./assets/parte-5EUMGJI4.js",
  "./assets/parte-5K6IRGZZ.js",
  "./assets/parte-5VFJZ4WS.js",
  "./assets/parte-5XSJD2FB.js",
  "./assets/parte-635QB4RM.js",
  "./assets/parte-6JOETZ73.js",
  "./assets/parte-6OO3IE3X.js",
  "./assets/parte-72JDFPWT.js",
  "./assets/parte-76LL24IX.js",
  "./assets/parte-7CHWQIZD.js",
  "./assets/parte-7MCTZEOP.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-AFSZBL3W.js",
  "./assets/parte-BHGATMYY.js",
  "./assets/parte-BQHJOZ7F.js",
  "./assets/parte-BVWZNWAB.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CEP2UGMZ.js",
  "./assets/parte-D2KNGRZB.js",
  "./assets/parte-DGATLTNU.js",
  "./assets/parte-DPM6EKEH.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-E6Y5S5L3.js",
  "./assets/parte-EG5ZR6CI.js",
  "./assets/parte-EMLYDNRK.js",
  "./assets/parte-EMM7QK43.js",
  "./assets/parte-EN3XOIER.js",
  "./assets/parte-EOR45IXU.js",
  "./assets/parte-EVNE3UQP.js",
  "./assets/parte-F4ABDTIM.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-FDSXJAZB.js",
  "./assets/parte-FP22ZRRA.js",
  "./assets/parte-FPQYI3D6.js",
  "./assets/parte-FXWHVKVO.js",
  "./assets/parte-G25EYL2T.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-GANWNPVD.js",
  "./assets/parte-H4C6L2I6.js",
  "./assets/parte-I2PF7NC2.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-IVUOICZS.js",
  "./assets/parte-J32WBT4F.js",
  "./assets/parte-JFMHPLNV.js",
  "./assets/parte-KJAAXJAF.js",
  "./assets/parte-KRTZPAOD.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-KVWP57FP.js",
  "./assets/parte-L3OAVLSS.js",
  "./assets/parte-LCO7CGAD.js",
  "./assets/parte-LHSZOMDD.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LO2FRVJC.js",
  "./assets/parte-LOJTZMQQ.js",
  "./assets/parte-LUQGG2CA.js",
  "./assets/parte-MAHCAJUT.js",
  "./assets/parte-MFAJDPFZ.js",
  "./assets/parte-MTZK5JT6.js",
  "./assets/parte-NG42HJ6R.js",
  "./assets/parte-NRC5IO4V.js",
  "./assets/parte-NTMVKYDN.js",
  "./assets/parte-NVVSHEYS.js",
  "./assets/parte-NWPMOHLV.js",
  "./assets/parte-NZ3PV2ST.js",
  "./assets/parte-OCBAS3XH.js",
  "./assets/parte-OFNJ7EIO.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-PLGOVVUZ.js",
  "./assets/parte-POHCXYHN.js",
  "./assets/parte-PTZINMJK.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-QVOJOYYR.js",
  "./assets/parte-QX5Y3HC3.js",
  "./assets/parte-QXVDJPKN.js",
  "./assets/parte-R3XBODGA.js",
  "./assets/parte-R7VOJ6DQ.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-RGERQFSU.js",
  "./assets/parte-RJRRKB23.js",
  "./assets/parte-RLNJMOUU.js",
  "./assets/parte-S2X6JPGO.js",
  "./assets/parte-S37QKMZH.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SI6H2YQM.js",
  "./assets/parte-TOA3DJX3.js",
  "./assets/parte-U3GXWCD6.js",
  "./assets/parte-UG5ZAG7G.js",
  "./assets/parte-UGJA4K7G.js",
  "./assets/parte-UPRK6J64.js",
  "./assets/parte-UTGRZWKE.js",
  "./assets/parte-V3DYOAWW.js",
  "./assets/parte-V6B465DG.js",
  "./assets/parte-VE7FYP4Z.js",
  "./assets/parte-VRXPOKKC.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-XJLRPVQ5.js",
  "./assets/parte-XOGBENKG.js",
  "./assets/parte-YIEC6TWO.js",
  "./assets/parte-YLVXRU6Q.js",
  "./assets/parte-YW4UUZEE.js",
  "./assets/parte-ZMKFI23D.js",
  "./assets/parte-ZO4QIKMD.js",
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
