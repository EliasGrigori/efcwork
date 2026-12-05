/* Vértice Docs v0.6.141 (0.7.4b): Restringir Edição e Proteger Documento, como no Word (W015, W312): só preencher os campos (o texto
   não muda, os controles sim), só leitura, senha opcional (errada não para; certa para), o settings.xml do Word (w:documentProtection,
   hash e sal, sem a senha), o arquivo protegido abre protegido e o LibreOffice abre. Falha na v0.6.140. Uso: node scripts/testar-protecao-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'protecao-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `p${Date.now()}.docx`); await d.saveAs(arq); await aba('Desenvolvedor'); return arq;
}
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const textoDoc = () => p.$eval('.dc-texto', (e) => e.innerText.replace(/​/g, ''));
const restringir = async () => { await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.restringir"]'); await p.waitForSelector('[data-janela-restringir]'); };
const aguardar = async (f, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await espera(250); } return false; };
const protegido = () => p.evaluate(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false');

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Registro de limpeza (modelo inventado). Responsável: ');
await aba('Desenvolvedor').catch(() => {}); await p.click('.ribbon [data-cmd="dev.texto"]', { timeout: 3000 }).catch(() => {}); await espera(500); /* na versão sem a aba, os casos falham um por um */

await caso('Desenvolvedor tem Proteger › Restringir Edição e Arquivo tem Proteger Documento; a janela tem os três tipos de edição', async () => {
  await aba('Arquivo'); const arqv = !!(await p.$('.ribbon [data-cmd="arquivo.proteger"]'));
  await restringir();
  const ops = await p.$$eval('[data-campo="edit"] option', (l) => l.map((o) => o.value));
  certo(arqv && ops.join() === 'readOnly,comments,forms', JSON.stringify({ arqv, ops }));
});

await caso('Preenchendo formulários com senha: o texto não se edita, o campo sim', async () => {
  await p.selectOption('[data-campo="edit"]', 'forms'); await p.fill('[data-campo="senha1"]', 'qualidade1'); await p.fill('[data-campo="senha2"]', 'qualidade1');
  await p.click('[data-janela-ok]');
  certo(await aguardar(protegido), 'não ficou protegido');
  const antes = await textoDoc();
  await p.click('.dc-texto .dc-p'); await p.keyboard.type('XYZ'); await espera(300);
  const depois = await textoDoc();
  const c = await p.$('.dc-texto .dc-cc[data-tipo="texto"]'); await c.click(); await p.waitForSelector('[data-painel-controle]');
  await p.fill('[data-painel-controle] [data-campo="texto"]', 'Carla Dias'); await p.click('[data-painel-controle] [data-janela-ok]'); await espera(600);
  const campo = await (await p.$('.dc-texto .dc-cc[data-tipo="texto"]')).textContent();
  certo(antes === depois && !/XYZ/.test(depois) && campo === 'Carla Dias', JSON.stringify({ campo, mudou: antes !== depois }));
});

let arq;
await caso('o Word salvo: w:documentProtection w:edit="forms" w:enforcement="1" com hash e sal (SHA-512, 100000 voltas), sem a senha no arquivo', async () => {
  arq = await salvarWord(); const s = xmlDe(arq, 'word/settings.xml'), tudo = py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); print(any(b'qualidade1' in z.read(n) for n in z.namelist()))`, arq);
  const m = /<w:documentProtection w:edit="forms" w:formatting="1" w:enforcement="1" w:cryptProviderType="rsaAES" w:cryptAlgorithmClass="hash" w:cryptAlgorithmType="typeAny" w:cryptAlgorithmSid="14" w:cryptSpinCount="100000" w:hash="[A-Za-z0-9+/]{86}==" w:salt="[A-Za-z0-9+/]{22}=="\/>/.test(s);
  const ordem = s.indexOf('<w:documentProtection') < s.indexOf('<w:defaultTabStop') || !s.includes('<w:defaultTabStop');
  certo(m && ordem && tudo === 'False', JSON.stringify({ m, ordem, tudo, trecho: (/<w:documentProtection[^>]*>/.exec(s) || [''])[0].slice(0, 160) }));
});

await caso('o hash confere com o algoritmo do Word feito à parte (Python: hash antigo invertido + SHA-512 100000 vezes)', async () => {
  const s = xmlDe(arq, 'word/settings.xml');
  const r = py(`import sys,re,hashlib,base64
s=open(sys.argv[1]).read() if False else sys.argv[1]
h=re.search(r'w:hash="([^"]+)"',s).group(1); salt=base64.b64decode(re.search(r'w:salt="([^"]+)"',s).group(1))
IC=[0xE1F0,0x1D0F,0xCC9C,0x84C0,0x110C,0x0E10,0xF1CE,0x313E,0x1872,0xE139,0xD40F,0x84F9,0x280C,0xA96A,0x4EC3]
M=[[0xAEFC,0x4DD9,0x9BB2,0x2745,0x4E8A,0x9D14,0x2A09],[0x7B61,0xF6C2,0xFDA5,0xEB6B,0xC6F7,0x9DCF,0x2BBF],[0x4563,0x8AC6,0x05AD,0x0B5A,0x16B4,0x2D68,0x5AD0],[0x0375,0x06EA,0x0DD4,0x1BA8,0x3750,0x6EA0,0xDD40],[0xD849,0xA0B3,0x5147,0xA28E,0x553D,0xAA7A,0x44D5],[0x6F45,0xDE8A,0xAD35,0x4A4B,0x9496,0x390D,0x721A],[0xEB23,0xC667,0x9CEF,0x29FF,0x53FE,0xA7FC,0x5FD9],[0x47D3,0x8FA6,0x0F6D,0x1EDA,0x3DB4,0x7B68,0xF6D0],[0xB861,0x60E3,0xC1C6,0x93AD,0x377B,0x6EF6,0xDDEC],[0x45A0,0x8B40,0x06A1,0x0D42,0x1A84,0x3508,0x6A10],[0xAA51,0x4483,0x8906,0x022D,0x045A,0x08B4,0x1168],[0x76B4,0xED68,0xCAF1,0x85C3,0x1BA7,0x374E,0x6E9C],[0x3730,0x6E60,0xDCC0,0xA9A1,0x4363,0x86C6,0x1DAD],[0x3331,0x6662,0xCCC4,0x89A9,0x0373,0x06E6,0x0DCC],[0x1021,0x2042,0x4084,0x8108,0x1231,0x2462,0x48C4]]
def legado(pw):
  b=[ (ord(c)&0xff) or (ord(c)>>8) for c in pw[:15]]
  hi=IC[len(b)-1]
  for i,ch in enumerate(b):
    for bit in range(7):
      if ch&(1<<bit): hi^=M[15-len(b)+i][bit]
  v=0
  rot=lambda x: ((1 if x&0x4000 else 0)|((x<<1)&0x7fff))
  for ch in reversed(b): v=rot(v); v^=ch
  v=rot(v); v^=len(b); v^=0xCE4B
  return (hi<<16)|v
k=legado('qualidade1'); hx=''.join('%02X'%((k>>s)&0xff) for s in (0,8,16,24))
d=hashlib.sha512(salt+hx.encode('utf-16-le')).digest()
for i in range(100000): d=hashlib.sha512(d+i.to_bytes(4,'little')).digest()
print(base64.b64encode(d).decode()==h, '%08X'%legado('Example'))`, s);
  certo(r === 'True 64CEED7E', r);
});

await caso('abrir o Word salvo: abre protegido (só campos) e avisa', async () => {
  const p2 = await ctx.newPage(); const avisos = [];
  await p2.goto(BASE + '#/docx'); await p2.waitForSelector('[data-abrir-word]');
  await p2.setInputFiles('[data-word-arquivo]', arq); await p2.waitForSelector('.dc-texto .dc-p'); await p2.waitForTimeout(2000);
  const ed = await p2.$eval('.dc-texto', (e) => e.getAttribute('contenteditable'));
  const aviso = await p2.evaluate(() => document.body.innerText.includes('Documento protegido'));
  await p2.close();
  certo(ed === 'false' && aviso, JSON.stringify({ ed, aviso }));
});

await caso('Parar Proteção com a senha errada: continua protegido; com a certa: volta a editar', async () => {
  await restringir(); const est = await p.$eval('[data-estado]', (e) => e.textContent);
  await p.fill('[data-campo="senha"]', 'errada'); await p.click('[data-parar]');
  await aguardar(async () => !!(await p.$('[data-janela-restringir] [role="alert"]')), 20000);
  const continua = await protegido();
  await p.fill('[data-campo="senha"]', 'qualidade1'); await p.click('[data-parar]');
  const livre = await aguardar(async () => !(await protegido()), 20000);
  certo(/preencher os campos/.test(est) && continua && livre, JSON.stringify({ est, continua, livre }));
});

await caso('Sem alterações (Somente leitura) sem senha: nem texto nem campo mudam; Parar Proteção sem senha libera', async () => {
  await restringir(); await p.selectOption('[data-campo="edit"]', 'readOnly'); await p.click('[data-janela-ok]');
  certo(await aguardar(protegido), 'não protegeu');
  const c = await p.$('.dc-texto .dc-cc[data-tipo="texto"]'); await c.click(); await espera(500);
  const painel = !!(await p.$('[data-painel-controle]'));
  const s = xmlDe(await salvarWord(), 'word/settings.xml');
  await restringir(); const semCampo = !(await p.$('[data-campo="senha"]')); await p.click('[data-parar]');
  const livre = await aguardar(async () => !(await protegido()));
  certo(!painel && /<w:documentProtection w:edit="readOnly" w:enforcement="1"\/>/.test(s) && semCampo && livre, JSON.stringify({ painel, semCampo, livre }));
});

await caso('o LibreOffice abre o Word protegido (PDF com o texto e o campo preenchido)', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-'], { encoding: 'utf8' });
  certo(/Registro de limpeza/.test(t) && /Carla Dias/.test(t), t.slice(0, 200));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falha(s)`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
