var i=null;async function u({raiz:t,largura:p,altura:m,papeis:d=null},l){i&&i();let e=document.createElement("style");e.setAttribute("data-dc-imprimir",""),e.textContent=`@media screen { .dc-imprimir { display: none !important; } }
@media print {
  @page { size: ${p}pt ${m}pt; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; height: auto !important; min-height: 0 !important; overflow: visible !important; }
  body > *:not(.dc-imprimir) { display: none !important; }
  .dc-imprimir { display: block !important; }
  .dc-imprimir .dc-pg { break-after: page; page-break-after: always; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .dc-imprimir .dc-pg:last-child { break-after: auto; page-break-after: auto; }
${(d||[]).map(([a,n],o)=>`  @page pg${o} { size: ${n.largura}pt ${n.altura}pt; margin: 0; }
  .dc-imprimir .dc-pg[data-papel="${a}"] { page: pg${o}; }`).join(`
`)}
}`,document.head.appendChild(e),document.body.appendChild(t);let c=document.title;document.title=String(l||"Documento").replace(/[\\/:*?"<>|]/g,"_"),await Promise.all([...t.querySelectorAll("img")].map(a=>a.decode?a.decode().catch(()=>{}):null)),document.fonts&&document.fonts.ready&&await document.fonts.ready,(await import("./parte-2SS6SRRC.js")).acertarFlutuantes(t),(await import("./parte-W3FIIYJ3.js")).numeraisNaFolha(t);let r=()=>{t.remove(),e.remove(),document.title=c,removeEventListener("afterprint",r),i=null};i=r,addEventListener("afterprint",r),window.print()}export{u as a};
