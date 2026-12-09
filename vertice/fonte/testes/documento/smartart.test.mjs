/* Testes da v0.6.167 (0.8.0c): SmartArt gravado como o do Word (5 partes), os 20 layouts dentro da caixa e o WordArt (w14 e Transformar). Falha na v0.6.166. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../../src/documento/smartArtLayouts.js';
import * as D from '../../src/documento/smartArtDoc.js';
import * as WA from '../../src/documento/wordArt.js';

const W = 432, H = 252;
const comId = (l) => l.map((n) => ({ ...n, id: D.guid(), filhos: comId(n.filhos || []) })); /* como o app faz ao inserir */
const bemFormado = (x) => { const pilha = []; for (const m of x.replace(/<\?[^>]*\?>/g, '').matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) { if (m[3]) continue; if (m[1]) { if (pilha.pop() !== m[2]) return false; } else pilha.push(m[2]); } return pilha.length === 0; };

test('v0.6.167: são 20 layouts do Word, cada um com o uniqueId do Office', () => {
  assert.equal(L.LAYOUTS.length, 20);
  for (const l of L.LAYOUTS) assert.match(l.uniqueId, /^urn:microsoft\.com\/office\/officeart\/2005\/8\/layout\/\w+$/);
  assert.ok(L.CORES.length >= 9 && L.CORES.some((c) => c.id === 'accent1_2'));
});

test('v0.6.167: todo layout desenha as formas dentro da caixa, com letra de tamanho razoável', () => {
  for (const l of L.LAYOUTS) {
    const formas = L.formasDoLayout(l.id, L.nosIniciais(l.id), W, H);
    assert.ok(formas.length > 0, l.id);
    for (const f of formas) {
      assert.ok(f.x >= -0.5 && f.y >= -0.5 && f.x + f.w <= W + 0.5 && f.y + f.h <= H + 0.5, `${l.id}: ${f.id} fora da caixa`);
      if (f.texto) assert.ok(f.pt >= 7 && f.pt <= 40, `${l.id}: letra ${f.pt}`);
    }
  }
});

test('v0.6.167: as 5 partes são XML bem formado e os dados voltam iguais (layout, cores, nós)', () => {
  const est = { docId: '{11111111-2222-3333-4444-555555555555}', layout: 'orgChart1', cores: 'colorful1', nos: comId(L.nosIniciais('orgChart1')) };
  est.nos[0].texto = 'Gerência & Qualidade';
  const p = D.partesDoEstado(est, W, H);
  for (const k of ['dados', 'layout', 'estilo', 'cores', 'desenho']) assert.ok(bemFormado(p[k]), k);
  const v = D.lerDados(p.dados);
  assert.equal(v.layout, 'orgChart1');
  assert.equal(v.cores, 'colorful1');
  assert.equal(v.nos[0].texto, 'Gerência & Qualidade');
  assert.equal(v.nos[0].filhos.length, 3);
  assert.ok(p.desenho.includes('<dsp:drawing') && p.desenho.includes('Gerência &amp; Qualidade'));
});

test('v0.6.167: grava as ligações do Word (data, layout, quickStyle, colors e drawing) e troca os rIds a cada gravação', () => {
  const rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="x" Target="styles.xml"/></Relationships>';
  const ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>';
  const partes0 = [{ nome: 'word/_rels/document.xml.rels', texto: rels }, { nome: '[Content_Types].xml', texto: ct }];
  const est = { docId: '{A}', layout: 'cycle2', cores: 'accent1_2', nos: comId(L.nosIniciais('cycle2')) };
  const um = D.comSmartArtPartes(partes0, D.partesDoEstado(est, W, H));
  const nomes = um.partes.map((p) => p.nome);
  for (const k of ['data1', 'layout1', 'quickStyle1', 'colors1', 'drawing1']) assert.ok(nomes.includes(`word/diagrams/${k}.xml`), k);
  const txt = (ps, n) => ps.find((x) => x.nome === n).texto;
  const r = txt(um.partes, 'word/_rels/document.xml.rels');
  assert.ok(r.includes('/diagramData"') && r.includes('/diagramLayout"') && r.includes('/diagramQuickStyle"') && r.includes('/diagramColors"') && r.includes('http://schemas.microsoft.com/office/2007/relationships/diagramDrawing'));
  assert.ok(txt(um.partes, '[Content_Types].xml').includes('diagramDrawing+xml'));
  const bruto = D.trechoSmartArt({ relIds: um.relIds, cx: 5486400, cy: 3200400, id: 3 });
  assert.ok(D.ehSmartArt(bruto));
  assert.equal(D.estadoDe(um.partes, bruto).layout, 'cycle2');
  assert.equal(D.relDesenho(um.partes, bruto), um.relIds.dr, 'o desenho é achado pela ligação de dentro dos dados');
  const dois = D.comSmartArtPartes(um.partes, D.partesDoEstado({ ...est, layout: 'cycle1' }, W, H), { ...um.relIds });
  assert.notEqual(dois.relIds.dm, um.relIds.dm, 'rIds novos');
  assert.equal(dois.partes.filter((p) => p.nome.startsWith('word/diagrams/data')).length, 1, 'os mesmos arquivos');
  assert.equal(D.estadoDe(dois.partes, D.comRelIds(bruto, dois.relIds)).layout, 'cycle1');
});

test('v0.6.167: WordArt novo tem caixa sem fundo, wrap="none", Transformar e efeitos w14 na ordem do Word', () => {
  const x = WA.xmlWordArt({ k: WA.ESTILOS_WA[3].k, id: 7 });
  assert.ok(x.includes('<a:noFill/><a:ln><a:noFill/></a:ln>') && x.includes('wrap="none"') && x.includes('prstTxWarp prst="textNoShape"'));
  const t = WA.comTransformar(x, 'textArchUp');
  assert.equal(WA.transformacaoDe(t), 'textArchUp');
  assert.equal((t.match(/<a:prstTxWarp/g) || []).length, 1);
  assert.ok(bemFormado(t) && bemFormado(WA.comTransformar(t, 'textWave1')), 'Transformar duas vezes continua XML bom (sem </a:prstTxWarp> sobrando)');
  assert.equal((WA.comTransformar(t, 'textWave1').match(/<\/a:prstTxWarp>/g) || []).length, 1);
  const ordem = ['glow', 'shadow', 'reflection', 'textOutline', 'textFill'];
  for (const e of WA.ESTILOS_WA) {
    const r = WA.rPrDoEstilo(e.k, 36);
    const pos = ordem.map((n) => r.indexOf(`<w14:${n}`)).filter((i) => i >= 0);
    assert.deepEqual(pos, [...pos].sort((a, b) => a - b), `${e.k}: ordem w14`);
    assert.ok(r.includes('<w14:textFill'), e.k);
  }
  const p = WA.comPreenchimentoTexto(x, '#C00000');
  assert.ok(p.includes('w14:val="C00000"'));
  assert.equal(WA.TRANSFORMACOES.length, 12);
});
