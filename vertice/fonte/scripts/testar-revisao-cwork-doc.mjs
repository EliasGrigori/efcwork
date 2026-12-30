/* v0.6.290: "Propor mudança" no Documento, do começo ao fim, dentro do Cwork DE VERDADE (demonstração, dados inventados). CEL=1: celular. FOTOS=<pasta> */
import { readFileSync, existsSync } from 'node:fs'; import { resolve, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { abrirNoCwork, quadros } from './layout/cwork.mjs'; import { conteudoDoDocx } from '../src/documento/conteudo.js'; import { paragrafosDe } from '../src/documento/propostaDoc.js';
const CEL = process.env.CEL === '1', FOTOS = process.env.FOTOS, aqui = dirname(fileURLToPath(import.meta.url)), raiz = process.env.CWORK_DIR || resolve(aqui, '../../..');
if (!existsSync(raiz + '/index.html') || !readFileSync(raiz + '/index.html', 'utf8').includes("'vertice_rev'")) { console.log('pulado: o Cwork ao lado ainda não tem as propostas de revisão\n0 ok, 0 falha(s)'); process.exit(0); }
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const c = await abrirNoCwork({ w: CEL ? 390 : 1366, h: CEL ? 844 : 768, toque: CEL, tema: process.env.TEMA || '', escala: CEL ? 2 : 1 }), { p } = c, w = (ms) => p.waitForTimeout(ms); p.setDefaultTimeout(15000);
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0].slice(0, 260)); if (FOTOS) await p.screenshot({ path: `${FOTOS}/falha-${n.replace(/\W+/g, '-').slice(0, 30)}.png` }).catch(() => {}); } };
const foto = async (n) => { if (FOTOS) { await w(500); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
let f = c.f; const ID = 'drevdoc01', conteudo = await conteudoDoDocx(new Uint8Array(readFileSync(resolve(aqui, '../testes/amostras/pop-teste-documento.docx')))), L = paragrafosDe(conteudo.corpo).lista;
const texto = L.find((x) => !x.tabela && x.t.length > 60 && !x.partes.length), titulo = L.find((x) => !x.tabela && x.n > texto.n && x.t.length > 8 && !x.partes.length), cel = L.find((x) => x.tabela && x.dentro >= 0 && x.t.length > 3 && !x.partes.length), sai = L.find((x) => !x.tabela && x.n > titulo.n && x.t.length > 20 && !x.partes.length);
const entra = async (login) => { await p.evaluate(async () => { [...S.jnAbertas].forEach((x) => { if (x !== 'efcwork') jnTira(x); }); await Data.auth.signOut(); }); await w(700); await p.evaluate((l) => Data.auth.signIn(l, 'senha1234'), login); await p.waitForFunction((l) => S.user && S.user.login === l, login); await w(1200); if (await p.locator('#jn .jn-aw').count()) await p.evaluate(() => jnIr('efcwork')); };
const abrir = async (r) => { f = await c.abrir(r); return f; }, pronto = () => f.waitForFunction(() => { const m = document.querySelector('[data-docx-folhas]'); return m && Number(m.dataset.docxFolhas) > 0 && m.getAttribute('aria-busy') === 'false' && document.querySelector('.rvd-folha .dc-p'); }, null, { timeout: 30000 });
const naNuvem = () => p.evaluate(async (id) => { const r = await vtNuvemLer(id); let t = r.pacote.dados; if (r.pacote.fmt === 'gzip') { const b = Uint8Array.from(atob(t), (x) => x.charCodeAt(0)); t = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); } return { versao: r.versao, por: r.ficha.alteradoPor, c: JSON.parse(t) }; }, ID);
const toca = async (x) => { const q = f.locator(`[data-bloco="${x.bloco}"]`).first(), e = x.tabela ? q.locator('.dc-p').nth(x.dentro) : q; await e.scrollIntoViewIfNeeded(); if (CEL) await e.tap({ position: { x: 12, y: 6 } }); else await e.click({ position: { x: 12, y: 6 } }); await f.waitForSelector('[data-rvd-campo]'); };
const troca = async (de, para) => { await f.locator('[data-rvd-campo]').evaluate((el, [a, b]) => { const n = [...el.childNodes].find((y) => y.nodeType === 3 && y.data.includes(a)); const i = n.data.indexOf(a), s = getSelection(); s.setBaseAndExtent(n, i, n, i + a.length); document.execCommand('insertText', false, b); }, [de, para]); };
const itens = () => f.locator('[data-rv-item]').evaluateAll((l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
const pal = texto.t.split(' ')[1], palC = cel.t.split(' ')[0];

await passo('preparo', async () => {
  await p.evaluate(async ([id, cont]) => {
    const sec = async (nome, login, x) => { const i = await Data.auth.createAccount(login, 'senha1234'); await Data.col('sv2_users').set(i, Object.assign({ nome, login, perfil: 'secundario', cadastroOk: true }, x)); return i; };
    const lider = await sec('Lia Líder', 'lia.lider', { estrela: true }); await sec('Rui Leitor', 'rui.leitor', { superiores: [lider] });
    const txt = JSON.stringify(cont), b = new Uint8Array(await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
    await vtNuvemGravar({ ficha: { id, tipo: 'docx', nome: 'POP de lavagem', codigo: 'POP-010', pastaNome: 'Formulários', status: 'rascunho', criadoEm: '2026-12-26T10:00:00.000Z', criadoPor: 'Pessoa de Teste', alteradoEm: '2026-12-26T10:00:00.000Z', alteradoPor: 'Pessoa de Teste' }, pacote: { fmt: 'gzip', dados: btoa(s), bytesOriginal: txt.length, bytesFinal: b.length } }, 0);
  }, [ID, conteudo]); diz('documento inventado na nuvem da demonstração', (await naNuvem()).versao === 1);
});
await passo('ler e imprimir', async () => {
  await entra('rui.leitor'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-md-docx]'); await pronto(); await foto('1-lido');
  diz('quem só lê vê as folhas do Word, sem menus', await f.locator('.rvd-folha').count() >= 1 && !await f.locator('.ribbon').count() && (await f.locator('.rvd').innerText()).includes(pal));
  await f.locator('[data-md-imprimir]').click(); await w(3500); diz('imprimir chama a janela do navegador', await f.evaluate(() => window.__imprimiu === 1));
});
await passo('propor', async () => {
  await f.locator('[data-md-propor]').click(); await f.waitForSelector('[data-propor]'); await pronto(); await foto('2-vazio');
  await toca(texto); await foto('3-janela'); await troca(pal, 'TROCADA'); await f.click('[data-rvd-ok]'); await w(300); await pronto();
  diz('a mudança entra na lista com antes e depois', (await itens()).length === 1 && /TROCADA/.test((await itens())[0]), (await itens()).join('|')); diz('na folha: o que sai riscado e o que entra marcado', await f.locator('.rvd-mudou .dc-rev-del, .rvd-mudou [style*="line-through"]').count() > 0 && /TROCADA/.test(await f.locator('.rvd-mudou').first().innerText()));
  await toca(cel); await troca(palC, 'Célula nova'); await f.click('[data-rvd-ok]'); await w(300); await pronto(); diz('dentro da tabela também', (await itens()).some((x) => /Célula nova/.test(x)), (await itens()).join('|'));
  await toca(titulo); await f.click('[data-rvd-novo]'); await w(200); await p.keyboard.type('Parágrafo novo inventado'); await f.click('[data-rvd-ok]'); await w(300); await pronto(); diz('parágrafo novo aparece na folha', /Parágrafo novo inventado/.test(await f.locator('.rvd').innerText()));
  const s2 = await f.evaluate((t) => { const q = [...document.querySelectorAll('.rvd [data-bloco]')].find((x) => x.innerText.trim() === t.trim()); return q && q.dataset.bloco; }, sai.t); await toca({ ...sai, bloco: s2 }); await f.click('[data-rvd-tirar]'); await w(300); await pronto(); await foto('4-rascunho');
  diz('quatro mudanças, uma delas tira o parágrafo', (await itens()).length === 4 && (await itens()).some((x) => /o parágrafo sai/.test(x)), (await itens()).join('|'));
  await f.locator('[data-rv-tirar]').first().click(); await w(300); diz('desfazer tira da lista', (await itens()).length === 3); await pronto(); await toca(texto); await troca(pal, 'TROCADA'); await f.click('[data-rvd-ok]'); await w(300); await pronto();
  await f.locator('[data-rv-motivo]').fill('Ficou combinado no treinamento (inventado)'); await w(300); await f.evaluate(() => location.reload()); await w(2500); f = quadros(p).pop(); await f.waitForSelector('[data-rv-rascunho]', { timeout: 20000 }); await f.click('[data-rv-continuar]'); await f.waitForSelector('[data-propor]'); await pronto(); diz('o rascunho volta depois de recarregar', (await itens()).length === 4 && /combinado/.test(await f.locator('[data-rv-motivo]').inputValue()));
  await f.locator('[data-rv-enviar]').click(); await f.waitForSelector('[data-rv-espera]'); diz('enviada: espera a Líder', /Lia Líder/.test(await f.locator('[data-rv-espera]').innerText())); diz('o documento não mudou', (await naNuvem()).versao === 1);
});
await passo('decidir', async () => {
  await entra('lia.lider'); const id = await p.evaluate(() => S.aprov.find((a) => a.status === 'pendente').id); await abrir('#/revisao/' + id); await f.waitForSelector('[data-rv-aprovar]', { timeout: 20000 }); await pronto(); await foto('5-decidir');
  diz('quem decide vê as quatro mudanças e a folha marcada', (await itens()).length === 4 && /TROCADA/.test(await f.locator('.rvd').innerText()), (await itens()).join('|'));
  await f.locator('[data-rv-marca^="N"]').uncheck(); await w(400); await pronto(); diz('desmarcar uma: 3 de 4, e ela some da folha', /3 de 4/.test(await f.locator('[data-rv-aprovar]').innerText()) && !/Parágrafo novo inventado/.test(await f.locator('.rvd').innerText())); await f.locator('[data-rv-marca^="N"]').check(); await w(300);
  await f.locator('[data-rv-aprovar]').click(); await f.waitForSelector('[data-rv-fim]'); await w(3500); const n = await naNuvem(), t = paragrafosDe(n.c.corpo).lista.map((x) => x.t);
  diz('aprovada: o documento muda e sobe em nome da Líder', n.versao === 2 && n.por === 'Lia Líder' && t.includes(texto.t.replace(pal, 'TROCADA')) && t.includes(cel.t.replace(palC, 'Célula nova')) && t[t.indexOf(titulo.t) + 1] === 'Parágrafo novo inventado' && t.length === L.length, JSON.stringify([n.versao, n.por, t.length, L.length]));
  diz('a versão de antes fica no Histórico de Versões', (n.c.versoes || []).length === 1 && /aprovar uma proposta/.test(n.c.versoes[0].motivo)); await foto('6-aprovada');
});
await passo('resposta', async () => { await entra('rui.leitor'); await abrir('#/documento/' + ID); await f.waitForSelector('[data-rv-resposta="aprovado"]', { timeout: 15000 }); await w(1500); await pronto(); diz('quem pediu vê a resposta e o documento novo', /TROCADA/.test(await f.locator('.rvd').innerText())); await foto('7-resposta'); diz('nada passa da largura da tela', await f.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); });
diz('nenhum erro solto', !c.erros.length, c.erros.slice(0, 2).join(' | ')); await c.fechar(); console.log(`${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
