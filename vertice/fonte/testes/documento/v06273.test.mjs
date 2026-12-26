/* Testes da v0.6.273: editar o desenho antigo do Word (VML). Falha na v0.6.272: o desenho aparecia, mas não se escolhia nem mudava.
   Conferido também com 458 .docx públicos que têm VML (fora do repositório): abrir e salvar sem mexer devolve o corpo igual em todos. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conteudoDoDocx } from '../../src/documento/conteudo.js';
import { paraPm, dePm, esquema } from '../../src/documento/esquema.js';
import * as V from '../../src/documento/vmlDesenho.js';
import { registrarVml, lerFigura } from '../../src/documento/figura.js';
import { desagrupar } from '../../src/documento/objetosDoc.js';
import { ehImagemEditavel, comTamanhoEmu } from '../../src/documento/desenhoDoc.js';
import { filhos } from '../../src/documento/docx/xmlBruto.js';

registrarVml(V);
const ler = (n) => conteudoDoDocx(new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url))));
const P = (x) => `<w:r><w:pict>${x}</w:pict></w:r>`, ed = (x) => V.vmlParaEditar(P(x)), ilhas = (pm) => { const l = []; pm.descendants((n, pos) => { if (n.type.name === 'ilhaInline') l.push({ n, pos }); }); return l; };

test('v0.6.273: ao abrir, o desenho antigo entra no formato que se edita; salvar sem mexer devolve o arquivo igual', async () => {
  for (const nome of ['amostra-word-vml.docx', 'amostra-desenho-antigo.docx']) {
    const c = await ler(nome), pm = paraPm(c.corpo, esquema), l = ilhas(pm).filter((i) => i.n.attrs.velho); assert.equal(l.length, nome === 'amostra-word-vml.docx' ? 3 : 6, nome);
    for (const { n } of l) { assert.ok(ehImagemEditavel(n.attrs.bruto)); assert.ok(lerFigura(n.attrs.bruto)); assert.doesNotMatch(n.attrs.bruto.replace(/<w:txbxContent>[\s\S]*?<\/w:txbxContent>/g, ''), /<v:/); assert.equal(filhos(n.attrs.bruto).length, 1); }
    assert.deepEqual(dePm(pm, c.corpo).blocos.map((b) => b.itens || b.bruto), c.corpo.blocos.map((b) => b.itens || b.bruto), nome);
  }
});

test('v0.6.273: mudando um desenho, só ele sai no formato novo; voltando atrás, volta o antigo', async () => {
  const c = await ler('amostra-desenho-antigo.docx'), pm = paraPm(c.corpo, esquema), { n } = ilhas(pm).find((i) => /Lote 12/.test(i.n.attrs.bruto)), j = structuredClone(pm.toJSON()), novo = comTamanhoEmu(n.attrs.bruto, 1000000, 500000);
  const trocar = (x, de, para) => { if (x.attrs && x.attrs.bruto === de) x.attrs.bruto = para; (x.content || []).forEach((y) => trocar(y, de, para)); return x; }, todo = (pm2) => JSON.stringify(dePm(pm2, c.corpo).blocos);
  const m = todo(esquema.nodeFromJSON(trocar(j, n.attrs.bruto, novo))), v = (s) => (s.match(/<v:(?:shape|rect|group) /g) || []).length; assert.equal(v(todo(pm)) - v(m), 1); assert.match(m, /cx=\\"1000000\\" cy=\\"500000\\"/);
  assert.equal(todo(esquema.nodeFromJSON(trocar(j, novo, n.attrs.bruto))), todo(pm));
});

test('v0.6.273: o mesmo arquivo dá o mesmo desenho em todo aparelho, com números de verdade e sem repetir dentro do desenho', () => {
  const x = '<v:group style="width:100pt;height:50pt" coordsize="100,50"><v:rect style="left:0;top:0;width:50;height:50"/><v:oval style="left:50;top:0;width:50;height:50"/></v:group>', a = ed(x); assert.equal(a, ed(x));
  const ids = [...a.matchAll(/<(?:wp:docPr|wps:cNvPr) id="(\d+)"/g)].map((m) => Number(m[1])); assert.equal(ids.length, 3); assert.equal(new Set(ids).size, 3); assert.ok(ids.every((i) => i > 0 && i < 2 ** 31)); assert.match(a, /Requires="wpg"/);
});

test('v0.6.273: seta, balão, canto redondo e conector levam o ajuste (o ponto amarelo); WordArt leva a curva; gradiente do lado certo', () => {
  const gd = (x) => [...ed(x).matchAll(/<a:gd name="(\w+)" fmla="val (-?\d+)"/g)].map((m) => m[1] + '=' + m[2]).join(), S = 'style="width:200pt;height:100pt"';
  assert.equal(gd(`<v:shape type="#_x0000_t13" ${S}/>`), 'adj1=50000,adj2=50000'); assert.equal(gd(`<v:shape type="#_x0000_t13" adj="17280,3240" ${S}/>`), 'adj1=70000,adj2=40000'); assert.equal(gd(`<v:shape type="#_x0000_t66" adj=",5400" ${S}/>`), 'adj1=50000,adj2=50000');
  assert.equal(gd(`<v:shape type="#_x0000_t61" adj="1350,25920" ${S}/>`), 'adj1=-43750,adj2=70000'); assert.equal(gd(`<v:roundrect arcsize="0.5" ${S}/>`), 'adj=50000'); assert.equal(gd(`<v:shape type="#_x0000_t34" adj=",254405,-84343" ${S}/>`), 'adj1=50000');
  const wa = (t, x = '') => ed(`<v:shape type="#_x0000_t${t}" ${x} ${S}><v:textpath string="Safra"/></v:shape>`); assert.match(wa(144), /prst="textArchUp"/); assert.match(wa(136), /prst="textPlain"/); assert.equal(wa(164, 'adj=",10800"'), null, 'curva ajustada à mão: só para ver');
  /* o par que o Word grava para o mesmo desenho: 0 vermelho e 100 azul de cima para baixo = fillcolor red, color2 blue, focus 100% */
  const g = (x) => { const r = /<a:gsLst>(.*?)<\/a:gsLst><a:lin ang="(\d+)"/.exec(ed(`<v:rect fillcolor="red" ${S}><v:fill color2="blue" type="gradient" ${x}/></v:rect>`)); return [...r[1].matchAll(/val="(\w{6})"/g)].map((m) => m[1]).join() + ' ' + r[2] / 60000; };
  assert.equal(g('focus="100%"'), 'FF0000,0000FF 90'); assert.equal(g('angle="135" focus="100%"'), 'FF0000,0000FF 315'); assert.equal(g(''), '0000FF,FF0000 90');
});

test('v0.6.273: o que perderia alguma coisa continua só para ver', () => {
  const S = 'style="width:200pt;height:100pt"'; assert.ok(ed(`<v:rect ${S}/>`));
  for (const x of [`<v:rect ${S} href="https://exemplo.com"/>`, `<v:rect style="width:10pt;height:10pt;mso-width-percent:500"/>`, `<v:shape ${S} path="m@0,l@1,5xe"/>`, `<v:curve ${S}/>`, `<v:shape type="#_x0000_t12" adj="5" ${S}/>`, `<v:rect ${S}><o:extrusion on="t"/></v:rect>`, `<v:rect ${S}><v:fill r:id="rId9" type="frame"/></v:rect>`, `<v:shape ${S}><v:textbox style="mso-next-textbox:#b"/></v:shape>`, `<v:rect ${S}/><v:rect ${S}/>`]) assert.equal(ed(x), null, x);
  assert.equal(V.vmlParaEditar(`<w:r><w:object><v:shape ${S}/></w:object></w:r>`), null); assert.equal(V.vmlParaEditar(`<w:r><w:t>a</w:t><w:pict><v:rect ${S}/></w:pict></w:r>`), null);
});

test('v0.6.273: desagrupar o grupo que está na linha do texto, um nível por vez, sem o quadro invisível', () => {
  const g = ed('<v:group style="width:300pt;height:100pt" coordsize="300,100"><v:rect style="left:0;top:0;width:50;height:50"/><v:group style="left:100;top:20;width:60;height:40" coordsize="60,40"><v:rect style="left:0;top:0;width:30;height:40"/><v:oval style="left:30;top:0;width:30;height:40"/></v:group></v:group>');
  assert.match(g, /name="Fundo/); let id = 10; const d = desagrupar(g, { proximoId: () => ++id, lugar: { x: 5, y: 7 } }); assert.equal(d.length, 2); assert.match(d[1], /<wpg:wgp><wpg:cNvGrpSpPr\/>/); assert.equal((d[1].match(/<wps:wsp>/g) || []).length, 2);
  const f = d.map((x) => lerFigura(x)).map((q) => [q.tipo, q.H.off, q.V.off, q.w, q.h].join()); assert.deepEqual(f, ['forma,5,7,50,50', 'grupo,105,27,60,40']); assert.equal(desagrupar(d[1], { proximoId: () => ++id }).length, 2);
});
