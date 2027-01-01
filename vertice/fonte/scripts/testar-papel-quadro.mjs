/* v0.6.329: o Quadro e o Kanban iguais na tela, na imagem e no PDF (D-321 a D-327). CEL=1 no celular. */
import { comecar } from './ferramentas/base.mjs'; import { readFileSync } from 'node:fs';
const { CEL, p, diz, passo, foto, fim, BASE, comando } = await comecar(), w = (n) => p.waitForTimeout(n), ARQ = 'testes/amostras/papel/amostra-quadro-papel.vquadro';
await p.goto(BASE + '#/postits'); await p.locator('[data-novo=postits]').first().click(); await p.waitForSelector('.qd-vazio, .qd-area');
{ const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 9000 }), comando('Importar quadro')]); await fc.setFiles(ARQ); await p.waitForSelector('.qd-area .qi-postit'); await w(2200); await p.keyboard.press('Escape'); }
const baixa = async (nome) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), comando(nome)]); return readFileSync(await d.path()); };
/** lê a imagem no navegador: tamanho e a cor em pontos (x, y em px do quadro a 2x) */
const ler = (b, pts) => p.evaluate(async ([b64, l]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return { w: im.width, h: im.height, cores: l.map(([a, b2]) => [...x.getImageData(a, b2, 1, 1).data].slice(0, 3)) }; }, [b.toString('base64'), pts]);
const C = JSON.parse(readFileSync(ARQ, 'utf8')).conteudo, it = Object.values(C.itens), im = it.find((i) => i.tipo === 'imagem'), x0 = Math.min(...it.map((i) => i.x)), y0 = Math.min(...it.map((i) => i.y)), P = (x, y) => [Math.round((x - x0 + 40) * 2), Math.round((y - y0 + 40) * 2)];
await passo('imagem do quadro', async () => {
  const b = await baixa('Exportar PNG'), lado = im.h / 2, cx = im.x + im.w / 2, cy = im.y + im.h / 2, r = await ler(b, [P(cx, cy), P(cx - lado / 2 + 4, cy), P(cx - lado / 2 - 6, cy), P(cx, cy - lado / 2 - 5), P(im.x + 4, im.y + 8)]);
  const verde = (q) => q[1] > 120 && q[0] < 60, verm = (q) => q[0] > 150 && q[1] < 90; diz('a foto não estica: o quadrado do meio continua quadrado', verde(r.cores[0]) && verde(r.cores[1]) && verm(r.cores[2]) && !verde(r.cores[3]), JSON.stringify(r.cores)); diz('e preenche a caixa até a borda', verm(r.cores[4]), String(r.cores[4]));
});
await passo('marca-texto por linha', async () => { const n = await p.locator('.qi-marca-l').first().evaluate((e) => [...e.getClientRects()].map((q) => Math.round(q.width))); diz('cada linha com a sua largura', n.length > 2 && new Set(n).size > 1, n.join()); await foto('quadro'); });
await passo('kanban', async () => {
  const b = p.locator('.qd-vistas button:has-text("Kanban")').first(); if (await b.isVisible().catch(() => false)) await b.click(); else await comando('Kanban'); await p.waitForSelector('.kb-card'); await w(900); await foto('kanban');
  const r = await ler(await baixa('Exportar PNG'), [[10, 10]]); diz('imagem com todas as colunas e mais alta que o quadro de 6 linhas', r.w === 2 * (48 + 3 * 280 + 32) && r.h > 6000, r.w + ' x ' + r.h);
  const pdf = (await baixa('Exportar PDF')).toString('latin1'), n = (pdf.match(/\/Type \/Page\b/g) || []).length; diz('o PDF do Kanban comprido sai em várias folhas', n > 3, String(n)); diz('numeradas', /folha 2 de/.test(pdf));
});
await fim();
