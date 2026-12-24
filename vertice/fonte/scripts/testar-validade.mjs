/* Vértice Docs — v0.6.184 (0.8.5c): Documentos externos com validade (avisos 60/30/7 dias, vencido em vermelho, aviso no Início,
   Renovar com o anterior Substituído e guardado). Uso: node scripts/testar-validade.mjs <endereço>. PDFs inventados.
   Na v0.6.183 tudo falha (não havia validade). */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 220)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800, tema: 'claro' });
const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(600); };
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const daqui = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const linha = (nome) => p.locator(`.externos tr.arq:has-text("${nome}")`);
const validadeDe = async (nome) => (await linha(nome).locator('[data-ext-validade]').innerText()).trim();
const importar = async (nome, ate, pasta = 'Formulários') => {
  await ir('externos'); await p.click('[data-ext-importar]'); await p.waitForSelector('[data-ext-arq]');
  await p.setInputFiles('[data-ext-arq]', { name: nome + '.pdf', mimeType: 'application/pdf', buffer: PDF });
  await p.fill('[data-ext-nome]', nome); await p.selectOption('[data-ext-pasta]', pasta);
  if (ate === 'nao') await p.check('[data-ext-nao-vence]'); else if (ate) await p.fill('[data-ext-ate]', ate);
};
const sub = async (n) => { await p.click(`[data-ext-sub="${n}"]`); await espera(300); };

await caso('1. Importar PDF pede a validade (ou "Não vence"); sem ela, o botão fica apagado', async () => {
  await importar('Certificado da balança 01', '');
  certo(await p.locator('[data-ext-cartao-validade]').count() === 1, 'sem o cartão Validade');
  certo(await p.locator('[data-ext-ok]').isDisabled(), 'importou sem validade');
  await p.fill('[data-ext-ate]', daqui(20)); await p.fill('[data-ext-emissor]', 'Laboratório inventado'); await p.fill('[data-ext-numero]', 'CERT-0001');
  certo(!(await p.locator('[data-ext-ok]').isDisabled()), 'com data continua apagado');
  await p.click('[data-ext-ok]'); await espera(800); await sub('Formulários');
  certo(await validadeDe('Certificado da balança 01') === 'Vence em 20 dias', 'selo: ' + await validadeDe('Certificado da balança 01'));
  certo((await linha('Certificado da balança 01').locator('[data-ext-validade]').getAttribute('class')).includes('wa'), 'a vencer sem o amarelo');
});

await caso('2. vencido em vermelho (com caixa); mais de 60 dias, verde; "Não vence" cinza', async () => {
  await importar('Alvará vencido', daqui(-3)); await p.click('[data-ext-ok]'); await espera(700);
  await importar('Licença ambiental', daqui(200)); await p.click('[data-ext-ok]'); await espera(700);
  await importar('Contrato sem prazo', 'nao'); await p.click('[data-ext-ok]'); await espera(700); await sub('Formulários');
  certo(await validadeDe('Alvará vencido') === 'Vencido há 3 dias', await validadeDe('Alvará vencido'));
  certo((await linha('Alvará vencido').locator('[data-ext-validade]').getAttribute('class')).includes('cr'), 'vencido sem o vermelho');
  certo(/^Válido até/.test(await validadeDe('Licença ambiental')), await validadeDe('Licença ambiental'));
  certo(await validadeDe('Contrato sem prazo') === 'Não vence', await validadeDe('Contrato sem prazo'));
});

await caso('3. Início: aviso com o vencido e o que vence em breve; "Entendi" esconde só o a vencer; vencido fica', async () => {
  await ir(''); await p.waitForSelector('[data-ext-avisos]');
  const t = await p.locator('[data-ext-avisos]').innerText();
  certo(/Alvará vencido/.test(t) && /Certificado da balança 01/.test(t) && !/Licença ambiental/.test(t), t.slice(0, 200));
  await p.click('[data-ext-entendi]'); await espera(300);
  const t2 = await p.locator('[data-ext-avisos]').innerText();
  certo(/Alvará vencido/.test(t2) && !/Certificado da balança 01/.test(t2), 'depois do Entendi: ' + t2.slice(0, 200));
  await p.reload(); await p.waitForSelector('[data-ext-avisos]'); certo(!/Certificado da balança 01/.test(await p.locator('[data-ext-avisos]').innerText()), 'voltou depois de recarregar');
});

await caso('4. "Ver" no aviso abre o PDF em Documentos externos', async () => {
  await p.locator('[data-ext-aviso] button:has-text("Ver")').first().click(); await espera(800);
  certo(/#\/externos/.test(p.url()), p.url()); certo(await p.locator('.janela.ext-ver').count() === 1, 'o PDF não abriu');
  await p.keyboard.press('Escape'); await espera(200);
});

await caso('5. Renovar: arquivo e validade novos; o anterior sai da lista, fica Substituído e aparece na gaveta do novo', async () => {
  await sub('Formulários');
  await linha('Alvará vencido').locator('[data-detalhes]').click(); await espera(400);
  await p.locator('button:has-text("Renovar")').last().click(); await p.waitForSelector('[data-ext-arq]');
  certo(await p.locator('[data-ext-ok]').isDisabled(), 'renovou sem arquivo');
  await p.setInputFiles('[data-ext-arq]', { name: 'alvara-2027.pdf', mimeType: 'application/pdf', buffer: PDF }); await p.fill('[data-ext-ate]', daqui(365));
  await p.click('[data-ext-ok]'); await espera(900);
  certo(await linha('Alvará vencido').count() === 1, 'ficaram duas linhas (o anterior continua na lista)');
  certo(/^Válido até/.test(await validadeDe('Alvará vencido')), 'o novo não tem a validade nova');
  await linha('Alvará vencido').locator('[data-detalhes]').click(); await espera(500);
  const g = await p.locator('body').innerText();
  certo(/Substituído em/.test(g), 'a gaveta não mostra a versão anterior');
  certo(await p.locator('button:has-text("Ver a versão anterior")').count() >= 1, 'sem "Ver a versão anterior"');
  await p.keyboard.press('Escape');
  await ir(''); await espera(300);
  certo(!(await p.locator('[data-ext-avisos]').count()) || !/Alvará vencido/.test(await p.locator('[data-ext-avisos]').innerText()), 'o renovado ainda aparece como vencido no Início');
});

await caso('6. PDF antigo sem validade: "Validade não informada"; Validade e dados guarda "Não vence"', async () => {
  await p.evaluate(async () => {
    const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); });
    const todos = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').getAll(); r.onsuccess = () => ok(r.result); });
    const x = todos.find((r) => r.ficha.tipo === 'pdf' && /Licença/.test(r.ficha.nome));
    const velho = { ...x, id: 'dvelho1', ficha: { ...x.ficha, id: 'dvelho1', nome: 'Laudo antigo', validade: undefined } };
    await new Promise((ok) => { const t = db.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(velho); t.oncomplete = ok; }); db.close();
  });
  await p.reload(); await ir('externos'); await sub('Formulários');
  certo(await validadeDe('Laudo antigo') === 'Validade não informada', await validadeDe('Laudo antigo'));
  await linha('Laudo antigo').locator('[data-detalhes]').click(); await espera(400);
  await p.locator('button:has-text("Validade e dados")').last().click(); await p.waitForSelector('[data-ext-nao-vence]');
  certo(!(await p.locator('[data-ext-arq]').count()), 'pede arquivo só para mudar a validade');
  await p.check('[data-ext-nao-vence]'); await p.click('[data-ext-ok]'); await espera(700);
  certo(await validadeDe('Laudo antigo') === 'Não vence', await validadeDe('Laudo antigo'));
});

await caso('7. celular 390 px: Documentos externos e Início sem rolagem para o lado', async () => {
  await p.setViewportSize({ width: 390, height: 844 }); await p.reload(); await espera(600);
  for (const r of ['externos', '']) { await ir(r); const l = await p.evaluate(() => document.documentElement.scrollWidth); certo(l <= 391, `#/${r} rola para o lado: ${l}`); }
  await p.setViewportSize({ width: 1366, height: 800 });
});

/* v0.6.235: o aviso de service worker é do programa de testes dentro do leitor de PDF do Chrome, não do app */
await caso('8. console sem erro', async () => { const e = erros.filter((x) => !/favicon|ERR_|404|service workers is denied/.test(x)); certo(!e.length, e.slice(0, 2).join(' | ')); });
await ctx.close(); await nav.close();
console.log(`\nValidade (v0.6.184): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
