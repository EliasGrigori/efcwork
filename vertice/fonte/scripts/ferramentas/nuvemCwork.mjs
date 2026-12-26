/* v0.6.266: a nuvem do Cwork DE VERDADE nos testes, sem mexer nele: o código da porta (vtNuvemListar, Ler e Gravar) é lido do próprio
   projeto/src/vertice.js deste repositório e grava num "Firestore" de mentira que confere as regras [R7a]/[R7b] que estão no ar.
   Dois navegadores com a mesma loja = dois aparelhos. Dados inventados. Sem o Cwork ao lado (cópia só do Vértice), existe() é false. */
import { existsSync, readFileSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const ARQ = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../projeto/src/vertice.js'), CINCO = ['Etiquetas', 'Fichas e custódias', 'Formulários', 'Fluxogramas', 'POPs e procedimentos'];
export const existe = () => existsSync(ARQ);
export function criarLoja() {
  const c = { vtd_arquivos: new Map(), vtd_partes: new Map() }, negados = []; let pausa = null;
  const nega = (m) => { negados.push(m); throw Object.assign(new Error('Missing or insufficient permissions. ' + m), { code: 'permission-denied' }); };
  const mapa = (x) => !!x && typeof x === 'object' && !Array.isArray(x), inteiro = Number.isInteger;
  /* as regras do Firestore, escritas de novo a partir de REGRAS-FIRESTORE-EFCwork-v0.6.97 */
  function gravar(u, col, id, n) {
    if (!u.salvar) nega('não é líder nem principal');
    if (col === 'vtd_partes') {
      if (c.vtd_partes.has(id)) nega('pedaço nunca muda'); const a = c.vtd_arquivos.get(n.arq);
      if (!(n.porId === u.uid && typeof n.arq === 'string' && n.arq.length > 0 && n.arq.length <= 80 && inteiro(n.versao) && inteiro(n.n) && n.n >= 0 && n.n < 200 && typeof n.b64 === 'string' && n.b64.length <= 900000 && id === `${n.arq}_${n.versao}_${u.uid}_${n.n}` && n.versao === (a ? a.versao : 0) + 1)) nega('pedaço fora da regra ' + id);
    } else {
      const v = c.vtd_arquivos.get(id), chaves = ['v', 'id', 'ficha', 'versao', 'versaoPartes', 'pasta', 'partes', 'partesDe', 'bytes', 'porId', 'porNome', 'em'];
      const parte = (k) => c.vtd_partes.has(`${id}_${n.versao}_${u.uid}_${k}`), prontos = (n.versaoPartes === n.versao && n.partesDe === u.uid && parte(0) && parte(n.partes - 1)) || (v && n.versaoPartes === v.versaoPartes && n.partesDe === v.partesDe && n.partes === v.partes && n.bytes === v.bytes);
      if (!(Object.keys(n).every((k) => chaves.includes(k)) && n.v === 1 && n.id === id && mapa(n.ficha) && CINCO.includes(n.pasta) && inteiro(n.versao) && inteiro(n.partes) && n.partes >= 1 && n.partes <= 200 && inteiro(n.bytes) && n.porId === u.uid && n.porNome === u.nome && prontos && n.versao === (v ? v.versao : 0) + 1)) nega('ficha fora da regra ' + id);
    }
    if (JSON.stringify(n).length > 1048576) nega('documento maior que 1 MB'); c[col].set(id, structuredClone(n)); return true;
  }
  const le = (u, d) => u.salvar || (u.le || CINCO).includes(d.pasta);
  return {
    ...c, negados, /** segura as gravações da ficha até soltar (para dois aparelhos pedirem juntos) */ segurar() { let s; pausa = new Promise((r) => { s = r; }); return () => { pausa = null; s(); }; },
    async pedir(u, { op, col, id, doc, o }) {
      if (op === 'set') { if (pausa && col === 'vtd_arquivos') await pausa; return gravar(u, col, id, doc); }
      if (op === 'get') { const d = c[col].get(id); if (!d) { if (!u.salvar) nega('não existe'); return null; } const a = col === 'vtd_partes' ? c.vtd_arquivos.get(d.arq) || {} : d; if (!le(u, a)) nega('sem leitura'); return structuredClone(d); }
      let l = [...c[col].values()]; if (o && o.igual) l = l.filter((d) => d[o.igual[0]] === o.igual[1]); else if (!u.salvar) nega('lista inteira'); if (l.some((d) => !le(u, d))) nega('pasta sem leitura'); return structuredClone(l.slice(0, (o && o.limit) || 2000));
    },
  };
}
/** A página de fora (no lugar do Cwork), com a porta de verdade. u = { uid, nome, perfil, estrela, salvar, le? } */
export async function moldura(ctx, base, u, loja, { rota = '#/inicio', w = 1366, h = 768 } = {}) {
  const src = readFileSync(ARQ, 'utf8'), miolo = src.slice(src.indexOf('const VT_PARTE = '), src.indexOf('try {\n  Object.defineProperty(window'));
  if (!miolo.includes('async function vtNuvemGravar')) throw new Error('a porta do Cwork mudou de lugar: ajuste nuvemCwork.mjs');
  const url = base + 'moldura-nuvem.html', pastas = CINCO.map((nome) => ({ nome, ler: u.salvar || (u.le || CINCO).includes(nome), editar: true, salvar: !!u.salvar }));
  await ctx.route(base + '__nuvem', async (r) => { try { r.fulfill({ contentType: 'application/json', body: JSON.stringify({ v: await loja.pedir(u, r.request().postDataJSON()) }) }); } catch (e) { r.fulfill({ contentType: 'application/json', body: JSON.stringify({ erro: e.message, code: e.code || '' }) }); } });
  await ctx.route(url, (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><meta charset="utf-8"><body style="margin:0"><script>
const DEMO = false, IP_PASTAS = ${JSON.stringify(CINCO)}, U = ${JSON.stringify(u)}, S = { user: U }, Audit = { log() {} }, nowISO = () => new Date().toISOString();
const vtUsuario = () => ({ uid: U.uid, nome: U.nome, perfil: U.perfil, estrela: !!U.estrela, acesso: U.salvar ? 'completo' : 'documento', salvar: !!U.salvar }), vtPastasDe = () => ${JSON.stringify(pastas)};
const pede = async (o) => { if (navigator.onLine === false) throw Object.assign(new Error('sem internet'), { code: 'unavailable' }); const r = await (await fetch('__nuvem', { method: 'POST', body: JSON.stringify(o) })).json(); if (r.erro) throw Object.assign(new Error(r.erro), { code: r.code }); return r.v; };
const Data = { col: (col) => ({ get: (id) => pede({ op: 'get', col, id }), fresco: (id) => pede({ op: 'get', col, id }), set: (id, doc) => pede({ op: 'set', col, id, doc }), frescos: (o) => pede({ op: 'lista', col, o }) }) };
${miolo}
Object.defineProperty(window, 'CworkPonteVertice', { value: Object.freeze({ versao: 1, recursos: ['usuario', 'evento', 'acesso', 'pastas', 'nuvem'], usuario: vtUsuario, pastas: vtPastasDe, nuvem: { listar: vtNuvemListar, ler: vtNuvemLer, gravar: vtNuvemGravar } }) });
<\/script><iframe id="vt" src="${base}?em=cwork${rota}" style="width:${w}px;height:${h}px;border:0"></iframe></body>` }));
  const p = await ctx.newPage(), erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.setDefaultTimeout(9000);
  await p.goto(url); const f = await (await p.waitForSelector('#vt')).contentFrame(); await f.waitForSelector('.wk-main, .pagina', { timeout: 20000 }); await p.waitForTimeout(900);
  return { p, f, erros, async recarregar(r) { await f.evaluate((x) => { if (x) location.hash = x; location.reload(); }, r || ''); await p.waitForTimeout(1500); } };
}
