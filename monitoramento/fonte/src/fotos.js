/* ===== fotos.js ===== */
/* Monitoramento · fotos.js — reduz a foto para caber no Firestore do plano gratuito (o Cloud Storage exige o plano Blaze).
   Alvo: lado maior de 900 px e até ~60 KB; a qualidade desce até caber. Prefixo: Fotos. */
const Fotos = (function () {
  const ALVO_KB = 60;
  function reduzir(arquivo, lado) {
    lado = lado || 900;
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(arquivo), im = new Image();
      im.onload = () => {
        URL.revokeObjectURL(url);
        const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        let q = .62, out = c.toDataURL('image/jpeg', q);
        while (out.length * 0.75 > ALVO_KB * 1024 && q > .3) { q -= .08; out = c.toDataURL('image/jpeg', q); }
        if (out.length * 0.75 > ALVO_KB * 1024) { /* ainda grande: diminui o lado */ const c2 = document.createElement('canvas'); c2.width = Math.round(c.width * .7); c2.height = Math.round(c.height * .7); c2.getContext('2d').drawImage(c, 0, 0, c2.width, c2.height); out = c2.toDataURL('image/jpeg', .5); }
        ok(out);
      };
      im.onerror = () => { URL.revokeObjectURL(url); no(new Error('foto')); };
      im.src = url;
    });
  }
  const kb = d => Math.round(d.length * 0.75 / 1024);
  return { reduzir, kb, ALVO_KB };
})();

