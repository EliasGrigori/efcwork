/* Vértice Docs v0.6.180 (0.8.4b): um quadro de teste com tudo junto (dados inventados), montado com as regras do app (modelo.js):
   post-its das 8 cores, com textura, etiqueta, letra própria, alinhamento, comentário com resposta, link, tarefa (responsável,
   prazo e GUT) e travado; as 4 formas do fluxograma; setas reta, curva e cotovelo com rótulo e pontas; texto solto com borda;
   raia, página e legenda; uma imagem (PNG em texto); fundo quadriculado creme; 4 colunas no Kanban com o fluxo ligado; e a
   configuração de impressão. Uso: node scripts/gerar-quadro-tudo.mjs <saída.json> */
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { conteudoQuadroVazio, novoItem, novaSeta, normalizarQuadro } from '../src/quadro/modelo.js';

/* um PNG de 48 x 32 com duas faixas de cor (vermelho e verde), feito aqui mesmo */
function png(w, h) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const bloco = (tipo, dados) => { const t = Buffer.from(tipo), l = Buffer.alloc(4), cc = Buffer.alloc(4); l.writeUInt32BE(dados.length); cc.writeUInt32BE(crc(Buffer.concat([t, dados]))); return Buffer.concat([l, t, dados, cc]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const linhas = [];
  for (let y = 0; y < h; y++) { const l = [0]; for (let x = 0; x < w; x++) l.push(...(x < w / 2 ? [200, 30, 40] : [30, 150, 60])); linhas.push(Buffer.from(l)); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('IDAT', deflateSync(Buffer.concat(linhas))), bloco('IEND', Buffer.alloc(0))]);
}
export const IMAGEM_TESTE = 'data:image/png;base64,' + png(48, 32).toString('base64');

export function quadroTudo() {
  let c = conteudoQuadroVazio();
  c.colunas = [{ id: 'c1', nome: 'A fazer' }, { id: 'c2', nome: 'Fazendo' }, { id: 'c3', nome: 'Revisão' }, { id: 'c4', nome: 'Feito' }];
  c.etiquetas = [{ id: 'urgente', nome: 'Urgente', cor: '#b42318' }, { id: 'campo', nome: 'Campo', cor: '#067647' }];
  c.fundo = { tipo: 'quadriculado', cor: 'creme' };
  c.fluxoKanban = true;
  let n = 0;
  const pega = (r) => { for (const [k, v] of Object.entries(r.mudancas)) { if (k === 'seq') c.seq = v; else (k.startsWith('itens.') ? c.itens : c.setas)[k.split('.')[1]] = v; } return r.item || r.seta; };
  const item = (tipo, campos) => pega(novoItem(c, tipo, campos, { id: 't' + (++n) }));
  const seta = (a, b, campos) => pega(novaSeta(c, a.id, b.id, campos, { id: 'st' + (++n) }));
  item('raia', { x: -40, y: -40, w: 1500, h: 200, texto: 'Raia do recebimento' });
  item('pagina', { x: 1100, y: 300, w: 560, h: 380, texto: 'Página do relatório' });
  const cores = ['amarelo', 'verde', 'azul', 'rosa', 'laranja', 'lilas', 'cinza', 'branco'];
  const texturas = ['', 'dobrado', 'fita', 'pautado', 'quadriculado', 'alfinete', 'kraft', 'clipe'];
  const ps = cores.map((cor, i) => item('postit', { x: 20 + (i % 4) * 230, y: 220 + Math.floor(i / 4) * 190, cor, texto: `Conferir lote ${300 + i} (${cor})`, col: c.colunas[i % 4].id, ...(texturas[i] ? { tex: texturas[i] } : {}) }));
  Object.assign(ps[0], { fr: 'urgente', resp: 'Ana Teste', prazo: '2026-12-20', g: 5, u: 4, t: 3, nota: 'Pedir a análise de novo.', notaR: [{ t: 'Pedido feito.', q: 'Bruno Teste', em: '2026-12-11T10:00:00.000Z' }] });
  Object.assign(ps[1], { fr: 'campo', fonte: { cor: '#b42318', n: true, i: true }, alinh: 'e', link: 'https://exemplo.com.br/lote-301' });
  Object.assign(ps[2], { trava: true });
  const f = [item('inicio', { x: 20, y: 640, texto: 'Início' }), item('processo', { x: 260, y: 640, texto: 'Lavar as frutas' }), item('decisao', { x: 500, y: 620, texto: 'Passou?' }), item('dados', { x: 740, y: 640, texto: 'Registrar' })];
  seta(f[0], f[1], { estilo: 'reta' }); seta(f[1], f[2], { estilo: 'curva', pontas: 'ambas' }); seta(f[2], f[3], { rotulo: 'Sim' });
  seta(ps[0], ps[1], { estilo: 'cotovelo', rotulo: 'depois' });
  item('texto', { x: 20, y: 820, w: 260, h: 44, texto: 'Observação com borda', borda: true });
  item('legenda', { x: 1100, y: 720, texto: 'Amarelo: pendente\nVerde: conferido' });
  item('imagem', { x: 1140, y: 360, w: 240, h: 160, src: IMAGEM_TESTE, texto: 'Foto do lote' });
  c.impressao = { papel: 'A4', orient: 'paisagem', margem: 'normal' };
  return normalizarQuadro(c);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const c = quadroTudo();
  writeFileSync(process.argv[2] || 'quadro-tudo.json', JSON.stringify(c));
  console.log(`${Object.keys(c.itens).length} itens, ${Object.keys(c.setas).length} setas`);
}
