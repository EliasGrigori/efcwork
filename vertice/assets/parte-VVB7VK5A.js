var i=null;async function u({raiz:t,largura:m,altura:p,papeis:d=null},c){i&&i();let e=document.createElement("style");e.setAttribute("data-dc-imprimir",""),e.textContent=`@media screen { .dc-imprimir { display: none !important; } }
@media print {
  @page { size: ${m}pt ${p}pt; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
  body > *:not(.dc-imprimir) { display: none !important; }
  .dc-imprimir { display: block !important; }
  .dc-imprimir .dc-pg { break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .dc-imprimir .dc-pg:last-child { break-after: auto; page-break-after: auto; }
${(d||[]).map(([a,n],o)=>`  @page pg${o} { size: ${n.largura}pt ${n.altura}pt; margin: 0; }
  .dc-imprimir .dc-pg[data-papel="${a}"] { page: pg${o}; }`).join(`
`)}
}`,document.head.appendChild(e),document.body.appendChild(t);let l=document.title;document.title=String(c||"Documento").replace(/[\\/:*?"<>|]/g,"_"),await Promise.all([...t.querySelectorAll("img")].map(a=>a.decode?a.decode().catch(()=>{}):null)),document.fonts&&document.fonts.ready&&await document.fonts.ready,t.querySelector("[data-cadeia]")&&(await import("./parte-I6H2PWRG.js")).ajustarCadeias(document),(await import("./parte-UGLOLQPF.js")).numeraisNaFolha(t);let r=()=>{t.remove(),e.remove(),document.title=l,removeEventListener("afterprint",r),i=null};i=r,addEventListener("afterprint",r),window.print()}export{u as a};
