/* ===== exporta.js ===== */
/* Monitoramento · exporta.js — v0.6.9: baixar contornos e halos em KML (Google Earth) e GeoJSON (QGIS e outros).
   Recebe "feições" simples: { nome, desc?, aneis: [externo, buraco1, ...] } (cada anel [[lat,lng],...]) ou { nome, desc?, ponto: [lat,lng] }.
   Sem dependência; o KML volta no próprio app por "Importar arquivo". Prefixo: Exporta. */
const Exporta = (function () {
  const xml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
  const r7 = x => Math.round(x * 1e7) / 1e7;
  /* anel fechado (o primeiro ponto repete no fim) e sem pontos repetidos em seguida */
  function fecha(A) { A = A.map(p => [r7(p[0]), r7(p[1])]); /* revisor 15: arredonda antes de tirar os repetidos */ const B = A.filter((p, i) => !i || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]); if (B.length && (B[0][0] !== B[B.length - 1][0] || B[0][1] !== B[B.length - 1][1])) B.push(B[0]); return B; }
  /* área com sinal no plano lng × lat (positivo = anti-horário) */
  const sinal = A => { let s = 0; for (let i = 0; i + 1 < A.length; i++) s += A[i][1] * A[i + 1][0] - A[i + 1][1] * A[i][0]; return s; };
  const gira = (A, anti) => ((sinal(A) > 0) === anti ? A : A.slice().reverse());
  /* revisor 6: com estilo, para o Google Earth não pintar de branco por cima do satélite (KML usa aabbggrr) */
  const ESTILOS = '<Style id="contorno"><LineStyle><color>ffffffff</color><width>2</width></LineStyle><PolyStyle><color>26ffffff</color></PolyStyle></Style>' +
    '<Style id="halo"><LineStyle><color>ff4ec1f2</color><width>1.5</width></LineStyle><PolyStyle><color>404ec1f2</color></PolyStyle></Style>';
  function kml(feicoes, titulo) {
    const pm = f => '<Placemark><name>' + xml(f.nome) + '</name>' + (f.desc ? '<description>' + xml(f.desc) + '</description>' : '') + (f.ponto ? '' : '<styleUrl>#' + (f.estilo === 'halo' ? 'halo' : 'contorno') + '</styleUrl>') +
      (f.ponto ? '<Point><coordinates>' + r7(f.ponto[1]) + ',' + r7(f.ponto[0]) + ',0</coordinates></Point>' :
        '<Polygon>' + f.aneis.map((A, i) => (i ? '<innerBoundaryIs>' : '<outerBoundaryIs>') + '<LinearRing><coordinates>' + gira(fecha(A), !i).map(p => r7(p[1]) + ',' + r7(p[0]) + ',0').join(' ') + '</coordinates></LinearRing>' + (i ? '</innerBoundaryIs>' : '</outerBoundaryIs>')).join('') + '</Polygon>') + '</Placemark>';
    return '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + xml(titulo) + '</name>' + ESTILOS + '\n' + feicoes.map(pm).join('\n') + '\n</Document></kml>\n';
  }
  function geojson(feicoes) {
    return JSON.stringify({ type: 'FeatureCollection', features: feicoes.map(f => ({ type: 'Feature', properties: Object.assign({ name: f.nome, nome: f.nome } /* v0.6.28 · ITEM 463 */, f.desc ? { descricao: f.desc } : {}, f.props || {}), /* v0.7.40: campos a mais (ex.: o estádio) */
      geometry: f.ponto ? { type: 'Point', coordinates: [r7(f.ponto[1]), r7(f.ponto[0])] } : { type: 'Polygon', coordinates: f.aneis.map((A, i) => gira(fecha(A), !i).map(p => [r7(p[1]), r7(p[0])])) } })) }, null, 1) + '\n';
  }
  /* nome de arquivo sem acento nem símbolo: "TD03 contorno.kml" → "TD03-contorno.kml" */
  const nomeArq = (base, ext) => String(base || 'contorno').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.' + ext;
  function baixar(nome, txt, tipo) {
    const blob = new Blob([txt], { type: tipo }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 60000); /* revisor 5: o Safari pode pedir confirmação; o link vive 1 minuto */
  }
  function arquivo(feicoes, base, formato) {
    if (formato === 'geojson') baixar(nomeArq(base, 'geojson'), geojson(feicoes), 'application/geo+json');
    else baixar(nomeArq(base, 'kml'), kml(feicoes, base), 'application/vnd.google-earth.kml+xml');
    return nomeArq(base, formato === 'geojson' ? 'geojson' : 'kml');
  }
  /* revisor 5: no celular, a folha de compartilhar com o arquivo (iPhone: Salvar em Arquivos); se não der, o download.
     Devolve { como: 'share' | 'baixou' | 'cancelou', nome } */
  async function entrega(feicoes, base, formato, celular) {
    const gj = formato === 'geojson', nome = nomeArq(base, gj ? 'geojson' : 'kml'), txt = gj ? geojson(feicoes) : kml(feicoes, base), tipo = gj ? 'application/geo+json' : 'application/vnd.google-earth.kml+xml';
    if (celular && typeof File === 'function' && navigator.canShare) { try { const fl = new File([txt], nome, { type: tipo }); if (navigator.canShare({ files: [fl] })) { await navigator.share({ files: [fl], title: nome }); return { como: 'share', nome }; } }
      catch (e) { if (e && e.name === 'AbortError') return { como: 'cancelou', nome }; } }
    baixar(nome, txt, tipo); return { como: 'baixou', nome };
  }
  return { kml, geojson, nomeArq, baixar, arquivo, entrega, fecha };
})();
if (typeof module !== 'undefined') module.exports = Exporta;

