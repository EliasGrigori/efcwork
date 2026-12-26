/* Vértice Docs v0.6.270 (0.8.66): "Propor mudança", do começo ao fim, dentro do Cwork DE VERDADE (demonstração dele, dados inventados).
   Precisa do Cwork v0.6.104 em diante: CWORK_DIR=<projeto/dist> testa um ainda não publicado. CEL=1: celular. TEMA=escuro. FOTOS=<pasta> */
import { readFileSync, existsSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { abrirNoCwork, quadros } from './layout/cwork.mjs';
const CEL = process.env.CEL === '1', FOTOS = process.env.FOTOS, raiz = process.env.CWORK_DIR || resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
if (!existsSync(raiz + '/index.html') || !readFileSync(raiz + '/index.html', 'utf8').includes("'vertice_rev'")) { console.log('pulado: o Cwork ao lado ainda não tem as propostas de revisão\n0 ok, 0 falha(s)'); process.exit(0); }
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const c = await abrirNoCwork({ w: CEL ? 390 : 1366, h: CEL ? 844 : 768, toque: CEL, tema: process.env.TEMA || '', escala: CEL ? 2 : 1 }), { p } = c; const w = (ms) => p.waitForTimeout(ms);
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0].slice(0, 260)); if (FOTOS) await p.screenshot({ path: `${FOTOS}/falha-${n.replace(/\W+/g, '-').slice(0, 30)}.png` }).catch(() => {}); } };
const foto = async (n) => { if (FOTOS) { await w(400); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
let f = c.f; const ID = 'drevteste01';
const cel = (k, v, x = {}) => [k, { v, ...x }];
/* a planilha inventada, direto na nuvem da demonstração, pela porta de verdade */
const conteudo = { ordem: ['a1', 'a2'], abas: { a1: { nome: 'Ficha', larg: { 0: 170, 1: 190 }, cel: Object.fromEntries([cel('A1', 'Controle de lavagem (inventado)'), cel('A3', 'Responsável'), cel('B3', 'Fulano de Tal'), cel('A4', 'Cloro (ppm)'), cel('B4', 100), cel('A5', 'Tempo (min)'), cel('B5', 15), cel('A6', 'Total'), ['B6', { f: 'B4+B5' }]]) }, a2: { nome: 'Notas', cel: Object.fromEntries([cel('A1', 'Trocar a água a cada turno')]) } } };
const entra = async (login) => { await p.evaluate(async () => { [...S.jnAbertas].forEach((x) => { if (x !== 'efcwork') jnTira(x); }); await Data.auth.signOut(); }); await w(700); await p.evaluate((l) => Data.auth.signIn(l, 'senha1234'), login); await p.waitForFunction((l) => S.user && S.user.login === l, login); await w(1200); if (await p.locator('#jn .jn-aw').count()) await p.evaluate(() => jnIr('efcwork')); };
const abrir = async (r) => { f = await c.abrir(r); return f; };
const naNuvem = () => p.evaluate(async (id) => { const r = await vtNuvemLer(id); return r && { versao: r.versao, por: r.ficha.alteradoPor, pacote: r.pacote }; }, ID);
const celula = async (k) => { const r = await naNuvem(); const t = r.pacote.fmt === 'gzip' ? await p.evaluate(async (d) => { const b = Uint8Array.from(atob(d), (x) => x.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }, r.pacote.dados) : r.pacote.dados; const o = JSON.parse(t); return { versao: r.versao, por: r.por, v: (o.abas.a1.cel[k] || {}).v }; };
let base = null; /* onde ficam as linhas 3 e 4 e a coluna B na folha (medido uma vez, com o documento ainda como era) */
const toca = async (k) => { /* toca na célula pela posição dela na folha, como a pessoa */
  const li = Number(k.slice(1)), co = k.charCodeAt(0) - 65; if (!base) base = await f.evaluate(() => { const F = document.querySelector('.md-folha').getBoundingClientRect(), t = [...document.querySelectorAll('.rv-folhas svg text')], r = (s) => { const b = t.find((x) => x.textContent.includes(s)).getBoundingClientRect(); return [(b.left - F.left) / F.width, (b.top + b.height / 2 - F.top) / F.height]; }; const a = r('Responsável'), b = r('Cloro'), d = r('Fulano'); return { a: a[0], b: d[0], y: a[1], p: b[1] - a[1] }; });
  await f.locator('.md-folha').first().scrollIntoViewIfNeeded(); const F = await f.locator('.md-folha').first().boundingBox(), x = F.x + F.width * (co ? base.b : base.a) + 6, y = F.y + F.height * (base.y + (li - 3) * base.p);
  if (CEL) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await w(250); };
const escreve = async (k, t) => { await toca(k); await f.locator('[data-rv-campo="' + k + '"]').fill(t); await p.keyboard.press('Escape' === t ? 'Escape' : 'Enter'); await w(250); await p.keyboard.press('Escape'); await w(150); };
const itens = () => f.locator('[data-rv-item]').evaluateAll((l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));

await passo('preparo', async () => {
  await p.evaluate(async ([id, cont]) => {
    const sec = async (nome, login, x) => { const i = await Data.auth.createAccount(login, 'senha1234'); await Data.col('sv2_users').set(i, Object.assign({ nome, login, perfil: 'secundario', cadastroOk: true }, x)); return i; };
    const lider = await sec('Lia Líder', 'lia.lider', { estrela: true }); await sec('Rui Leitor', 'rui.leitor', { superiores: [lider] });
    const txt = JSON.stringify(cont), b = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
    await vtNuvemGravar({ ficha: { id, tipo: 'planilha', nome: 'Controle de lavagem', codigo: 'FOR-010', pastaNome: 'Formulários', status: 'rascunho', criadoEm: '2026-12-26T10:00:00.000Z', criadoPor: 'Pessoa de Teste', alteradoEm: '2026-12-26T10:00:00.000Z', alteradoPor: 'Pessoa de Teste' }, pacote: { fmt: 'gzip', dados: btoa(s), bytesOriginal: txt.length, bytesFinal: b.length } }, 0);
  }, [ID, conteudo]);
  diz('planilha inventada na nuvem da demonstração', (await naNuvem()).versao === 1);
});
await passo('quem salva não vê o botão', async () => { await entra('pessoa.teste'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-modo-documento="pronto"]'); diz('Administrador: sem "Propor mudança" (ele edita direto)', !await f.locator('[data-md-propor]').count()); });
await passo('propor', async () => {
  await entra('rui.leitor'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-modo-documento="pronto"]', { timeout: 15000 }); await foto('1-botao');
  await f.locator('[data-md-propor]').click(); await f.waitForSelector('[data-propor]'); await w(400); await foto('2-vazio');
  await escreve('B4', '150'); await escreve('B3', 'Beltrana Souza'); await foto('3-rascunho');
  let l = await itens(); diz('duas mudanças na lista, com antes e depois', l.length === 2 && /B4 Antes 100 Depois 150/.test(l.join('|')) && /B3 Antes Fulano de Tal Depois Beltrana Souza/.test(l.join('|')), l.join('|'));
  diz('as células mudadas ficam pintadas na folha', await f.locator('[data-rv-mudou]').count() === 2);
  await toca('B6'); await f.locator('[data-rv-campo="B6"]').fill('9'); await p.keyboard.press('Enter'); await w(300); diz('célula com conta não muda, e o aviso explica', /é uma conta/.test((await f.locator('.toast').allInnerTexts()).join(' ')) && (await itens()).length === 2); await p.keyboard.press('Escape');
  await escreve('B4', '100'); diz('voltar ao que era tira da lista', (await itens()).length === 1); await escreve('B4', '150');
  await f.locator('[data-rv-enviar]').click(); await w(200); diz('sem motivo não envia', /por que/i.test(await f.locator('.rv-pe .erro-t').innerText()));
});
await passo('rascunho guardado', async () => {
  await f.locator('[data-rv-motivo]').fill('Dosagem nova combinada no treinamento (inventado)'); await w(200); await f.evaluate(() => location.reload()); await w(2500); f = quadros(p).pop(); await f.waitForSelector('[data-modo-documento="pronto"]', { timeout: 15000 });
  diz('recarregou: o rascunho espera', /rascunho/.test(await f.locator('[data-rv-rascunho]').innerText())); await foto('4-rascunho-volta');
  await f.locator('[data-rv-continuar]').click(); await f.waitForSelector('[data-propor]'); diz('o rascunho volta com as mudanças e o motivo', (await itens()).length === 2 && /Dosagem/.test(await f.locator('[data-rv-motivo]').inputValue()));
  await f.locator('[data-rv-enviar]').click(); await f.waitForSelector('[data-rv-espera]'); diz('enviada: o documento mostra que espera a Líder', /Lia Líder/.test(await f.locator('[data-rv-espera]').innerText()), await f.locator('[data-rv-espera]').innerText()); await foto('5-espera');
  diz('o documento não mudou', (await celula('B4')).v === 100 && (await naNuvem()).versao === 1);
});
await passo('decidir', async () => {
  await entra('lia.lider'); await p.evaluate(() => snAbrir()); await w(600); await foto('6-sino'); const g = await p.locator('#gv .sn-pd').first().innerText();
  diz('no sino da Líder: o pedido, o motivo e "Ver e decidir"', /Revisão de "Controle de lavagem"/.test(g) && /Dosagem nova/.test(g) && /Ver e decidir/.test(g) && !/Confirmar/.test(g), g);
  await p.locator('#gv [data-act="sn-outra"]').first().click(); await w(1500); f = quadros(p).pop(); await f.waitForSelector('[data-rv-aprovar]', { timeout: 20000 }); await w(600); await foto('7-decidir');
  diz('a gaveta do sino fecha e o Vértice vem para a frente', await p.evaluate(() => !S.gv && !document.querySelector('#gv:not(.gv-sai)') && /^docs/.test(S.jnAtiva))); const l = await itens(); diz('a Líder vê o antes e o depois', l.length === 2 && /Antes 100 Depois 150/.test(l.join('|')), l.join('|')); diz('a folha mostra como vai ficar', /Beltrana Souza/.test(await f.locator('.rv-folhas').innerHTML()));
  await f.locator('[data-rv-marca="B3"]').uncheck(); await w(300); diz('desmarcar uma mudança: "Aprovar 1 de 2" e a folha volta', /1 de 2/.test(await f.locator('[data-rv-aprovar]').innerText()) && !/Beltrana/.test(await f.locator('.rv-folhas').innerHTML())); await f.locator('[data-rv-marca="B3"]').check();
  await f.locator('[data-rv-aprovar]').click(); await f.waitForSelector('[data-rv-fim]'); await foto('8-aprovada'); await w(3500); const x = await celula('B4'), y = await celula('B3');
  diz('aprovada: o documento muda e sobe para a nuvem em nome da Líder', x.v === 150 && y.v === 'Beltrana Souza' && x.versao === 2 && x.por === 'Lia Líder', JSON.stringify([x, y]));
});
await passo('resposta', async () => { await entra('rui.leitor'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-rv-resposta="aprovado"]', { timeout: 15000 }); await w(2500); await foto('9-resposta'); diz('quem pediu vê "aprovada" e o documento novo', /150/.test(await f.locator('.md-folhas').innerHTML()));
  await f.locator('[data-rv-visto]').click(); await w(200); diz('"Entendi" tira a resposta da tela', !await f.locator('[data-rv-resposta]').count()); });
await passo('recusar', async () => {
  await f.locator('[data-md-propor]').click(); await f.waitForSelector('[data-propor]'); await escreve('B5', '30'); await f.locator('[data-rv-motivo]').fill('Mais tempo'); await f.locator('[data-rv-enviar]').click(); await f.waitForSelector('[data-rv-espera]');
  await entra('pessoa.teste'); const id = await p.evaluate(() => S.aprov.find((a) => a.status === 'pendente').id); await abrir('#/revisao/' + id); await f.waitForSelector('[data-rv-recusar]', { timeout: 15000 });
  await f.locator('[data-rv-recusar]').click(); await f.locator('.janela textarea').fill('O tempo é o da etiqueta'); await foto('10-recusar'); await f.locator('.janela .btn.primary').click(); await f.waitForSelector('[data-rv-fim]'); diz('recusada: o documento não muda', (await celula('B5')).v === 15);
  await entra('rui.leitor'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-rv-resposta="reprovado"]', { timeout: 15000 }); diz('quem pediu vê o motivo da recusa', /O tempo é o da etiqueta/.test(await f.locator('[data-rv-resposta]').innerText())); await foto('11-recusada');
});
await passo('largura', async () => { diz('nada passa da largura da tela', await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); });
diz('nenhum erro solto', !c.erros.length, c.erros.slice(0, 2).join(' | ')); await c.fechar(); console.log(`${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
