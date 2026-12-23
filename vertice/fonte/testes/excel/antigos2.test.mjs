/* v0.6.237: gráficos, imagens, formatação condicional e validação do .xls e do .ods. A amostra (gerar-amostra-antigos2.py) sai do openpyxl e o LibreOffice converte. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { Motor } from '../../src/planilha/motor.js';
import { faixasOds, juntarFaixas } from '../../src/planilha/xlsx/odsExtras.js';
import { figurasXls } from '../../src/planilha/xlsx/xlsExtras.js';
import { xmlDoGraficoAntigo } from '../../src/planilha/xlsx/antigosExtras.js';
import { planoDoXml } from '../../src/planilha/xlsx/graficosXlsx.js';

const abrir = async (ext) => lerQualquer(new Uint8Array(readFileSync(new URL('../amostras/amostra-antigos2.' + ext, import.meta.url))), { nomeArquivo: 'a.' + ext });
const aba = (r, n) => r.conteudo.abas[r.conteudo.ordem.find((id) => r.conteudo.abas[id].nome === n)];
const graf = (a) => a.objs.filter((o) => o.tipo === 'grafico').map((o) => ({ t: o.g.plano.titulo && o.g.plano.titulo.texto, G: o.g.plano.grupos[0], P: o.g.plano, o }));
for (const ext of ['xls', 'ods']) {
  test(`.${ext}: validação: lista de outra aba, lista escrita, número entre, fórmula e tamanho do texto, com os avisos`, async () => {
    const v = aba(await abrir(ext), 'Dados').val, por = (fx) => v.find((x) => x.fx === fx); assert.equal(v.length, 5);
    assert.deepEqual([por('E2:E7').t, por('E2:E7').f1, por('E2:E7').vz, por('E2:E7').mit, por('E2:E7').mem], ['list', 'Listas!$A$1:$A$3', 1, 'Situação', 'Escolha da lista.']);
    assert.deepEqual([por('F2:F7').t, por('F2:F7').op, por('F2:F7').f1, por('F2:F7').f2, por('F2:F7').ee], ['whole', undefined, '0', '10', 'warning']);
    assert.equal(por('H2:H3 J2:J4').f1, '"Sim,Não,Talvez"'); assert.equal(por('G2:G7').f1, 'B2>C2'); assert.deepEqual([por('A2:A7').op, por('A2:A7').f1, por('A2:A7').f2], ['lessThanOrEqual', '12', undefined]);
  });
  test(`.${ext}: formatação condicional com as cores, a fórmula e a ordem`, async () => {
    const r = await abrir(ext), c = aba(r, 'Dados').cf; assert.equal(c.length, 3); assert.deepEqual([c[0].op, c[0].f1, c[0].e], ['greaterThan', '140', { cor: '#006100', fundo: '#c6efce' }]); assert.deepEqual([c[1].op, c[1].f1, c[1].f2, c[1].e.b, c[1].e.fundo], ['between', '50', '100', true, '#ffc7ce']); assert.deepEqual([c[2].t, c[2].f1, c[2].fx, c[2].e.i, c[2].e.st, c[2].e.bdc], ['expression', '$E2="Fechado"', 'A2:F7', true, true, '#ff0000']);
    const g = aba(r, 'Regras').cf; if (ext === 'ods') assert.deepEqual(g.map((x) => x.t), ['colorScale', 'dataBar', 'iconSet', 'top10', 'duplicateValues', 'aboveAverage']); else assert.ok(r.relatorio.fora.some((x) => /condicional/.test(x.item)), 'o que o arquivo não guarda no jeito antigo aparece no relatório');
  });
  test(`.${ext}: imagens e os sete gráficos, ligados às células, no lugar certo`, async () => {
    const r = await abrir(ext), im = aba(r, 'Dados').objs; assert.deepEqual(im.map((o) => [o.tipo, o.l, o.c, o.src.slice(0, 15)]), [['imagem', 8, 7, 'data:image/png;'], ['imagem', 9, 1, 'data:image/jpeg']]);
    const a = aba(r, 'Gráficos'), g = graf(a), id = r.conteudo.ordem[0]; assert.deepEqual(g.map((x) => x.t), ['Colheita por mês', 'Parte de cada um', 'Linha', 'Pizza', 'Rosca', 'Área', 'Dispersão']);
    assert.deepEqual(g.map((x) => [x.G.tipo, x.G.dir || '', x.G.agrup || '']), [['bar', 'col', 'clustered'], ['bar', 'bar', 'percentStacked'], ['line', '', 'standard'], ['pie', '', ''], ['doughnut', '', ''], ['area', '', 'stacked'], ['scatter', '', '']]);
    const s = g[0].G.series; assert.deepEqual([s[0].nome.ref, s[0].cats.ref, s[0].vals.ref], [{ aba: id, fx: 'B1' }, { aba: id, fx: 'A2:A7' }, { aba: id, fx: 'B2:B7' }]); assert.equal(s[0].preench.cor, '#e07a1f'); assert.equal(g[0].P.legenda.pos, 'b'); assert.deepEqual([g[0].P.eixos.x.titulo.texto, g[0].P.eixos.y.titulo.texto], ['Mês', 'Quilos']);
    assert.deepEqual([g[6].G.series[0].cats.ref.fx, g[6].G.series[0].vals.ref.fx], ['B2:B7', 'C2:C7']); assert.deepEqual([g[0].o.l, g[0].o.c, g[1].o.l, g[1].o.c], [1, 1, 1, 9]); assert.equal(r.relatorio.extras.graficos, 7); assert.equal(r.relatorio.extras.imagens, 2);
  });
  test(`.${ext}: salvo como .xlsx e aberto de novo, está tudo lá`, async () => {
    const r = await abrir(ext), g = await gravarXlsx(r.conteudo, new Motor(r.conteudo), 'x', null), v = await lerXlsx(g.bytes || g), k = { conteudo: v.conteudo };
    assert.equal(graf(aba(k, 'Gráficos')).length, 7); assert.equal(aba(k, 'Dados').val.length, 5); assert.equal(aba(k, 'Dados').cf.length, 3); assert.equal(aba(k, 'Dados').objs.length, 2); assert.deepEqual(graf(aba(k, 'Gráficos')).map((x) => x.t), graf(aba(r, 'Gráficos')).map((x) => x.t));
  });
}
test('faixas do OpenDocument e células soltas juntadas', () => {
  assert.equal(faixasOds("Dados.B2:Dados.B7 $'Plan 2'.$D$2:.$D$4 X.C1:X.C1"), 'B2:B7 D2:D4 C1'); assert.equal(juntarFaixas([{ l1: 1, l2: 1, c1: 7, c2: 7 }, { l1: 1, l2: 1, c1: 9, c2: 9 }, { l1: 2, l2: 4, c1: 7, c2: 7 }]), 'H2:H5 J2');
});
test('gráfico descrito à mão: eixo secundário, rosca e nomes com sinais viram um XML que o leitor entende; figura estragada não derruba', () => {
  const r = planoDoXml(xmlDoGraficoAntigo({ titulo: { t: 'A & B <1>' }, legenda: 't', x: {}, y: { min: 0, max: 10 }, y2: { titulo: { t: '%' } }, grupos: [{ tipo: 'bar', series: [{ nome: { t: 'x "y"' }, vals: "'A&B'!$A$1:$A$3", cor: '#112233' }] }, { tipo: 'line', eixo2: true, series: [{ vals: 'P!$B$1:$B$3', semMarca: true, linha: { cor: '#445566', larg: 2 } }] }] })).plano;
  assert.equal(r.titulo.texto, 'A & B <1>'); assert.deepEqual(r.grupos.map((g) => [g.tipo, !!g.eixo2]), [['bar', false], ['line', true]]); assert.deepEqual([r.eixos.y.min, r.eixos.y.max, r.eixos.y2.titulo.texto], [0, 10, '%']); assert.equal(r.grupos[0].series[0].vals.ref.aba, 'A&B'); assert.equal(r.grupos[0].series[0].nome.txt, 'x "y"');
  assert.deepEqual(figurasXls(new Uint8Array([0xf, 0, 0, 0xf0, 255, 0, 0, 0, 1, 2])), []);
});
