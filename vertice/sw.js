/* EFCdocs — sw.js (gerado no build; não edite o de dist/).
   Guarda a TELA do app no aparelho para abrir sem internet. Os arquivos do usuário ficam no IndexedDB, fora deste cache.
   REGRA DE CONVIVÊNCIA: EFClaudian, EFCquiz e EFCdocs dividem o mesmo site. Este arquivo só mexe em
   caches que começam com "vertice-" (até a v0.6.73, "efcdocs-"); nunca lê, troca nem apaga cache de outro app. */
const VERSAO = 'vertice-v0.6.168';
const PREFIXO = 'vertice-'; /* v0.6.74: era efcdocs- (endereço antigo); os caches efcdocs-* ficam para o sw antigo */
const ARQUIVOS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/app-JAJABUQC.css",
  "./assets/app-BVRJH3BV.js",
  "./assets/parte-2BPG6JBD.js",
  "./assets/parte-2E4C6NQY.js",
  "./assets/parte-2QWBD4SR.js",
  "./assets/parte-2RWL2SUL.js",
  "./assets/parte-346BSXFI.js",
  "./assets/parte-3AMGXNQZ.js",
  "./assets/parte-3ATUYBUM.js",
  "./assets/parte-3QT6MSOH.js",
  "./assets/parte-3X45DZ5K.js",
  "./assets/parte-44HY6PS5.js",
  "./assets/parte-47ULGCVG.js",
  "./assets/parte-4C74T6PA.js",
  "./assets/parte-4I3Q4GKW.js",
  "./assets/parte-4KCS7U7A.js",
  "./assets/parte-4LHRZJLP.js",
  "./assets/parte-4MPM62JW.js",
  "./assets/parte-4N25Y2GJ.js",
  "./assets/parte-4Q2SJJJ5.js",
  "./assets/parte-4T47IYXC.js",
  "./assets/parte-4VIYCBDS.js",
  "./assets/parte-4VZ7X7XP.js",
  "./assets/parte-4XK2PP75.js",
  "./assets/parte-5JPBDZ5V.js",
  "./assets/parte-5K6IRGZZ.js",
  "./assets/parte-5MSEEP4L.js",
  "./assets/parte-5NZ5I7T7.js",
  "./assets/parte-5U76AB6Z.js",
  "./assets/parte-5VFJZ4WS.js",
  "./assets/parte-5VRKIKIW.js",
  "./assets/parte-6FOSFFOB.js",
  "./assets/parte-6MJ53TZK.js",
  "./assets/parte-6QF3OPYG.js",
  "./assets/parte-6W3RAUMQ.js",
  "./assets/parte-77GL3JAB.js",
  "./assets/parte-7CMSSIER.js",
  "./assets/parte-7DXKAWHA.js",
  "./assets/parte-7I7RC7YK.js",
  "./assets/parte-7KBGD6K4.js",
  "./assets/parte-7OUG7ZNM.js",
  "./assets/parte-7UJNWY3E.js",
  "./assets/parte-7XAHOWM2.js",
  "./assets/parte-7ZQCNYSG.js",
  "./assets/parte-A3XMZBAY.js",
  "./assets/parte-ABVXXSYO.js",
  "./assets/parte-ACZHDCKH.js",
  "./assets/parte-ATEWFUMZ.js",
  "./assets/parte-B2TTDYLQ.js",
  "./assets/parte-B3Z7POQM.js",
  "./assets/parte-BAYXKNVQ.js",
  "./assets/parte-BB3KQGXN.js",
  "./assets/parte-BFLOXLAU.js",
  "./assets/parte-BFUM4PBR.js",
  "./assets/parte-BOHAJNRT.js",
  "./assets/parte-BVWZNWAB.js",
  "./assets/parte-C55NWXCZ.js",
  "./assets/parte-CEP2UGMZ.js",
  "./assets/parte-CQARUPUO.js",
  "./assets/parte-CUB4Q5JO.js",
  "./assets/parte-DOVOO63Y.js",
  "./assets/parte-DQCPTFZD.js",
  "./assets/parte-DRSRP3TA.js",
  "./assets/parte-DXG3BZJ3.js",
  "./assets/parte-DZIMQYSP.js",
  "./assets/parte-E3WKVXXR.js",
  "./assets/parte-EBHZ5HOC.js",
  "./assets/parte-EKUZSN52.js",
  "./assets/parte-EMM7QK43.js",
  "./assets/parte-F4SN7AKV.js",
  "./assets/parte-F5FLBTSI.js",
  "./assets/parte-FAYDWSCT.js",
  "./assets/parte-FZBLDDH6.js",
  "./assets/parte-G4FFL7CQ.js",
  "./assets/parte-G5FADYQ4.js",
  "./assets/parte-G64WIBAA.js",
  "./assets/parte-G6VTXSIT.js",
  "./assets/parte-G7BZO2R7.js",
  "./assets/parte-GRXCW3ZM.js",
  "./assets/parte-GZXE5EQB.js",
  "./assets/parte-H4C6L2I6.js",
  "./assets/parte-HE3VRUKJ.js",
  "./assets/parte-HNTMRXFB.js",
  "./assets/parte-HQ7LNRRA.js",
  "./assets/parte-HWHHJDBO.js",
  "./assets/parte-HZSGSZZZ.js",
  "./assets/parte-IG6K2DRH.js",
  "./assets/parte-IGUCRXGC.js",
  "./assets/parte-IXVLKSZA.js",
  "./assets/parte-JFMHPLNV.js",
  "./assets/parte-K56DWMS6.js",
  "./assets/parte-KG2GUXEW.js",
  "./assets/parte-KHSMFYA2.js",
  "./assets/parte-KJ74GLNQ.js",
  "./assets/parte-KLGPWJLC.js",
  "./assets/parte-KODUHCHL.js",
  "./assets/parte-KT5UADTD.js",
  "./assets/parte-KUGAPDUX.js",
  "./assets/parte-LDXE3IIQ.js",
  "./assets/parte-LIY2H4J7.js",
  "./assets/parte-LPDUL5RG.js",
  "./assets/parte-LSE3AA3J.js",
  "./assets/parte-LZ6HJLWB.js",
  "./assets/parte-MFAJDPFZ.js",
  "./assets/parte-MMCA7FO4.js",
  "./assets/parte-MN256K4Q.js",
  "./assets/parte-MSAR7YD4.js",
  "./assets/parte-MWX4JNSX.js",
  "./assets/parte-N52Q2IBO.js",
  "./assets/parte-N7GUAP36.js",
  "./assets/parte-NFFUTHC3.js",
  "./assets/parte-NJZT6MOX.js",
  "./assets/parte-NKZZHSKG.js",
  "./assets/parte-NL3VTU55.js",
  "./assets/parte-NMLXXF3K.js",
  "./assets/parte-OFNJ7EIO.js",
  "./assets/parte-OKADDMNJ.js",
  "./assets/parte-OR6MD2X2.js",
  "./assets/parte-OYB5PAHB.js",
  "./assets/parte-PGVE53UF.js",
  "./assets/parte-PSVZVG3A.js",
  "./assets/parte-PW3ROSRO.js",
  "./assets/parte-PYS3URJ3.js",
  "./assets/parte-PYXSEVXA.js",
  "./assets/parte-QFKR3D5V.js",
  "./assets/parte-QG7R37QY.js",
  "./assets/parte-QIRQUM4M.js",
  "./assets/parte-QMPGP5DN.js",
  "./assets/parte-QPEA7TXF.js",
  "./assets/parte-QPSZGNTK.js",
  "./assets/parte-QRFLAFWG.js",
  "./assets/parte-R3XBODGA.js",
  "./assets/parte-RB6WAYWE.js",
  "./assets/parte-RBKDDYE4.js",
  "./assets/parte-RDBCLL7A.js",
  "./assets/parte-RGAH6UUT.js",
  "./assets/parte-RWCA2TKF.js",
  "./assets/parte-S4C4V2DX.js",
  "./assets/parte-S5HU5CQU.js",
  "./assets/parte-SE3LSWBN.js",
  "./assets/parte-SFENCIX4.js",
  "./assets/parte-SXZQ4PL5.js",
  "./assets/parte-T3ZPYUM4.js",
  "./assets/parte-T6XFYGXL.js",
  "./assets/parte-TCPOPEID.js",
  "./assets/parte-TM76PHMT.js",
  "./assets/parte-TME6ZFUT.js",
  "./assets/parte-TOA3DJX3.js",
  "./assets/parte-TRTNNHWM.js",
  "./assets/parte-U2ZNJXKV.js",
  "./assets/parte-UTDRYEUZ.js",
  "./assets/parte-UZLVAE7Z.js",
  "./assets/parte-V6MRDJBK.js",
  "./assets/parte-VAFFTFTG.js",
  "./assets/parte-VE7FYP4Z.js",
  "./assets/parte-VO5HTJ6H.js",
  "./assets/parte-VUSLAB4J.js",
  "./assets/parte-VVFJ2WZD.js",
  "./assets/parte-WIHEN5YF.js",
  "./assets/parte-WJH3PAWP.js",
  "./assets/parte-WLS57KNW.js",
  "./assets/parte-WN3XJ2CM.js",
  "./assets/parte-WPRSYEMH.js",
  "./assets/parte-XC6ZJJL7.js",
  "./assets/parte-XOOVXQBQ.js",
  "./assets/parte-XOXBMMNP.js",
  "./assets/parte-XQVUFUFF.js",
  "./assets/parte-XRVE4IAE.js",
  "./assets/parte-XYOOAAUC.js",
  "./assets/parte-XZM5U3FW.js",
  "./assets/parte-YACSNPYN.js",
  "./assets/parte-YCZPCOVH.js",
  "./assets/parte-YHRY4HEP.js",
  "./assets/parte-YK64KHRN.js",
  "./assets/parte-YLVXRU6Q.js",
  "./assets/parte-YONXUJDX.js",
  "./assets/parte-YTFITC2U.js",
  "./assets/parte-YXIBL7HV.js",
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
