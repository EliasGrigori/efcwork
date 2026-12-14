/* Dados (conferente de fora, ida e volta): a visita salva fica no aparelho depois de fechar o app, e a cópia de segurança
   devolve tudo igual num celular limpo. O conferente lê o banco do aparelho direto (DB.col), não a tela. */
import { servir, navegador, contexto, abrir, teste, confere } from '../_app.mjs'; import { fazVisita } from './_visita.mjs';
const GEO = { permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } };
/* foto do banco do aparelho, com a comparação do próprio teste (campos em ordem, sem o id) */
const fotoTudo = (p, L) => p.evaluate(async L => { const ord = v => (Array.isArray(v) ? v.map(ord) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((a, k) => { a[k] = ord(v[k]); return a; }, {}) : v);
  const o = {}; for (const col of L) { try { o[col] = (await DB.col(col).all()).map(x => { const y = Object.assign({}, x); delete y.id; return [x.id, JSON.stringify(ord(y))]; }).sort(); } catch (e) { o[col] = 'erro'; } } return o; }, L);
const temMarca = lista => lista !== 'erro' && lista.some(([, x]) => x.includes('_marcaTeste'));
export default [
  teste('a visita salva continua no aparelho depois de fechar e abrir o app', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO); let p = await abrir(c, s.url);
      const n0 = await p.evaluate(async () => (await DB.col('visitas').all()).length); await fazVisita(c, p, 2);
      const v = await p.evaluate(async () => (await DB.col('visitas').all()).filter(x => x.areaId === 'TD03').sort((a, b) => String(b.fim || '').localeCompare(String(a.fim || '')))[0]);
      confere(v && v.pontos.length === 2, 'a visita não foi salva com 2 pontos'); await p.close();
      p = await abrir(c, s.url); const n1 = await p.evaluate(async () => (await DB.col('visitas').all()).length);
      confere(n1 === n0 + 1, 'depois de abrir de novo: ' + n1 + ' visitas, esperava ' + (n0 + 1));
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('cópia de segurança: ida e volta num celular limpo, as 12 coleções e a visita em aberto, sem diferença', async () => {
    /* revisor da v0.7.35 (achado 1): a demonstração enche o banco de novo ao abrir, então antes da cópia o teste MARCA um documento
       de cada coleção (ou cria um, se a coleção estiver vazia). Assim o celular limpo fica diferente de verdade em todas as
       coleções, e só a cópia pode trazer as marcas de volta. A lista das coleções é escrita aqui (não vem do app), a comparação
       é feita por este teste (não pela função do app) e vale nos dois sentidos. */
    const LISTA = ['aplicacoes', 'chuva', 'config', 'estruturas', 'fixos', 'historico', 'moscas', 'notas', 'pivos', 'pragas', 'talhoes', 'visitas'];
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO); let p = await abrir(c, s.url);
      confere(JSON.stringify(await p.evaluate(() => Dados.COLECOES.slice().sort())) === JSON.stringify(LISTA), 'o app tem outra lista de coleções: ' + JSON.stringify(await p.evaluate(() => Dados.COLECOES)));
      await fazVisita(c, p, 3); await fazVisita(c, p, 2, { salvar: false }); /* uma salva e uma em aberto */
      await p.evaluate(async L => { for (const col of L) { const a = await DB.col(col).all(); const r = a.length ? DB.col(col).update(a[0].id, { _marcaTeste: 'antes-da-copia-' + col }) : DB.col(col).set('teste-' + col, { _marcaTeste: 'novo-' + col, nome: 'teste' }); await ((r && r.gravado) || r); } }, LISTA);
      const antes = await fotoTudo(p, LISTA), rasc = await p.evaluate(() => { const g = rascunhoCru(); return g && { areaId: g.areaId, n: (g.pontos || []).length, estadio: g.estadio }; });
      confere(rasc && rasc.n === 2, 'a visita em aberto não tem os 2 pontos antes da cópia');
      const texto = await p.evaluate(async () => Copia.texto(await montaCopia()));
      /* limpa numa página à parte, com o app já fechado (ao fechar, o app grava de novo a visita em aberto) */
      await p.close(); const pl = await c.newPage(); await pl.goto(s.url + 'LICENSE-leaflet.txt');
      await pl.evaluate(async () => { localStorage.clear(); const dbs = indexedDB.databases ? await indexedDB.databases() : []; await Promise.all(dbs.map(d => new Promise(r => { const q = indexedDB.deleteDatabase(d.name); q.onsuccess = q.onerror = q.onblocked = () => r(); }))); });
      await pl.close(); p = await abrir(c, s.url);
      confere(await p.evaluate(() => !rascunhoCru()), 'o celular limpo ainda tem a visita em aberto: o teste não provaria nada');
      const limpo = await fotoTudo(p, LISTA);
      for (const col of LISTA) confere(!temMarca(limpo[col]), 'o celular não ficou limpo na coleção ' + col + ': o teste não provaria nada');
      await p.evaluate(async t => { await copiaEscolhida(new File([t], 'copia.json')); }, texto); await p.waitForTimeout(500);
      await p.evaluate(async () => { if (!COPIA_TROCA) trocaCopia(); await devolverCopia(); }); await p.waitForTimeout(1500);
      const depois = await fotoTudo(p, LISTA), difs = [];
      for (const col of LISTA) { if (antes[col] === 'erro' || depois[col] === 'erro') { difs.push(col + ' não deu para ler'); continue; }
        const A = new Map(antes[col]), Dp = new Map(depois[col]);
        for (const [id, x] of A) if (Dp.get(id) !== x) difs.push(col + '/' + id + (Dp.has(id) ? ' diferente' : ' faltando'));
        for (const id of Dp.keys()) if (!A.has(id)) difs.push(col + '/' + id + ' sobrando'); }
      confere(!difs.length, difs.length + ' diferença(s): ' + difs.slice(0, 6).join(', '));
      const r2 = await p.evaluate(() => { const g = rascunhoCru(); return g && { areaId: g.areaId, n: (g.pontos || []).length, estadio: g.estadio }; });
      confere(r2 && r2.areaId === rasc.areaId && r2.n === rasc.n && r2.estadio === rasc.estadio, 'a visita em aberto voltou diferente: ' + JSON.stringify(r2) + ', esperava ' + JSON.stringify(rasc));
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
];
