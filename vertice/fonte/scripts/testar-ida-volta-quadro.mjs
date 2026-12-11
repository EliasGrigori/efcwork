/* Vértice Docs v0.6.180 (0.8.4b): ida e volta do Quadro com tudo junto (gerar-quadro-tudo.mjs, dados inventados).
   Arquivo › Exportar quadro editável (.vquadro) leva tudo; Importar abre um quadro novo igual; arquivo mexido não traz imagem de
   fora e arquivo que não é quadro só avisa; o PNG e o PDF saem como a tela (cada item com a cor e no lugar dele, a raia também).
   Falha na v0.6.179. Uso: node scripts/testar-ida-volta-quadro.mjs <pasta ou endereço> */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { servir } from './servirPasta.mjs';
import { abrirQuadroGrande } from './medir-quadro-grande.mjs';
import { quadroTudo, IMAGEM_TESTE } from './gerar-quadro-tudo.mjs';
import { limitesDoQuadro } from '../src/quadro/desenho.js';

const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = mkdtempSync(join(tmpdir(), 'ida-volta-quadro-'));
const QT = quadroTudo();
const { p } = await abrirQuadroGrande(nav, srv.url, { conteudo: QT });
const erros = [];
p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = async (nome) => { await p.click(`.tab:has-text("${nome}")`); await espera(250); };
const toasts = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));
let nBaixados = 0;
async function baixar(cmd, ext) { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click(`.ribbon [data-cmd="${cmd}"]`)]); const arq = join(pasta, `baixado-${++nBaixados}${ext}`); await d.saveAs(arq); return arq; }
async function importar(arq) { await aba('Arquivo'); const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 10000 }), p.click('.ribbon [data-cmd="arquivo.importarQuadro"]')]); await fc.setFiles(arq); await espera(2500); }
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const idImg = Object.values(QT.itens).find((i) => i.tipo === 'imagem').id;

await p.reload(); await p.waitForSelector('.qd-area .qi-postit'); await espera(1500);
const URL_ORIGINAL = await p.evaluate(() => location.hash);

let EXP = null, EXP_ARQ = '';
await caso('Arquivo › Exportar quadro editável: baixa um .vquadro com o quadro inteiro (itens, setas, Kanban, etiquetas, fundo, impressão e a imagem dentro)', async () => {
  const arq = await baixar('arquivo.exportarQuadro', '.vquadro'); EXP_ARQ = arq;
  EXP = JSON.parse(readFileSync(arq, 'utf8'));
  certo(EXP.formato === 'vertice-quadro' && EXP.v === 1, 'formato: ' + EXP.formato);
  certo(isDeepStrictEqual(EXP.conteudo, QT), 'o conteúdo não bate com o quadro');
  certo(EXP.conteudo.itens[idImg].src === IMAGEM_TESTE, 'a imagem não foi dentro');
  return `${(readFileSync(arq).length / 1024).toFixed(1)} KB`;
});

await caso('Arquivo › Importar quadro: o .vquadro vira um quadro novo, aberto, igual ao exportado (exportar de novo dá o mesmo conteúdo)', async () => {
  await importar(EXP_ARQ);
  const depois = await p.evaluate(() => location.hash), t = await toasts();
  await p.waitForSelector('.qd-area .qi-postit');
  const E2 = JSON.parse(readFileSync(await baixar('arquivo.exportarQuadro', '.vquadro'), 'utf8'));
  certo(depois !== URL_ORIGINAL && /importado/.test(t) && isDeepStrictEqual(E2.conteudo, EXP.conteudo), JSON.stringify({ URL_ORIGINAL, depois, t, igual: isDeepStrictEqual(E2.conteudo, EXP.conteudo) }));
});

await caso('arquivo mexido: imagem com endereço de fora fica de fora (e avisa); arquivo que não é quadro só avisa e não cria nada', async () => {
  const mexido = structuredClone(EXP); mexido.nome = 'Quadro mexido'; mexido.conteudo.itens[idImg].src = 'https://exemplo.com/foto.png';
  const a1 = join(pasta, 'mexido.vquadro'); writeFileSync(a1, JSON.stringify(mexido));
  await importar(a1); const t1 = await toasts();
  await p.waitForSelector('.qd-area .qi-postit');
  const E3 = JSON.parse(readFileSync(await baixar('arquivo.exportarQuadro', '.vquadro'), 'utf8'));
  const a2 = join(pasta, 'nada.vquadro'); writeFileSync(a2, 'isto não é um quadro');
  const hash = await p.evaluate(() => location.hash);
  await importar(a2); const t2 = await toasts(), hash2 = await p.evaluate(() => location.hash);
  certo(/ficaram de fora/.test(t1) && E3.conteudo.itens[idImg] && !('src' in E3.conteudo.itens[idImg]) && /não é um quadro/.test(t2) && hash === hash2, JSON.stringify({ t1, src: E3.conteudo.itens[idImg] && E3.conteudo.itens[idImg].src, t2, hash, hash2 }));
});

/* PNG e PDF contra a tela: cada item com a mesma cor no mesmo lugar (média de um pedaço de 8 x 8 do quadro, longe do texto) */
const ITENS = Object.values(QT.itens).filter((it) => ['postit', 'processo', 'inicio', 'dados', 'imagem', 'pagina', 'raia'].includes(it.tipo));
const PONTOS = (it) => (it.tipo === 'imagem' ? [[0.2, 0.5], [0.8, 0.5]] : it.tipo === 'pagina' ? [[0.06, 0.9]] : it.tipo === 'raia' ? [[0.5, 0.5], [0.9, 0.5]]
  : it.tipo === 'postit' ? [[0.3, 0.62], [0.75, 0.62]] : it.tipo === 'processo' ? [[0.2, 0.75], [0.8, 0.75]] : [[0.5, 0.8]]);
async function corDaTela() {
  await p.goto(srv.url + URL_ORIGINAL); await p.waitForSelector('.qd-area .qi-postit'); await espera(1500);
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.ajustar"]'); await espera(800); /* o quadro inteiro na tela */
  await aba('Página Inicial');
  await p.evaluate(() => document.activeElement && document.activeElement.blur());
  await p.waitForFunction(() => !document.querySelector('.toast'), null, { timeout: 15000 }).catch(() => {});
  const rects = await p.evaluate((ids) => Object.fromEntries(ids.map((id) => { const e = document.querySelector(`.qd-area [data-item="${id}"]`); if (!e) return [id, null]; const q = e.getBoundingClientRect(); return [id, { x: q.left, y: q.top, w: q.width, h: q.height }]; })), ITENS.map((i) => i.id));
  const shot = join(pasta, 'tela.png'); await p.screenshot({ path: shot });
  const it0 = ITENS.find((i) => i.tipo === 'postit');
  return { shot, rects, zoom: rects[it0.id] ? rects[it0.id].w / it0.w : 1 };
}
function amostras(arq, caixas, lado) {
  writeFileSync(join(pasta, 'caixas.json'), JSON.stringify({ caixas, lado }));
  return JSON.parse(py(`import sys,json
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size
out={}; d=json.load(open(sys.argv[2])); r=max(1,int(d['lado']/2))
for k,(x,y) in d['caixas'].items():
    s=[0,0,0]; n=0
    for dx in range(-r,r+1):
        for dy in range(-r,r+1):
            xx=min(W-1,max(0,int(x+dx))); yy=min(H-1,max(0,int(y+dy))); p=im.getpixel((xx,yy)); s=[s[0]+p[0],s[1]+p[1],s[2]+p[2]]; n+=1
    out[k]=[round(v/n) for v in s]
print(json.dumps(out))`, arq, join(pasta, 'caixas.json')));
}
function comparar(tela, imgArq, mapa, escalaArq, so = () => true) {
  const pt = {}, pi = {};
  for (const it of ITENS.filter(so)) for (const [k, [fx, fy]] of PONTOS(it).entries()) {
    const r = tela.rects[it.id]; if (!r) continue;
    pt[it.id + ':' + k] = [r.x + r.w * fx, r.y + r.h * fy];
    pi[it.id + ':' + k] = mapa(it, fx, fy);
  }
  const a = amostras(tela.shot, pt, 8 * tela.zoom), b = amostras(imgArq, pi, 8 * escalaArq), ruins = [];
  for (const k of Object.keys(a)) { const d = Math.max(...a[k].map((v, i) => Math.abs(v - b[k][i]))); if (d > 36) ruins.push(`${k} tela ${a[k]} arquivo ${b[k]}`); }
  return { n: Object.keys(a).length, ruins };
}
/* acha um retângulo de uma cor na imagem: a caixa do maior pedaço contínuo daquela cor (o PDF guarda a folha em JPEG: a cor varia um pouco) */
const caixaDaCor = (arq, cond) => JSON.parse(py(`import sys,json
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size; px=im.load()
m=bytearray(W*H)
for y in range(H):
    for x in range(W):
        r,g,b=px[x,y]
        if ${cond}: m[y*W+x]=1
melhor=None; visto=bytearray(W*H)
for i in range(W*H):
    if not m[i] or visto[i]: continue
    pilha=[i]; visto[i]=1; x0=y0=10**9; x1=y1=-1; n=0
    while pilha:
        j=pilha.pop(); x=j%W; y=j//W; n+=1; x0=min(x0,x); x1=max(x1,x); y0=min(y0,y); y1=max(y1,y)
        for k in (j-1 if x>0 else -1, j+1 if x<W-1 else -1, j-W if y>0 else -1, j+W if y<H-1 else -1):
            if k>=0 and m[k] and not visto[k]: visto[k]=1; pilha.append(k)
    if not melhor or n>melhor[0]: melhor=(n,[x0,y0,x1+1,y1+1])
print(json.dumps(melhor[1] if melhor else None))`, arq));

await caso('PNG (Arquivo › Exportar imagem) sai como a tela: cada post-it, forma, a raia, a página e as duas cores da imagem no mesmo lugar e com a mesma cor', async () => {
  const tela = await corDaTela();
  const png = await baixar('arquivo.exportarImagem', '.png');
  const lim = limitesDoQuadro(QT), e = 2;
  const r = comparar(tela, png, (it, fx, fy) => [(it.x + it.w * fx - lim.x + 40) * e, (it.y + it.h * fy - lim.y + 40) * e], e);
  certo(r.n >= 24 && r.ruins.length === 0, JSON.stringify(r).slice(0, 600));
  return `${r.n} pontos iguais`;
});

await caso('PDF (Arquivo › Exportar PDF, Ajustar a 1 página, Baixar PDF): a folha "Fora das páginas" tem as mesmas cores da tela nos mesmos lugares, com a raia', async () => {
  const tela = await corDaTela();
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.exportarPDF"]'); await p.waitForSelector('[data-imprimir-quadro]'); await espera(800);
  await p.selectOption('[data-impq-escala]', 'pagina'); await espera(800);
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('[data-impq-pdf]')]);
  const pdf = join(pasta, 'quadro.pdf'); await d.saveAs(pdf);
  await p.keyboard.press('Escape');
  const nPag = Number((/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [pdf], { encoding: 'utf8' })) || [])[1] || 1);
  execFileSync('pdftoppm', ['-r', '100', '-png', '-f', String(nPag), '-l', String(nPag), pdf, join(pasta, 'pdf')]);
  const pag = execFileSync('sh', ['-c', `ls ${pasta}/pdf*.png | tail -1`], { encoding: 'utf8' }).trim();
  /* o post-it azul (a cor do papel dele, que só ele tem) dá a escala e o lugar de todo o resto na folha */
  const am = ITENS.find((i) => i.tipo === 'postit' && i.cor === 'azul');
  const caixa = caixaDaCor(pag, '206<r<234 and 222<g<246 and b>240 and b-r>18');
  certo(caixa, 'o post-it azul não apareceu no PDF');
  const k = (caixa[2] - caixa[0]) / am.w, ox = caixa[0] - am.x * k, oy = caixa[1] - am.y * k;
  const r = comparar(tela, pag, (it, fx, fy) => [ox + (it.x + it.w * fx) * k, oy + (it.y + it.h * fy) * k], k, (it) => it.tipo !== 'imagem' && it.tipo !== 'pagina');
  /* a raia saiu no papel (antes, com uma Página no quadro, ela sumia da folha "Fora das páginas") */
  const raia = ITENS.find((i) => i.tipo === 'raia'), cr = amostras(pag, { raia: [ox + (raia.x + raia.w * 0.5) * k, oy + (raia.y + raia.h * 0.5) * k] }, 8 * k).raia;
  certo(r.n >= 18 && r.ruins.length === 0 && Math.max(...cr.map((v) => 255 - v)) >= 7, JSON.stringify({ caixa, k, nPag, raia: cr, ...r }).slice(0, 700));
  return `${r.n} pontos iguais na folha ${nPag}`;
});

await nav.close(); srv.fechar();
if (erros.length) { falhas++; console.log('  FALHA erros no navegador: ' + erros.slice(0, 4).join(' | ')); }
console.log(`${ok} ok, ${falhas} falha(s) (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
