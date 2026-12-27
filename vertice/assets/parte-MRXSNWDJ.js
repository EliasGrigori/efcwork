var b={w:842,h:595},G={"\u20AC":128,"\u201A":130,"\u201E":132,"\u2026":133,"\u2018":145,"\u2019":146,"\u201C":147,"\u201D":148,"\u2022":149,"\u2013":150,"\u2014":151,\u0192:131,"\u2020":134,"\u2021":135,"\u02C6":136,"\u2030":137,\u0160:138,"\u2039":139,\u0152:140,\u017D:142,"\u02DC":152,"\u2122":153,\u0161:154,"\u203A":155,\u0153:156,\u017E:158,\u0178:159,"\u2212":45,"\u2010":45,"\u2011":45,"\u2002":32,"\u2003":32,"\u2009":32,"\u202F":160},_=n=>{let e=n.codePointAt(0);return G[n]!=null||e<128||e>=160&&e<=255};function P(n){let e="";for(let o of String(n)){let r=G[o]??o.codePointAt(0);r>255&&(r=63);let h=String.fromCharCode(r);e+=h==="("||h===")"||h==="\\"?"\\"+h:r<32?" ":h}return"("+e+")"}function S(n){let e="FEFF";for(let o of String(n)){let r=o.codePointAt(0);if(r>65535){e+="003F";continue}e+=r.toString(16).toUpperCase().padStart(4,"0")}return"<"+e+">"}function w(n,e){return String(n).length*e*.52}function p(n){let e=new Uint8Array(n.length);for(let o=0;o<n.length;o++)e[o]=n.charCodeAt(o)&255;return e}function k({titulo:n="",rodape:e="",folhas:o}){let E=b.w-56,f=b.h-46-30,m=o.length,d=[],c=t=>(d.push(t),d.length),W=o.map((t,i)=>5+i*3);c("<< /Type /Catalog /Pages 2 0 R >>"),c(`<< /Type /Pages /Kids [${W.map(t=>t+" 0 R").join(" ")}] /Count ${m} >>`),c("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"),c("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"),o.forEach((t,i)=>{let{jpeg:s,noTopo:H=!1,direita:y=""}=t,a=t.pagina||b,l=t.margem!=null?t.margem:28,M=Math.min(E/s.w,f/s.h),B=t.area?t.area.w:s.w*M,u=t.area?t.area.h:s.h*M,Q=t.area?t.area.x:28+(E-B)/2,v=t.area?a.h-t.area.y-u:H?30+f-u:30+(f-u)/2,L=a.w-l*2,x=String(n),N=L-w(y,9)-24;for(;x.length>4&&w(x,13)>N;)x=x.slice(0,-2);x!==String(n)&&(x=x.slice(0,-1)+"\u2026");let O=m>1?`${e} \xB7 folha ${i+1} de ${m}`:e,T=t.area?Math.max(14,t.area.y-14):30,U=t.area?Math.max(10,a.h-t.area.y-t.area.h-16):14,V=[...t.semTexto?[]:["q 0.12 0.15 0.18 rg",`BT /F2 13 Tf ${l} ${a.h-T} Td ${P(x)} Tj ET`,`BT /F1 9 Tf ${(a.w-l-w(y,9)).toFixed(1)} ${a.h-T+1} Td ${P(y)} Tj ET`,"Q",`q 0.82 0.84 0.87 RG 0.6 w ${l} ${a.h-T-8} m ${a.w-l} ${a.h-T-8} l S Q`],`q ${B.toFixed(2)} 0 0 ${u.toFixed(2)} ${Q.toFixed(2)} ${v.toFixed(2)} cm /Im1 Do Q`,...t.semTexto?[]:[`q 0.45 0.48 0.52 rg BT /F1 8 Tf ${l} ${U} Td ${P(O)} Tj ET Q`]].join(`
`),D=5+i*3;c(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${+a.w.toFixed(2)} ${+a.h.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Im1 ${D+2} 0 R >> >> /Contents ${D+1} 0 R >>`);let I=p(V);c({dict:`<< /Length ${I.length} >>`,stream:I}),c({dict:`<< /Type /XObject /Subtype /Image /Width ${s.w} /Height ${s.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.bytes.length} >>`,stream:s.bytes})}),c(`<< /Title ${S(n)} /Producer ${S("V\xE9rtice Docs")} /Creator ${S("V\xE9rtice Docs")} >>`);let j=[],$=0,g=t=>{j.push(t),$+=t.length};g(p(`%PDF-1.4
%\xE2\xE3\xCF\xD3
`));let A=[];d.forEach((t,i)=>{A.push($),typeof t=="string"?g(p(`${i+1} 0 obj
${t}
endobj
`)):(g(p(`${i+1} 0 obj
${t.dict}
stream
`)),g(t.stream),g(p(`
endstream
endobj
`)))});let q=$,F=`xref
0 ${d.length+1}
0000000000 65535 f 
`;for(let t of A)F+=String(t).padStart(10,"0")+` 00000 n 
`;F+=`trailer
<< /Size ${d.length+1} /Root 1 0 R /Info ${d.length} 0 R >>
startxref
${q}
%%EOF
`,g(p(F));let R=new Uint8Array($),C=0;for(let t of j)R.set(t,C),C+=t.length;return R}export{_ as a,P as b,S as c,k as d};
