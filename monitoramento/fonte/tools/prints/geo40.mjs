import { servir, navegador, contexto, abrir } from '../../testes/_app.mjs';
const [dist] = process.argv.slice(2), s = await servir(dist), b = await navegador(), c = await contexto(b), p = await abrir(c, s.url);
console.log(await p.evaluate(() => { const t = D.talhoes.find(x => x.codigo === 'TD03'), f = feicoesTalhao(t); return JSON.stringify(JSON.parse(Exporta.geojson(f)).features[0].properties) + ' || ' + (Exporta.kml(f, 'TD03').match(/<description>[^<]*<\/description>/) || [''])[0]; }));
await b.close(); s.fechar();
