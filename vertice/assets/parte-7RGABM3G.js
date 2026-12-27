var v=15728640;function S(t){let n=t instanceof Uint8Array?t:new Uint8Array(t),e="";for(let r=0;r<n.length;r+=32768)e+=String.fromCharCode.apply(null,n.subarray(r,r+32768));return btoa(e)}function U(t){let n=atob(String(t||"")),e=new Uint8Array(n.length);for(let r=0;r<n.length;r++)e[r]=n.charCodeAt(r);return e}async function j(t){let n=await crypto.subtle.digest("SHA-256",t);return Array.from(new Uint8Array(n)).map(e=>e.toString(16).padStart(2,"0")).join("")}var D=t=>{let n="";for(let e=0;e<t.length;e+=32768)n+=String.fromCharCode.apply(null,t.subarray(e,e+32768));return n};function R(t){let n=t instanceof Uint8Array?t:new Uint8Array(t),e=D(n);if(e.slice(0,5)!=="%PDF-")return null;let r=(e.match(/\/Type\s*\/Page(?![a-z])/g)||[]).length||1,o=/\/MediaBox\s*\[\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)/.exec(e),i=o?Number(o[3])-Number(o[1])>Number(o[4])-Number(o[2]):!1;return{paginas:Math.min(r,999),orient:i?"paisagem":"retrato"}}function M(t){let n=String(t&&t.name||"").toLowerCase(),e=String(t&&t.type||"");return/\.pdf$/.test(n)||e==="application/pdf"?"pdf":/\.(jpe?g|png|webp)$/.test(n)||/^image\/(jpeg|png|webp)$/.test(e)?"foto":""}async function C(t,{origem:n="pdf",arquivo:e=""}={}){let r=t instanceof Uint8Array?t:new Uint8Array(t),o=R(r);if(!o)throw new Error("Este arquivo n\xE3o \xE9 um PDF.");if(r.length>15728640)throw new Error("PDF grande demais ("+(r.length/1048576).toFixed(1).replace(".",",")+" MB). O limite \xE9 15 MB.");return{pdf:S(r),bytes:r.length,sha256:await j(r),paginas:o.paginas,orient:o.orient,origem:n,arquivo:String(e||"").slice(0,160)}}async function F(t){let n=URL.createObjectURL(t);try{let e=await new Promise((m,h)=>{let p=new Image;p.onload=()=>m(p),p.onerror=()=>h(new Error("N\xE3o deu para abrir a foto (use JPG ou PNG).")),p.src=n}),r=2200,o=Math.min(1,r/Math.max(e.naturalWidth,e.naturalHeight)),i=Math.max(1,Math.round(e.naturalWidth*o)),s=Math.max(1,Math.round(e.naturalHeight*o)),c=document.createElement("canvas");c.width=i,c.height=s;let l=c.getContext("2d");l.fillStyle="#fff",l.fillRect(0,0,i,s),l.drawImage(e,0,0,i,s);let u=new Uint8Array(await(await fetch(c.toDataURL("image/jpeg",.85))).arrayBuffer());return E(u,i,s)}finally{URL.revokeObjectURL(n)}}function E(t,n,e){let r=n>e,o=r?842:595,i=r?595:842,s=24,c=Math.min((o-2*s)/n,(i-2*s)/e),l=+(n*c).toFixed(2),u=+(e*c).toFixed(2),m=+((o-l)/2).toFixed(2),h=+((i-u)/2).toFixed(2),p="q "+l+" 0 0 "+u+" "+m+" "+h+" cm /Im0 Do Q",g=a=>new TextEncoder().encode(a),x=[],w=[],f=0,d=a=>{x.push(a),f+=a.length};d(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10])),["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+o+" "+i+"] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",null,"<< /Length "+p.length+` >>
stream
`+p+`
endstream`].forEach((a,A)=>{w.push(f),a?d(g(A+1+` 0 obj
`+a+`
endobj
`)):(d(g(`4 0 obj
<< /Type /XObject /Subtype /Image /Width `+n+" /Height "+e+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+t.length+` >>
stream
`)),d(t),d(g(`
endstream
endobj
`)))});let P=f;d(g(`xref
0 6
0000000000 65535 f 
`+w.map(a=>String(a).padStart(10,"0")+` 00000 n 
`).join("")+`trailer
<< /Size 6 /Root 1 0 R >>
startxref
`+P+`
%%EOF
`));let y=new Uint8Array(f),b=0;return x.forEach(a=>{y.set(a,b),b+=a.length}),y}async function L(t){let n=M(t);if(!n)throw new Error("Escolha um PDF ou a foto de um papel (JPG ou PNG).");let e=n==="pdf"?new Uint8Array(await t.arrayBuffer()):await F(t);return C(e,{origem:n,arquivo:t.name})}var N=t=>String(t||"").replace(/\.(pdf|jpe?g|png|webp)$/i,"").replace(/[\\/:*?"<>|]/g," ").replace(/\s+/g," ").trim().slice(0,120),T=t=>new Blob([U(t&&t.pdf)],{type:"application/pdf"});export{v as a,S as b,U as c,R as d,M as e,C as f,F as g,E as h,L as i,N as j,T as k};
